(() => {
  'use strict';
  const badge = document.getElementById('projectVersionBadge');
  if (!badge) return;
  const fallback = badge.textContent.trim() || 'v5.5';
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6500);
  fetch('https://api.github.com/repos/mehrdadmb2/V2ray_Sub/releases/latest', {
    headers: { Accept: 'application/vnd.github+json' },
    cache: 'force-cache',
    signal: controller.signal,
  }).then(response => {
    if (!response.ok) throw new Error(`Release API HTTP ${response.status}`);
    return response.json();
  }).then(release => {
    const tag = String(release?.tag_name || '').trim();
    if (!/^v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/i.test(tag)) return;
    const version = tag.startsWith('v') ? tag : `v${tag}`;
    badge.textContent = version;
    badge.title = `آخرین انتشار خودکار · ${release.published_at ? new Date(release.published_at).toLocaleDateString('fa-IR') : version}`;
    badge.setAttribute('aria-label', badge.title);
  }).catch(() => {
    badge.textContent = fallback;
  }).finally(() => window.clearTimeout(timer));
})();
