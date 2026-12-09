import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { extractCandidates, parseConfigUri } from './fetch-external-sources.mjs';
import { processExternalText } from './process-external-subscriptions.mjs';
import { loadConfigHistory, normalizeConfigText, registerConfigRevision, sha256 } from './config-history.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INBOX = path.join(ROOT, 'incoming', 'config-uploads');
const RESULT_FILE = process.env.CONFIG_UPLOAD_RESULTS_PATH || path.join(ROOT, 'config-upload-results.tmp.json');
const MAX_UPLOAD_BYTES = Number(process.env.CONFIG_UPLOAD_MAX_BYTES || 2_000_000);

function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  return `{${Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
}

function logicalIdentity(line) {
  const value = String(line || '').trim();
  const protocol = (value.match(/^([a-z][a-z0-9+.-]*):\/\//i)?.[1] || '').toLowerCase();
  if (protocol === 'vmess') {
    try {
      let payload = value.slice('vmess://'.length).split('#')[0].replace(/-/g, '+').replace(/_/g, '/');
      payload += '='.repeat((4 - (payload.length % 4)) % 4);
      const config = JSON.parse(Buffer.from(payload, 'base64').toString('utf8'));
      delete config.ps;
      delete config.remarks;
      delete config.remark;
      return `vmess://${stableStringify(config)}`;
    } catch {
      return value.split('#')[0];
    }
  }
  return value.split('#')[0];
}

export function logicalConfigDigest(text) {
  const candidates = extractCandidates(String(text || ''));
  const identities = [...new Set(candidates.filter(line => parseConfigUri(line)).map(logicalIdentity))].sort();
  return createHash('sha256').update(identities.join('\n'), 'utf8').digest('hex');
}


async function processOne(fileName, currentText, results, root = ROOT, inbox = INBOX, { uploadMeta = {}, mixLastModifiedAt = '' } = {}) {
  const uploadId = fileName.replace(/\.txt$/i, '');
  const fullPath = path.join(inbox, fileName);
  try {
    const stat = await fs.stat(fullPath);
    if (stat.size > MAX_UPLOAD_BYTES) throw new Error(`فایل از محدودیت ${MAX_UPLOAD_BYTES} بایت بزرگ‌تر است.`);
    const raw = await fs.readFile(fullPath, 'utf8');
    if (raw.includes('\u0000')) throw new Error('فایل ورودی شامل دادهٔ باینری است و متن UTF-8 معتبر نیست.');

    const history = await loadConfigHistory(root, currentText);
    const alreadyPublished = [history.current, ...(history.archivedVersions || [])].find(item => item?.uploadId === uploadId);
    if (alreadyPublished) {
      await fs.rm(fullPath, { force: true });
      results.push({
        upload_id: uploadId, status: 'success', config_count: Number(alreadyPublished.configCount || 0),
        duplicate_count: Number(alreadyPublished.duplicateCount || 0), invalid_count: Number(alreadyPublished.invalidCount || 0),
        output_sha256: alreadyPublished.sha256, version: Number(alreadyPublished.version || 0),
        update_count: Number(history.updateCount || 0), archive_path: alreadyPublished.previousArchivePath || null,
        message: 'This Telegram upload was already committed by a previous Action attempt; recovered its existing revision without incrementing the counter again.',
      });
      return currentText;
    }

    // A delayed repository_dispatch or a scheduled queue sweep must never roll back a
    // newer Mix.txt that was pushed after this upload entered D1. Reject that stale
    // payload before it can replace the active feed.
    const uploadedAt = Date.parse(String(uploadMeta.created_at || ''));
    const activeMixAt = Date.parse(String(mixLastModifiedAt || ''));
    if (Number.isFinite(activeMixAt) && !Number.isFinite(uploadedAt)) {
      await fs.rm(fullPath, { force: true });
      results.push({
        upload_id: uploadId,
        status: 'failed',
        superseded: true,
        error_message: 'زمان ثبت این آپلود از صف Worker دریافت نشد؛ برای جلوگیری از بازنویسی احتمالی Mix.txt جدید، آپلود بدون timestamp رد شد.',
      });
      return currentText;
    }
    if (Number.isFinite(uploadedAt) && Number.isFinite(activeMixAt) && uploadedAt <= activeMixAt) {
      await fs.rm(fullPath, { force: true });
      results.push({
        upload_id: uploadId,
        status: 'failed',
        superseded: true,
        error_message: `این آپلود در ${String(uploadMeta.created_at)} ثبت شده و از آخرین تغییر Mix.txt در ${String(mixLastModifiedAt)} قدیمی‌تر است؛ برای جلوگیری از بازنویسی نسخه جدید، نادیده گرفته شد.`,
      });
      return currentText;
    }

    const candidates = extractCandidates(raw);
    const valid = candidates.filter(line => parseConfigUri(line));
    if (!valid.length) throw new Error('هیچ URI معتبر و پشتیبانی‌شده‌ای در فایل پیدا نشد. فایل Mix.txt قبلی دست‌نخورده باقی ماند.');

    const generatedAt = new Date();
    const renamed = processExternalText(raw, { configs: [] }, new Map(), generatedAt);
    if (!renamed.text.trim() || !renamed.stats.processedCount) throw new Error('پردازش ناموفق بود؛ خروجی معتبر تولید نشد.');

    const nextText = normalizeConfigText(renamed.text);
    const previousDigest = logicalConfigDigest(currentText);
    const nextDigest = logicalConfigDigest(nextText);
    if (previousDigest === nextDigest) {
      await fs.rm(fullPath, { force: true });
      results.push({
        upload_id: uploadId, status: 'unchanged', config_count: renamed.stats.processedCount,
        duplicate_count: renamed.stats.duplicateCount, invalid_count: renamed.stats.invalidCount,
        input_bytes: stat.size, output_sha256: sha256(nextText),
        message: 'The uploaded set contains the same logical configurations as the active Mix.txt; the update counter was not increased.',
      });
      return currentText;
    }

    const registration = await registerConfigRevision({
      root,
      previousText: currentText,
      newText: nextText,
      source: 'telegram-upload',
      uploadedBy: 'Telegram administrator',
      now: generatedAt,
      stats: {
        configCount: renamed.stats.processedCount,
        uploadId,
        inputSha256: sha256(raw),
        duplicateCount: renamed.stats.duplicateCount,
        invalidCount: renamed.stats.invalidCount,
        logicalSha256: nextDigest,
      },
    });
    await fs.rm(fullPath, { force: true });
    results.push({
      upload_id: uploadId, status: 'success', config_count: renamed.stats.processedCount,
      duplicate_count: renamed.stats.duplicateCount, invalid_count: renamed.stats.invalidCount,
      input_bytes: stat.size, output_sha256: registration.sha256,
      version: registration.version, update_count: registration.updateCount,
      archive_path: registration.archivePath, message: 'Configuration set was validated, renamed and published.',
    });
    return nextText;
  } catch (error) {
    await fs.rm(fullPath, { force: true }).catch(() => {});
    results.push({ upload_id: uploadId, status: 'failed', error_message: String(error?.message || error).slice(0, 500) });
    return currentText;
  }
}

export async function processPendingTelegramUploads({
  root = ROOT,
  inbox = path.join(root, 'incoming', 'config-uploads'),
  resultFile = RESULT_FILE,
  metadataPath = process.env.CONFIG_UPLOAD_METADATA_PATH || '',
  mixLastModifiedAt = process.env.MIX_LAST_MODIFIED_AT || '',
  uploadMetadata = null,
} = {}) {
  await fs.mkdir(inbox, { recursive: true });
  const uploads = (await fs.readdir(inbox)).filter(name => /^[a-zA-Z0-9_-]{8,100}\.txt$/i.test(name)).sort();
  let currentText = normalizeConfigText(await fs.readFile(path.join(root, 'Mix.txt'), 'utf8'));
  const initialDigest = logicalConfigDigest(currentText);
  const results = [];
  let metadata = uploadMetadata;
  if (!metadata && metadataPath) {
    try { metadata = JSON.parse(await fs.readFile(metadataPath, 'utf8')); }
    catch (error) {
      if (error?.code !== 'ENOENT') throw new Error(`Could not read Telegram upload metadata: ${error.message}`);
    }
  }
  const byId = new Map((Array.isArray(metadata?.uploads) ? metadata.uploads : []).map(item => [String(item.upload_id || ''), item]));

  for (const fileName of uploads) {
    const uploadId = fileName.replace(/\.txt$/i, '');
    currentText = await processOne(fileName, currentText, results, root, inbox, {
      uploadMeta: byId.get(uploadId) || {},
      mixLastModifiedAt,
    });
  }

  if (currentText && logicalConfigDigest(currentText) !== initialDigest) {
    await fs.writeFile(path.join(root, 'Mix.txt'), currentText, 'utf8');
  }
  await fs.mkdir(path.dirname(resultFile), { recursive: true });
  await fs.writeFile(resultFile, `${JSON.stringify(results, null, 2)}\n`, 'utf8');
  const summary = {
    uploadsFound: uploads.length,
    updates: results.filter(item => item.status === 'success').length,
    unchanged: results.filter(item => item.status === 'unchanged').length,
    failed: results.filter(item => item.status === 'failed').length,
    resultsFile: resultFile,
  };
  console.log(JSON.stringify(summary));
  return { ...summary, results };
}

if (process.argv[1] && new URL(`file://${path.resolve(process.argv[1])}`).href === import.meta.url) {
  await processPendingTelegramUploads();
}
