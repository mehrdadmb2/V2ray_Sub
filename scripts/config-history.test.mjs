import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createInitialHistory, loadConfigHistory, normalizeConfigText, registerConfigRevision, sha256 } from './config-history.mjs';
import { logicalConfigDigest, processPendingTelegramUploads } from './process-telegram-uploads.mjs';
import { reconcileConfigHistory } from './sync-config-history.mjs';

test('normalizes text and hashes stable content', () => {
  assert.equal(normalizeConfigText('\uFEFFone\r\ntwo\r'), 'one\ntwo\n');
  assert.equal(sha256('same'), sha256('same'));
});

test('archives the outgoing Mix and increments the counter exactly once', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-history-'));
  try {
    const previous = 'vless://example.com:443#old\n';
    const next = 'vless://example.net:443#new\n';
    const baseline = createInitialHistory(previous, new Date('2026-01-01T00:00:00Z'));
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(baseline)}\n`);
    const result = await registerConfigRevision({ root, previousText: previous, newText: next, source: 'test', now: new Date('2026-01-02T00:00:00Z') });
    assert.equal(result.changed, true);
    assert.equal(result.updateCount, 1);
    assert.equal(result.version, 1);
    assert.equal(result.history.archivedVersions.length, 1);
    assert.equal(await fs.readFile(path.join(root, result.archivePath), 'utf8'), previous);
    const persisted = await loadConfigHistory(root, next);
    assert.equal(persisted.current.sha256, sha256(next));
    assert.equal(persisted.updateCount, 1);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('does not increment history when content is identical', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-history-noop-'));
  try {
    const existing = 'vless://example.com:443#active\n';
    const result = await registerConfigRevision({ root, previousText: existing, newText: existing, now: new Date('2026-01-02T00:00:00Z') });
    assert.equal(result.changed, false);
    assert.equal(result.history.updateCount, 0);
    await assert.rejects(fs.readFile(path.join(root, 'CONFIG_HISTORY.md'), 'utf8'));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('logical digest ignores URI fragment names and VMess ps labels', () => {
  const first = 'vless://id@example.com:443?security=tls#First\n';
  const renamed = 'vless://id@example.com:443?security=tls#Second\n';
  assert.equal(logicalConfigDigest(first), logicalConfigDigest(renamed));
  const vmess = config => `vmess://${Buffer.from(JSON.stringify(config)).toString('base64')}`;
  assert.equal(logicalConfigDigest(vmess({ add: 'example.com', port: '443', ps: 'A' })), logicalConfigDigest(vmess({ add: 'example.com', port: '443', ps: 'B' })));
});



test('reconciles every intermediate manual Mix commit even when Actions run late', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-history-reconcile-'));
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'V2ray Test',
    GIT_AUTHOR_EMAIL: 'v2ray-test@example.invalid',
    GIT_COMMITTER_NAME: 'V2ray Test',
    GIT_COMMITTER_EMAIL: 'v2ray-test@example.invalid',
  };
  const git = (...args) => execFileSync('git', args, { cwd: root, env, encoding: 'utf8' }).trim();
  try {
    const baseline = 'vless://base@base.example.com:443#base\n';
    const revisionOne = 'vless://one@one.example.com:443#one\n';
    const revisionTwo = 'vless://two@two.example.com:443#two\n';
    git('init', '-b', 'main');
    git('config', 'user.name', 'V2ray Test');
    git('config', 'user.email', 'v2ray-test@example.invalid');
    await fs.writeFile(path.join(root, 'Mix.txt'), baseline);
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(createInitialHistory(baseline))}\n`);
    git('add', 'Mix.txt', 'config-history.json');
    git('commit', '-m', 'baseline');
    const baselineCommit = git('rev-parse', 'HEAD');

    await fs.writeFile(path.join(root, 'Mix.txt'), revisionOne);
    git('add', 'Mix.txt');
    git('commit', '-m', 'manual update one');
    await fs.writeFile(path.join(root, 'Mix.txt'), revisionTwo);
    git('add', 'Mix.txt');
    git('commit', '-m', 'manual update two');

    const result = await reconcileConfigHistory({ root, beforeSha: baselineCommit });
    assert.equal(result.revisions, 2);
    assert.equal(result.history.updateCount, 2);
    assert.equal(result.history.current.sha256, sha256(revisionTwo));
    assert.equal(result.history.archivedVersions.length, 2);
    const archived = new Map();
    for (const version of result.history.archivedVersions) {
      archived.set(version.version, await fs.readFile(path.join(root, version.archivePath), 'utf8'));
    }
    assert.equal(archived.get(0), baseline);
    assert.equal(archived.get(1), revisionOne);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});


test('telegram upload validates, renames, archives and increments once', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-upload-ok-'));
  try {
    const previous = `vless://old-id@old.example.com:443?security=tls#Old\n`;
    const raw = `vless://new-id@new.example.net:443?security=tls#Canada\nnot-a-config\n`;
    await fs.writeFile(path.join(root, 'Mix.txt'), previous);
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(createInitialHistory(previous))}\n`);
    const inbox = path.join(root, 'incoming', 'config-uploads');
    await fs.mkdir(inbox, { recursive: true });
    await fs.writeFile(path.join(inbox, 'upload_12345678_test.txt'), raw);
    const resultFile = path.join(root, 'results.json');
    const result = await processPendingTelegramUploads({ root, inbox, resultFile });
    assert.equal(result.updates, 1);
    assert.equal(result.results[0].status, 'success');
    assert.equal(result.results[0].update_count, 1);
    const active = await fs.readFile(path.join(root, 'Mix.txt'), 'utf8');
    assert.match(active, /SkyBit-0_20\d{2}-\d{2}-\d{2}_\d{2}-\d{2}/);
    assert.equal((active.match(/^vless:\/\//gm) || []).length, 1);
    const history = await loadConfigHistory(root, active);
    assert.equal(history.updateCount, 1);
    assert.equal(history.archivedVersions.length, 1);
    assert.equal(await fs.readFile(path.join(root, history.archivedVersions[0].archivePath), 'utf8'), previous);
    assert.deepEqual(await fs.readdir(inbox), []);
    // Re-fetch the same payload under the same upload id to simulate a workflow retry
    // after the Mix commit succeeded but before the Worker callback was acknowledged.
    await fs.writeFile(path.join(inbox, 'upload_12345678_test.txt'), raw);
    const retry = await processPendingTelegramUploads({ root, inbox, resultFile });
    assert.equal(retry.results[0].status, 'success');
    assert.equal(retry.results[0].update_count, 1);
    const retriedHistory = await loadConfigHistory(root, active);
    assert.equal(retriedHistory.updateCount, 1);
    assert.equal(retriedHistory.archivedVersions.length, 1);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('duplicate Telegram upload does not change active Mix or consume counter', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-upload-same-'));
  try {
    const active = 'vless://same-id@same.example.com:443?security=tls#Already-active\n';
    const renamed = 'vless://same-id@same.example.com:443?security=tls#Different-fragment\n';
    await fs.writeFile(path.join(root, 'Mix.txt'), active);
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(createInitialHistory(active))}\n`);
    const inbox = path.join(root, 'incoming', 'config-uploads');
    await fs.mkdir(inbox, { recursive: true });
    await fs.writeFile(path.join(inbox, 'upload_12345678_same.txt'), renamed);
    const result = await processPendingTelegramUploads({ root, inbox, resultFile: path.join(root, 'results.json') });
    assert.equal(result.unchanged, 1);
    assert.equal(result.results[0].status, 'unchanged');
    assert.equal(await fs.readFile(path.join(root, 'Mix.txt'), 'utf8'), active);
    const history = await loadConfigHistory(root, active);
    assert.equal(history.updateCount, 0);
    assert.equal(history.archivedVersions.length, 0);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('stale queued Telegram upload cannot replace a newer manual Mix revision', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-upload-superseded-'));
  try {
    const active = 'vless://manual@manual.example.com:443?security=tls#Newer-manual-version\n';
    const stale = 'vless://queued@queued.example.net:443?security=tls#Old-queued-version\n';
    await fs.writeFile(path.join(root, 'Mix.txt'), active);
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(createInitialHistory(active))}\n`);
    const inbox = path.join(root, 'incoming', 'config-uploads');
    await fs.mkdir(inbox, { recursive: true });
    const uploadId = 'upload_12345678_stale';
    await fs.writeFile(path.join(inbox, `${uploadId}.txt`), stale);
    const result = await processPendingTelegramUploads({
      root,
      inbox,
      resultFile: path.join(root, 'results.json'),
      mixLastModifiedAt: '2026-12-09T11:24:00.000Z',
      uploadMetadata: { uploads: [{ upload_id: uploadId, created_at: '2026-12-08T18:48:45.188Z' }] },
    });
    assert.equal(result.failed, 1);
    assert.equal(result.results[0].superseded, true);
    assert.equal(await fs.readFile(path.join(root, 'Mix.txt'), 'utf8'), active);
    const history = await loadConfigHistory(root, active);
    assert.equal(history.updateCount, 0);
    assert.equal(history.archivedVersions.length, 0);
    assert.deepEqual(await fs.readdir(inbox), []);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('queued Telegram upload without a trusted timestamp fails closed', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-upload-no-timestamp-'));
  try {
    const active = 'vless://manual@manual.example.com:443?security=tls#Newer-manual-version\n';
    const queued = 'vless://queued@queued.example.net:443?security=tls#Unverified-queue-item\n';
    await fs.writeFile(path.join(root, 'Mix.txt'), active);
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(createInitialHistory(active))}\n`);
    const inbox = path.join(root, 'incoming', 'config-uploads');
    await fs.mkdir(inbox, { recursive: true });
    const uploadId = 'upload_12345678_no_timestamp';
    await fs.writeFile(path.join(inbox, `${uploadId}.txt`), queued);
    const result = await processPendingTelegramUploads({
      root,
      inbox,
      resultFile: path.join(root, 'results.json'),
      mixLastModifiedAt: '2026-12-09T11:24:00.000Z',
      uploadMetadata: { uploads: [{ upload_id: uploadId }] },
    });
    assert.equal(result.failed, 1);
    assert.equal(result.results[0].superseded, true);
    assert.match(result.results[0].error_message, /timestamp/i);
    assert.equal(await fs.readFile(path.join(root, 'Mix.txt'), 'utf8'), active);
    const history = await loadConfigHistory(root, active);
    assert.equal(history.updateCount, 0);
    assert.deepEqual(await fs.readdir(inbox), []);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test('invalid Telegram upload preserves the last known-good Mix', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'v2sr-upload-invalid-'));
  try {
    const active = 'vless://known-id@known.example.com:443?security=tls#Known\n';
    await fs.writeFile(path.join(root, 'Mix.txt'), active);
    await fs.writeFile(path.join(root, 'config-history.json'), `${JSON.stringify(createInitialHistory(active))}\n`);
    const inbox = path.join(root, 'incoming', 'config-uploads');
    await fs.mkdir(inbox, { recursive: true });
    await fs.writeFile(path.join(inbox, 'upload_12345678_bad.txt'), 'this is not a proxy URI\n');
    const result = await processPendingTelegramUploads({ root, inbox, resultFile: path.join(root, 'results.json') });
    assert.equal(result.failed, 1);
    assert.equal(await fs.readFile(path.join(root, 'Mix.txt'), 'utf8'), active);
    const history = await loadConfigHistory(root, active);
    assert.equal(history.updateCount, 0);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
