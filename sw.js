// 737 Quiz service worker. Bump VERSION with every release.
const VERSION = '1.1.5';
const CACHE = 'q737-' + VERSION;
const FILES = ['./', './index.html', './quiz_data.json', './memory.json', './limits.json', './diffs.json', './manifest.webmanifest',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './favicon.png',
  './img/07c399a2e9.png', './img/0b908d12e9.png', './img/20a46f5f69.png', './img/30ab7ab4c9.png', './img/389e904ace.png', './img/3c04b53300.png', './img/62ec2ca63e.png', './img/6a263ed7c3.png', './img/7a81904d2b.png', './img/9f8fb02112.png', './img/b5d707e6eb.png', './img/c193b6d6e6.png', './img/c1c7f0bec1.png', './img/c5c36a81e1.png', './img/c6a3f1af32.png', './img/d327e23f45.png', './img/dd800c9bce.png', './img/e3b287ac77.png', './img/f64280050a.png', './img/fd590add1a.png', './img/notoc.png', './img/f255f4022f.png', './img/267ce464b1.png', './img/el_winheat.png', './img/el_hail.png', './img/el_lightning.png'];
const CORE = ['./', './index.html', './quiz_data.json'];
// Cache every file on its own: a single missing file must not stop the app from working offline.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(CORE.map(f => new Request(f, {cache: 'reload'})));
    await Promise.allSettled(FILES.filter(f => !CORE.includes(f)).map(f =>
      fetch(new Request(f, {cache: 'reload'})).then(r => { if (r.ok) return c.put(f, r); })));
  }));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
// Cache first (works offline); a new version is picked up when sw.js changes.
// Cache first (works offline); pages always fall back to the cached app.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const nav = e.request.mode === 'navigate';
  e.respondWith(caches.match(nav ? './index.html' : e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => nav ? caches.match('./') : Response.error())));
});
