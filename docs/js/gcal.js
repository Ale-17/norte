// Google Calendar en solo lectura, mediante el conector oficial de la cuenta de Claude.
// Los eventos viven en memoria: no se escriben en la base de datos, ni en la copia local, ni llegan al asistente.
// Lo único que se guarda es qué calendarios ha elegido el usuario y su ámbito (ajustes.gcal).
import { addDays, monthEnd, weekStart, stamp, today, isDate, ym } from './util.js';
import * as S from './store.js';

const SERVER = 'Google Calendar', STALE = 5 * 6e4, TYPES = ['DEFAULT', 'OUT_OF_OFFICE', 'FOCUS_TIME', 'FROM_GMAIL', 'BIRTHDAY'];
/** Errores que retiran el acceso: los datos ya leídos dejan de mostrarse. */
const DENY = new Set(['needs_reauth', 'server_not_connected', 'server_not_found', 'selection_required', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'consent_required', 'user_changed', 'not_granted', 'capability_disabled', 'capability_removed', 'held_export', 'api_off']), deny = c => DENY.has(c) && !(S.own && c === 'needs_reauth' && state.at);   // en la app propia el permiso dura una hora: lo ya leído sigue a la vista

export const state = { status: 'off', code: '', at: 0, cut: false };   // off | loading | ok | stale | denied
const chunks = new Map();                                              // clave -> {a, b, by: Map(calendario -> eventos), at, busy}
let mcp = null, gen = 0, sig = '', ver = 0, seen = new Set(), memo = { k: '', v: [] };

export const conf = () => { const g = S.settings().gcal; return { on: !!g?.on, cals: Array.isArray(g?.cals) ? g.cals : [] }; };
const active = () => { const c = conf(); return c.on ? c.cals.filter(x => x.on).map(x => x.id) : []; };
const paint = () => document.dispatchEvent(new Event('rerender'));
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Conector ---------- */
async function call(tool, input) {
  mcp ||= await window.claude?.use?.('mcp').catch(() => null);
  if (!mcp) throw { code: 'capability_disabled' };
  const go = () => mcp.callTool(SERVER, tool, input, { cache: false });
  let r;
  try { r = await go(); }
  catch (e) { if (!e?.retryable) throw e; await wait(Math.min(e.retryAfterMs || 1500, 60000) + Math.random() * 500); r = await go(); }
  const p = r?.payload ?? r?.structuredContent;
  return (typeof p === 'string' ? JSON.parse(p) : p) || {};
}
async function pages(tool, input, key) {
  const out = []; let t = '';
  for (let i = 0; i < 8; i++) {
    const p = await call(tool, t ? { ...input, pageToken: t } : input);
    if (Array.isArray(p[key])) out.push(...p[key]);          // Google omite la lista cuando está vacía
    if (!(t = p.nextPageToken)) return out;
  }
  state.cut = true; return out;
}
export async function calendars() {
  return (await pages('list_calendars', { pageSize: 250 }, 'calendars')).filter(c => c?.id).map(c => ({ id: String(c.id), name: c.summary && c.summary !== c.id ? String(c.summary) : 'Calendario principal', own: !/@group\.v\.calendar\.google\.com$/.test(c.id) }));
}

/* ---------- Conversión ---------- */
/** Un evento de Google pasa a ser una entrada por día, en hora de Madrid. */
export function normalise(e, cal) {
  if (!e?.id || e.status === 'cancelled') return [];
  const me = (Array.isArray(e.attendees) ? e.attendees : []).find(x => x?.self);
  if (me?.responseStatus === 'declined') return [];
  let a, b, time = '', end = '';
  if (isDate(e.start?.date)) { a = e.start.date; b = isDate(e.end?.date) && e.end.date > a ? addDays(e.end.date, -1) : a; }   // la fecha final de Google no se incluye
  else {
    const s = Date.parse(e.start?.dateTime || ''), f = Date.parse(e.end?.dateTime || ''); if (!s) return [];
    const x = stamp(s), y = f > s ? stamp(f) : x; a = x.date; time = x.time; b = y.date;
    if (b > a && y.time === '00:00') b = addDays(b, -1);
    if (f > s && a === b) end = y.time;
  }
  const o = {
    type: 'gcal', id: `${e.id}~${cal}`, gid: String(e.id), serie: String(e.id).replace(/_\d{8}(T\d{6}Z)?$/, ''), cal,
    title: String(e.summary || '').trim() || 'Sin título', place: typeof e.location === 'string' ? e.location : '', url: typeof e.htmlLink === 'string' ? e.htmlLink : '',
    free: e.transparency === 'transparent', ask: me?.responseStatus === 'needsAction', sub: e.eventType === 'BIRTHDAY' ? 'cumple' : ''
  }, out = [];
  for (let d = a, i = 0; d <= b && i < 370; d = addDays(d, 1), i++) out.push({ ...o, date: d, time: d === a ? time : '', endTime: d === a ? end : '' });
  return out;
}

/* ---------- Carga por tramos ---------- */
const base = () => { const t = today(); return { a: weekStart(ym(t) + '-01'), b: addDays(t, 90) }; };
async function load(k) {
  const c = chunks.get(k), ids = active(), g = gen; if (!c || c.busy || !ids.length) return;
  c.busy = true; if (!state.at) state.status = 'loading';
  let code = '', got = 0;
  const one = async id => {
    try {
      const E = await pages('list_events', { calendarId: id, startTime: c.a + 'T00:00:00', endTime: addDays(c.b, 1) + 'T00:00:00', timeZone: 'Europe/Madrid', orderBy: 'startTime', pageSize: 250, eventType: TYPES }, 'events');
      if (g === gen) { c.by.set(id, E.flatMap(e => normalise(e, id)).filter(x => x.date >= c.a && x.date <= c.b)); got++; }
    } catch (e) { const x = e?.code || 'upstream_error'; if (!DENY.has(code)) code = x; if (!e?.code) console.error('Google Calendar', e); }
  };
  await one(ids[0]);                                          // la primera llamada puede pedir permiso: las demás esperan
  if (g === gen && !deny(code)) await Promise.all(ids.slice(1).map(one));
  c.busy = false; if (g !== gen) return;
  if (deny(code)) { chunks.clear(); state.status = 'denied'; state.at = 0; }
  else { state.status = code ? 'stale' : 'ok'; if (got) { c.at = Date.now(); if (!code) state.at = c.at; } }
  state.code = code; ver++; paint();
}
/** La agenda avisa de qué días muestra; si no están leídos, se piden. */
export function need(a, b) {
  if (!active().length || state.status === 'denied') return;
  const B = base(); seen = new Set();
  for (let m = ym(a) + '-01'; m <= b; m = addDays(monthEnd(m), 1)) {
    const e = monthEnd(m); if ((m > a ? m : a) >= B.a && (e < b ? e : b) <= B.b) continue;
    const k = ym(m); seen.add(k); if (!chunks.has(k)) { chunks.set(k, { a: m, b: e, by: new Map(), at: 0 }); load(k); }
  }
}
export function refresh() {
  if (!active().length) return Promise.resolve();
  for (const k of chunks.keys()) if (k !== 'base' && !seen.has(k)) chunks.delete(k);
  state.cut = false; const B = base(), old = chunks.get('base');
  if (!old || old.a !== B.a || old.b !== B.b) { if (!old?.busy) chunks.set('base', { ...B, by: old?.by || new Map(), at: 0 }); }
  return Promise.all([...chunks.keys()].map(load));
}
export function items() {
  const C = conf(); if (!C.on) return [];
  const k = ver + JSON.stringify(C); if (memo.k === k) return memo.v;
  const out = [], had = new Set(), B = chunks.get('base');
  for (const c of C.cals) if (c.on) for (const [key, ch] of chunks) for (const x of ch.by.get(c.id) || []) {
    if (key !== 'base' && B && x.date >= B.a && x.date <= B.b) continue;      // manda el tramo principal, que es el que se refresca
    const q = `${x.gid}|${x.date}|${x.time}`; if (had.has(q)) continue; had.add(q);
    out.push({ ...x, area: c.area === 'trabajo' ? 'trabajo' : 'vida', calName: c.name });
  }
  memo = { k, v: out }; return out;
}
export const find = id => items().find(x => x.id === id) || null;

/* ---------- Estado legible ---------- */
export function explain(code) {
  if (S.own) return { needs_reauth: 'Toca «Actualizar» para leer tu calendario.', not_granted: 'Falta marcar el permiso de Google Calendar en la ventana de Google.', api_off: 'Falta activar la API de Google Calendar en tu proyecto de Google.', rate_limited: 'Demasiadas consultas seguidas. Prueba en unos minutos.' }[code] || 'Google Calendar no responde.';
  switch (code) {
    case 'needs_reauth': return 'El permiso de Google Calendar ha caducado. Vuelve a conectarlo en los conectores de Claude.';
    case 'server_not_connected': case 'server_not_found': return 'Google Calendar no está conectado a tu cuenta de Claude. Revísalo en sus conectores.';
    case 'selection_required': return 'Tienes más de un Google Calendar conectado. Elige cuál usar cuando Claude te lo pregunte.';
    case 'not_in_manifest': case 'approval_required': case 'consent_required': return 'Norte no tiene tu permiso para leer Google Calendar. Actualiza y acéptalo cuando Claude te lo pida.';
    case 'blocked_by_policy': return 'La lectura de Google Calendar no está disponible en tu cuenta.';
    case 'tool_error': return 'Google no ha podido leer alguno de tus calendarios.';
    case 'rate_limited': return 'Demasiadas consultas seguidas a Google Calendar. Prueba en unos minutos.';
  }
  return DENY.has(code) ? 'Google Calendar solo se puede leer con Norte abierto dentro de Claude.' : 'Google Calendar no responde.';
}
/** Aviso para la agenda. Vacío cuando todo va bien. */
export function warning() {
  if (!conf().on) return '';
  if (state.status === 'loading') return 'Leyendo Google Calendar…';
  if (state.status === 'denied') return explain(state.code);
  if (state.status === 'stale') return explain(state.code) + (state.at ? ` Leído a las ${stamp(state.at).time}.` : '');
  return state.cut ? 'Hay demasiados eventos en Google Calendar y no se muestran todos.' : '';
}

/* ---------- Ciclo de vida ---------- */
function reset() { gen++; chunks.clear(); seen = new Set(); ver++; Object.assign(state, { status: 'off', code: '', at: 0, cut: false }); }
function follow() { const s = JSON.stringify(active()); if (s === sig) return; sig = s; reset(); if (active().length) refresh(); }
export function save(cals) { S.setSettings({ gcal: { on: true, cals } }); follow(); }
export function disconnect() { S.setSettings({ gcal: { on: false, cals: [] } }); follow(); }
export function start() {
  S.onChange(follow); follow();
  const due = () => document.visibilityState === 'visible' && active().length && state.status !== 'denied' && Date.now() - (chunks.get('base')?.at || 0) > STALE && refresh();
  setInterval(due, STALE); document.addEventListener('visibilitychange', due); addEventListener('online', due);
}
