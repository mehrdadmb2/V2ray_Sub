import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

export const HISTORY_JSON = 'config-history.json';
export const HISTORY_MARKDOWN = 'CONFIG_HISTORY.md';
export const ARCHIVE_DIR = 'archive/configs';

export function normalizeConfigText(value) {
  const text = String(value ?? '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd();
  return text ? `${text}\n` : '';
}

export function sha256(value) {
  return createHash('sha256').update(String(value ?? ''), 'utf8').digest('hex');
}

export function configCount(value) {
  return normalizeConfigText(value).split('\n').filter(line => /^(?:vless|vmess|trojan|ss|ssr|socks5?|http|hysteria2?|tuic|wireguard):\/\//i.test(line.trim())).length;
}

export function timestampInTimezone(date = new Date(), timezone = 'Asia/Tehran') {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).reduce((acc, part) => {
    if (part.type !== 'literal') acc[part.type] = part.value;
    return acc;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day}_${parts.hour}-${parts.minute}`;
}

export function createInitialHistory(currentText, now = new Date()) {
  const text = normalizeConfigText(currentText);
  const stamp = now.toISOString();
  return {
    schemaVersion: 1,
    updateCount: 0,
    totalArchivedVersions: 0,
    timezone: 'Asia/Tehran',
    initializedAt: stamp,
    lastUpdatedAt: null,
    current: {
      version: 0,
      file: 'Mix.txt',
      sha256: sha256(text),
      configCount: configCount(text),
      bytes: Buffer.byteLength(text, 'utf8'),
      updatedAt: null,
      source: 'baseline',
      archivePath: null,
    },
    archivedVersions: [],
  };
}

export async function loadConfigHistory(root, currentText = '') {
  const file = path.join(root, HISTORY_JSON);
  try {
    const parsed = JSON.parse(await fs.readFile(file, 'utf8'));
    if (!parsed || parsed.schemaVersion !== 1 || !parsed.current || !Array.isArray(parsed.archivedVersions)) {
      throw new Error('Unsupported or malformed config history schema');
    }
    return parsed;
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
    return createInitialHistory(currentText);
  }
}

export function renderConfigHistoryMarkdown(history) {
  const current = history.current || {};
  const lines = [
    '# Configuration History',
    '',
    `![Config updates](https://img.shields.io/badge/config%20updates-${Number(history.updateCount || 0)}-0ea5e9?style=for-the-badge)`,
    `![Current version](https://img.shields.io/badge/current-v${Number(current.version || 0)}-8b5cf6?style=for-the-badge)`,
    '',
    '> This file is maintained automatically by GitHub Actions. Every accepted Mix.txt replacement archives the previous active file before publishing the new version.',
    '',
    '## Current version',
    '',
    `- **Version:** v${Number(current.version || 0)}`,
    `- **Config updates:** ${Number(history.updateCount || 0)}`,
    `- **Configurations:** ${Number(current.configCount || 0).toLocaleString('en-US')}`,
    `- **SHA-256:** \`${current.sha256 || 'unknown'}\``,
    `- **Updated:** ${current.updatedAt || 'Baseline / not recorded'}`,
    `- **Source:** ${current.source || 'unknown'}`,
    '',
    '## Archived versions',
    '',
    '| Version | Configs | Archived at (UTC) | SHA-256 | Archive | Source |',
    '|---:|---:|---|---|---|---|',
  ];

  if (!history.archivedVersions.length) {
    lines.push('| — | — | No previous version archived yet | — | — | — |');
  } else {
    for (const item of history.archivedVersions) {
      const archive = item.archivePath ? `[Download](${item.archivePath})` : '—';
      lines.push(`| v${Number(item.version || 0)} | ${Number(item.configCount || 0).toLocaleString('en-US')} | ${item.archivedAt || 'unknown'} | \`${String(item.sha256 || '').slice(0, 16)}…\` | ${archive} | ${item.source || 'unknown'} |`);
    }
  }
  lines.push('', '---', '', `Last generated: ${new Date().toISOString()}`, '');
  return lines.join('\n');
}

export async function writeConfigHistory(root, history) {
  await fs.writeFile(path.join(root, HISTORY_JSON), `${JSON.stringify(history, null, 2)}\n`, 'utf8');
  await fs.writeFile(path.join(root, HISTORY_MARKDOWN), renderConfigHistoryMarkdown(history), 'utf8');
}

/** Archive the outgoing Mix.txt and register the replacement in the single canonical manifest. */
export async function registerConfigRevision({ root, previousText, newText, source = 'manual', uploadedBy = 'GitHub', now = new Date(), stats = {} }) {
  const previous = normalizeConfigText(previousText);
  const next = normalizeConfigText(newText);
  if (!next) throw new Error('The new Mix.txt content is empty.');

  const history = await loadConfigHistory(root, previous);
  const previousHash = sha256(previous);
  const nextHash = sha256(next);
  if (previousHash === nextHash) return { changed: false, history, reason: 'identical-content' };

  const archivedVersion = Number(history.current?.version || 0);
  let archivePath = null;
  if (previous) {
    const archiveStamp = timestampInTimezone(now);
    const hashSuffix = previousHash.slice(0, 10);
    const archiveName = `v${String(archivedVersion).padStart(6, '0')}-${archiveStamp}-${hashSuffix}.txt`;
    archivePath = `${ARCHIVE_DIR}/${archiveName}`;
    const fullArchivePath = path.join(root, archivePath);
    await fs.mkdir(path.dirname(fullArchivePath), { recursive: true });
    await fs.writeFile(fullArchivePath, previous, 'utf8');

    const previousMeta = {
      ...history.current,
      version: archivedVersion,
      file: 'Mix.txt',
      sha256: previousHash,
      configCount: configCount(previous),
      bytes: Buffer.byteLength(previous, 'utf8'),
      archivePath,
      archivedAt: now.toISOString(),
      source: history.current?.source || 'previous-version',
    };
    history.archivedVersions.unshift(previousMeta);
  }

  const nextVersion = Math.max(archivedVersion + 1, Number(history.updateCount || 0) + 1);
  const nextConfigCount = Number.isFinite(Number(stats.configCount)) ? Number(stats.configCount) : configCount(next);
  history.current = {
    version: nextVersion,
    file: 'Mix.txt',
    sha256: nextHash,
    configCount: nextConfigCount,
    bytes: Buffer.byteLength(next, 'utf8'),
    updatedAt: now.toISOString(),
    source,
    uploadedBy,
    archivePath: null,
    previousArchivePath: archivePath,
    ...(stats.uploadId ? { uploadId: String(stats.uploadId) } : {}),
    ...(stats.githubCommitSha ? { githubCommitSha: String(stats.githubCommitSha) } : {}),
    ...(stats.inputSha256 ? { inputSha256: String(stats.inputSha256) } : {}),
    ...(stats.logicalSha256 ? { logicalSha256: stats.logicalSha256 } : {}),
    ...(stats.duplicateCount != null ? { duplicateCount: Number(stats.duplicateCount) } : {}),
    ...(stats.invalidCount != null ? { invalidCount: Number(stats.invalidCount) } : {}),
  };
  history.updateCount = Number(history.updateCount || 0) + 1;
  history.totalArchivedVersions = history.archivedVersions.length;
  history.lastUpdatedAt = now.toISOString();
  await writeConfigHistory(root, history);
  return { changed: true, history, archivePath, version: nextVersion, updateCount: history.updateCount, sha256: nextHash };
}
