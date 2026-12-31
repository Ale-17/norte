// WHOOP en directo, a través del servidor propio del usuario (carpeta «servidor»).
// Los datos se guardan solo en este móvil, aparte: no van a la base de datos, a las copias de seguridad ni al asistente.
// En la app instalada lee de /datos; dentro de Claude, mediante un conector y solo con <html data-whoop="directo">.
import { stamp, toMin, cap, addDays, monthEnd, shortDate } from './util.js';
import { sport } from './whoop.js';
import * as S from './store.js';

const SERVER = 'WHOOP Norte', TOOL = 'leer_whoop', SPAN = 30, STALE = 15 * 6e4;
const DENY = new Set(['needs_reauth', 'server_not_connected', 'server_not_found', 'selection_required', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'consent_required', 'user_changed', 'not_granted', 'capability_disabled', 'capability_removed', 'held_export', 'sin_conectar', 'reconectar', 'config', 'sin_servidor', 'sin_montar', 'clave', 'origen']);
const F = ['recovery', 'rhr', 'hrv', 'strain', 'sleep', 'sleepPerf', 'deep', 'rem', 'need', 'eff', 'cons', 'steps', 'nBase', 'nDebt', 'nLoad', 'nNap'], isN = x => typeof x === 'number' && isFinite(x), isD = x => /^\d{4}-\d\d-\d\d$/.test(x || '');

export const state = { status: 'off', code: '', at: 0, partial: false };   // off | loading | ok | stale | denied
let tried = 0, mcp = null, gen = 0, busy = null, was = false;
/* ---------- Dirección y clave del servidor: solo en este móvil, fuera de la base de datos y de las copias ---------- */
const BOX = 'norte:whoop', ABC = 'abcdefghijkmnpqrstuvwxyz23456789';
export const conf = () => { try { return JSON.parse(localStorage.getItem(BOX)) || {}; } catch { return {}; } };
const keep = o => { const c = { ...conf(), ...o }; localStorage.setItem(BOX, JSON.stringify(c)); return c; };
/** Clave de 40 signos. Se crea una vez y no cambia, porque es la que se pone en Cloudflare. */
export const secret = () => conf().key || keep({ key: [...crypto.getRandomValues(new Uint8Array(40))].map(x => ABC[x & 31]).join('') }).key;
/** Acepta la dirección con o sin https:// y con cualquier ruta detrás. Devuelve '' si no es de Cloudflare Workers. */
export const address = s => { const m = /^(?:https:\/\/)?((?:[a-z0-9-]+\.){2}workers\.dev)(?:[/?#].*)?$/i.exec(String(s || '').trim()); return m ? 'https://' + m[1].toLowerCase() : ''; };
export const setServer = s => { const url = address(s); if (url) keep({ url }); return url; };

/** Conexión que llega de la mudanza, ya comprobada. */
export const adopt = ({ url, key }) => { const u = address(url); if (u) keep({ url: u, key }); };

export const offered = () => S.own || document.documentElement.dataset.whoop === 'directo';
export const on = () => offered() && !!S.settings().wlive?.on;
const paint = () => document.dispatchEvent(new Event('rerender'));

/** Solo deja pasar los campos y tipos esperados. */
export function tidy(p) {
  if (!Array.isArray(p?.days) || !Array.isArray(p?.workouts)) return null;
  return {
    days: p.days.filter(d => isD(d?.date)).map(d => ({ date: d.date, ...Object.fromEntries(F.filter(k => isN(d[k])).map(k => [k, d[k]])) })),
    workouts: p.workouts.filter(w => isD(w?.date) && w.id).map(w => { const [title, kind] = sport(String(w.sport || '')); return { id: 'wl' + String(w.id).replace(/[^\w-]/g, '').slice(0, 60), title: cap(title).slice(0, 80), kind, date: w.date, startedAt: /^\d\d:\d\d$/.test(w.time || '') ? w.time : '', ...Object.fromEntries(['min', 'km', 'strain', 'kcal', 'hrAvg', 'hrMax'].map(k => [k, isN(w[k]) ? w[k] : null])), ...(isN(w.up) && w.up > 0 ? { up: w.up } : {}), ...(Array.isArray(w.zones) && w.zones.length === 6 && w.zones.every(v => isN(v) && v >= 0) ? { zones: w.zones } : {}) }; })
  };
}
/** Superpone los datos leídos a los guardados, sin tocarlos. `raw` conserva el original para quien no debe ver WHOOP. */
export function overlay(daily, workouts, L) {
  const M = new Map(daily.map(d => [d.id, d])), W = [...workouts];
  for (const x of L.days) {
    const cur = M.get(x.date), wh = cur?.wh || [], o = {}; for (const k of F) if (x[k] != null && (cur?.[k] == null || wh.includes(k))) o[k] = x[k];
    if (Object.keys(o).length) M.set(x.date, { createdAt: Date.parse(x.date), ...(cur || {}), id: x.date, date: x.date, ...o, live: true, raw: cur || null });
  }
  // Primero lo que la persona ha enlazado; después la hora más cercana; sin hora, solo si no hay duda.
  // Un paseo corto pegado al entreno no es el entreno: se mira también cuánto duró cada uno.
  const alike = (m, w) => !(m.min > 0 && w.min > 0) || Math.min(m.min, w.min) / Math.max(m.min, w.min) >= .4, off = (m, w) => (m.kind === w.kind ? 0 : w.kind === 'otro' || m.kind === 'otro' ? 40 : 10) + (m.min > 0 && w.min > 0 ? Math.abs(m.min - w.min) / 2 : 0);
  const free = m => m.state === 'done' && !m.live && !m.wl && !m.wid, near = (m, w) => { const a = toMin(m.startedAt), b = toMin(w.startedAt); return m.date === w.date && a != null && b != null && Math.abs(a - b) <= 60 && alike(m, w) ? Math.abs(a - b) + off(m, w) : null; }, loose = (m, w) => m.date === w.date && m.kind === w.kind && alike(m, w) && (toMin(m.startedAt) == null || toMin(w.startedAt) == null), took = new Set(), alone = [];
  const put = (i, w) => { const m = W[i]; W[i] = { ...m, ...Object.fromEntries(['strain', 'kcal', 'hrAvg', 'hrMax', 'min', 'km', 'up', 'zones'].filter(k => (m[k] ?? w[k]) !== undefined).map(k => [k, m[k] ?? w[k]])), wid: w.id, live: true, raw: m }; took.add(w.id); };
  for (const w of L.workouts) { const i = W.findIndex(m => m.wl === w.id && m.state === 'done' && !m.live); if (i >= 0) put(i, w); }
  const near2 = L.workouts.filter(w => !took.has(w.id)).flatMap(w => W.flatMap((m, i) => { const d = free(m) ? near(m, w) : null; return d == null ? [] : [{ w, i, d }]; })).sort((a, b) => a.d - b.d);
  for (const c of near2) if (!took.has(c.w.id) && free(W[c.i])) put(c.i, c.w);
  for (const w of L.workouts) if (!took.has(w.id)) alone.push(w);
  const pairs = alone.map(w => W.flatMap((m, i) => free(m) && loose(m, w) ? [i] : []));
  alone.forEach((w, k) => { const c = pairs[k]; if (c.length === 1 && pairs.filter(p => p.includes(c[0])).length === 1) put(c[0], w); else W.push({ ...w, state: 'done', ex: [], src: 'whoop', createdAt: Date.parse(w.date), live: true, raw: null }); });
  return { daily: [...M.values()], workouts: W };
}
export const apply = D => !on() ? D : { ...D, ...(bank.days.size + bank.workouts.size ? overlay(D.daily, D.workouts, all()) : {}), blind };
/** Devuelve la lista sin nada que venga de la lectura en directo. */
export const real = list => list.some(d => d.live === true) ? list.flatMap(d => d.live === true ? (d.raw ? [d.raw] : []) : [d]) : list;

async function direct(q = `dias=${SPAN}`) {
  const { url, key } = conf(); if (!address(url) || !key) throw { code: 'sin_servidor' };
  let r; try { r = await fetch(`${url}/datos?${q}`, { headers: { Authorization: 'Bearer ' + key }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(45000) }); } catch { throw { code: 'servidor' }; }
  const o = await r.json().catch(() => null); if (!r.ok) throw { code: o?.error || 'servidor' }; const d = tidy(o); if (!d) throw { code: 'servidor' }; return { ...d, to: o.to, partial: !!o.partial };
}
async function read() {
  if (S.own) return direct();
  mcp ||= await window.claude?.use?.('mcp').catch(() => null); if (!mcp) throw { code: 'capability_disabled' };
  const r = await mcp.callTool(SERVER, TOOL, { dias: SPAN }, { cache: false }), p = r?.payload ?? r?.structuredContent, o = typeof p === 'string' ? JSON.parse(p) : p, d = tidy(o);
  if (!d) throw { code: 'whoop' }; return { ...d, partial: !!o.partial };
}
/* ---------- Lo leído se queda en este móvil: si WHOOP falla o el permiso caduca, sigue ahí ---------- */
const SAFE = 'norte:whoop-datos', seen = new Set();
const blank = () => ({ days: new Map(), workouts: new Map(), got: {}, at: 0 });
let bank = blank(), ver = 0, memo = {};
/** Abre lo guardado. Pasa por `tidy` como lo que llega de fuera. */
export function unpack(t) {
  let o; try { o = JSON.parse(t); } catch { return blank(); } const d = o?.v === 1 && Array.isArray(o.workouts) && Array.isArray(o.days) ? o : null; if (!d) return blank();
  const days = d.days.filter(x => isD(x?.date)), W = d.workouts.filter(x => isD(x?.date) && typeof x.id === 'string');
  return { days: new Map(days.map(x => [x.date, x])), workouts: new Map(W.map(x => [x.id, x])), got: o.got && typeof o.got === 'object' ? o.got : {}, at: isN(o.at) ? o.at : 0 };
}
export const pack = b => JSON.stringify({ v: 1, at: b.at, got: b.got, days: [...b.days.values()], workouts: [...b.workouts.values()] });
/** Mete lo leído de un periodo completo. Lo que WHOOP ya no tiene se quita; una respuesta vacía o a medias no borra nada. */
export function merge(b, d, from, to) {
  if (!d.partial && d.days.length + d.workouts.length) for (const M of [b.days, b.workouts]) for (const [k, x] of M) if (x.date >= from && x.date <= to) M.delete(k);
  for (const x of d.days) b.days.set(x.date, x); for (const x of d.workouts) b.workouts.set(x.id, x); return b;
}
/** De un mes solo entra lo anterior a la última lectura: en los días recientes manda ella. */
export const older = (d, e) => ({ ...d, days: d.days.filter(x => x.date < e), workouts: d.workouts.filter(x => x.date < e) });
const store = () => { ver++; if (S.own) try { localStorage.setItem(SAFE, pack(bank)); } catch (e) { console.error('WHOOP sin guardar', e?.name); } };
if (S.own) { bank = unpack(localStorage.getItem(SAFE)); state.at = bank.at; }

/* ---------- Histórico: se pide a WHOOP por meses ---------- */
const ask = { busy: false, err: '', at: 0, more: false };
export const asking = () => ask;
/** Un mes queda leído del todo si se pidió cuatro días después de acabar; antes, vale mientras la app está abierta. */
const whole = m => bank.got[m] > 0 && (seen.has(m) || bank.got[m] > Date.parse(monthEnd(m + '-01')) + 5 * 864e5);
const edge = () => bank.at ? addDays(stamp(bank.at).date, 2 - SPAN) : '9999';
/** Meses que faltan por leer para cubrir esos periodos. */
function missing(spans) {
  const need = new Set(), e = edge();
  for (const [a, b] of spans) for (let m = a.slice(0, 7); m <= b.slice(0, 7); m = addDays(monthEnd(m + '-01'), 1).slice(0, 7)) if ((m === a.slice(0, 7) ? a : m + '-01') < e && !whole(m)) need.add(m);
  return [...need];
}
export async function history(spans) {
  if (!S.own || !on()) return; const L = missing(spans), g = gen, one = async () => { for (let m; (m = L.shift());) { const to = monthEnd(m + '-01'), d = await direct(`desde=${m}-01&hasta=${to}`); if (d.to !== to) throw { code: 'version' }; if (g === gen) { merge(bank, older(d, edge()), m + '-01', [to, addDays(edge(), -1)].sort()[0]); if (!d.partial) bank.got[m] = Date.now(); seen.add(m); store(); } } };
  await Promise.all([one(), one()]);
}
/** Pide lo que falte entre dos fechas y repinta al llegar. Tras un fallo espera un minuto antes de insistir. */
export function reach(from, to) {
  if (!S.own || !on() || !bank.at || state.status === 'denied') return; if (ask.busy) { ask.more = true; return; } if (!missing([[from, to]]).length) { ask.err = ''; return; } if (ask.err && Date.now() - ask.at < 6e4) return; const before = ver, g = gen; ask.busy = true; ask.more = false;
  history([[from, to]]).then(() => { ask.err = ''; }, e => { ask.err = e?.code || 'whoop'; ask.at = Date.now(); if (!e?.code) console.error('Histórico', e); }).finally(() => { ask.busy = false; if (g === gen && (ver !== before || ask.err || ask.more)) paint(); });
}
/** Tras cada lectura guarda, de tres en tres, los meses del último año que falten. */
async function fill() {
  if (!S.own || ask.busy) return; const t = stamp().date, L = missing([[addDays(t, -365), t]]).sort().reverse().slice(0, 3); if (!L.length) return; const g = gen, before = ver;
  try { await history(L.map(m => [m + '-01', monthEnd(m + '-01')])); } catch (e) { if (!e?.code) console.error('Histórico', e); } if (g === gen && ver !== before) paint();
}
/** Días de los que WHOOP aún no ha contado nada: no haber entrenado no se puede dar por hecho. */
const blind = d => { const r = bank.at ? stamp(bank.at).date : ''; return !(d >= edge() && (d < r || d === r && state.status === 'ok') || bank.got[d.slice(0, 7)] > 0 && stamp(bank.got[d.slice(0, 7)]).date > d); };
/** Todo lo leído de WHOOP, sin repetir. */
function all() { if (memo.ver !== ver || memo.b !== bank) memo = { ver, b: bank, v: { days: [...bank.days.values()], workouts: [...bank.workouts.values()] } }; return memo.v; }
/** El permiso de WHOOP hay que volver a darlo. */
export const need = () => S.own && on() && state.status === 'denied' && ['reconectar', 'sin_conectar'].includes(state.code);
/** Enlace de un solo uso para dar el permiso sin pegar la clave. Con un servidor sin actualizar, la página de siempre. */
export async function permit() {
  const { url, key } = conf(), old = url + '/conectar';
  try { const r = await fetch(url + '/permiso', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(4000) }), o = r.ok ? await r.json() : null; return String(o?.url || '').startsWith(old + '?') ? o.url : old; } catch { return old; }
}
const codeOf = e => e?.code && e.code !== 'tool_error' ? e.code : /\b(sin_conectar|reconectar|limite|config|whoop)\b/.exec(String(e?.message || ''))?.[1] || 'whoop';
export function refresh() {
  return busy ||= (async g => {
    tried = Date.now(); if (!bank.at) state.status = 'loading';
    try { const d = await read(); if (g !== gen) return; merge(bank, d, addDays(stamp().date, 2 - SPAN), '9999'); bank.at = Date.now(); store(); Object.assign(state, { status: 'ok', code: '', at: bank.at, partial: d.partial }); }
    catch (e) { if (g !== gen) return; const c = codeOf(e); if (DENY.has(c) && !S.own) { bank = blank(); state.at = 0; } Object.assign(state, { status: DENY.has(c) ? 'denied' : 'stale', code: c }); }
    finally { if (g === gen) { busy = null; paint(); if (state.status === 'ok') fill(); } }
  })(gen);
}
const reset = () => { gen++; Object.assign(ask, { err: '', at: 0 }); busy = null; if (!S.own) bank = blank(); Object.assign(state, { status: 'off', code: '', at: bank.at, partial: false }); };
export async function connect() { reset(); await refresh(); if (state.status !== 'ok') return false; was = true; S.setSettings({ wlive: { on: true } }); return true; }
export function disconnect() { bank = blank(); seen.clear(); ver++; if (S.own) localStorage.removeItem(SAFE); reset(); was = false; S.setSettings({ wlive: { on: false } }); }

export function explain(c = state.code) {
  if (S.own) { const T = { sin_servidor: 'Falta tu servidor.', sin_montar: 'Al servidor le falta la clave o la base de datos.', clave: 'La clave del servidor no coincide.', sin_conectar: 'Falta tu permiso de WHOOP.', reconectar: 'Permiso caducado.', servidor: navigator.onLine ? 'Tu servidor no responde.' : 'Sin conexión.', origen: 'Tu servidor no acepta esta web.', version: 'Actualiza tu servidor.' }[c]; if (T) return T; }
  switch (c) {
    case 'sin_conectar': case 'reconectar': return 'Tu servidor necesita permiso de WHOOP. Entra en su página y pulsa Conectar.';
    case 'config': return 'WHOOP rechaza las credenciales de tu servidor.';
    case 'limite': case 'rate_limited': return 'Demasiadas consultas a WHOOP. Prueba en unos minutos.';
    case 'server_not_connected': case 'server_not_found': return 'Añade tu servidor a los conectores de Claude con el nombre «WHOOP Norte».';
    case 'needs_reauth': return 'Claude no puede entrar en tu servidor. Revisa la clave del conector.';
    case 'not_in_manifest': case 'approval_required': case 'consent_required': case 'not_granted': return 'Norte no tiene tu permiso para leer WHOOP. Acéptalo cuando Claude te lo pida.';
  }
  return DENY.has(c) ? 'WHOOP en directo solo funciona con Norte abierto dentro de Claude.' : 'WHOOP no responde.';
}
export const line = () => { const w = state.at && stamp(state.at), at = w ? w.date === stamp().date ? `Leído a las ${w.time}` : `Leído el ${shortDate(w.date)}` : ''; return state.status === 'ok' ? at + (state.partial ? '. Faltan los días más antiguos.' : '') : state.status === 'loading' ? 'Leyendo WHOOP…' : state.status === 'off' ? '' : `${explain()}${at ? ` ${at}.` : ''}`; };
export function start() {
  if (!offered()) return;
  const follow = () => { const o = on(); if (o === was) return; was = o; o ? refresh() : (reset(), paint()); };
  S.onChange(follow); follow();
  // Al volver de dar el permiso se lee enseguida, sin tocar nada.
  const due = () => document.visibilityState === 'visible' && on() && (need() ? Date.now() - tried > 4000 : state.status !== 'denied' && Date.now() - Math.max(tried, state.status === 'ok' ? state.at : 0) > (state.status === 'ok' ? STALE : 6e4)) && refresh();
  setInterval(due, 6e4); document.addEventListener('visibilitychange', due); addEventListener('online', due);
}
