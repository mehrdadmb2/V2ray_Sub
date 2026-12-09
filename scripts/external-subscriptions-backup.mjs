#!/usr/bin/env node
/**
 * Encrypt/decrypt the Telegram-managed external subscription inventory.
 * The repository copy is safe to commit to a public repository: URLs are AES-256-GCM encrypted.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BACKUP_PATH = path.join(ROOT, 'data', 'external-telegram-sources.enc.json');
const KEY_ENV = 'EXTERNAL_SOURCES_BACKUP_KEY';
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function requireKey(value = process.env[KEY_ENV]) {
  const key = String(value || '').trim();
  if (key.length < 32) throw new Error(`${KEY_ENV} must be configured with at least 32 characters.`);
  return key;
}

function normalizeSources(sources) {
  if (!Array.isArray(sources)) throw new Error('External source payload must contain a sources array.');
  const seen = new Set();
  return sources.map((source) => {
    if (!source || typeof source !== 'object') throw new Error('Invalid source record in backup payload.');
    const id = String(source.id || '').trim();
    const name = String(source.name || id).replace(/[\r\n\t|]/g, ' ').trim().slice(0, 80);
    const rawUrl = String(source.url || '').trim();
    let parsed;
    try { parsed = new URL(rawUrl); } catch { throw new Error(`Source ${id || '(unknown)'} has an invalid URL.`); }
    if (!/^tg_[a-zA-Z0-9_-]{8,100}$/.test(id) || !name || parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      throw new Error(`Source ${id || '(unknown)'} failed backup validation.`);
    }
    if (seen.has(id)) throw new Error(`Duplicate source ID in backup: ${id}`);
    seen.add(id);
    return {
      id, name, url: parsed.toString(), provider: String(source.provider || 'Telegram').slice(0, 80),
      category: String(source.category || 'telegram').slice(0, 40),
      enabled: source.enabled !== false && source.enabled !== 0 && source.enabled !== '0',
      createdAt: source.createdAt || source.created_at || null,
    };
  }).sort((a, b) => a.id.localeCompare(b.id));
}

async function importAesKey(passphrase) {
  const digest = await webcrypto.subtle.digest('SHA-256', encoder.encode(requireKey(passphrase)));
  return webcrypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptExternalSources(payload, passphrase = process.env[KEY_ENV]) {
  const sources = normalizeSources(payload?.sources);
  const generatedAt = new Date().toISOString();
  const plain = encoder.encode(JSON.stringify({ schemaVersion: 1, generatedAt, sources }));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const key = await importAesKey(passphrase);
  const cipher = new Uint8Array(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  return {
    schemaVersion: 1,
    algorithm: 'AES-256-GCM',
    generatedAt,
    sourceCount: sources.length,
    iv: Buffer.from(iv).toString('base64'),
    ciphertext: Buffer.from(cipher).toString('base64'),
  };
}

export async function decryptExternalSources(envelope, passphrase = process.env[KEY_ENV]) {
  if (!envelope || envelope.schemaVersion !== 1 || envelope.algorithm !== 'AES-256-GCM'
      || typeof envelope.iv !== 'string' || typeof envelope.ciphertext !== 'string') {
    throw new Error('Encrypted external source backup has an unsupported or invalid format.');
  }
  const iv = Buffer.from(envelope.iv, 'base64');
  const cipher = Buffer.from(envelope.ciphertext, 'base64');
  if (iv.length !== 12 || cipher.length < 17) throw new Error('Encrypted external source backup is truncated.');
  const key = await importAesKey(passphrase);
  let plain;
  try { plain = await webcrypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher); }
  catch { throw new Error('Could not decrypt the repository backup. Check EXTERNAL_SOURCES_BACKUP_KEY.'); }
  let payload;
  try { payload = JSON.parse(decoder.decode(plain)); }
  catch { throw new Error('Decrypted repository backup is not valid UTF-8 JSON.'); }
  if (payload?.schemaVersion !== 1) throw new Error('Decrypted repository backup schema is not supported.');
  return { schemaVersion: 1, generatedAt: payload.generatedAt || envelope.generatedAt || null, sources: normalizeSources(payload.sources) };
}

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, 'utf8'));
}

async function main() {
  const command = process.argv[2];
  const backupPath = path.resolve(process.env.EXTERNAL_SOURCES_BACKUP_FILE || BACKUP_PATH);
  const payloadPath = path.resolve(process.env.EXTERNAL_DYNAMIC_SOURCES_PATH || path.join(process.env.RUNNER_TEMP || ROOT, 'external-dynamic-sources.json'));

  if (command === 'decrypt') {
    const envelope = await readJson(backupPath);
    const payload = await decryptExternalSources(envelope);
    await fs.mkdir(path.dirname(payloadPath), { recursive: true });
    await fs.writeFile(payloadPath, `${JSON.stringify(payload, null, 2)}\n`, { mode: 0o600 });
    console.log(`Decrypted encrypted repository backup: ${payload.sources.length} Telegram-managed source(s).`);
    return;
  }

  if (command === 'encrypt') {
    const payload = await readJson(payloadPath);
    const normalized = { schemaVersion: 1, sources: normalizeSources(payload?.sources) };
    try {
      const current = await decryptExternalSources(await readJson(backupPath));
      if (JSON.stringify(current.sources) === JSON.stringify(normalized.sources)) {
        console.log('Encrypted repository backup is already current; no rewrite needed.');
        return;
      }
    } catch (error) {
      if (error?.code !== 'ENOENT') console.warn(`Existing backup will be replaced after validation: ${error.message}`);
    }
    const encrypted = await encryptExternalSources(normalized);
    await fs.mkdir(path.dirname(backupPath), { recursive: true });
    const temp = `${backupPath}.tmp`;
    await fs.writeFile(temp, `${JSON.stringify(encrypted, null, 2)}\n`, { mode: 0o600 });
    await fs.rename(temp, backupPath);
    console.log(`Encrypted repository backup updated: ${normalized.sources.length} Telegram-managed source(s).`);
    return;
  }

  throw new Error('Usage: node scripts/external-subscriptions-backup.mjs <encrypt|decrypt>');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
