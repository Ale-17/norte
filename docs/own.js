// Norte como app propia: base de datos en el teléfono, instalación, pantalla completa y uso sin conexión.
// Ofrece a la app las mismas piezas que le daba Claude (db, assets, downloads) con almacenamiento local.
// Los datos no salen del teléfono: la política de contenido de index.html solo permite esta web, las fuentes y, si se conecta, Google (google.js).
(() => {
  const root = document.documentElement; root.dataset.own = '1';
  const inApp = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;

  // El icono abre ./?app: se recuerda durante la sesión para no enseñar nunca la portada de instalación dentro de la app.
  if (new URLSearchParams(location.search).has('app') || new URLSearchParams(location.search).has('mudanza')) sessionStorage.setItem('norte-web', '1');

  /* ---------- Arranque ---------- */
  // Si falta un archivo, el navegador no ejecuta nada y se quedaría la portada: se reintenta dos veces y después se ofrece a mano.
  const TRY = 'norte-intentos', stuck = () => {
    const s = document.querySelector('.splash'); if (!s || s.querySelector('button')) return;
    s.insertAdjacentHTML('beforeend', '<div class="retry" role="alert"><p>No se ha podido cargar.</p><button>Reintentar</button></div>'); s.querySelector('button').onclick = () => { sessionStorage.removeItem(TRY); location.reload(); };
  };
  addEventListener('error', e => { if (e.target?.tagName !== 'SCRIPT' || e.target.type !== 'module') return; const n = +sessionStorage.getItem(TRY) || 0; if (n > 1 || !navigator.onLine) return stuck(); sessionStorage.setItem(TRY, n + 1); setTimeout(() => location.reload(), 1500 * (n + 1)); }, true);
  setTimeout(stuck, 12000);

  /* ---------- IndexedDB ---------- */
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const open = new Promise((ok, no) => {
    const r = indexedDB.open('norte', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('docs', { keyPath: 'k' }).createIndex('c', 'c'); r.result.createObjectStore('blobs', { keyPath: 'id' }); };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = () => no(r.error);
  });
  /** Ejecuta una transacción y no termina hasta que está escrita en el disco. */
  const tx = async (store, mode, f) => {
    const d = await open, t = d.transaction(store, mode, { durability: 'strict' }), end = new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no(fail(t.error)); });
    const out = await f(t.objectStore(store)); await end; return out;
  };
  const fail = e => ({ code: e?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'unavailable', cause: e });

  /* ---------- Base de datos ---------- */
  const subs = new Map(), bus = 'BroadcastChannel' in self ? new BroadcastChannel('norte') : null;
  const read = async c => (await tx('docs', 'readonly', s => req(s.index('c').getAll(c)))).map(x => ({ id: x.id, data: () => x.d }));
  const push = c => subs.has(c) && read(c).then(docs => subs.get(c)({ docs, metadata: { fromCache: false } }));
  if (bus) bus.onmessage = e => push(e.data);
  const doc = path => {
    const i = path.indexOf('/'), c = path.slice(0, i), id = path.slice(i + 1), done = () => bus?.postMessage(c);
    return {
      set: d => tx('docs', 'readwrite', s => req(s.put({ k: path, c, id, d }))).then(done),
      update: async d => { await tx('docs', 'readwrite', async s => { const x = await req(s.get(path)); if (!x) throw { code: 'invalid_argument' }; await req(s.put({ ...x, d: { ...x.d, ...d } })); }); done(); },
      delete: () => tx('docs', 'readwrite', s => req(s.delete(path))).then(done)
    };
  };
  const db = { doc, collection: c => ({ onSnapshot(next, err) { subs.set(c, next); push(c).catch(err); return () => subs.delete(c); } }) };

  /* ---------- Fotos y archivos ---------- */
  const assets = {
    upload: async blob => { const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); await tx('blobs', 'readwrite', s => req(s.put({ id, blob }))); return { id }; },
    delete: id => tx('blobs', 'readwrite', s => req(s.delete(id)))
  };
  const downloads = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } };
  /** Las fotos viajan dentro de la copia de seguridad como texto. */
  const photos = {
    async out() { const o = {}; for (const x of await tx('blobs', 'readonly', s => req(s.getAll()))) o[x.id] = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(x.blob); }); return o; },
    async in(o) {
      for (const [id, u] of Object.entries(o || {})) {
        const m = /^[\w-]{1,60}$/.test(id) && typeof u === 'string' && u.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/); if (!m) continue;
        const b = new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] }); await tx('blobs', 'readwrite', s => req(s.put({ id, blob: b })));
      }
      return new Set(await tx('blobs', 'readonly', s => req(s.getAllKeys())));
    }
  };

  /* ---------- Lo que ve la app ---------- */
  const kit = { db: () => open.then(() => db), assets: () => assets, downloads: () => downloads };
  window.claude = {
    own: true, kit, photos, use: async n => kit[n]?.() ?? null,
    /** Color de la barra de estado del teléfono: el del cielo de cada pantalla. */
    tint(c) { const m = document.querySelector('meta[name=theme-color]'); if (c && m.content !== c) m.content = c; },
    async wipe() { await caches.delete('avisos'); await navigator.serviceWorker?.getRegistration().then(r => r?.pushManager?.getSubscription()).then(p => p?.unsubscribe()).catch(() => {}); const d = await open; d.close(); await req(indexedDB.deleteDatabase('norte')); await req(indexedDB.deleteDatabase('norte-llave')); for (const k of Object.keys(localStorage)) if (k.startsWith('norte:')) localStorage.removeItem(k); location.replace('./'); },
    /** Atajos del icono y texto compartido desde otra app. */
    boot(act) {
      sessionStorage.removeItem(TRY);
      const q = new URLSearchParams(location.search), a = q.get('a'), t = [q.get('titulo'), q.get('texto'), q.get('enlace')].filter(Boolean).join(' ').trim();
      if (location.search) history.replaceState(null, '', './' + location.hash);
      if (q.has('mudanza')) return act.mudanza();
      if (q.has('compartido')) return caches.open('compartido').then(async c => { const r = await c.match('texto'); await c.delete('texto'); const x = r && await r.text(); if (x) act.shared(x); }).catch(e => console.error('Compartir', e));
      if (t) act.capture(t.slice(0, 2000)); else ({ gasto: () => act.gasto(), comida: () => act.meal(''), entreno: () => act.train(), apuntar: () => act.capture('') })[a]?.();
    }
  };
  navigator.storage?.persist?.();   // pide al teléfono que no borre los datos cuando falte espacio

  /* ---------- Pantalla completa, si se activa en Ajustes ---------- */
  addEventListener('pointerup', () => {
    if (!inApp() || document.fullscreenElement) return; let on = false; try { on = JSON.parse(localStorage.getItem('norte:c:meta') || '[]').find(x => x.id === 'settings')?.full; } catch { /* sin ajustes */ }
    if (on) root.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  }, true);

  /* ---------- Instalación ---------- */
  let ask = null; const box = () => document.getElementById('instalar');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; box()?.classList.add('ok'); });
  addEventListener('appinstalled', () => { ask = null; box()?.classList.add('fin'); });
  document.addEventListener('DOMContentLoaded', () => {
    if (inApp() || sessionStorage.getItem('norte-web') || !box()) return; box().hidden = false;
    document.getElementById('i-si').onclick = async () => { if (!ask) return; ask.prompt(); const r = await ask.userChoice; if (r.outcome === 'accepted') ask = null; };
    document.getElementById('i-no').onclick = () => { sessionStorage.setItem('norte-web', '1'); box().remove(); };
  });

  /* ---------- Aviso de versión nueva ---------- */
  const sky = (box, fit) => `<svg viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true"><g class="nv-st" fill="#fff">${[[34, 34], [96, 16], [150, 52], [206, 20], [236, 62], [352, 84], [376, 22], [16, 76], [222, -30], [348, -58], [262, -92], [330, -128], [204, -140], [378, -150], [286, -166]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .25}"/>`).join('')}</g><circle class="nv-sun" cx="288" cy="100" r="46" fill="#ffd9a0"/><g class="nv-star"><circle cx="288" cy="46" r="32" fill="#fff6dd" opacity=".13"/><path d="M288 14l8 24 24 8-24 8-8 24-8-24-24-8 24-8z" fill="#fff6dd"/></g><path d="M-20 176l86-76 34 26 62-52 44 40 28-16 54-26 40 34 26-20 90 84v20H-20z" fill="#4a2a6b"/><path d="M288 72l40 34 26-20 90 84v10h-90l-34-46-22 12-14-30z" fill="#ff9f73" opacity=".85"/><path d="M-20 158c80-26 148 6 224-10s150-18 240 0v60H-20z" fill="#1b1038"/></svg>`, small = () => sky('0 0 400 176', 'xMidYMin slice');
  const ready = () => document.body ? Promise.resolve() : new Promise(ok => document.addEventListener('DOMContentLoaded', ok, { once: true }));
  const news = w => new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(Array.isArray(e.data) ? e.data.slice(0, 3) : []); setTimeout(() => ok([]), 700); w.postMessage('novedades', [c.port2]); });
  const lift = n => { n.classList.add('on'); root.style.setProperty('--nvh', n.offsetHeight + 'px'); }, drop = n => { n.classList.remove('on'); setTimeout(() => n.remove(), 400); };
  async function card(w, update) {
    const [L, { h, ico }] = await Promise.all([news(w), import('./js/util.js'), ready()]); document.getElementById('nueva')?.remove();
    const n = document.createElement('aside'); n.id = 'nueva'; n.setAttribute('role', 'status'); n.innerHTML = String(h`<button class="nv-x" aria-label="Más tarde">${ico('x')}</button><div class="nv-b"><small>Versión nueva</small><strong>Norte se renueva</strong>${L.length > 0 && h`<ul>${L.map(([i, t]) => h`<li>${ico(i)}${t}</li>`)}</ul>`}<button class="nv-go">${ico('spark')}Actualizar</button></div>`); n.insertAdjacentHTML('afterbegin', small()); document.body.append(n);
    n.querySelector('.nv-x').onclick = () => drop(n);
    n.querySelector('.nv-go').onclick = () => {
      const o = document.createElement('div'), b = n.getBoundingClientRect(); o.id = 'amanece'; o.setAttribute('role', 'status'); o.innerHTML = sky('192 -180 192 356', 'xMidYMax slice') + '<p>Actualizando</p>'; o.style.setProperty('--c', `${b.top}px ${innerWidth - b.right}px ${innerHeight - b.bottom}px ${b.left}px round 30px`); document.body.append(o); navigator.vibrate?.(12); sessionStorage.setItem('norte-nueva', '1');
      setTimeout(update, 1100);
    };
    requestAnimationFrame(() => requestAnimationFrame(() => lift(n)));
  }
  if (sessionStorage.getItem('norte-nueva')) { sessionStorage.removeItem('norte-nueva'); ready().then(() => { const n = document.createElement('aside'); n.id = 'nueva'; n.className = 'fin'; n.setAttribute('role', 'status'); n.innerHTML = small() + '<div class="nv-b"><strong>Norte, al día</strong></div>'; document.body.append(n); setTimeout(() => lift(n), 900); setTimeout(() => drop(n), 4200); }); }

  /* ---------- Sin conexión y versiones nuevas ---------- */
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller; let fresh = false;
    navigator.serviceWorker.register('sw.js').then(r => {
      const tell = w => { if (w && had) card(w, () => { fresh = true; w.postMessage('ya'); setTimeout(() => location.reload(), 8000); }).catch(e => console.error('Versión nueva', e)); };
      tell(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => w.state === 'installed' && tell(w)); });
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && r.update().catch(() => {}));
    }).catch(e => console.error('Sin conexión', e));
    navigator.serviceWorker.addEventListener('message', e => { if (/^[\w-]+$/.test(e.data?.ir || '')) location.hash = e.data.ir; });
    navigator.serviceWorker.addEventListener('controllerchange', () => fresh && location.reload());
  }
})();
