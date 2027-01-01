// Guarda Norte en el teléfono para que abra al instante y sin conexión. La versión y la lista las rellena construir.py.
const V = 'norte-843e221875', FONTS = 'norte-fuentes', FILES = ["./", "css/app.css", "google.js", "iconos/mono-512.png", "iconos/norte-192.png", "iconos/norte-512.png", "iconos/recorte-192.png", "iconos/recorte-512.png", "js/ai.js", "js/alarm.js", "js/app.js", "js/balance.js", "js/bell.js", "js/body.js", "js/brand.js", "js/catalog.js", "js/chrome.js", "js/copy.js", "js/core.js", "js/cover.js", "js/day.js", "js/debt.js", "js/dish.js", "js/effort.js", "js/facade.js", "js/find.js", "js/food.js", "js/fooded.js", "js/foodsug.js", "js/foodtable.js", "js/foodtext.js", "js/fund.js", "js/gcal.js", "js/gifts.js", "js/hints.js", "js/history.js", "js/homes.js", "js/io.js", "js/land.js", "js/logic.js", "js/logos.js", "js/mail.js", "js/media.js", "js/modes.js", "js/money.js", "js/month.js", "js/move.js", "js/myai.js", "js/notebook.js", "js/orders.js", "js/pack.js", "js/parcel.js", "js/parse.js", "js/path.js", "js/picker.js", "js/picks.js", "js/places.js", "js/plate.js", "js/poster.js", "js/recap.js", "js/remind.js", "js/scene.js", "js/schema.js", "js/score.js", "js/share.js", "js/sport.js", "js/starts.js", "js/steps.js", "js/store.js", "js/tell.js", "js/ui.js", "js/util.js", "js/vault.js", "js/views-ai.js", "js/views-balance.js", "js/views-bell.js", "js/views-body.js", "js/views-copy.js", "js/views-day.js", "js/views-find.js", "js/views-food.js", "js/views-fullday.js", "js/views-fund.js", "js/views-gifts.js", "js/views-history.js", "js/views-home.js", "js/views-life.js", "js/views-main.js", "js/views-media.js", "js/views-mode.js", "js/views-money.js", "js/views-move.js", "js/views-note.js", "js/views-order.js", "js/views-parcel.js", "js/views-rate.js", "js/views-recap.js", "js/views-remind.js", "js/views-sky.js", "js/views-sport.js", "js/views-trip.js", "js/views-week.js", "js/views-work.js", "js/views-zone.js", "js/weather.js", "js/whoop.js", "js/wlive.js", "manifest.webmanifest", "own.css", "own.js"];
const NEWS = [["coins", "Fondo para viajes y caprichos"], ["target", "Planes con fecha y dinero"], ["grid", "Añadir categorías, arreglado"]];
self.addEventListener('install', e => e.waitUntil(Promise.all([caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))), letters().catch(() => {})])));
/** Las letras se guardan ya en la primera visita; si fallan, la app se instala igual. */
async function letters() {
  const html = await (await fetch('./', { cache: 'no-cache' })).text(), url = html.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/)?.[1]?.replaceAll('&amp;', '&'); if (!url) return;
  const c = await caches.open(FONTS); if (await c.match(url)) return;
  const r = await fetch(url, { mode: 'cors', credentials: 'omit' }), css = await r.clone().text(); if (!r.ok) return;
  await c.addAll([...new Set([...css.matchAll(/\/\* latin \*\/[^}]*url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]))]); await c.put(url, r);
}
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== V && k !== FONTS && k.startsWith('norte-')) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => {
  if (e.data === 'ya') self.skipWaiting();
  if (e.data === 'novedades') e.ports[0]?.postMessage(NEWS);   // la versión que espera cuenta lo que trae, también sin conexión
});

const photo = id => new Promise(ok => {
  const r = indexedDB.open('norte'); r.onerror = () => ok(new Response(null, { status: 404 }));
  r.onsuccess = () => { const d = r.result, q = d.transaction('blobs').objectStore('blobs').get(id); q.onsuccess = () => { d.close(); ok(q.result ? new Response(q.result.blob, { headers: { 'Content-Type': q.result.blob.type || 'image/jpeg' } }) : new Response(null, { status: 404 })); }; q.onerror = () => { d.close(); ok(new Response(null, { status: 404 })); }; };
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // Lo compartido desde otra app se recoge aquí: no sale del teléfono ni queda en la dirección.
  if (r.method === 'POST' && r.url === self.registration.scope + 'compartir') return e.respondWith((async () => { const f = await r.formData(), t = ['titulo', 'texto', 'enlace'].map(k => f.get(k)).filter(x => typeof x === 'string' && x).join('\n').trim().slice(0, 20000); await (await caches.open('compartido')).put('texto', new Response(t)); return Response.redirect('./?app&compartido', 303); })());
  if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(caches.open(FONTS).then(async c => { const m = await c.match(r.url); if (m) return m; const n = await fetch(r.url, { mode: 'cors', credentials: 'omit' }); if (n.ok) c.put(r.url, n.clone()); return n; }));
  if (u.origin !== location.origin) return;
  const b = u.pathname.match(/\/_blob\/([\w-]+)$/); if (b) return e.respondWith(photo(b[1]));
  if (!r.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })) || fetch(r)));
});

/* ---------- Avisos ---------- */
// El servidor solo despierta al teléfono, sin contenido. El texto sale de la lista que Norte dejó guardada aquí.
self.addEventListener('push', e => e.waitUntil((async () => {
  const c = await caches.open('avisos'), r = await c.match('lista'), L = r ? await r.json() : [], now = Date.now(), T = L.filter(x => x.at <= now + 6e4 && x.at > now - 72e5);
  const show = (t, o) => self.registration.showNotification(t, { icon: 'iconos/norte-192.png', badge: 'iconos/mono-512.png', lang: 'es', ...o });
  if (r) await c.put('lista', new Response(JSON.stringify(L.filter(x => x.at > now + 6e4))));
  if (!T.length) return show('Todo al día', { tag: 'nada', silent: true, data: 'hoy' });   // el navegador obliga a enseñar algo
  if (T.length > 3) return show(`${T.length} avisos`, { body: T.slice(0, 4).map(x => x.title).join('\n'), tag: 'grupo', data: 'agenda' });
  for (const x of T) await show(x.title, { body: x.body, tag: x.id, data: x.go });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); const ir = String(e.notification.data || 'hoy'); e.waitUntil((async () => { const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(x => x.url.startsWith(self.registration.scope)); if (w) { await w.focus(); return w.postMessage({ ir }); } return self.clients.openWindow('./?app#' + ir); })()); });
