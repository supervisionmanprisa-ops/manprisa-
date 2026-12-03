// MANPRISA - modo sin red y actualización automática (generado; la versión cambia sola en cada actualización)
const CACHE = 'manprisa-9ca4494b8d';
const SHELL = [
 "./",
 "./icons/apple-touch-icon.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon-maskable-512.png",
 "./index.html",
 "./manifest.webmanifest",
 "./vendor/docx.js",
 "./vendor/fa/css/all.min.css",
 "./vendor/fa/webfonts/fa-regular-400.woff2",
 "./vendor/fa/webfonts/fa-solid-900.woff2",
 "./vendor/fonts/inter-400.woff",
 "./vendor/fonts/inter-500.woff",
 "./vendor/fonts/inter-600.woff",
 "./vendor/fonts/inter-700.woff",
 "./vendor/fonts/inter-800.woff",
 "./vendor/fonts/inter.css",
 "./vendor/tailwind.js"
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; })));
});
