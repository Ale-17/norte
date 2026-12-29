// WHOOP en directo, a través del servidor propio del usuario (carpeta «servidor»).
// Los datos viven en memoria: no van a la base de datos, a la copia local, a las copias de seguridad ni al asistente.
// Está apagado salvo que index.html lleve <html data-whoop="directo">.
import { stamp, toMin, cap } from './util.js';
import { sport } from './whoop.js';
import * as S from './store.js';

const SERVER = 'WHOOP Norte', TOOL = 'leer_whoop', SPAN = 30, STALE = 15 * 6e4;
const DENY = new Set(['needs_reauth', 'server_not_connected', 'server_not_found', 'selection_required', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'consent_required', 'user_changed', 'not_granted', 'capability_disabled', 'capability_removed', 'held_export', 'sin_conectar', 'reconectar', 'config']);
const F = ['recovery', 'rhr', 'hrv', 'strain', 'sleep', 'sleepPerf', 'deep', 'rem'], isN = x => typeof x === 'number' && isFinite(x), isD = x => /^\d{4}-\d\d-\d\d$/.test(x || '');

export const state = { status: 'off', code: '', at: 0, partial: false };   // off | loading | ok | stale | denied
let data = null, mcp = null, gen = 0, busy = null, was = false;
export const offered = () => document.documentElement.dataset.whoop === 'directo';
export const on = () => offered() && !!S.settings().wlive?.on;
const paint = () => document.dispatchEvent(new Event('rerender'));

/** Solo deja pasar los campos y tipos esperados. */
export function tidy(p) {
  if (!Array.isArray(p?.days) || !Array.isArray(p?.workouts)) return null;
  return {
    days: p.days.filter(d => isD(d?.date)).map(d => ({ date: d.date, ...Object.fromEntries(F.filter(k => isN(d[k])).map(k => [k, d[k]])) })),
    workouts: p.workouts.filter(w => isD(w?.date) && w.id).map(w => { const [title, kind] = sport(String(w.sport || '')); return { id: 'wl' + String(w.id).replace(/[^\w-]/g, '').slice(0, 60), title: cap(title).slice(0, 80), kind, date: w.date, startedAt: /^\d\d:\d\d$/.test(w.time || '') ? w.time : '', ...Object.fromEntries(['min', 'km', 'strain', 'kcal', 'hrAvg', 'hrMax'].map(k => [k, isN(w[k]) ? w[k] : null])) }; })
  };
}
/** Superpone los datos leídos a los guardados, sin tocarlos. `raw` conserva el original para quien no debe ver WHOOP. */
export function overlay(daily, workouts, L) {
  const M = new Map(daily.map(d => [d.id, d])), W = [...workouts];
  for (const x of L.days) {
    const cur = M.get(x.date), wh = cur?.wh || [], o = {}; for (const k of F) if (x[k] != null && (cur?.[k] == null || wh.includes(k))) o[k] = x[k];
    if (Object.keys(o).length) M.set(x.date, { createdAt: Date.parse(x.date), ...(cur || {}), id: x.date, date: x.date, ...o, live: true, raw: cur || null });
  }
  for (const w of L.workouts) {
    const s = toMin(w.startedAt), i = W.findIndex(m => m.state === 'done' && !m.live && m.date === w.date && (toMin(m.startedAt) != null && s != null ? Math.abs(toMin(m.startedAt) - s) <= 60 : m.kind === w.kind)), m = W[i];
    if (m) W[i] = { ...m, ...Object.fromEntries(['strain', 'kcal', 'hrAvg', 'hrMax', 'min', 'km'].map(k => [k, m[k] ?? w[k]])), live: true, raw: m };
    else W.push({ ...w, state: 'done', ex: [], src: 'whoop', createdAt: Date.parse(w.date), live: true, raw: null });
  }
  return { daily: [...M.values()], workouts: W };
}
export const apply = D => on() && data ? { ...D, ...overlay(D.daily, D.workouts, data) } : D;
/** Devuelve la lista sin nada que venga de la lectura en directo. */
export const real = list => list.some(d => d.live === true) ? list.flatMap(d => d.live === true ? (d.raw ? [d.raw] : []) : [d]) : list;

async function read() {
  mcp ||= await window.claude?.use?.('mcp').catch(() => null); if (!mcp) throw { code: 'capability_disabled' };
  const r = await mcp.callTool(SERVER, TOOL, { dias: SPAN }, { cache: false }), p = r?.payload ?? r?.structuredContent, o = typeof p === 'string' ? JSON.parse(p) : p, d = tidy(o);
  if (!d) throw { code: 'whoop' }; return { ...d, partial: !!o.partial };
}
const codeOf = e => e?.code && e.code !== 'tool_error' ? e.code : /\b(sin_conectar|reconectar|limite|config|whoop)\b/.exec(String(e?.message || ''))?.[1] || 'whoop';
export function refresh() {
  return busy ||= (async g => {
    if (!data) state.status = 'loading';
    try { const d = await read(); if (g !== gen) return; data = d; Object.assign(state, { status: 'ok', code: '', at: Date.now(), partial: d.partial }); }
    catch (e) { if (g !== gen) return; const c = codeOf(e); if (DENY.has(c)) { data = null; state.at = 0; } Object.assign(state, { status: DENY.has(c) ? 'denied' : 'stale', code: c }); }
    finally { if (g === gen) { busy = null; paint(); } }
  })(gen);
}
const reset = () => { gen++; data = null; busy = null; Object.assign(state, { status: 'off', code: '', at: 0, partial: false }); };
export async function connect() { reset(); await refresh(); if (state.status !== 'ok') return false; was = true; S.setSettings({ wlive: { on: true } }); return true; }
export function disconnect() { reset(); was = false; S.setSettings({ wlive: { on: false } }); }

export function explain(c = state.code) {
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
export const line = () => { const at = state.at ? `Leído a las ${stamp(state.at).time}` : ''; return state.status === 'ok' ? at + (state.partial ? '. Faltan los días más antiguos.' : '') : state.status === 'loading' ? 'Leyendo WHOOP…' : state.status === 'off' ? '' : `${explain()}${at ? ` ${at}.` : ''}`; };
export function start() {
  if (!offered()) return;
  const follow = () => { const o = on(); if (o === was) return; was = o; o ? refresh() : (reset(), paint()); };
  S.onChange(follow); follow();
  const due = () => document.visibilityState === 'visible' && on() && state.status !== 'denied' && Date.now() - state.at > STALE && refresh();
  setInterval(due, STALE); document.addEventListener('visibilitychange', due); addEventListener('online', due);
}
