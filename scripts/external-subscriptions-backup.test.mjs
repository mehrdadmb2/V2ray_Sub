import test from 'node:test';
import assert from 'node:assert/strict';
import { encryptExternalSources, decryptExternalSources } from './external-subscriptions-backup.mjs';

const key = 'test-backup-key-do-not-use-in-production-0123456789';
const sources = [
  { id: 'tg_12345678_abcdefghij', name: 'Private feed', url: 'https://feed.example.com/sub/secret-token?key=hidden', provider: 'Telegram', category: 'telegram', enabled: true },
  { id: 'tg_87654321_abcdefghij', name: 'Disabled feed', url: 'https://feed.example.com/disabled', enabled: false },
];

test('AES-256-GCM backup round-trips complete Telegram source records', async () => {
  const encrypted = await encryptExternalSources({ sources }, key);
  const serialized = JSON.stringify(encrypted);
  assert.equal(serialized.includes('secret-token'), false);
  assert.equal(serialized.includes('hidden'), false);
  assert.equal(encrypted.algorithm, 'AES-256-GCM');
  const decrypted = await decryptExternalSources(encrypted, key);
  assert.deepEqual(decrypted.sources, sources.map(source => ({
    id: source.id, name: source.name, url: new URL(source.url).toString(),
    provider: source.provider || 'Telegram', category: source.category || 'telegram',
    enabled: source.enabled !== false, createdAt: null,
  })).sort((a, b) => a.id.localeCompare(b.id)));
});

test('encrypted backup cannot be opened with a different key', async () => {
  const encrypted = await encryptExternalSources({ sources }, key);
  await assert.rejects(() => decryptExternalSources(encrypted, `${key}-wrong`), /Check EXTERNAL_SOURCES_BACKUP_KEY/);
});

test('backup refuses non-HTTPS and invalid Telegram source IDs', async () => {
  await assert.rejects(() => encryptExternalSources({ sources: [{ id: 'bad_id', name: 'Bad', url: 'http://example.com' }] }, key), /failed backup validation/);
});
