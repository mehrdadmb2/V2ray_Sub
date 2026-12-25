(() => {
  'use strict';
  const manifestUrl = new URL('./config-history.json', document.baseURI).href;
  const repoBase = 'https://github.com/mehrdadmb2/V2ray_Sub';
  const $ = id => document.getElementById(id);
  const number = value => new Intl.NumberFormat('fa-IR').format(Number(value || 0));
  const bytes = value => {
    const n = Number(value || 0);
    if (!n) return '۰ B';
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1);
    return `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(n / (1024 ** index))} ${units[index]}`;
  };
  const date = value => {
    if (!value) return 'ثبت نشده';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return 'نامشخص';
    return new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', dateStyle: 'medium', timeStyle: 'short' }).format(parsed);
  };
  function status(message, type = '') {
    const el = $('configHistoryStatus');
    if (!el) return;
    el.className = `config-history-status${type ? ` is-${type}` : ''}`;
    el.textContent = message;
  }
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function renderArchive(items) {
    const list = $('configHistoryList');
    if (!list) return;
    list.replaceChildren();
    const archive = Array.isArray(items) ? items : [];
    $('configArchiveCount').textContent = `${number(archive.length)} نسخه`;
    if (!archive.length) {
      list.append(make('div', 'config-history-empty', 'هنوز نسخهٔ قبلی آرشیو نشده است. اولین جایگزینی واقعی Mix.txt این فهرست را ایجاد می‌کند.'));
      return;
    }
    for (const item of archive.slice(0, 6)) {
      const row = make('div', 'config-history-item');
      row.append(make('span', 'config-history-version', `v${Number(item.version || 0)}`));
      const meta = make('div', 'config-history-meta');
      meta.append(make('strong', '', `${number(item.configCount || 0)} کانفیگ · ${date(item.archivedAt || item.updatedAt)}`));
      meta.append(make('small', '', `${item.source || 'source unknown'} · SHA ${String(item.sha256 || '').slice(0, 12)}…`));
      row.append(meta);
      if (item.archivePath) {
        const link = make('a', '', 'دریافت نسخه');
        link.href = `${repoBase}/blob/main/${String(item.archivePath).split('/').map(encodeURIComponent).join('/')}`;
        link.target = '_blank';
        link.rel = 'noopener';
        const icon = make('i', 'fas fa-download');
        icon.setAttribute('aria-hidden', 'true');
        link.prepend(icon);
        row.append(link);
      }
      list.append(row);
    }
  }
  async function readLiveMixMetrics() {
    const response = await fetch(new URL('./Mix.txt', document.baseURI), {
      cache: 'no-store',
      headers: { accept: 'text/plain' },
    });
    if (!response.ok) throw new Error(`Mix.txt HTTP ${response.status}`);
    const text = (await response.text()).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trimEnd();
    const normalized = text ? `${text}\n` : '';
    const configPattern = /^(?:vless|vmess|trojan|ss|ssr|socks5?|http|hysteria2?|tuic|wireguard):\/\//i;
    const configCount = normalized.split('\n').filter(line => configPattern.test(line.trim())).length;
    let sha256 = null;
    if (globalThis.crypto?.subtle) {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
      sha256 = [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    }
    return { configCount, bytes: new TextEncoder().encode(normalized).byteLength, sha256 };
  }

  async function load() {
    status('در حال دریافت تاریخچه و تطبیق با Mix.txt…');
    try {
      const response = await fetch(manifestUrl, { cache: 'no-store', headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data || !data.current || !Array.isArray(data.archivedVersions)) throw new Error('Invalid config history manifest');
      const current = data.current;
      let live = null;
      try { live = await readLiveMixMetrics(); } catch (error) { console.warn('V2ray_Sub live Mix verification:', error); }
      const displayCount = live ? live.configCount : Number(current.configCount || 0);
      $('configUpdateCount').textContent = number(data.updateCount || 0);
      $('configCurrentVersion').textContent = `v${Number(current.version || 0)}`;
      $('configActiveCount').textContent = number(displayCount);
      $('configCurrentBytes').textContent = bytes(live ? live.bytes : current.bytes || 0);
      $('configLastUpdated').textContent = `آخرین تغییر: ${date(current.updatedAt || data.lastUpdatedAt)}`;
      renderArchive(data.archivedVersions);
      const activityPoints = [
        ...(Array.isArray(data.archivedVersions) ? data.archivedVersions : [])
          .filter(item => Number.isFinite(Number(item.version)))
          .map(item => ({
            version: Number(item.version),
            count: Number(item.configCount || 0),
            updatedAt: item.updatedAt || item.archivedAt || null,
            source: item.source || '—'
          })),
        {
          version: Number(current.version || 0),
          count: displayCount,
          updatedAt: current.updatedAt || data.lastUpdatedAt || null,
          source: current.source || 'current'
        }
      ].sort((a, b) => a.version - b.version);
      window.dispatchEvent(new CustomEvent('v2ray:history-loaded', {
        detail: { points: activityPoints, currentVersion: Number(current.version || 0) }
      }));
      const countMismatch = live && displayCount !== Number(current.configCount || 0);
      const hashMismatch = live?.sha256 && current.sha256 && live.sha256 !== current.sha256;
      if (countMismatch || hashMismatch) {
        const parts = [];
        if (countMismatch) parts.push(`شمارنده تاریخچه ${number(current.configCount)} / فایل فعال ${number(displayCount)}`);
        if (hashMismatch) parts.push('SHA-256 فایل فعال با تاریخچه یکسان نیست');
        status(`عدم تطبیق داده: ${parts.join(' · ')}؛ عدد نمایش‌داده‌شده از Mix.txt خوانده شده است.`, 'error');
      } else {
        status(`همگام با فایل فعال · SHA ${String(current.sha256 || '').slice(0, 10)}…`, 'ok');
      }
    } catch (error) {
      status('تاریخچه فعلاً در دسترس نیست؛ لینک اشتراک اصلی همچنان فعال است.', 'error');
      $('configHistoryList')?.replaceChildren(make('div', 'config-history-empty', String(error?.message || error)));
      console.warn('V2ray_Sub config history:', error);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load, { once: true });
  else load();
  window.addEventListener('online', load, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
