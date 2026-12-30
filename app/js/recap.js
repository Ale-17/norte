// El repaso del año o del mes: qué se cuenta y con qué cifras. Sin pantalla; solo suma lo apuntado y calla lo que no hay.
import { addDays, monthEnd, ym, dow, sum, plain } from './util.js';
import * as L from './logic.js';
import * as Q from './score.js';
import { brand } from './brand.js';

export const isYear = k => /^\d{4}$/.test(k), isKey = k => isYear(k) || /^\d{4}-(0[1-9]|1[0-2])$/.test(k);
export const span = k => isYear(k) ? [`${k}-01-01`, `${k}-12-31`] : [k + '-01', monthEnd(k + '-01')];
/** Qué repaso toca enseñar en Hoy: el año entre el 20 de diciembre y el 10 de enero; el mes anterior, sus tres primeros días. */
export function due(ref, seen = []) {
  const y = +ref.slice(0, 4), md = ref.slice(5), k = md >= '12-20' ? String(y) : md <= '01-10' ? String(y - 1) : +ref.slice(8) <= 3 ? ym(addDays(ref, -4)) : '';
  return k && !seen.includes(k) ? k : '';
}
const count = (l, f) => { const m = new Map(); for (const x of l) { const k = f(x); if (k) { const o = m.get(k) || { k, n: 0, l: [] }; o.n++; o.l.push(x); m.set(k, o); } } return [...m.values()].sort((a, b) => b.n - a.n); };
const top = (l, f) => l.reduce((a, b) => a && f(a) >= f(b) ? a : b, null);
/** Las barras: doce meses en un año; semanas en un mes. */
export function buckets(key, list, date, val = () => 1) {
  const [a, b] = span(key), o = isYear(key) ? Array.from({ length: 12 }, (_, i) => ({ d: `${key}-${String(i + 1).padStart(2, '0')}-01`, v: 0 })) : Array.from({ length: Math.ceil(+b.slice(8) / 7) }, (_, i) => ({ d: addDays(a, i * 7), v: 0 }));
  for (const x of list) { const d = date(x); if (d >= a && d <= b) o[isYear(key) ? +d.slice(5, 7) - 1 : Math.floor((+d.slice(8) - 1) / 7)].v += +val(x) || 0; }
  return o;
}
/** Las diapositivas con datos suficientes, en orden. Cada una lleva su sección, su cifra y lo que la acompaña. */
export function recap(db, key, ref, ln = 'todo') {
  const [a, end] = span(key), b = end < ref ? end : ref, me = ln !== 'trabajo', wrk = ln !== 'personal', In = L.inLens(ln), P = L.period(db, a, b, ref), on = d => d && d >= a && d <= b, S = [];
  const T = P.done.filter(In), W = me ? P.workouts : [], dly = me ? db.daily.filter(d => on(d.id)) : [], tx = me ? db.tx.filter(t => t.type === 'gasto' && on(t.date)) : [], meals = me ? db.meals.filter(m => on(m.date)) : [];
  if (W.length > 1) S.push({ k: 'sport', sec: 'entrenos', n: W.length, min: P.minutes, bars: buckets(key, W, w => w.date), kinds: count(W, w => w.kind || (w.ex?.length ? 'fuerza' : 'otro')).slice(0, 3).map(x => [x.k, x.n]) });
  const run = W.filter(w => w.km > 0 && ['carrera', 'hibrido'].includes(w.kind)), km = sum(run, w => w.km);
  if (km >= 5) { const l = top(run, w => w.km); S.push({ k: 'km', sec: 'agenda', n: km, runs: run.length, best: { km: l.km, d: l.date }, bars: buckets(key, run, w => w.date, w => w.km) }); }
  if (P.vol >= 1000 && me) { const x = count(W.flatMap(w => (w.ex || []).filter(e => (e.sets || []).some(s => s.d)).map(e => e.name)), n => String(n).trim().toLowerCase())[0]; S.push({ k: 'kg', sec: 'carrera', n: P.vol, fav: x && { t: x.l.at(-1), n: x.n } }); }
  const nights = dly.filter(d => d.sleep > 0);
  if (nights.length >= 5) { const R = dly.filter(d => d.recovery != null), best = top(nights, d => d.sleep); S.push({ k: 'sleep', sec: 'whoop', n: sum(nights, d => d.sleep) / nights.length, nights: nights.length, best: { h: best.sleep, d: best.id }, green: R.length >= 5 ? R.filter(d => d.recovery >= 67).length : null, bars: buckets(key, nights, d => d.id, d => d.sleep).map((x, i, l) => { const c = buckets(key, nights, d => d.id)[i].v; return { ...x, v: c ? x.v / c : 0 }; }) }); }
  const exp = sum(tx, t => t.amount);
  if (tx.length > 2) S.push({ k: 'money', sec: 'gastos', n: exp, cats: P.flow.cats.slice(0, 4), bars: buckets(key, tx, t => t.date, t => t.amount), priv: 1 });
  const shops = count(tx.filter(t => !t.sub && t.title), t => brand(t.title) || plain(t.title).trim()).filter(x => x.n > 1).slice(0, 5);
  if (shops.length > 1) S.push({ k: 'shops', sec: 'pedidos', n: shops[0].n, list: shops.map(x => ({ t: x.l.at(-1).title, cat: x.l.at(-1).cat || '', n: x.n, v: sum(x.l, t => t.amount) })), priv: 1 });
  const dish = count(meals.filter(m => m.title), m => plain(m.title).trim())[0];
  if (meals.length >= 10) S.push({ k: 'food', sec: 'comida', n: meals.length, days: new Set(meals.map(m => m.date)).size, fav: dish?.n > 1 ? { t: dish.l.at(-1).title, n: dish.n } : null });
  const good = me ? (db.scores || []).filter(x => on(x.id)).map(x => ({ d: x.id, v: Q.show(Q.total(x.C, x.T, x.S)) })).filter(x => x.v != null) : [];
  if (good.length >= 5) { const x = top(good, g => g.v); S.push({ k: 'best', sec: 'dia', n: x.v, d: x.d, closed: good.length }); }
  if (T.length > 2) { const w = Array(7).fill(0), D = [...db.tasks.filter(In).flatMap(t => [...(t.status === 'done' && on(t.doneAt) ? [t.doneAt] : []), ...(t.log || []).filter(on)])]; D.forEach(d => w[dow(d)]++); S.push({ k: 'tasks', sec: 'tareas', n: T.length, week: w, best: w.indexOf(Math.max(...w)) }); }
  const G = P.reached.filter(In), wins = wrk ? P.wins : [];
  if (G.length + wins.length) S.push({ k: 'goals', sec: 'metas', n: G.length + wins.length, goals: G.length, list: [...G.map(g => ['target', g.title]), ...wins.filter(w => !w.conf).map(w => ['star', w.title])].slice(0, 5) });
  const Tr = me ? P.trips.filter(t => t.from <= b) : [], lived = me ? P.lived : [];
  if (Tr.length + lived.length) S.push({ k: 'lived', sec: 'viaje', n: Tr.length + lived.length, trips: Tr.length, list: [...Tr.map(t => ['plane', t.title]), ...lived.map(w => ['star', w.title])].slice(0, 5) });
  const days = new Set([...T.length ? db.tasks.filter(In).flatMap(t => [t.doneAt, ...(t.log || [])]) : [], ...W.map(w => w.date), ...dly.map(d => d.id), ...tx.map(t => t.date), ...meals.map(m => m.date)].filter(on));
  return { key, a, b, days: days.size, first: [...days].sort()[0] || '', live: end > ref, slides: S };
}
/** Hay repaso si dan para contar algo. */
export const worth = R => R.slides.length > 1;
/** Periodos con algo que contar, el más reciente primero. */
export function years(db, ref) { const s = new Set([db.tx, db.workouts, db.meals].flat().map(x => x.date?.slice(0, 4)).filter(y => y && y <= ref.slice(0, 4))); return [...s].sort().reverse(); }
