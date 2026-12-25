// Kahlo-Duell – Offline-Speicher. Bei Updates V hochzählen.
const V = 'kduell-7';
const CORE = ['./', './index.html', './style.css?v=7', './app.js?v=7', './three.min.js', './welt.js?v=7', './fragen.json', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kduell-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then((x) => x || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
