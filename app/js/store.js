// Almacén de datos: memoria + espejo local + cola de salida + base de datos remota.
// Las vistas solo hablan con este módulo. Para migrar a otro backend basta con
// escribir otro adaptador con {subscribe, set, update, delete}.

import { uid } from './util.js';

export const COLS = ['tasks', 'inbox', 'events', 'goals', 'projects', 'workouts', 'routines', 'sessions', 'daily', 'meals', 'tx', 'accounts',
  'subs', 'homes', 'trips', 'wishes', 'gifts', 'certs', 'wins', 'memory', 'proposals', 'reviews', 'photos', 'scores', 'notes', 'orders', 'dishes', 'media', 'vault', 'meta'];

const KEY = 'norte:';
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch { /* sin almacenamiento local */ } }
};
export { ls };
/** Norte como app propia, fuera de Claude: los datos viven solo en este teléfono. */
export const own = !!window.claude?.own;

const data = Object.fromEntries(COLS.map(c => [c, new Map()]));
const fresh = new Set();              // colecciones confirmadas por el servidor
const listeners = new Set();
let outbox = ls.get('outbox') || [];  // [{col,id,op,data,n}]
let seq = Math.max(0, ...outbox.map(o => o.n || 0));
let remote = null, flushing = false, retry = 0, timer = 0;

export const sync = { mode: 'connecting', late: false, error: '' };   // connecting | cloud | local | lost
export const pending = () => outbox.length;
export const ready = () => sync.mode === 'local' || fresh.size === COLS.length;
export const hasAny = () => COLS.some(c => data[c].size);
export const onChange = f => { listeners.add(f); return () => listeners.delete(f); };
let queued = false;
const emit = () => { if (queued) return; queued = true; setTimeout(() => { queued = false; listeners.forEach(f => f()); }, 16); };

/* ---------- Lectura ---------- */
// Las cuentas viven cifradas en la zona privada (vault.js). Para el resto de la app esa colección está siempre vacía.
let priv = null;
export const setPrivate = p => { priv = p; };
export const raw = c => [...data[c].values()];
export const all = c => c === 'accounts' ? [] : raw(c);
export const get = (c, id) => (c === 'accounts' ? priv?.get(id) : data[c].get(id)) || null;
export const DEFAULTS = {
  lens: 'todo', theme: 'auto', dayStart: '07:00', dayEnd: '23:30', bell: null, rem: null, remOff: null,
  hoy: ['pulso', 'dinero', 'atajos', 'ahora', 'plan', 'correo', 'atencion', 'proximo', 'accesos'], hoyV: 0,
  hidden: [], quietFrom: '22:00', quietTo: '08:00', noticeLevel: 'normal', mutedNotices: [],
  aiFin: false, foodAi: null, askAi: null, aiHealth: false, aiLimit: 150, aiUse: '', aiCount: 0, budgets: [], stale: 10, restMin: 1, gcal: { on: false, cals: [] },
  mail: { on: false, area: 'vida' }, aiCal: false, aiMail: false, autoBrief: false, full: false, bakAt: '', setup: false, workFrom: '', workTo: '', workDays: [0, 1, 2, 3, 4], trainAt: '', mealAt: {}, gFix: false, kcalGoal: null, protGoal: null, mBudget: null, wip: 3, fields: null, tripOn: '', quick: null, favs: null, share: null, dayMode: null, modes: null, rut: null, rutd: null, compact: false, revDay: 'dom', budgetLog: [], myCats: [], fundLog: [], fundMoves: [], fundPlans: [], fundSkip: ''
};
/** hoyV 5: cada bloque de Hoy se ordena por separado. Lo elegido en versiones anteriores se conserva. */
export function hoyOf(s) {
  if (s.hoyV === 5) return s.hoy; if (s.hoyV !== 3 && s.hoyV !== 4) return DEFAULTS.hoy;
  const o = s.hoyV === 3 ? [...s.hoy.slice(0, 1), 'accesos', ...s.hoy.slice(1)] : s.hoy; return o.includes('pulso') ? ['pulso', 'dinero', 'atajos', 'ahora', ...o.filter(k => k !== 'pulso')] : ['ahora', ...o];
}
export const settings = () => { const s = { ...DEFAULTS, ...(get('meta', 'settings') || {}) }; s.hoy = hoyOf(s); return s; };

/* ---------- Escritura ---------- */
const mirrorT = {};
function mirror(c) {
  clearTimeout(mirrorT[c]);
  mirrorT[c] = setTimeout(() => ls.set('c:' + c, raw(c)), 250);
}
function enqueue(op) {
  // Une los cambios seguidos sobre el mismo documento para gastar menos escrituras.
  const last = outbox.findLast(o => o.col === op.col && o.id === op.id);
  if (last && !last.busy && op.op === 'update' && last.op !== 'delete') Object.assign(last.data, op.data);
  else {
    if (op.op !== 'update') outbox = outbox.filter(o => o.busy || o.col !== op.col || o.id !== op.id);
    outbox.push({ ...op, n: ++seq });
  }
  saveOutbox(); flush();
}
const saveOutbox = () => ls.set('outbox', outbox.map(({ busy, ...o }) => o));
const clean = d => JSON.parse(JSON.stringify(d, (k, v) => v === undefined || (typeof v === 'number' && !isFinite(v)) ? null : v));

/* Lo borrado se recuerda para que una copia antigua no lo devuelva sin preguntar. */
let gone = ls.get('gone') || {};
const bury = (c, id) => { gone[c + '/' + id] = Date.now(); const k = Object.keys(gone); if (k.length > 3000) for (const x of k.slice(0, k.length - 3000)) delete gone[x]; ls.set('gone', gone); };
const back = (c, id) => { if (gone[c + '/' + id]) { delete gone[c + '/' + id]; ls.set('gone', gone); } };
/** Con la zona privada creada, sus datos solo se restauran desde dentro. */
export const open = list => priv?.on() ? list.filter(([c, d]) => c !== 'vault' && !priv.mine(c, d)) : list;
export const buried = list => open(list).filter(([c, d]) => !data[c].get(d.id) && gone[c + '/' + d.id] >= (d.updatedAt || 0)).length;

export function put(c, id, d) {
  id = id || uid();
  const now = Date.now(), prev = c === 'accounts' ? get(c, id) : data[c].get(id);
  const doc = { ...clean(d), id, createdAt: d.createdAt || prev?.createdAt || now, updatedAt: now };
  if (c === 'accounts') { const r = priv?.put(id, doc) || null; emit(); return r; }
  back(c, id); data[c].set(id, doc); mirror(c); enqueue({ col: c, id, op: 'set', data: doc }); emit();
  return doc;
}
/** Guarda muchos documentos de una vez: una sola escritura de la cola local. */
export function putMany(list) {
  const now = Date.now(), ids = new Set(list.map(([c, id]) => c + '/' + id)); outbox = outbox.filter(o => o.busy || !ids.has(o.col + '/' + o.id));
  for (const [c, id, d] of list) { const doc = { ...clean(d), id, createdAt: d.createdAt || data[c].get(id)?.createdAt || now, updatedAt: now }; back(c, id); data[c].set(id, doc); mirror(c); outbox.push({ col: c, id, op: 'set', data: doc, n: ++seq }); }
  saveOutbox(); flush(); emit();
}
export function patch(c, id, d) {
  if (c === 'accounts') return put(c, id, { ...get(c, id), ...d });
  const prev = data[c].get(id);
  if (!prev) return put(c, id, d);
  const part = { ...clean(d), updatedAt: Date.now() }, doc = { ...prev, ...part };
  data[c].set(id, doc); mirror(c); enqueue({ col: c, id, op: 'update', data: part }); emit();
  return doc;
}
export function del(c, id) {
  if (c === 'accounts') { const r = priv?.del(id) || null; emit(); return r; }
  const prev = data[c].get(id);
  if (!prev) return null;
  bury(c, id); data[c].delete(id); mirror(c); enqueue({ col: c, id, op: 'delete' }); emit();
  return prev;
}
/** Quita lo que ya está cifrado y no deja rastro en la cola ni en la lista de borrados. */
export function purge(list) {
  for (const [c, id] of list) { outbox = outbox.filter(o => o.busy || o.col !== c || o.id !== id); data[c].delete(id); clearTimeout(mirrorT[c]); ls.set('c:' + c, raw(c)); outbox.push({ col: c, id, op: 'delete', n: ++seq }); }
  saveOutbox(); flush(); emit();
}
/** Espera a que lo pendiente de una colección esté escrito de verdad. */
export async function settled(c) { for (let i = 0; i < 100; i++) { if (!outbox.some(o => o.col === c)) { if (remote) return true; ls.set('c:' + c, raw(c)); return !!ls.get('c:' + c)?.length; } if (!remote) { outbox = outbox.filter(o => o.col !== c); saveOutbox(); continue; } await new Promise(r => setTimeout(r, 100)); } return false; }
export const setSettings = d => patch('meta', 'settings', d);

/* ---------- Cola de salida ---------- */
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r({ code: 'unavailable' }), ms))]);
async function send(o) {
  if (o.op === 'delete') return remote.delete(o.col, o.id);
  if (o.op === 'set') return remote.set(o.col, o.id, o.data);
  try { return await remote.update(o.col, o.id, o.data); }
  catch (e) {
    // update exige que exista: si otro dispositivo lo borró o aún no se creó, se escribe entero.
    if (e?.code === 'invalid_argument' && data[o.col].has(o.id)) return remote.set(o.col, o.id, data[o.col].get(o.id));
    throw e;
  }
}
async function flush() {
  if (!remote || flushing || !outbox.length) return;
  flushing = true; clearTimeout(timer);
  while (outbox.length) {
    const o = outbox[0]; o.busy = true;
    try {
      await withTimeout(send(o), 20000);
      outbox = outbox.filter(x => x !== o); retry = 0; sync.error = '';
    } catch (e) {
      o.busy = false;
      const code = e?.code || 'unavailable';
      if (code === 'invalid_argument' || code === 'transform_error') {
        outbox = outbox.filter(x => x !== o);
        sync.error = 'La nube ha rechazado un cambio y podría perderse. Exporta una copia desde Ajustes antes de cerrar.';
        console.error('Escritura rechazada', o.col, o.id, e);
      } else {
        if (code === 'quota_exceeded') sync.error = 'La base de datos está llena. Exporta una copia y elimina elementos antiguos.';
        retry = Math.min(retry + 1, 6);
        timer = setTimeout(flush, 1000 * 2 ** retry + Math.random() * 800);
        saveOutbox(); break;
      }
    }
    saveOutbox();
  }
  flushing = false; emit();
}

/* ---------- Recepción ---------- */
function overlay(c, map) {
  for (const o of outbox) if (o.col === c) {
    if (o.op === 'delete') map.delete(o.id);
    else if (o.op === 'set') map.set(o.id, o.data);
    else if (map.has(o.id)) map.set(o.id, { ...map.get(o.id), ...o.data });
    else if (data[c].has(o.id)) map.set(o.id, data[c].get(o.id));
  }
  return map;
}
function receive(c, docs, fromCache) {
  if (fromCache && !docs.length && data[c].size) return;        // un caché vacío no significa que no haya datos
  data[c] = overlay(c, new Map(docs.map(d => [d.id, { ...d.data, id: d.id }])));
  if (!fromCache) { fresh.add(c); sync.late = false; }
  mirror(c); emit();
}

/* ---------- Adaptador: base de datos del artefacto ---------- */
const claudeAdapter = db => ({
  subscribe: (c, next, err) => db.collection(c).onSnapshot(s => next(s.docs.map(d => ({ id: d.id, data: d.data() })), s.metadata.fromCache), err),
  set: (c, id, d) => db.doc(`${c}/${id}`).set(d),
  update: (c, id, d) => db.doc(`${c}/${id}`).update(d),
  delete: (c, id) => db.doc(`${c}/${id}`).delete()
});

export async function start() {
  for (const c of COLS) for (const d of ls.get('c:' + c) || []) data[c].set(d.id, d);
  emit();
  if (!window.claude?.use) { sync.mode = 'local'; outbox = []; saveOutbox(); emit(); return; }
  const late = setTimeout(() => { sync.late = true; emit(); }, 10000);
  const db = await window.claude.use('db').catch(() => null);
  if (!db) { clearTimeout(late); sync.mode = 'lost'; emit(); return; }
  remote = claudeAdapter(db); sync.mode = 'cloud';
  for (const c of COLS) remote.subscribe(c, (docs, cached) => receive(c, docs, cached), e => {
    console.error('Suscripción', c, e); sync.mode = 'lost'; emit();
  });
  flush();
  addEventListener('online', () => { retry = 0; flush(); });
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && flush());
}

/* ---------- Copia de seguridad ---------- */
export const dump = () => ({ app: 'norte', version: 1, exportedAt: new Date().toISOString(), data: Object.fromEntries(COLS.map(c => [c, c === 'vault' && priv ? raw(c).map(priv.forCopy) : raw(c)])) });
export function checkDump(o) {
  if (!o || o.app !== 'norte' || typeof o.data !== 'object') throw new Error('El archivo no es una copia de Norte.');
  const list = [];
  for (const c of COLS) for (const d of Array.isArray(o.data[c]) ? o.data[c] : [])
    if (d && typeof d === 'object' && /^[\w.~:@+-]{1,120}$/.test(d.id || '')) list.push([c, d]);
  return list;
}
/** Fusiona una copia: gana la versión más reciente de cada elemento y nunca borra nada. Lo borrado después solo vuelve con `all`. */
export function restore(list, all = false) {
  const L = open(list).filter(([c, d]) => { const cur = data[c].get(d.id); return cur ? (cur.updatedAt || 0) < (d.updatedAt || 0) : all || !(gone[c + '/' + d.id] >= (d.updatedAt || 0)); });
  if (L.length) putMany(L.map(([c, d]) => [c, d.id, d])); return L.length;
}
export function wipeLocal() { for (const c of COLS) ls.del('c:' + c); }
