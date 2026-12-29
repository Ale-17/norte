// Gmail en solo lectura, mediante el conector oficial de la cuenta de Claude.
// Solo se piden remitente, asunto, fecha y extracto del último mensaje de cada conversación; nunca el cuerpo ni los adjuntos.
// Los correos viven en memoria. Se guardan únicamente los ajustes y los identificadores que el usuario oculta.
// Formas según la referencia oficial de Google: developers.google.com/workspace/gmail/api/reference/mcp/tools_list/search_threads
import { stamp, plain, safeUrl, today, addDays } from './util.js';
import * as S from './store.js';

const SERVER = 'Gmail', STALE = 10 * 6e4, QUERY = 'in:inbox newer_than:7d -category:promotions -category:social -category:forums';
const DENY = new Set(['needs_reauth', 'server_not_connected', 'server_not_found', 'selection_required', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'consent_required', 'user_changed', 'not_granted', 'capability_disabled', 'capability_removed', 'held_export', 'api_off']), deny = c => DENY.has(c) && !(S.own && c === 'needs_reauth' && state.at);
export const state = { status: 'off', code: '', at: 0, more: false, omitted: 0 };   // off | loading | ok | stale | denied
let mcp = null, list = [], gen = 0, busy = null, was = false;
const paint = () => document.dispatchEvent(new Event('rerender')), wait = ms => new Promise(r => setTimeout(r, ms));
export const conf = () => { const m = S.settings().mail; return { on: !!m?.on, area: m?.area === 'trabajo' ? 'trabajo' : 'vida' }; };

/* ---------- Conversión ---------- */
const KIND = [
  ['plazo', /\b(caduca|vence|vencimiento|ultimo dia|ultimas horas|fecha limite|plazo|antes del|expira|deadline|expires|due (on|by)|action required|accion necesaria|requiere tu)\b/],
  ['pago', /\b(factura|recibo|pago|cargo|transferencia|invoice|payment|receipt|cobro|importe|domiciliacion)\b/],
  ['cita', /\b(cita|reserva|confirmacion de|entrada|entradas|billete|vuelo|check-?in|booking|reservation|convocatoria|invitacion|reunion|entrevista)\b/],
  ['envio', /\b(pedido|envio|entrega|paquete|reparto|recogida|shipped|delivery|en camino)\b/]
];
export const KINDS = { plazo: 'Con plazo', pago: 'Pagos', cita: 'Citas y reservas', envio: 'Envíos', responder: 'Por responder', otro: 'Otros' };
const HUMAN = s => !/(no-?reply|noreply|notifica|newsletter|info@|news@|mailer|do-?not|soporte@|support@|hola@|hello@|marketing|avisos)/i.test(s);
export function normalise(t) {
  const m = (Array.isArray(t?.messages) ? t.messages : []).at(-1); if (!t?.id || !m) return null;
  const from = String(m.sender || ''), name = (Array.isArray(m.addressDisplayNames) ? m.addressDisplayNames : []).find(a => a?.emailAddress === from)?.displayName, ms = Date.parse(m.date || ''), L = Array.isArray(m.labelIds) ? m.labelIds : [];
  if (L.includes('SENT') && !L.includes('INBOX')) return null;
  const subject = String(m.subject || '').trim() || 'Sin asunto', snippet = String(m.snippet || '').trim(), p = plain(subject + ' ' + snippet), person = HUMAN(from) && !L.includes('CATEGORY_UPDATES');
  const kind = KIND.find(([, r]) => r.test(p))?.[0] || (person && /\?/.test(subject + snippet) ? 'responder' : 'otro'), unread = L.includes('UNREAD'), star = L.includes('STARRED'), imp = L.includes('IMPORTANT');
  return { id: String(t.id), subject, snippet, from, name: String(name || from.split('@')[0] || 'Remitente desconocido'), ms: ms || 0, date: ms ? stamp(ms).date : '', time: ms ? stamp(ms).time : '', unread, star, kind, n: Number.isFinite(t.messageCount) ? t.messageCount : null, url: safeUrl(t.viewUrl || m.viewUrl), s: ({ plazo: 5, pago: 3, cita: 3, responder: 4, envio: 1, otro: 0 }[kind]) + (star ? 4 : 0) + (imp ? 2 : 0) + (unread ? 2 : 0) + (person ? 1 : 0) };
}
const hidden = () => new Set(S.get('meta', 'mail')?.off || []);
export const items = () => { if (!conf().on) return []; const h = hidden(), a = conf().area; return list.filter(m => !h.has(m.id)).map(m => ({ ...m, area: a })); };
/** Lo que probablemente pide algo: regla simple y visible, no una certeza. */
export const attention = () => items().filter(m => m.s >= 5).sort((a, b) => b.s - a.s || b.ms - a.ms);
export const find = id => items().find(m => m.id === id) || null;
export function hide(id) { const o = S.get('meta', 'mail')?.off || []; S.put('meta', 'mail', { off: [...o.filter(x => x !== id), id].slice(-400) }); return () => S.put('meta', 'mail', { off: o }); }

/* ---------- Lectura ---------- */
async function call(input) {
  mcp ||= await window.claude?.use?.('mcp').catch(() => null); if (!mcp) throw { code: 'capability_disabled' };
  const go = () => mcp.callTool(SERVER, 'search_threads', input, { cache: false }); let r;
  try { r = await go(); } catch (e) { if (!e?.retryable) throw e; await wait(Math.min(e.retryAfterMs || 1500, 60000) + Math.random() * 500); r = await go(); }
  const p = r?.payload ?? r?.structuredContent; return (typeof p === 'string' ? JSON.parse(p) : p) || {};
}
/** Avisos de suscripciones de los últimos meses. Una búsqueda aparte, solo cuando el usuario la pide. */
export const receipts = () => search('newer_than:100d {suscripción suscripcion subscription membership membresía renovará renews} -category:promotions -category:social');
/** Búsqueda aparte, nunca en segundo plano. El resultado se queda en memoria. */
export async function search(query) {
  const out = []; let t = ''; const ask = { query, pageSize: 40, view: 'THREAD_VIEW_SUMMARY' };
  for (let i = 0; i < 3; i++) { const p = await call(t ? { ...ask, pageToken: t } : ask); if (Array.isArray(p.threads)) out.push(...p.threads); if (!(t = p.nextPageToken)) break; }
  return out.map(normalise).filter(Boolean);
}
async function read() {
  const out = [], ask = { query: QUERY, pageSize: 40, view: 'THREAD_VIEW_SUMMARY' }; let t = '', omitted = 0;
  for (let i = 0; i < (S.own ? 1 : 3); i++) { const p = await call(t ? { ...ask, pageToken: t } : ask); if (Array.isArray(p.threads)) out.push(...p.threads); omitted += (p.omittedContent?.omittedReasonCounts || []).reduce((a, x) => a + (+x?.omittedCount || 0), 0); if (!(t = p.nextPageToken)) break; }
  return { list: out.map(normalise).filter(Boolean).sort((a, b) => b.ms - a.ms), more: !!t, omitted };
}
export function refresh(force) {
  if ((!conf().on && !force) || busy) return busy || Promise.resolve(); const g = gen; if (!state.at) state.status = 'loading';
  return busy = read().then(r => { if (g !== gen) return; list = r.list; Object.assign(state, { status: 'ok', code: '', at: Date.now(), more: r.more, omitted: r.omitted }); }, e => {
    if (g !== gen) return; if (!e?.code) console.error('Gmail', e); state.code = e?.code || 'upstream_error'; if (deny(state.code)) { list = []; state.at = 0; state.status = 'denied'; } else state.status = 'stale';
  }).finally(() => { busy = null; paint(); });
}
/** Primera conexión: pide permiso y solo se activa si Google responde. */
export async function connect(area) { gen++; busy = null; state.at = 0; await refresh(true); if (state.status !== 'ok') return false; was = true; S.setSettings({ mail: { on: true, area } }); return true; }
export function disconnect() { gen++; list = []; busy = null; was = false; Object.assign(state, { status: 'off', code: '', at: 0, more: false, omitted: 0 }); S.setSettings({ mail: { on: false, area: conf().area }, aiMail: false }); S.del('meta', 'mail'); S.del('meta', 'parcel'); }
export function explain(c = state.code) {
  if (S.own) return { needs_reauth: 'Toca «Actualizar» para leer tu correo.', not_granted: 'Falta marcar el permiso de Gmail en la ventana de Google.', api_off: 'Falta activar la API de Gmail en tu proyecto de Google.', rate_limited: 'Demasiadas consultas seguidas. Prueba en unos minutos.' }[c] || 'Gmail no responde.';
  switch (c) {
    case 'needs_reauth': return 'El permiso de Gmail ha caducado. Vuelve a conectarlo en los conectores de Claude.';
    case 'server_not_connected': case 'server_not_found': return 'Gmail no está conectado a tu cuenta de Claude. Añádelo en sus conectores y vuelve aquí.';
    case 'selection_required': return 'Tienes más de un Gmail conectado. Elige cuál usar cuando Claude te lo pregunte.';
    case 'not_in_manifest': case 'approval_required': case 'consent_required': case 'not_granted': return 'Norte no tiene tu permiso para leer Gmail. Inténtalo otra vez y acéptalo cuando Claude te lo pida.';
    case 'blocked_by_policy': return 'La lectura de Gmail no está disponible en tu cuenta.';
    case 'rate_limited': return 'Demasiadas consultas seguidas a Gmail. Prueba en unos minutos.';
  }
  return DENY.has(c) ? 'Gmail solo se puede leer con Norte abierto dentro de Claude.' : 'Gmail no responde ahora mismo.';
}
export const warning = () => !conf().on ? '' : state.status === 'loading' ? 'Leyendo Gmail…' : state.status === 'denied' ? explain() : state.status === 'stale' ? explain() + (state.at ? ` Leído a las ${stamp(state.at).time}.` : '') : '';
export function start() {
  const f = () => { const on = conf().on; if (on === was) return; was = on; if (on) refresh(); else { gen++; list = []; busy = null; state.status = 'off'; state.at = 0; } }; S.onChange(f); f();
  const due = () => document.visibilityState === 'visible' && conf().on && state.status !== 'denied' && Date.now() - state.at > STALE && refresh();
  setInterval(due, STALE); document.addEventListener('visibilitychange', due); addEventListener('online', due);
}
export { today, addDays };
