// Nota del día: 40 % comida, 40 % entreno y 20 % sueño. Reglas puras y visibles; nada más interviene.
// Norte propone lo que sale de los registros y la persona lo confirma. Lo que no se sabe queda pendiente: nunca vale cero.
// No puntúan las calorías, el peso ni los minutos. Un día pasado sin confirmar lleva la nota estimada con los registros;
// si faltan las comidas, se queda sin nota.
import { addDays, sum, num, plural } from './util.js';
import * as F from './food.js';
import { body } from './balance.js';

export const VER = 2, PART = { c: 40, t: 40, s: 20 };
/** Factores: clave, nombre, peso y palabras para 0, 50, 75 y 100. */
export const FACT = {
  c: [['c1', 'Equilibrio', 35, ['No', 'A medias', 'Bien', 'Muy bien']], ['c2', 'Variedad', 25, ['No', 'Poca', 'Bastante', 'Mucha']], ['c3', 'Suficiente para hoy', 25, ['No', 'A medias', 'Casi', 'Sí']], ['c4', 'En conjunto', 15, ['Mal', 'Regular', 'Bien', 'Muy bien']]],
  t: [['t1', 'Lo que tocaba', 45, ['No', 'A medias', 'Casi', 'Todo']], ['t2', 'Cómo ha salido', 35, ['Mal', 'Regular', 'Bien', 'Muy bien']], ['t3', 'Esfuerzo adecuado', 20, ['No', 'Regular', 'Casi', 'Justo']]],
  s: [['s1', 'Duración', 45, ['Nada', 'Corta', 'Casi', 'Suficiente']], ['s2', 'Calidad', 25, ['Mala', 'Regular', 'Buena', 'Muy buena']], ['s3', 'Horario regular', 15, ['No', 'Regular', 'Bastante', 'Sí']], ['s4', 'Al despertar', 15, ['Fatal', 'Regular', 'Bien', 'Como nuevo']]]
};
export const LEVEL = [0, 50, 75, 100];
const fix = v => Math.round(v * 1e4) / 1e4, avg = L => L.length ? fix(sum(L, x => x) / L.length) : null;
/** Se redondea solo al mostrar, y el medio punto sube. */
export const show = v => v == null ? null : Math.floor(fix(v) + .5);
export const band = v => v == null ? 'no' : show(v) >= 90 ? 'top' : show(v) >= 75 ? 'alto' : show(v) >= 60 ? 'medio' : 'bajo';
export const WORD = { top: 'Muy bien', alto: 'Bien', medio: 'Con margen', bajo: 'Flojo', no: 'Pendiente' };
export const whole = (k, v) => FACT[k].every(([f]) => v[f] != null) ? fix(sum(FACT[k], ([f, , w]) => w * v[f]) / 100) : null;
const part = (k, v) => fix(sum(FACT[k], ([f, , w]) => w * (v[f] ?? 0)) / 100);
export const total = (c, t, s) => c == null || t == null || s == null ? null : fix((c * PART.c + t * PART.t + s * PART.s) / 100);

/* ---------- Lo que proponen los registros ---------- */
// Un plato con ultraprocesados, azúcar o alcohol pierde puntos aunque lleve proteína.
const PLATE = [15, 45, 80, 100], BAD = { ultra: 35, azucar: 20, alcohol: 20 }, KINDS = [0, 20, 45, 70, 90, 100], ALL4 = [0, 5, 35, 60, 85, 100];
const mix = (L, f) => { const w = m => m.kcal > 0 ? m.kcal : 300, W = sum(L, w); return W ? fix(sum(L, m => f(m) * w(m)) / W) : null; };
function eaten(meals, d, floor) {
  const T = F.day(meals, d), has = (m, t) => m.tags?.includes(t), main = T.list.filter(m => m.type !== 'snack'), M = main.length ? main : T.list, known = M.filter(m => m.tags?.length || m.items?.length), judged = T.list.filter(m => F.quality(m.tags, m.type));
  const plate = m => Math.max(0, PLATE[[has(m, 'proteina'), has(m, 'verdura'), has(m, 'integral') || m.carb >= 15].filter(Boolean).length] - sum(Object.keys(BAD).filter(t => has(m, t)), t => BAD[t]));
  const g = new Set(T.list.flatMap(m => [...(m.tags || []).filter(t => ['proteina', 'verdura', 'integral', 'grasa'].includes(t)), ...(m.carb >= 15 ? ['energia'] : [])])).size, n = new Set(main.map(m => m.type)).size, c = t => T.list.filter(m => has(m, t)).length, meals3 = Math.max(n, Math.min(3, main.length));
  // Comer mucho menos de lo que gasta el cuerpo parado nunca sube la nota.
  const short = main.length > 1 && !T.partial && floor > 0 && T.kcal < floor * .85;
  const why = [], add = (ok, text) => why.push({ ok, text }), P = c('proteina'), bad = [['ultra', 'ultraprocesado'], ['azucar', 'azúcar'], ['alcohol', 'alcohol']];
  if (T.n) { if (T.veg > 1) add(1, `Verdura o fruta en ${T.veg} comidas`); else if (!T.veg) add(-1, 'Sin verdura ni fruta'); else add(0, 'Verdura o fruta una vez'); if (P > 1) add(1, `Proteína en ${P} comidas`); else if (!P) add(-1, 'Sin proteína'); if (c('integral')) add(1, 'Integral o legumbre'); for (const [t, w] of bad) if (c(t)) add(-1, `${plural(c(t), 'comida', 'comidas')} con ${w}`); if (short) add(-1, 'Muy poca comida'); if (meals3 < 3) add(meals3 === 2 ? 0 : -1, meals3 === 1 ? 'Solo una comida principal' : meals3 ? 'Dos comidas principales' : 'Solo picoteo'); }
  return { T, why, enough: main.length > 1 || T.n > 2, v: { c1: known.length ? mix(known, plate) : null, c2: g ? KINDS[g] : null, c3: short ? 25 : null, c4: judged.length ? mix(judged, m => ALL4[F.quality(m.tags, m.type).q]) : null }, text: { c1: known.length ? plural(known.length, 'comida', 'comidas') : '', c2: g ? plural(g, 'grupo', 'grupos') : '', c3: short ? 'Menos de lo que gastas en reposo' : '', c4: judged.length ? 'Según lo anotado' : '' } };
}
/** Estimación de un pilar con lo que se sabe de él; lo desconocido no pesa. */
const guess = (k, v) => { const L = FACT[k].filter(([f]) => v[f] != null), w = sum(L, f => f[2]); return w ? fix(sum(L, ([f, , x]) => x * v[f]) / w) : null; };
/** Entreno sin contestar: lo hecho puntúa, y un día sin entrenar solo vale lo que se haya ganado esa semana. */
function moved(db, st, d, T, day) {
  const on = i => db.workouts.some(w => w.state === 'done' && w.date === addDays(d, -i)), goal = st?.wkGoal || 3, week = [1, 2, 3, 4, 5, 6, 7].filter(on).length, tired = day?.recovery != null && day.recovery < 34; let gap = 1, run = 0; while (gap < 15 && !on(gap)) gap++; while (run < 14 && on(run + 1)) run++;
  if (T.n) { const v = avg(T.list.filter(x => !x.extra).map(x => guess('t', { t1: x.v.t1 ?? 100, t2: x.v.t2 ?? 75, t3: x.v.t3 ?? 75 }))), over = run >= 6 || tired && T.list.some(x => x.w.rpe >= 8 || x.w.strain >= 14); return { v: v == null ? null : fix(Math.max(0, v - (over ? 20 : 0) - (T.skip.length ? 15 : 0))), why: [...T.list.map(x => ({ ok: 1, text: x.w.title })), ...(over ? [{ ok: -1, text: run >= 6 ? `${run + 1} días sin descansar` : 'Recuperación baja' }] : []), ...T.skip.map(x => ({ ok: -1, text: `${x.title}, sin hacer` }))] }; }
  if (T.isRest) return { v: 100, why: [{ ok: 1, text: 'Tocaba descansar' }] }; 
  const said = T.rest === 'no'; if (!said && tired) return { v: 100, why: [{ ok: 1, text: 'Recuperación baja: descanso' }] }; if (!said && run >= 5) return { v: 100, why: [{ ok: 1, text: `Descanso tras ${run} días` }] };
  const no = { ok: -1, text: T.skip.length ? `${T.skip.map(x => x.title).join(', ')}, sin hacer` : 'Sin entrenar' }; if (T.skip.length) return { v: 10, why: [no] };
  if (!said && week >= goal && gap < 3) return { v: 85, why: [{ ok: 1, text: `Descanso: ${week} entrenos en 7 días` }] };
  return { v: gap === 1 ? 45 : gap === 2 ? 25 : 10, why: gap > 2 ? [{ ok: -1, text: gap > 14 ? 'Dos semanas sin entrenar' : `${gap} días sin entrenar` }] : [no, { ok: 0, text: `${plural(week, 'entreno', 'entrenos')} en 7 días` }] };
}
/** Fracción de series hechas, si el entreno llevaba series. Pasarse no suma. */
export function done(w) { const S = (w.ex || []).flatMap(e => e.sets || []), n = S.filter(s => s.d).length; return S.length ? { n, of: S.length, v: n >= S.length ? 100 : n / S.length >= .75 ? 75 : n ? 50 : null } : null; }
function trained(db, rec, d) {
  const W = db.workouts.filter(w => w.state === 'done' && w.date === d), P = db.sessions.filter(s => s.date === d && s.kind !== 'descanso'), own = new Set(), is = (p, w) => w.session === p.id || p.done === w.id;
  for (const p of P) { const w = W.find(w => is(p, w) && !own.has(w.id)); if (w) own.add(w.id); }
  let open = P.filter(p => !W.some(w => is(p, w))); for (const w of W) if (open.length && !own.has(w.id)) { own.add(w.id); open = open.slice(1); }   // hacer otra cosa también es cumplir el día
  const L = W.map(w => { const x = done(w), r = rec?.w?.[w.id] || {}, v = { t1: r.t1 ?? x?.v ?? null, t2: r.t2 ?? null, t3: r.t3 ?? null }; return { w, v, mine: r, text: { t1: x ? `${x.n} de ${plural(x.of, 'serie', 'series')}` : '' }, extra: P.length > 0 && !own.has(w.id), score: whole('t', v), part: part('t', v) }; });
  const rest = !W.length ? rec?.rest || (db.sessions.some(s => s.date === d && s.kind === 'descanso') ? 'plan' : null) : null, base = L.filter(x => !x.extra), skip = W.length ? open : P, gap = skip.length > 0 && !rec?.rest && !rest;
  const val = !W.length ? { plan: 100, adapt: 100, no: 0 }[rest] ?? null : gap || base.some(x => x.score == null) ? null : avg([...base.map(x => x.score), ...(rec?.rest === 'no' ? skip.map(() => 0) : [])]);
  return { list: L, planned: P, skip, rest, isRest: rest === 'plan' || rest === 'adapt', v: val, part: val ?? avg(base.map(x => x.part)) ?? 0, quality: avg(L.map(x => x.score).filter(x => x != null)), n: W.length, rated: L.filter(x => x.score != null).length };
}
function slept(day, rec) {
  const m = rec?.f || {}, w = day?.sleep > 0 && day.need > 0, v = { s1: m.s1 ?? (w ? fix(Math.min(100, day.sleep / day.need * 100)) : null), s2: m.s2 ?? day?.eff ?? null, s3: m.s3 ?? day?.cons ?? null, s4: m.s4 ?? (day?.energy > 0 ? (day.energy - 1) * 25 : null) };
  return { v, live: m.s1 == null && w || m.s2 == null && day?.eff != null || m.s3 == null && day?.cons != null, text: { s1: day?.sleep > 0 ? `${num(day.sleep)} h${day.need > 0 ? ` de ${num(day.need)} h` : ''}` : '', s2: day?.eff != null ? 'WHOOP' : '', s3: day?.cons != null ? 'WHOOP' : '' } };
}
const rested = (y, v) => [...(y?.sleep > 0 ? [{ ok: v.s1 == null ? 0 : v.s1 >= 90 ? 1 : v.s1 < 75 ? -1 : 0, text: `${num(y.sleep)} h${y.need > 0 ? ` de ${num(y.need)} h` : ''}` }] : []), ...(v.s2 != null ? [{ ok: v.s2 >= 85 ? 1 : v.s2 < 70 ? -1 : 0, text: v.s2 >= 85 ? 'Buena calidad' : v.s2 < 70 ? 'Mala calidad' : 'Calidad normal' }] : []), ...(v.s3 != null && v.s3 < 65 ? [{ ok: -1, text: 'Horario irregular' }] : [])];
/** Un día entero. `rec` es lo que la persona ha confirmado; sin cerrar, la nota sigue pendiente. */
export function score(db, st, d, now, rec = (db.scores || []).find(x => x.id === d)) {
  const now3 = d < now.date || now.min >= 1320, E = eaten(db.meals || [], d, now3 ? body(db, st || {}, d).rest : null), m = rec?.f || {}, cv = { c1: m.c1 ?? E.v.c1, c2: m.c2 ?? E.v.c2, c3: m.c3 ?? E.v.c3, c4: m.c4 ?? E.v.c4 }, T = trained(db, rec, d), dy = db.daily.find(x => x.id === d), S = slept(dy, rec), closed = !!rec?.closed;
  const c = { v: whole('c', cv), f: cv, text: E.text, part: part('c', cv), T: E.T }, s = { v: whole('s', S.v), f: S.v, text: S.text, part: part('s', S.v), live: S.live }, t = { ...T };
  // El sueño leído de WHOOP no se guarda: si ahora no está, vale el resultado que se confirmó al cerrar.
  const newer = closed && (t.v == null || c.v == null); if (closed) for (const [x, k] of [[c, 'C'], [t, 'T'], [s, 'S']]) if (x.v == null && rec[k] != null) { x.v = rec[k]; x.part = rec[k]; }
  if (S.v.s1 == null && dy?.sleep > 0) S.v = { ...S.v, s1: fix(Math.min(100, dy.sleep / 8 * 100)) };   // sin saber cuánto necesita, ocho horas; solo para estimar
  // Sin confirmar: cada pilar con lo que se sabe. Hoy, no haber entrenado no cuenta hasta las diez de la noche.
  const open = d === now.date, late = !open || now.min >= 1320, mv = moved(db, st, d, T, dy), said = Object.keys(m).some(k => k[0] === 'c');
  // Decir «No entrené» da lo mismo que se había estimado; una nota ya cerrada conserva la suya.
  if (!T.n && T.rest === 'no') t.v = t.part = closed && rec.T != null ? rec.T : mv.v;
  c.est = c.v != null && said ? c.v : (open || E.enough) ? guess('c', cv) : null; c.why = E.why; t.est = t.v ?? (T.n || T.rest || late ? mv.v : null); t.why = closed && !T.n && !T.rest ? [] : T.n || T.rest || late ? mv.why : []; s.est = s.v ?? (S.v.s1 == null && S.v.s2 == null ? null : guess('s', S.v)); s.why = rested(dy, S.v);
  if (!open && !closed && !E.T.n && !T.n && !T.rest && s.est == null) { t.est = null; t.why = []; }   // un día sin ningún registro no enseña nada
  const all = total(c.v, t.v, s.v), known = [c, t, s].map((x, i) => [x.est, [PART.c, PART.t, PART.s][i]]).filter(x => x[0] != null), wt = sum(known, x => x[1]), sofar = c.est == null || (!open && t.est == null) ? null : fix(sum(known, x => x[0] * x[1]) / wt), miss = [c.v == null && 'comida', t.v == null && 'entreno', s.v == null && 'sueño'].filter(Boolean), tot = closed ? all : open ? null : sofar;
  return { d, open, closed, newer, ready: all, est: !closed && tot != null, live: open && !closed ? sofar : null, wt: closed ? 100 : wt, total: tot, band: band(tot), word: WORD[band(tot)], miss, c, t, s, any: E.T.n > 0 || T.n > 0 || T.rest != null || Object.values(s.f).some(v => v != null) };
}
/** Lo que se guarda al confirmar: las respuestas y los resultados, no las cifras de WHOOP. */
export function seal(X, rec, at) {
  // Solo se guarda lo contestado: lo que sale de los registros se vuelve a calcular si cambian.
  const f = { ...(rec.f || {}) }, w = Object.fromEntries(X.t.list.map(x => [x.w.id, Object.fromEntries(Object.entries(x.v).filter(e => e[1] != null))])), out = { date: X.d, v: VER, f, w, rest: rec.rest || (X.t.rest === 'plan' ? 'plan' : ''), ...(rec.why && ['adapt', 'no'].includes(rec.rest) ? { why: rec.why } : {}), C: X.c.v, T: X.t.v, S: X.s.v };
  return X.ready == null ? { ...out, closed: 0 } : { ...out, N: X.ready, closed: at };
}

/* ---------- Semana, mes y comparación: siempre con los mismos días cerrados ---------- */
export function period(db, st, a, b, now) {
  const D = []; for (let d = a; d <= b; d = addDays(d, 1)) D.push(d > now.date ? { d, fut: true, band: 'no' } : score(db, st, d, now));
  const past = D.filter(x => !x.fut && (!x.open || x.closed)), ok = past.filter(x => x.total != null), m = f => avg(ok.map(f).filter(v => v != null)), seen = D.filter(x => !x.fut), Q = seen.flatMap(x => x.t.list.map(y => y.score)).filter(v => v != null);
  return { days: D, ok: ok.length, of: past.length, running: b >= now.date, total: m(x => x.total), est: ok.filter(x => x.est).length, c: m(x => x.c.v ?? x.c.est), t: m(x => x.t.v ?? x.t.est), s: m(x => x.s.v ?? x.s.est), sessions: sum(seen, x => x.t.n), rated: Q.length, quality: avg(Q), rests: seen.filter(x => x.t.isRest).length };
}
/** Diferencia en puntos. Con menos del 70 % de los días cerrados en alguno no hay conclusión. */
export const versus = (x, y) => [x, y].every(p => p.of > 0 && p.ok / p.of >= .7) ? Object.fromEntries(['total', 'c', 't', 's'].map(k => [k, fix(x[k] - y[k])])) : null;
/** Días seguidos con la nota cerrada. Hoy no rompe la racha mientras esté por cerrar. */
export function streak(scores, ref) { const S = new Set((scores || []).filter(x => x.closed > 0).map(x => x.id)); let d = S.has(ref) ? ref : addDays(ref, -1), n = 0; while (S.has(d)) { n++; d = addDays(d, -1); } return n; }
/** Media de los 30 días anteriores, con cinco notas como poco. Se usan las notas guardadas al cerrar. */
export function usual(scores, d) { const a = addDays(d, -30), L = (scores || []).filter(x => x.closed > 0 && x.id < d && x.id >= a).map(x => x.N ?? total(x.C, x.T, x.S)).filter(v => v != null); return L.length >= 5 ? avg(L) : null; }
/** Lo que falta por contestar para cerrar un día, una cosa cada vez y en el orden del anillo. */
export function asks(X) {
  const f = (k, v, w) => FACT[k].filter(([id]) => v[id] == null).map(([id]) => ({ k, id, w })), T = X.t, out = X.c.v == null ? f('c', X.c.f) : [];
  if (T.v == null) { if ((!T.n && !T.rest) || (T.n && T.skip.length)) out.push({ k: 't', id: 'rest' }); for (const x of T.list) if (!x.extra) out.push(...f('t', x.v, x.w.id)); }
  return [...out, ...(X.s.v == null ? f('s', X.s.f) : [])];
}
