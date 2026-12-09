const CACHE = 'v2ray-sub-pro-v9';
const CORE = [
  './', './index.html', './manifest.json', './sw.js',
  './assets/css/app.css', './assets/css/external-sources.css', './assets/css/config-history.css', './assets/css/guide-experience.css',
  './assets/js/app.js', './assets/js/theme-controller.js', './assets/js/external-sources.js', './assets/js/config-history.js', './assets/js/guide-experience.js', './assets/js/network-background.js', './assets/js/release-version.js',
  './assets/css/network-background.css', './assets/css/error-pages.css', './assets/js/error-page.js', './offline.html',
  './assets/brand/v2rayng.webp', './assets/brand/npv-tunnel.webp',
  './Pic/guide-art/android-secure.webp', './Pic/guide-art/desktop-suite.webp', './Pic/guide-art/apple-devices.webp',
  './Pic/guide-art/cross-platform.webp', './Pic/guide-art/network-lab.webp', './Pic/guide-art/profile-import.webp',
];
const DYNAMIC_JSON = new Set(['config-history.json', 'data/external-sources-status.json', 'data/external-processed.json']);
const DYNAMIC_TEXT = new Set(['Mix.txt', 'Irancell.txt', 'Mci.txt', 'External.txt']);
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const relative = url.pathname.replace(new URL(self.registration.scope).pathname, '').replace(/^\//, '');
  if (DYNAMIC_JSON.has(relative) || DYNAMIC_TEXT.has(relative)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(event.request, { cache: 'no-store' });
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(event.request, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        const isText = DYNAMIC_TEXT.has(relative);
        return new Response(isText ? 'Subscription temporarily unavailable\n' : '{}', {
          status: 503,
          headers: { 'content-type': isText ? 'text/plain; charset=utf-8' : 'application/json', 'cache-control': 'no-store' },
        });
      }
    })());
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
    return response;
  }).catch(async () => cached || (event.request.mode === 'navigate' ? (await caches.match('./offline.html')) || caches.match('./index.html') : caches.match('./index.html')))));
});
