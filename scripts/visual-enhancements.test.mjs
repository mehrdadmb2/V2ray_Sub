import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('visual enhancement assets are linked by the static site without a React build', async () => {
  const html = await read('index.html');
  const js = await read('assets/js/visual-enhancements.js');
  const css = await read('assets/css/visual-enhancements.css');

  assert.match(html, /assets\/css\/visual-enhancements\.css/);
  assert.match(html, /assets\/js\/visual-enhancements\.js/);
  assert.match(html, /id="configActivityRibbon"/);
  assert.match(html, /id="v2srHealthDial"/);
  assert.match(html, /id="v2srRelaySteps"/);
  assert.match(js, /v2ray:history-loaded/);
  assert.match(js, /v2ray:external-health/);
  assert.match(js, /v2ray:external-progress/);
  assert.match(css, /prefers-reduced-motion/);
  assert.doesNotMatch(js, /from\s+['"]react['"]|from\s+['"]motion\/react['"]|from\s+['"]ogl['"]/);
});

test('new UI identifiers are unique and their event producers remain wired', async () => {
  const html = await read('index.html');
  const history = await read('assets/js/config-history.js');
  const external = await read('assets/js/external-sources.js');
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);

  assert.deepEqual([...new Set(duplicateIds)], [], 'HTML id attributes must remain unique');
  assert.match(history, /v2ray:history-loaded/);
  assert.match(external, /v2ray:external-health/);
  assert.match(external, /v2ray:external-progress/);
});
