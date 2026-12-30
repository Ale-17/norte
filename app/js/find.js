// Preguntar a los propios datos. Entiende la pregunta y calcula la respuesta en el móvil, sin red ni IA.
import { addDays, addMonths, monthEnd, weekStart, ym, plain, cap, diffDays, sum, isDate, MONTHS, monthName } from './util.js';

/** Dónde se busca: colección → tipo de ficha y nombre del grupo. */
export const WHERE = { tasks: ['task', 'Tareas'], events: ['event', 'Agenda'], tx: ['tx', 'Gastos'], subs: ['sub', 'Suscripciones'], meals: ['meal', 'Comida'], workouts: ['workout', 'Entrenos'], routines: ['routine', 'Rutinas'], goals: ['goal', 'Metas'], projects: ['project', 'Proyectos'], trips: ['trip', 'Viajes'], wishes: ['wish', 'Planes'], gifts: ['gift', 'Regalos'], orders: ['order', 'Pedidos'], certs: ['cert', 'Carrera'], wins: ['win', 'Logros'], homes: ['home', 'Vivienda'], notes: ['note', 'Cuaderno'] };
const KW = { carrera: 'carrera correr', fuerza: 'fuerza gimnasio gym pesas', hibrido: 'hibrido hyrox', core: 'core abdominales', otro: '' };
const NOISE = new Set('cuanto cuanta cuantos cuantas cual cuales cuando que quien donde como dia dias vez veces ultima ultimo ultimas ultimos proxima proximo he ha hemos hice hago habre llevo tengo tiene tuve fue fui es era son esta este estos estas el la los las lo un una unos unas al a de del en con por para mi mis me se y o ya hay total media gastado gaste gasto gastos gastamos pagado pague pago cuesta cuestan costado dinero euros comido comi cenado cene desayunado desayune tomado tome entrenado entrene entreno entrenos corrido corri km kilometros dormido dormi duermo dormir sueno horas peso pesado pesaba mejor marca record maximo levantado levanto toca hacer hecho no medio veo ver'.split(' '));

/** «este mes», «en marzo», «los últimos 3 meses»… Devuelve el tramo y lo que queda de la frase. */
export function span(text, ref) {
  let s = ` ${plain(text).replace(/[¿?¡!.,;:«»"]/g, ' ').replace(/\s+/g, ' ').trim()} `, p = null; const m0 = ym(ref) + '-01', take = (re, f) => { if (p) return; const m = s.match(re); if (!m) return; const v = f(m); if (v) { p = v; s = s.replace(m[0], ' '); } };
  const month = a => ({ a, b: monthEnd(a), n: cap(monthName(a).split(' ')[0]) + (a.slice(0, 4) === ref.slice(0, 4) ? '' : ' ' + a.slice(0, 4)) });
  take(/ (?:en |de |del )?(?:el )?mes pasado /, () => month(addMonths(m0, -1))); take(/ (?:en |de )?este mes /, () => month(m0));
  take(/ (?:en |de |del )?(?:el )?ano pasado /, () => { const y = +ref.slice(0, 4) - 1; return { a: `${y}-01-01`, b: `${y}-12-31`, n: String(y) }; }); take(/ (?:en |de )?este ano /, () => ({ a: ref.slice(0, 4) + '-01-01', b: ref.slice(0, 4) + '-12-31', n: 'Este año' }));
  take(/ (?:en |de )?(?:la )?semana pasada /, () => ({ a: addDays(weekStart(ref), -7), b: addDays(weekStart(ref), -1), n: 'Semana pasada' })); take(/ (?:en |de )?esta semana /, () => ({ a: weekStart(ref), b: addDays(weekStart(ref), 6), n: 'Esta semana' }));
  take(/ (?:en |de )?(?:los |las )?ultim[oa]s? (\d+|dos|tres|seis) (dias|semanas|meses) /, m => { const n = +m[1] || { dos: 2, tres: 3, seis: 6 }[m[1]]; return { a: m[2] === 'meses' ? addDays(addMonths(ref, -n), 1) : addDays(ref, 1 - n * (m[2] === 'semanas' ? 7 : 1)), b: ref, n: `Últimos ${n} ${m[2] === 'dias' ? 'días' : m[2]}` }; });
  take(new RegExp(` (?:en |de )?(${MONTHS.map(plain).join('|')})(?: (?:de |del )?(\\d{4}))? `), m => { const i = MONTHS.map(plain).indexOf(m[1]) + 1; let y = +m[2] || +ref.slice(0, 4), a = `${y}-${String(i).padStart(2, '0')}-01`; if (!m[2] && a > ref) a = addMonths(a, -12); return month(a); });
  take(/ (?:en |de |del )?(20\d\d) /, m => ({ a: `${m[1]}-01-01`, b: `${m[1]}-12-31`, n: m[1] })); take(/ hoy /, () => ({ a: ref, b: ref, n: 'Hoy' })); take(/ ayer /, () => ({ a: addDays(ref, -1), b: addDays(ref, -1), n: 'Ayer' }));
  return { p, s: s.trim() };
}
const stem = w => w.length > 4 ? w.replace(/(?:es|s)$/, '') : w;
const near = (a, b) => { if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++; return Math.max(a.length, b.length) - i - j <= (a.length === b.length ? 2 : 1) && (a.length !== b.length || a.length - i - j <= 1 || (a[i] === b[i + 1] && a[i + 1] === b[i])); };
/** Las palabras casan por el principio: «ana» encuentra «Ana», no «semana». */
const words = s => plain(s).split(/[^a-z0-9ñ]+/).filter(Boolean);
const hits = (q, W, loose) => q.every(t => W.some(w => w.startsWith(stem(t)) || (loose && near(t, w))));
const blob = (c, d) => [d.title, d.text, d.notes, d.desc, d.place, d.dest, d.who, d.cat, d.shop, d.num, d.wait, d.city, d.zone, c === 'trips' && 'viaje', c === 'events' && d.type === 'cumple' && 'cumpleanos', c === 'orders' && 'pedido', c === 'subs' && 'cuota', ...(c === 'workouts' ? [KW[d.kind], ...(d.ex || []).map(e => e.name)] : []), ...(c === 'routines' ? (d.ex || []).map(e => e.name) : [])].filter(Boolean).join(' ');
export const dateOf = d => d.date || d.due || d.from || '';

export function read(text, ref) {
  const { p, s } = span(text, ref), W = words(s), q = W.filter(w => !NOISE.has(w)), has = (...l) => l.some(x => W.some(w => w === x));
  const want = has('gastado', 'gaste', 'gasto', 'gastos', 'pagado', 'pague', 'pago', 'cuesta', 'cuestan', 'costado', 'dinero', 'euros') ? 'tx' : has('dormido', 'dormi', 'duermo', 'dormir', 'sueno') ? 'sleep' : has('peso', 'pesado', 'pesaba') ? 'weight' : has('corrido', 'corri', 'entrenado', 'entrene', 'entreno', 'entrenos', 'km', 'kilometros') ? 'gym' : has('comido', 'comi', 'cenado', 'cene', 'desayunado', 'desayune', 'tomado', 'tome') ? 'meals' : has('mejor', 'marca', 'record', 'maximo', 'levantado', 'levanto') ? 'ex' : '';
  if (has('corrido', 'corri')) q.push('carrera');
  const next = has('proxima', 'proximo', 'toca') || (has('cuando') && has('es', 'tengo', 'toca', 'son')), when = !next && (has('cuando', 'ultima', 'ultimo') || (has('hace') && has('cuanto')));
  return { p, q: q.filter(w => w !== 'hace'), want, when, next, ask: !!(want || when || next || p) };
}

/** Meses seguidos hasta hoy, al menos seis y como mucho doce. */
function months(L, f, ref) { const first = L.reduce((a, x) => x.date < a ? x.date : a, ref), n = Math.min(12, Math.max(6, (+ref.slice(0, 4) - +first.slice(0, 4)) * 12 + +ref.slice(5, 7) - +first.slice(5, 7) + 1)); return Array.from({ length: n }, (_, i) => { const m = ym(addMonths(ym(ref) + '-01', i + 1 - n)); return { m, v: sum(L.filter(x => ym(x.date) === m), f) }; }); }

/** `D` son los datos y `per` un tramo elegido a mano. Devuelve lo que responde a la pregunta y dónde aparece. */
export function find(text, D, ref, per) {
  const Q = read(text, ref), P = per === undefined ? Q.p : per, inP = d => !P || (d >= P.a && d <= P.b), all = Object.keys(WHERE).flatMap(c => (D[c] || []).filter(d => c !== 'tx' || d.type === 'gasto').map(d => [c, d, words(blob(c, d))]));
  let R = Q.q.length ? all.filter(([, , W]) => hits(Q.q, W)) : [], fuzzy = false; if (Q.q.length && !R.length) { R = all.filter(([, , W]) => hits(Q.q, W, true)); fuzzy = R.length > 0; }
  const A = [], of = c => (Q.q.length ? R : all).filter(x => x[0] === c).map(x => x[1]), past = c => of(c).filter(d => isDate(d.date) && d.date <= ref && (c !== 'workouts' || d.state === 'done')), ok = k => Q.want === k || (!Q.want && Q.q.length > 0);
  const last = L => L.reduce((a, x) => x.date > a ? x.date : a, '');
  const base = (k, c, f) => { const L0 = past(c); if (!L0.length) return null; const L = L0.filter(x => inP(x.date)); return { k, n: L.length, last: last(L0), first: L0.reduce((a, x) => x.date < a ? x.date : a, ref), months: months(L0, f, ref), L }; };
  if (Q.q.length && !Q.want && !Q.when) { const N = [...of('events').flatMap(e => { let d = e.date; if (e.repeat === 'yearly') while (d < ref) d = addMonths(d, 12); return d >= ref && isDate(d) ? [{ c: 'events', id: e.id, title: e.title, date: d, time: e.time, type: e.type }] : []; }), ...of('trips').filter(t => t.from >= ref).map(t => ({ c: 'trips', id: t.id, title: t.title, date: t.from })), ...of('subs').filter(s => !s.off && s.next >= ref && Q.next).map(s => ({ c: 'subs', id: s.id, title: s.title, date: s.next }))].filter(x => inP(x.date)).sort((a, b) => a.date < b.date ? -1 : 1)[0]; if (N) A.push({ k: 'next', ...N, days: diffDays(ref, N.date) }); }
  if (!Q.next) {
    if (ok('tx') || (!Q.q.length && !Q.want && P)) { const o = base('tx', 'tx', x => x.amount); if (o) A.push({ ...o, total: sum(o.L, x => x.amount) }); }
    if (Q.want !== 'tx' && Q.q.length) { const E = new Map(); for (const w of (D.workouts || []).filter(w => w.state === 'done')) for (const e of w.ex || []) if (hits(Q.q, words(e.name)) || (fuzzy && hits(Q.q, words(e.name), true))) { const S = (e.sets || []).filter(s => s.d !== false && (s.kg > 0 || s.reps > 0)); if (S.length) { const n = plain(e.name), o = E.get(n) || { name: e.name, P: [] }; o.P.push({ x: w.date, kg: Math.max(...S.map(s => s.kg || 0)), reps: Math.max(...S.map(s => s.reps || 0)) }); E.set(n, o); } }
      const e = [...E.values()].sort((a, b) => b.P.length - a.P.length)[0]; if (e && (!Q.want || ['ex', 'gym'].includes(Q.want))) { const by = e.P.some(p => p.kg > 0) ? 'kg' : 'reps', L = e.P.filter(p => inP(p.x)).sort((a, b) => a.x < b.x ? -1 : 1); if (L.length) { const b = L.reduce((a, p) => p[by] > a[by] ? p : a); A.push({ k: 'ex', name: e.name, by, best: b[by], at: b.x, n: L.length, last: L.at(-1).x, pts: L.map(p => ({ x: p.x, y: p[by] })) }); } } }
    if ((ok('gym') || Q.want === 'gym') && !A.some(a => a.k === 'ex')) { const run = Q.q.includes('carrera'), o = base('gym', 'workouts', x => run ? +x.km || 0 : 1); if (o && (o.L.length || P)) { const km = sum(o.L, x => x.km); A.push({ ...o, km, min: sum(o.L, x => x.min), run: run && km > 0 }); } }
    if (ok('meals') && Q.want !== 'gym' && !(Q.want === '' && A.some(a => a.k === 'ex'))) { const o = base('meals', 'meals', () => 1); if (o && Q.q.length) A.push(o); }
    for (const [k, f] of [['sleep', 'sleep'], ['weight', 'weight']]) if (Q.want === k && !Q.q.length) { const Z = P || { a: addDays(ref, k === 'sleep' ? -29 : -89), b: ref, n: k === 'sleep' ? 'Últimos 30 días' : 'Últimos 3 meses' }, L = (D.daily || []).filter(d => d[f] > 0 && isDate(d.date) && d.date >= Z.a && d.date <= Z.b).sort((a, b) => a.date < b.date ? -1 : 1); if (L.length) A.push({ k, n: L.length, v: k === 'sleep' ? sum(L, x => x[f]) / L.length : L.at(-1)[f], diff: L.at(-1)[f] - L[0][f], last: L.at(-1).date, span: Z.n, pts: L.map(x => ({ x: x.date, y: x[f] })) }); }
  }
  const rank = { tx: 'tx', gym: 'gym', meals: 'meals', ex: 'ex' }[Q.want]; A.sort((a, b) => (b.k === rank) - (a.k === rank) || (a.k === 'next' ? -1 : b.k === 'next' ? 1 : 0) || (b.n || 0) - (a.n || 0));
  const only = { tx: ['tx', 'subs'], gym: ['workouts'], ex: ['workouts', 'routines'], meals: ['meals'] }[Q.want], G = (Q.q.length ? R : Q.want === 'tx' || (P && !Q.want) ? all.filter(x => x[0] === 'tx') : Q.want === 'gym' ? all.filter(x => x[0] === 'workouts') : []).filter(([c, d]) => (!only || only.includes(c)) && (!P || !dateOf(d) || inP(dateOf(d))) && (!P || dateOf(d) || Q.q.length));
  const groups = Object.keys(WHERE).map(c => ({ c, n: WHERE[c][1], l: G.filter(x => x[0] === c).map(x => x[1]).sort((a, b) => dateOf(a) < dateOf(b) ? 1 : -1) })).filter(g => g.l.length).sort((a, b) => ({ tx: ['tx'], gym: ['workouts'], ex: ['workouts'], meals: ['meals'], next: ['events', 'trips'] }[A[0]?.k] || []).includes(b.c) - ({ tx: ['tx'], gym: ['workouts'], ex: ['workouts'], meals: ['meals'], next: ['events', 'trips'] }[A[0]?.k] || []).includes(a.c));
  return { Q, P, A: A.slice(0, 3), groups, fuzzy };
}

/** Preguntas con lo que más se repite en los datos propios. Sin datos no se propone nada. */
export function ideas(D, ref) {
  const from = addDays(ref, -120), top = (L, f) => { const m = new Map(); for (const x of L) { const t = f(x); if (t) { const k = plain(t); m.set(k, { t, n: (m.get(k)?.n || 0) + 1 }); } } return [...m.values()].sort((a, b) => b.n - a.n)[0]; }, rec = c => (D[c] || []).filter(x => x.date > from && x.date <= ref), out = [];
  const g = top(rec('tx').filter(t => t.type === 'gasto' && !t.sub), t => t.title), c = top(rec('tx').filter(t => t.type === 'gasto' && t.cat && plain(t.cat) !== plain(g?.t || '')), t => t.cat), e = top(rec('workouts').filter(w => w.state === 'done').flatMap(w => w.ex || []), x => x.name), m = top(rec('meals'), x => x.title?.split(/,| con | y /)[0].replace(/^\d+ /, ''));
  if (g?.n > 1) out.push(['tx', `Cuánto en ${g.t}`, g.t, rec('tx').find(t => plain(t.title) === plain(g.t) && t.cat)?.cat || '']); if (e?.n > 1) out.push(['ex', `Mejor marca en ${e.t}`, e.t]); if (rec('daily').filter(d => d.sleep > 0).length > 3) out.push(['sleep', 'Cuánto duermo']); if (m?.n > 1) out.push(['meals', `Última vez ${cap(m.t)}`, m.t]); if (c?.n > 1) out.push(['tx', `${c.t} este mes`, c.t, c.t]); if (rec('workouts').some(w => w.km > 0)) out.push(['gym', 'Cuánto he corrido este año']); if (rec('daily').filter(d => d.weight > 0).length > 3) out.push(['weight', 'Mi peso']);
  return out.slice(0, 5);
}
export const isAsk = t => /^\s*¿|^\s*(?:cuanto|cuanta|cuantos|cuantas|cuando|que dia|cual)\b/.test(plain(t)) || /\?\s*$/.test(t);
