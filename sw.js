// 737 Quiz service worker. Bump VERSION with every release.
const VERSION = '1.1.6';
const CACHE = 'q737-' + VERSION;
const FILES = ['./', './index.html', './quiz_data.json', './memory.json', './limits.json', './diffs.json', './manifest.webmanifest',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './favicon.png',
  './07c399a2e9.png', './0b908d12e9.png', './20a46f5f69.png', './30ab7ab4c9.png', './389e904ace.png', './3c04b53300.png', './62ec2ca63e.png', './6a263ed7c3.png', './7a81904d2b.png', './9f8fb02112.png', './b5d707e6eb.png', './c193b6d6e6.png', './c1c7f0bec1.png', './c5c36a81e1.png', './c6a3f1af32.png', './d327e23f45.png', './dd800c9bce.png', './e3b287ac77.png', './f64280050a.png', './fd590add1a.png', './notoc.png', './f255f4022f.png', './267ce464b1.png', './el_winheat.png', './el_hail.png', './el_lightning.png'];
const CORE = ['./', './index.html', './quiz_data.json'];
// Cache every file on its own: a single missing file must not stop the app from working offline.
self.addEventListener('install', e => {
  self.skipWaiting();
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
// Cache first (works offline); pages always fall back to the cached app.
const fresh = r => r && r.redirected ? r.blob().then(b => new Response(b, {headers: r.headers})) : r;
const offlinePage = () => new Response('<!doctype html><meta name="viewport" content="width=device-width"><body style="font:16px sans-serif;padding:24px;background:#0e1e3a;color:#fff"><h2>737 Quiz</h2><p>The app is not stored on this device yet. Open it once with a connection, then it works offline.</p>', {headers: {'Content-Type': 'text/html'}});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', {ignoreSearch: true}).then(r => r || caches.match('./', {ignoreSearch: true}))
      .then(r => r ? fresh(r) : fetch(e.request).catch(offlinePage)));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })).catch(() => Response.error()));
});
