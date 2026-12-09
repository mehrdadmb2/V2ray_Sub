#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { configCount, normalizeConfigText, sha256 } from './config-history.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const strictHistory = process.argv.includes('--strict-history') || process.env.VALIDATE_HISTORY_STRICT === 'true';
const errors = [];
const warnings = [];

async function readJson(relative) {
  try { return JSON.parse(await fs.readFile(path.join(ROOT, relative), 'utf8')); }
  catch (error) {
    errors.push(`${relative}: ${error.message}`);
    return null;
  }
}

function check(condition, message) {
  if (!condition) errors.push(message);
}

function warn(condition, message) {
  if (!condition) warnings.push(message);
}

const mixPath = path.join(ROOT, 'Mix.txt');
let mixText = '';
try { mixText = normalizeConfigText(await fs.readFile(mixPath, 'utf8')); }
catch (error) { errors.push(`Mix.txt: ${error.message}`); }

const liveCount = configCount(mixText);
const liveHash = sha256(mixText);
const liveBytes = Buffer.byteLength(mixText, 'utf8');
check(liveCount > 0, 'Mix.txt must contain at least one supported configuration URI.');

const history = await readJson('config-history.json');
if (history) {
  check(history.schemaVersion === 1, 'config-history.json schemaVersion must be 1.');
  check(history.current && Array.isArray(history.archivedVersions), 'config-history.json must contain current and archivedVersions.');
  if (history.current) {
    const manifestMatches = String(history.current.sha256 || '').toLowerCase() === liveHash
      && Number(history.current.configCount) === liveCount
      && Number(history.current.bytes) === liveBytes;
    if (strictHistory) check(manifestMatches, `Active Mix.txt and config-history.json differ (live: ${liveCount} configs / ${liveHash.slice(0, 12)}; manifest: ${history.current.configCount} configs / ${String(history.current.sha256 || '').slice(0, 12)}).`);
    else warn(manifestMatches, `config-history.json is awaiting reconciliation with the current Mix.txt (${liveCount} live configs).`);
  }

  for (const [index, item] of (history.archivedVersions || []).entries()) {
    if (!item?.archivePath) continue;
    const archivePath = String(item.archivePath);
    const resolved = path.resolve(ROOT, archivePath);
    check(resolved.startsWith(`${path.resolve(ROOT)}${path.sep}`), `Archived version ${index} contains an unsafe archive path.`);
    if (!resolved.startsWith(`${path.resolve(ROOT)}${path.sep}`)) continue;
    try {
      const archivedText = normalizeConfigText(await fs.readFile(resolved, 'utf8'));
      check(sha256(archivedText) === String(item.sha256 || '').toLowerCase(), `Archive hash mismatch: ${archivePath}`);
      check(configCount(archivedText) === Number(item.configCount), `Archive config count mismatch: ${archivePath}`);
    } catch (error) {
      errors.push(`Archive ${archivePath}: ${error.message}`);
    }
  }
}

const packageJson = await readJson('telegram-bot/package.json');
const workerText = await fs.readFile(path.join(ROOT, 'telegram-bot/src/index.js'), 'utf8').catch(error => {
  errors.push(`telegram-bot/src/index.js: ${error.message}`);
  return '';
});
if (packageJson) {
  const workerVersion = workerText.match(/\bversion:\s*'([^']+)'/)?.[1];
  check(Boolean(workerVersion), 'Cloudflare Worker must expose an APP.version string.');
  check(workerVersion === packageJson.version, `Worker version (${workerVersion}) and package version (${packageJson.version}) must match.`);
}

for (const relative of [
  'manifest.json',
  'data/external-sources.json',
  'data/external-sources-status.json',
  'data/external-processed.json',
  'data/external-raw-index.json',
]) {
  await readJson(relative);
}

const workflowDir = path.join(ROOT, '.github/workflows');
const workflowNames = (await fs.readdir(workflowDir)).filter(name => name.endsWith('.yml') || name.endsWith('.yaml'));
check(workflowNames.length >= 5, 'Expected the project workflows to remain present.');
for (const name of workflowNames) {
  const content = await fs.readFile(path.join(workflowDir, name), 'utf8');
  const lines = content.split(/\r?\n/);
  check(!content.includes('${{ runner.'), `${name} must use RUNNER_TEMP inside the shell step instead of runner context expressions.`);
  for (let i = 0; i < lines.length; i += 1) {
    if (/^    env:\s*$/.test(lines[i])) {
      const blockIndent = lines[i].match(/^ */)[0].length;
      for (let j = i + 1; j < lines.length; j += 1) {
        const currentIndent = lines[j].match(/^ */)[0].length;
        if (lines[j].trim() && currentIndent <= blockIndent) break;
        if (/\$\{\{\s*runner\./.test(lines[j])) {
          errors.push(`${name}:${j + 1}: runner context is not allowed in job-level env; move it into an individual step env.`);
        }
      }
    }
  }
}

const configWorkflow = await fs.readFile(path.join(workflowDir, 'config-history.yml'), 'utf8');
const externalWorkflow = await fs.readFile(path.join(workflowDir, 'external-sources-check.yml'), 'utf8');
const renamerWorkflow = await fs.readFile(path.join(workflowDir, 'external-renamer.yml'), 'utf8');
const qualityWorkflow = await fs.readFile(path.join(workflowDir, 'project-quality.yml'), 'utf8');
const releaseWorkflow = await fs.readFile(path.join(workflowDir, 'automatic-release.yml'), 'utf8');
for (const [name, text] of [['config-history.yml', configWorkflow], ['external-sources-check.yml', externalWorkflow], ['external-renamer.yml', renamerWorkflow]]) {
  check(text.includes('group: v2ray-sub-main-writes'), `${name} must use the shared main-branch writer concurrency group.`);
}
check(configWorkflow.includes("github.event.client_payload.upload_id || github.event.inputs.upload_id"), 'Config workflow must support single-upload dispatch and manual recovery.');
check(configWorkflow.includes('MIX_LAST_MODIFIED_AT'), 'Config workflow must reject stale queue items against active Mix commit time.');
check(externalWorkflow.includes('data/external-telegram-sources.enc.json'), 'External workflow must load/track the encrypted Telegram subscription backup.');
check(externalWorkflow.includes("github.event.inputs.reconcile_d1 == 'true'"), 'External workflow must retain its explicit D1 recovery input.');
check(configWorkflow.includes("- cron: '*/15 * * * *'"), 'Config workflow must retain the 15-minute durable queue recovery sweep.');
check(qualityWorkflow.includes('  push:\n    branches: [main]'), 'Project Quality Gate must run for every push to main.');
check(releaseWorkflow.includes('workflows: [\"Project Quality Gate\"]'), 'Automatic Release must wait for Project Quality Gate.');
check(releaseWorkflow.includes("github.event.workflow_run.conclusion == 'success'"), 'Automatic Release must not publish a failed main workflow run.');
check(releaseWorkflow.includes('RELEASE_TARGET_SHA'), 'Automatic Release must target the exact commit that passed the quality gate.');

console.log(`Mix.txt: ${liveCount} valid config URI(s), ${liveBytes} bytes, SHA-256 ${liveHash}`);
if (history?.current) console.log(`Config history: v${history.current.version}, update counter ${history.updateCount}, ${history.archivedVersions.length} archived version(s).`);
for (const warning of warnings) console.warn(`WARNING: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);
if (errors.length) process.exitCode = 1;
else console.log(`Project validation passed (${workflowNames.length} GitHub Actions workflow file(s)).`);
