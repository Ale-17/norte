// Pedidos y respuestas pendientes: reglas puras. Solo se afirma lo que consta; una fecha prevista no es una entrega confirmada.
import { diffDays, relDate, inDays, plain, addDays, stamp } from './util.js';

export const live = o => !['recibido', 'devuelto', 'cancelado'].includes(o.status);
/** Qué pide atención en un pedido: retraso, llega tarde, sin fecha o plazo de devolución. */
export function risk(o, ref) {
  if (o.issue && !['devuelto', 'cancelado'].includes(o.status)) return { k: 'issue', sev: 3, text: 'Incidencia abierta' };
  if (live(o)) {
    const left = o.need ? diffDays(ref, o.need) : null;
    if (left != null && left < 0) return { k: 'late', sev: 3, text: `Hacía falta ${relDate(o.need, ref)}` };
    if (o.eta && o.eta < ref) return { k: 'late', sev: 3, text: `Debía llegar ${relDate(o.eta, ref)}` };
    if (o.need && o.eta && o.eta > o.need) return { k: 'late', sev: 3, text: `Llega ${diffDays(o.need, o.eta) === 1 ? 'un día' : diffDays(o.need, o.eta) + ' días'} tarde` };
    if (left != null && left <= 5 && !o.eta) return { k: 'risk', sev: 2, text: `Sin fecha y hace falta ${inDays(left)}` };
    if (left != null && o.eta && diffDays(o.eta, o.need) <= 1 && left <= 7) return { k: 'risk', sev: 1, text: 'Llega muy justo' };
    return null;
  }
  if (o.status === 'recibido' && o.back && !o.keep) { const n = diffDays(ref, o.back); if (n >= 0 && n <= 5) return { k: 'back', sev: 2, text: n ? `Devolver ${inDays(n)}` : 'Último día para devolver' }; }
  return null;
}
export const order = (L, ref) => [...L].sort((a, b) => (risk(b, ref)?.sev || 0) - (risk(a, ref)?.sev || 0) || ((a.need || a.eta || '9') < (b.need || b.eta || '9') ? -1 : 1));
/** Gasto ya anotado que parece el de este pedido, para enlazarlo en vez de repetirlo. */
export function match(o, tx, taken = new Set()) {
  if (!(o.amount > 0)) return null; const W = plain(`${o.shop || ''} ${o.title}`).split(/\W+/).filter(w => w.length > 3);
  const C = tx.filter(t => t.type === 'gasto' && !t.sub && !taken.has(t.id) && Math.abs(t.amount - o.amount) < .01 && Math.abs(diffDays(t.date, o.date || t.date)) <= 7).map(t => ({ t, s: W.filter(w => plain(t.title || '').includes(w)).length * 10 - Math.abs(diffDays(t.date, o.date || t.date)) }));
  return C.sort((a, b) => b.s - a.s)[0]?.t || null;
}
export const PLAN = ['Escribir a la tienda', 'Mirar si se puede recoger', 'Buscar una alternativa'];

/* ---------- Esperando respuesta: una marca en la propia tarea, sin duplicarla ---------- */
export const waiting = (tasks, ref) => tasks.filter(t => t.wait && t.status !== 'done').map(t => ({ t, days: diffDays(t.since || stamp(t.createdAt || Date.now()).date, ref), due: !!t.review && t.review <= ref })).sort((a, b) => b.due - a.due || (a.t.review || '9').localeCompare(b.t.review || '9'));
export const later = (ref, n) => addDays(ref, n);
