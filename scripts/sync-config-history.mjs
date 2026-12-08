import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfigHistory, normalizeConfigText, registerConfigRevision, sha256 } from './config-history.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function git(root, args, options = {}) {
  return execFileSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
    ...options,
  }).trim();
}

function readMixAtCommit(root, commit) {
  try {
    return normalizeConfigText(git(root, ['show', `${commit}:Mix.txt`]));
  } catch {
    return '';
  }
}

/**
 * Reconcile every Mix.txt revision between the manifest baseline and HEAD.
 * This intentionally walks all intermediate file commits, not only the latest
 * version, so delayed/coalesced workflow runs do not skip manual updates.
 */
export async function reconcileConfigHistory({ root = ROOT, beforeSha = '', now = () => new Date() } = {}) {
  const currentText = normalizeConfigText(await fs.readFile(path.join(root, 'Mix.txt'), 'utf8'));
  const history = await loadConfigHistory(root, currentText);
  const currentHash = sha256(currentText);
  const expectedPreviousHash = String(history.current?.sha256 || '').toLowerCase();

  if (expectedPreviousHash === currentHash) {
    return { changed: false, revisions: 0, history, reason: 'already-synced' };
  }

  const commits = git(root, ['log', '-n', '5000', '--format=%H', '--', 'Mix.txt'])
    .split(/\r?\n/).filter(Boolean);

  let baselineCommit = '';
  const requestedBefore = String(beforeSha || '').trim();
  if (requestedBefore && !/^0+$/.test(requestedBefore)) {
    try {
      const isAncestor = execFileSync('git', ['merge-base', '--is-ancestor', requestedBefore, 'HEAD'], {
        cwd: root, stdio: 'ignore',
      });
      void isAncestor;
      const candidate = readMixAtCommit(root, requestedBefore);
      if (candidate && sha256(candidate) === expectedPreviousHash) baselineCommit = requestedBefore;
    } catch {
      // The event's `before` may be stale or no longer an ancestor; locate the exact baseline below.
    }
  }

  if (!baselineCommit) {
    for (const commit of commits) {
      const candidate = readMixAtCommit(root, commit);
      if (candidate && sha256(candidate) === expectedPreviousHash) {
        baselineCommit = commit;
        break;
      }
    }
  }

  if (!baselineCommit) {
    throw new Error(`The prior Mix.txt version matching config-history.json SHA-256 ${expectedPreviousHash || '(missing)'} could not be found in Git history. No replacement was published; review history integrity before retrying.`);
  }

  let previousText = readMixAtCommit(root, baselineCommit);
  let previousHash = sha256(previousText);
  const revisionCommits = git(root, ['log', '--reverse', '--format=%H', `${baselineCommit}..HEAD`, '--', 'Mix.txt'])
    .split(/\r?\n/).filter(Boolean);
  let revisions = 0;
  const outcomes = [];

  for (const commit of revisionCommits) {
    const nextText = readMixAtCommit(root, commit);
    if (!nextText) {
      throw new Error(`Mix.txt is missing at commit ${commit}; refusing to publish incomplete history.`);
    }
    const nextHash = sha256(nextText);
    if (nextHash === previousHash) continue;

    let committedAt = now();
    try {
      const dateText = git(root, ['show', '-s', '--format=%cI', commit]);
      if (dateText) committedAt = new Date(dateText);
      if (Number.isNaN(committedAt.getTime())) committedAt = now();
    } catch {
      // Fall back to the current time only when commit metadata cannot be read.
    }

    const result = await registerConfigRevision({
      root,
      previousText,
      newText: nextText,
      source: 'manual-github-push',
      uploadedBy: 'GitHub',
      now: committedAt,
      stats: { githubCommitSha: commit },
    });
    if (result.changed) {
      revisions += 1;
      outcomes.push({ commit, version: result.version, updateCount: result.updateCount, archivePath: result.archivePath });
    }
    previousText = nextText;
    previousHash = nextHash;
  }

  if (previousHash !== currentHash) {
    throw new Error(`Git history reconciliation stopped at ${previousHash}, but current Mix.txt is ${currentHash}. No incomplete state should be published; inspect branch history.`);
  }

  const finalHistory = await loadConfigHistory(root, currentText);
  return { changed: revisions > 0, revisions, history: finalHistory, outcomes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const beforeSha = String(process.argv[2] || process.env.GITHUB_EVENT_BEFORE || '').trim();
  const result = await reconcileConfigHistory({ root: ROOT, beforeSha });
  console.log(`CONFIG_HISTORY_CHANGED=${result.changed}`);
  console.log(`CONFIG_HISTORY_REVISIONS=${result.revisions}`);
  console.log(`CONFIG_HISTORY_VERSION=${result.history.current?.version || 0}`);
  console.log(`CONFIG_HISTORY_UPDATES=${result.history.updateCount || 0}`);
  for (const outcome of result.outcomes || []) {
    console.log(`CONFIG_HISTORY_COMMIT=${outcome.commit} VERSION=${outcome.version} ARCHIVE=${outcome.archivePath || ''}`);
  }
}
