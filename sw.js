// MSP Vocalist offline cache. Bump VERSION whenever you push a new index.html.
const VERSION = 'vocalist-v16';
const CORE = ['./', 'index.html', 'songs.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png', 'icons/icon-maskable-512.png', 'brand/msp-logo.png', 'audio-worklet.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Keep the shared AI engine (msp-stems-*) and only drop old copies of this app.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vocalist-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Google Fonts: keep a copy so the app looks right offline.
  if (url.origin !== location.origin) {
    if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(cacheFirst(req));
    return;
  }
  // AI vocal remover engine (shared with MSP Musician): served from the copy the Vocal Remover tab saved.
  if (url.pathname.includes('/msp-musician/stems/')) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
    return;
  }
  // PDF and scan readers for lyric import (shared with MSP Musician): saved after first use.
  if (url.pathname.startsWith('/msp-musician/lib/') || url.pathname.startsWith('/msp-musician/ocr/')) {
    e.respondWith(cacheFirst(req));
    return;
  }
  if (!url.pathname.startsWith('/msp-vocalist/')) return;
  // The page and the lyrics library: network first so updates arrive, saved copy when offline.
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('index.html') || url.pathname.endsWith('songs.json')) {
    e.respondWith(networkFirst(req));
    return;
  }
  e.respondWith(cacheFirst(req));
});
async function networkFirst(req) {
  const c = await caches.open(VERSION);
  try {
    const res = await fetch(req, { cache: 'no-cache' });
    if (res.ok) c.put(req, res.clone());
    return res;
  } catch (err) {
    return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await c.match('index.html') : Response.error());
  }
}
async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') c.put(req, res.clone());
  return res;
}
