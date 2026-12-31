// Recordatorios para apuntar: qué lleva demasiado sin anotarse y cuándo avisar. Reglas puras.
import { addDays, diffDays, toMin, toTime, plural, stamp } from './util.js';

/** Cuánto se espera: horas en la comida, días en lo demás y, en el sueño, la hora de la mañana. 0 es no avisar. */
export const DEF = { comida: 5, gastos: 2, entreno: 3, sueno: 11, peso: 0, at: '20:30' };
export const KINDS = {
  comida: { n: 'Comida', icon: 'food', f: 'comida', ask: '¿Qué has comido?', opts: { 0: 'No', 4: '4 h', 5: '5 h', 7: '7 h' } },
  gastos: { n: 'Gastos', icon: 'money', f: 'gastos', ask: '¿Algún gasto?', opts: { 0: 'No', 1: '1 día', 2: '2 días', 4: '4 días' } },
  entreno: { n: 'Entreno', icon: 'gym', f: 'entrenos', ask: '¿Has entrenado?', opts: { 0: 'No', 2: '2 días', 3: '3 días', 5: '5 días' } },
  sueno: { n: 'Sueño', icon: 'moon', f: 'semana', ask: '¿Cuánto has dormido?', opts: { 0: 'No', 9: '9:00', 11: '11:00', 13: '13:00' } },
  peso: { n: 'Peso', icon: 'heart', f: 'dia', ask: '¿Te pesas hoy?', opts: { 0: 'No', 3: '3 días', 7: '7 días', 14: '14 días' } }
};
export const conf = s => ({ ...DEF, ...(s.rem || {}) });
/** Con WHOOP conectado el sueño llega solo. */
export const kinds = s => Object.keys(KINDS).filter(k => k !== 'sueno' || !s.wlive?.on);
const max = L => L.reduce((a, b) => b > a ? b : a, '');
/** Último día anotado de cada cosa, sin contar los cobros automáticos. Lo que nunca se ha usado queda vacío y no se recuerda. */
function lastOf(k, db, s, ref) {
  const L = k === 'gastos' ? db.tx.filter(t => !t.sub).flatMap(t => [t.date, t.createdAt && stamp(t.createdAt).date]) : k === 'entreno' ? [...db.workouts.filter(w => w.state === 'done'), ...db.sessions.filter(x => x.done)].map(w => w.date) : k === 'comida' ? db.meals.map(m => m.date) : db.daily.filter(y => y[k === 'peso' ? 'weight' : 'sleep'] > 0).map(y => y.id);
  const a = max(L.filter(d => d && d <= ref)), off = (s.remOff?.[k] || '').slice(0, 10); return a && off > a && off <= ref ? off : a;
}
/** Minuto desde el que se cuenta la comida de hoy: la última apuntada o el comienzo del día. Con la cena o el día cerrado, nada. */
function mealFrom(db, s, ref) {
  const M = db.meals.filter(m => m.date === ref); if (M.some(m => m.type === 'cena') || db.scores?.some(q => q.id === ref && q.closed > 0)) return null;
  const off = s.remOff?.comida || '', t = max([...M.map(m => m.time || (m.createdAt && stamp(m.createdAt).date === ref ? stamp(m.createdAt).time : '')), off.slice(0, 10) === ref ? off.slice(11) : '']); return { min: Math.max(toMin(s.dayStart), t ? toMin(t) : 0), any: M.length > 0 };
}
const rests = (db, s, d) => (s.dayMode?.d === d && s.dayMode.k === 'descanso') || db.sessions.some(x => x.date === d && x.kind === 'descanso');
/** Lo que ya va tarde ahora mismo: `{ k, text }`. */
export function late(db, s, now) {
  const c = conf(s), ref = now.date;
  return kinds(s).map(k => {
    const n = +c[k], last = n && lastOf(k, db, s, ref); if (!last) return null;
    if (k === 'comida') { const m = mealFrom(db, s, ref), h = m && Math.floor((now.min - m.min) / 60); return m && now.min - m.min >= n * 60 ? { k, text: m.any ? `Hace ${h} h` : 'Hoy, nada' } : null; }
    if (k === 'sueno') return last < ref && now.min >= n * 60 ? { k, text: 'Esta noche' } : null;
    const d = diffDays(last, ref); return d >= n && !(k === 'entreno' && rests(db, s, ref)) ? { k, text: `Hace ${plural(d, 'día', 'días')}` } : null;
  }).filter(Boolean);
}
const quiet = (m, s) => { const a = toMin(s.quietFrom), b = toMin(s.quietTo); return a > b ? m >= a || m < b : m >= a && m < b; };
/** Avisos de los próximos `span` días si no se apunta nada más: `{ id, date, time, title, body, go }`. */
export function plan(db, s, ref, span) {
  const c = conf(s), K = kinds(s).filter(k => +c[k]), last = Object.fromEntries(K.map(k => [k, lastOf(k, db, s, ref)])), out = [], add = (id, date, m, title, body, go) => out.push({ id, date, time: toTime(m), title, body, go });
  for (let i = 0; i < span; i++) {
    const d = addDays(ref, i), T = [];
    for (const k of K) {
      const n = +c[k], a = last[k]; if (!a) continue;
      if (k === 'comida') {
        if (i > 2) continue; const m = i ? { min: toMin(s.dayStart), any: false } : mealFrom(db, s, d); if (!m) continue;   // tras tres días sin abrir Norte, insistir no ayuda
        for (const x of [1, 2]) { const t = m.min + n * 60 * x; if (t < 1440 && !quiet(t, s)) add(`rem-comida-${d}-${x}`, d, t, KINDS.comida.ask, m.any ? `${n * x} h sin apuntar` : 'Hoy aún no hay nada apuntado', 'apunta-comida'); }
      } else if (k === 'sueno') { if (a < d && i < 3) add('rem-sueno-' + d, d, n * 60, KINDS.sueno.ask, '', 'apunta-sueno'); }
      else { const g = diffDays(a, d); if (g >= n && (g - n) % n === 0 && !(k === 'entreno' && rests(db, s, d))) T.push([k, g]); }
    }
    if (T.length) add('rem-' + d, d, toMin(c.at), T.length > 1 ? 'Sin apuntar' : KINDS[T[0][0]].ask, T.map(([k, g]) => T.length > 1 ? `${KINDS[k].n}, ${plural(g, 'día', 'días')}` : `${plural(g, 'día', 'días')} sin apuntar`).join('\n'), T.length > 1 ? 'hoy' : 'apunta-' + T[0][0]);
  }
  return out;
}
