// El fondo: dinero apartado del presupuesto para lo que venga. Funciones puras.
import { addMonths, ym, by, sum, diffDays } from './util.js';

const r2 = x => Math.round(x * 100) / 100, two = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5, 7) - +a.slice(5, 7);
export const started = st => !!(st.fundLog?.length || st.fundMoves?.length);
/** Lo que se aparta un mes. Cambiarlo no toca los meses anteriores. */
export const monthly = (st, m) => { const H = st.fundLog || []; return (H.find(x => x.only && x.m === m) || H.filter(x => !x.only && x.m <= m).sort(by(x => x.m)).at(-1))?.v || 0; };
export const setMonthly = (st, m, v, only) => [...(st.fundLog || []).filter(x => x.m !== m || (only && !x.only)), { m, v: r2(v), ...(only ? { only: true } : {}) }].slice(-60);
/**
 * Repasa el fondo desde el principio: aportaciones, entradas y salidas a mano y gastos pagados con él.
 * Nunca baja de cero: un gasto mayor que el fondo saca lo que hay y el resto es del mes.
 * `share`: lo que pagó el fondo de cada gasto. `of(m)`: lo que el fondo le quita, o le devuelve, al presupuesto de un mes.
 */
export function flow(db, st, ref) {
  const E = [], log = st.fundLog || [], now = ym(ref); let bal = 0;
  if (log.length) for (let m = [...log].sort(by(x => x.m))[0].m, i = 0; m <= now && i < 600; m = ym(addMonths(m + '-01', 1)), i++) { const v = monthly(st, m); if (v > 0) E.push({ k: 'month', id: 'm' + m, date: m + '-01', m, v, o: 0, at: 0 }); }
  for (const x of st.fundMoves || []) E.push({ ...x, o: x.v < 0 ? 2 : 1, at: 0 });
  for (const t of db.tx || []) if (t.fund && t.type === 'gasto' && t.amount > 0) E.push({ k: 'tx', id: t.id, date: t.date || ref, v: -t.amount, t, o: 3, at: t.createdAt || 0 });
  E.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.o - b.o || a.at - b.at);
  const share = new Map(); for (const e of E) { if (e.v < 0) e.v = -Math.min(bal, -e.v); bal = r2(bal + e.v); if (e.k === 'tx') share.set(e.id, -e.v); }
  return { bal, list: E, share, of: m => r2(sum(E.filter(e => e.m === m), e => e.v)) };
}
/** Los datos sin la parte que pagó el fondo: lo que de verdad sale del mes. */
export const net = (db, X) => !X.share.size ? db : { ...db, tx: db.tx.flatMap(t => { const s = X.share.get(t.id); return !s ? [t] : t.amount - s > .004 ? [{ ...t, amount: r2(t.amount - s) }] : []; }) };
/**
 * Planes en orden de fecha. El fondo se reparte al más cercano primero: `have` ya está, `add` entrará antes de la fecha y `miss` no llega.
 * `eta`: mes en que se completa. `raise`: cuánto habría que apartar al mes desde este para llegar.
 */
export function plans(db, st, ref, X = flow(db, st, ref)) {
  const now = ym(ref), v = monthly(st, ym(addMonths(now + '-01', 1))), P = (st.fundPlans || []).filter(p => !p.done).sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : (a.date || '9') > (b.date || '9') ? 1 : (a.at || 0) - (b.at || 0)); let left = X.bal, used = 0, all = 0, up = 0;
  return P.map(p => {
    const paid = spent(db, p.id), need = r2(Math.max(0, p.v - paid)), have = Math.min(left, need), rest = r2(need - have), k = p.date ? Math.max(0, two(now, ym(p.date))) : null; left = r2(left - have); all += need;
    const add = k == null ? 0 : Math.max(0, Math.min(rest, r2(v * k - used))), miss = k == null ? 0 : r2(rest - add), eta = rest > 0 && v > 0 && !miss ? ym(addMonths(now + '-01', Math.ceil((used + rest) / v - 1e-9))) : '';
    if (k != null) up = Math.max(up, (all - X.bal - v * k) / (k + 1)); used += k == null ? rest : add;
    return { ...p, paid, need, have, add, miss, k, eta, past: !!p.date && diffDays(ref, p.date) < 0, raise: miss > 0 && k > 0 ? Math.ceil((v + up) / 5 - 1e-9) * 5 : 0 };
  });
}
/** Lo gastado en un plan. */
export const spent = (db, id) => r2(sum((db.tx || []).filter(t => t.fund && t.plan === id && t.type === 'gasto'), t => t.amount));
/** El plan al que va un gasto: el de su viaje o el único de su categoría. */
export function planFor(P, { trip, cat }) { const a = trip && P.find(p => p.trip === trip); if (a) return a.id; const b = cat ? P.filter(p => p.cat === cat) : []; return b.length === 1 ? b[0].id : ''; }
