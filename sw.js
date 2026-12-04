// MANPRISA - modo sin red y actualización automática (generado; cambia en cada versión)
const CACHE = 'manprisa-2.7.13';
const SHELL = [
 "./",
 "./icons/apple-touch-icon.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/icon-maskable-512.png",
 "./index.html",
 "./manifest.webmanifest",
 "./manifest-desktop.webmanifest",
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
  e.waitUntil((async () => {
    const ks = await caches.keys();
    const upd = ks.some((k) => k !== CACHE && k.startsWith('manprisa'));
    await Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    if (upd) {
      const cs = await self.clients.matchAll({ type: 'window' });
      if (!cs.some((c) => c.visibilityState === 'visible') && self.Notification && Notification.permission === 'granted') {
        await self.registration.showNotification('Manprisa Team', { body: 'Hay una versión nueva. Abra la app y toque Actualizar app en el menú.', tag: 'mpi-update', icon: './icons/icon-192.png' });
      }
    }
  })());
});
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Manprisa Team', { body: d.body || '', tag: d.tag || 'manprisa', icon: './icons/icon-192.png', badge: './icons/icon-192.png', vibrate: [200, 100, 200], data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => cs.length ? cs[0].focus() : self.clients.openWindow('./')));
});
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'mpi-upd') e.waitUntil(self.registration.update());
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
