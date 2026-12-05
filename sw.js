// MANPRISA - modo sin red y actualización automática (generado; cambia en cada versión)
const CACHE = 'manprisa-3.2.3';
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
    await Promise.all(ks.filter((k) => k !== CACHE && k !== 'mpi-prefs').map((k) => caches.delete(k)));
    await self.clients.claim();
    if (upd) {
      const cs = await self.clients.matchAll({ type: 'window' });
      if (!cs.some((c) => c.visibilityState === 'visible') && self.Notification && Notification.permission === 'granted') {
        await self.registration.showNotification('Manprisa Team', { body: 'Se instaló la versión ' + CACHE.replace('manprisa-', '') + '. Ya está lista al abrir la app.', tag: 'mpi-update', badge: './badge.png' });
      }
    }
  })());
});
const NF_DAY = (s, o) => { try { return new Date(s + 'T12:00:00').toLocaleDateString('es', o); } catch (x) { return s; } };
const NF_CAP = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function nfFmt(d) {
  const name = d.name || 'Trabajo', loc = d.loc ? ' · ' + d.loc : '', when = d.date ? NF_CAP(NF_DAY(d.date, { weekday: 'long', day: 'numeric', month: 'long' })) : '';
  switch (d.k) {
    case 'req': return { title: (d.prio === 'urgent' ? '🔴 Solicitud urgente' : d.prio === 'priority' ? '🟠 Solicitud prioritaria' : '○ Solicitud nueva'), line: name, body: name + loc + (d.text ? '\n' + d.text : '') + (d.by ? '\nSolicita: ' + d.by : '') };
    case 'sch': return { title: '◷ Trabajo programado', line: name, body: name + loc + (when ? '\nFecha: ' + when : '') };
    case 'run': return { title: '▸ Trabajo en ejecución', line: name, body: name + loc + '\nEl trabajo comenzó' };
    case 'done': return { title: '✓ Trabajo finalizado', line: name, body: name + loc };
    case 'note': return { title: '❝ Anotación' + (d.by ? ' · ' + d.by : ''), line: name, body: name + (d.text ? '\n«' + d.text + '»' : '') };
    case 'bill': return { title: '▤ Facturación por confirmar', line: name, body: name + loc + '\n' + (d.bill || 'Entrega') + ' pendiente de confirmar' };
    case 'test': return { title: '✓ Notificaciones funcionando', body: 'Este es un aviso de prueba de Manprisa Team. Así le llegarán los avisos aunque la app esté cerrada.', alone: true };
    case 'daily': {
      const p = [];
      d.today && p.push('◷ Programados para hoy: ' + d.today);
      d.run && p.push('▸ En ejecución: ' + d.run);
      d.pause && p.push('‖ En pausa: ' + d.pause);
      d.req && p.push('○ Solicitudes por atender: ' + d.req);
      d.photos && p.push('▣ Fotos de ayer por revisar: ' + d.photos + (d.photos === 1 ? ' trabajo' : ' trabajos'));
      d.meas && p.push('⊿ Medidas de ayer por revisar: ' + d.meas + (d.meas === 1 ? ' trabajo' : ' trabajos'));
      d.inv && p.push('# Sin número de InvGate: ' + d.inv);
      d.bnone && p.push('▤ Finalizados sin estado de facturación: ' + d.bnone);
      d.binv && p.push('$ Facturados por cobrar: ' + d.binv);
      return { title: '≡ Resumen · ' + NF_CAP(NF_DAY(d.date || new Date().toISOString().slice(0, 10), { weekday: 'long', day: 'numeric', month: 'short' })), body: p.length ? p.join('\n') : 'Sin trabajos pendientes para hoy', alone: true };
    }
  }
  return { title: d.title || 'Manprisa Team', body: d.body || '', alone: true };
}
async function nfShow(d) {
  let vib = false;
  try { const r = await (await caches.open('mpi-prefs')).match('./__vib'); vib = !!r && (await r.text()) === '1'; } catch (x) {}
  const f = nfFmt(d), o = { badge: './badge.png', timestamp: Date.now(), data: { url: './', id: d.id || '' } };
  vib && (o.vibrate = [200, 100, 200]);
  if (d.g && !f.alone) {
    const old = await self.registration.getNotifications({ tag: 'mpi-all' });
    const items = ((old[0] && old[0].data && old[0].data.items) || []).concat([{ t: f.title, b: f.line }]).slice(-8);
    return self.registration.showNotification(items.length > 1 ? 'Manprisa · ' + items.length + ' novedades' : f.title, Object.assign(o, { tag: 'mpi-all', renotify: true, body: items.length > 1 ? items.slice().reverse().map((i) => i.t + ' — ' + i.b).join('\n') : f.body, data: { url: './', items } }));
  }
  return self.registration.showNotification(f.title, Object.assign(o, { body: f.body, tag: d.k === 'daily' ? 'mpi-daily' : 'mpi-' + (d.k || 'x') + '-' + (d.id || Date.now()) }));
}
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(nfShow(d));
});
self.addEventListener('message', (e) => {
  if (e.data && e.data.mpiVer && e.ports && e.ports[0]) return e.ports[0].postMessage({ mpiVer: CACHE });
  if (e.data && e.data.mpiSample) e.waitUntil(nfShow(e.data.mpiSample));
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
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => { if (!r.ok) throw 0; const c = r.clone(); caches.open(CACHE).then((x) => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; })));
});
