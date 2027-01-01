/* Offline support and a fast start. The app's own files are shown from the copy saved on this device straight away,
   and a fresh copy is fetched in the background; when the page has changed, the open app is told so it can offer a
   reload. Market data, Bank of Canada and Google requests are never cached here. Build 20270101040915. */
const CACHE = 'mfp-20270101040915';
const FILES = ['./', './index.html', './config.js', './xlsx.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(u => fetch(u, { cache: 'reload' }).then(r => (r.ok ? c.put(u, r) : null))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const tell = msg => self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage(msg)));
const isPage = u => /\/(index\.html)?$/.test(u.pathname);
// fetch a fresh copy, keep it, and say so when the page itself is different from the saved one
async function refresh(req, cache, cached) {
  const u = new URL(req.url);
  const r = await fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' });
  if (!r || !r.ok) return r;
  let changed = false;
  if (cached && isPage(u)) { try { const [a, b] = await Promise.all([cached.clone().text(), r.clone().text()]); changed = a !== b; } catch (e) { changed = false; } }
  await cache.put(req, r.clone());
  if (changed) tell({ mfp: 'update' });
  return r;
}
// the open page asks whether the saved copy is newer than the one it is showing (its own message may have come too early)
self.addEventListener('message', e => {
  const d = e.data;
  if (!d || d.mfp !== 'hello' || !d.build || !e.source) return;
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      const u = new URL(e.source.url); u.hash = '';
      const r = (await cache.match(u.href, { ignoreSearch: true })) || (await cache.match('./index.html'));
      if (!r) return;
      const m = /window\.MFP_BUILD = '(\d{14})'/.exec(await r.text());
      if (m && m[1] > String(d.build)) e.source.postMessage({ mfp: 'update' });
    } catch (err) { /* nothing to report */ }
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = refresh(e.request, cache, cached).catch(() => null);
    if (cached) { e.waitUntil(fresh); return cached; }
    return (await fresh) || (await cache.match('./index.html')) || Response.error();
  })());
});
