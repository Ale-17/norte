// Nota del día: 40 % comida, 40 % entreno y 20 % sueño. Reglas puras y visibles; nada más interviene.
// Norte propone lo que sale de los registros y la persona lo confirma. Lo que no se sabe queda pendiente: nunca vale cero.
// La comida puntúa por lo sana que es y el entreno por cuánto se ha hecho. Un descanso que tocaba no suma ni resta: la nota
// sale de la comida y el sueño. No puntúan el peso ni comer menos. Un día pasado sin confirmar lleva la nota estimada con los registros;
// si faltan las comidas, se queda sin nota.
import { addDays, sum, num, plural, plain, cap } from './util.js';
import * as F from './food.js';
import { meal as plate } from './plate.js';
import { body } from './balance.js';

export const VER = 3, PART = { c: 40, t: 40, s: 20 };
/** Factores: clave, nombre, peso y palabras para 0, 50, 75 y 100. */
export const FACT = {
  c: [['c1', 'Comida sana', 45, ['Nada', 'Poco', 'Bastante', 'Mucho']], ['c2', 'Verdura y fruta', 15, ['Nada', 'Algo', 'Bastante', 'Mucha']], ['c3', 'Comida suficiente', 20, ['No', 'A medias', 'Casi', 'Sí']], ['c4', 'Sin caprichos', 20, ['Muchos', 'Alguno', 'Casi', 'Ninguno']]],
  t: [['t1', 'Cuánto', 60, ['Nada', 'Poco', 'Bastante', 'Completo']], ['t2', 'Cómo ha salido', 25, ['Mal', 'Regular', 'Bien', 'Muy bien']], ['t3', 'Esfuerzo adecuado', 15, ['No', 'Regular', 'Casi', 'Justo']]],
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
const GREEN = [5, 50, 85, 100], line = (x, P) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, u] = P[i - 1], [b, v] = P[i]; return u + (v - u) * (x - a) / (b - a); } return P[P.length - 1][1]; };
function eaten(meals, d, floor) {
  const T = F.day(meals, d), main = T.list.filter(m => m.type !== 'snack'), J = T.list.map(m => plate(m)).filter(Boolean), K = sum(J, x => x.kcal), junk = sum(J, x => x.junk), green = J.filter(x => x.veg).length, n = new Set(main.map(m => m.type)).size, meals3 = Math.max(n, Math.min(3, main.length)), good = K ? fix(sum(J, x => x.v * x.kcal) / K) : J.length ? 100 : null;
  // Comer mucho menos de lo que gasta el cuerpo parado nunca sube la nota.
  const short = main.length > 1 && !T.partial && floor > 0 && T.kcal < floor * .85;
  // Un capricho pequeño casi no pesa; medio día a base de ellos se lleva todo.
  const treat = K ? fix(100 * Math.max(0, 1 - Math.max(junk / K / .6, junk / 1100))) : J.length ? 100 : null, bad = [...new Set(J.flatMap(x => x.bad))];
  const why = [], add = (ok, text) => why.push({ ok, text }), P = T.list.filter(m => m.tags?.includes('proteina')).length;
  if (T.n) { if (good != null) add(good >= 72 ? 1 : good < 54 ? -1 : 0, good >= 87 ? 'Comida muy sana' : good >= 72 ? 'Comida sana' : good >= 54 ? 'Comida normal' : good >= 34 ? 'Comida poco sana' : 'Comida nada sana'); if (bad.length) add(-1, cap(bad.slice(0, 3).join(', '))); if (green > 1) add(1, `Verdura o fruta en ${green} comidas`); else if (J.length) add(green ? 0 : -1, green ? 'Verdura o fruta una vez' : 'Sin verdura ni fruta'); if (P > 1) add(1, `Proteína en ${P} comidas`); else if (!P) add(-1, 'Sin proteína'); if (short) add(-1, 'Muy poca comida'); if (meals3 < 3) add(meals3 === 2 ? 0 : -1, meals3 === 1 ? 'Solo una comida principal' : meals3 ? 'Dos comidas principales' : 'Solo picoteo'); }
  return { T, why, enough: main.length > 1 || T.n > 2, v: { c1: good, c2: J.length ? GREEN[Math.min(3, green)] : null, c3: short ? 25 : null, c4: treat }, text: { c1: J.length ? plural(J.length, 'comida', 'comidas') : '', c2: green ? plural(green, 'comida', 'comidas') : '', c3: short ? 'Menos de lo que gastas en reposo' : '', c4: junk > 0 ? `${num(junk, 0)} kcal` : '' } };
}
/** Estimación de un pilar con lo que se sabe de él; lo desconocido no pesa. */
const guess = (k, v) => { const L = FACT[k].filter(([f]) => v[f] != null), w = sum(L, f => f[2]); return w ? fix(sum(L, ([f, , x]) => x * v[f]) / w) : null; };
const SOFT = /\b(camin\w*|pase\w*|andar|walk\w*|yoga|estira\w*|movilidad|stretch\w*|meditat\w*|golf|billar)\b/;
/** Cuánto entreno es: tiempo, series y esfuerzo. Una hora buena es casi todo; un paseo cuenta la mitad. Sin ningún dato, null. */
export function load(w) {
  const x = done(w), min = w.min > 0 ? w.min : w.km > 0 ? w.km * 6 : x ? x.n * 3 : null, soft = SOFT.test(plain(`${w.title || ''} ${w.sport || ''}`)), hard = w.rpe > 0 ? .7 + w.rpe * .05 : 1;
  const a = min == null ? null : line(min * hard * (soft ? .5 : 1), [[0, 0], [10, 18], [20, 38], [30, 55], [45, 75], [60, 88], [75, 95], [90, 100]]), b = w.strain > 0 ? line(w.strain, [[0, 0], [4, 25], [6, 45], [8, 60], [10, 75], [12, 87], [14, 95], [16, 100]]) : null;
  return a == null && b == null ? null : fix(a == null ? b : b == null ? a : soft ? (a + b) / 2 : Math.max(a, b) * .75 + Math.min(a, b) * .25);
}
/** Entreno sin contestar: puntúa lo que se ha hecho. Sin entrenar la nota baja; solo un descanso que tocaba se queda fuera. */
function moved(db, st, d, T, day) {
  const on = i => db.workouts.some(w => w.state === 'done' && w.date === addDays(d, -i) && (load(w) ?? 60) >= 30), goal = st?.wkGoal || 3, week = [1, 2, 3, 4, 5, 6].filter(on).length, tired = day?.recovery != null && day.recovery < 34, off = text => ({ v: null, off: true, why: [{ ok: 0, text }] }); let gap = 1, run = 0; while (gap < 15 && !on(gap)) gap++; while (run < 14 && on(run + 1)) run++;
  const none = T.skip.length ? 10 : week >= goal && gap < 3 ? 35 : gap === 1 ? 30 : gap === 2 ? 20 : 5;
  if (T.n) {
    const L = T.list.map(x => ({ x, v: load(x.w) ?? 60 })), all = fix(100 * (1 - L.reduce((a, l) => a * (1 - l.v / 100), 1))), said = T.list.filter(x => !x.extra && Object.keys(x.mine).length), over = all >= 30 && run >= 6 || tired && T.list.some(x => x.w.rpe >= 8 || x.w.strain >= 14), easy = all < 30 && !said.length;
    if (easy && (T.calm || tired || run >= 5)) return off('Descanso con algo suave');
    const v = said.length ? avg(said.map(x => guess('t', { ...x.v, t1: x.v.t1 ?? all }))) : all;
    return { v: fix(Math.max(easy ? none : 0, v - (over ? 20 : 0) - (T.skip.length ? 15 : 0))), why: [...L.map(({ x, v }) => ({ ok: v >= 55 ? 1 : v >= 30 ? 0 : -1, text: `${x.w.title}${x.w.min > 0 ? `, ${num(x.w.min, 0)} min` : x.text.t1 ? `, ${x.text.t1}` : ''}` })), ...(all < 55 ? [{ ok: -1, text: 'Entreno corto o suave' }] : []), ...(over ? [{ ok: -1, text: run >= 6 ? `${run + 1} días sin descansar` : 'Recuperación baja' }] : []), ...T.skip.map(x => ({ ok: -1, text: `${x.title}, sin hacer` }))] };
  }
  const said = T.rest === 'no'; if (T.isRest) return off('Tocaba descansar'); if (!said && tired) return off('Recuperación baja: descanso'); if (!said && run >= 5) return off(`Descanso tras ${run} días`);
  return { v: none, why: [{ ok: -1, text: T.skip.length ? `${T.skip.map(x => x.title).join(', ')}, sin hacer` : gap > 14 ? 'Dos semanas sin entrenar' : gap > 2 ? `${gap} días sin entrenar` : 'Sin entrenar' }, ...(week && !T.skip.length ? [{ ok: 0, text: `${plural(week, 'entreno', 'entrenos')} esos días` }] : [])] };
}
/** Fracción de series hechas, si el entreno llevaba series. Pasarse no suma. */
export function done(w) { const S = (w.ex || []).flatMap(e => e.sets || []), n = S.filter(s => s.d).length; return S.length ? { n, of: S.length, v: n >= S.length ? 100 : n / S.length >= .75 ? 75 : n ? 50 : null } : null; }
function trained(db, rec, d) {
  const W = db.workouts.filter(w => w.state === 'done' && w.date === d), P = db.sessions.filter(s => s.date === d && s.kind !== 'descanso'), own = new Set(), is = (p, w) => w.session === p.id || p.done === w.id;
  for (const p of P) { const w = W.find(w => is(p, w) && !own.has(w.id)); if (w) own.add(w.id); }
  let open = P.filter(p => !W.some(w => is(p, w))); for (const w of W) if (open.length && !own.has(w.id)) { own.add(w.id); open = open.slice(1); }   // hacer otra cosa también es cumplir el día
  const L = W.map(w => { const x = done(w), r = rec?.w?.[w.id] || {}, v = { t1: r.t1 ?? load(w), t2: r.t2 ?? null, t3: r.t3 ?? null }; return { w, v, mine: r, text: { t1: w.min > 0 ? `${num(w.min, 0)} min` : x ? `${x.n} de ${plural(x.of, 'serie', 'series')}` : '' }, extra: P.length > 0 && !own.has(w.id), score: whole('t', v), part: part('t', v) }; });
  const rest = !W.length ? rec?.rest || (db.sessions.some(s => s.date === d && s.kind === 'descanso') ? 'plan' : null) : null, base = L.filter(x => !x.extra), skip = W.length ? open : P, gap = skip.length > 0 && !rec?.rest && !rest;
  const val = !W.length ? rest === 'no' ? 0 : null : gap || base.some(x => x.score == null) ? null : avg([...base.map(x => x.score), ...(rec?.rest === 'no' ? skip.map(() => 0) : [])]);
  return { list: L, planned: P, skip, rest, isRest: rest === 'plan' || rest === 'adapt', calm: db.sessions.some(s => s.date === d && s.kind === 'descanso'), v: val, part: val ?? avg(base.map(x => x.part)) ?? 0, quality: avg(L.map(x => x.score).filter(x => x != null)), n: W.length, rated: L.filter(x => x.score != null).length };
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
  const old = closed && (rec.v || 1) < 3, gone = c.v == null;
  if (old) for (const [x, k] of [[c, 'C'], [t, 'T'], [s, 'S']]) if (rec[k] != null) { x.v = rec[k]; x.part = rec[k]; }   // las notas cerradas con las reglas de antes se quedan como estaban
  if (closed) for (const [x, k] of [[c, 'C'], [t, 'T'], [s, 'S']]) if (x.v == null && rec[k] != null) { x.v = rec[k]; x.part = rec[k]; }
  if (S.v.s1 == null && dy?.sleep > 0) S.v = { ...S.v, s1: fix(Math.min(100, dy.sleep / 8 * 100)) };   // sin saber cuánto necesita, ocho horas; solo para estimar
  // Sin confirmar: cada pilar con lo que se sabe. Hoy, no haber entrenado no cuenta hasta las diez de la noche.
  const free = moved(db, st, d, T, dy).off, newer = closed && (gone || T.v == null && T.rest !== 'no' && !free);
  const open = d === now.date, late = !open || now.min >= 1320, mv = moved(db, st, d, T, dy), said = Object.keys(m).some(k => k[0] === 'c');
  // Decir «No entrené» da lo mismo que se había estimado; una nota ya cerrada conserva la suya.
  if (!T.n && T.rest === 'no') t.v = t.part = closed && rec.T != null ? rec.T : mv.v;
  c.est = c.v != null && said ? c.v : (open || E.enough) ? guess('c', cv) : null; c.why = E.why; t.off = !!mv.off && !(closed && t.v != null) && (T.n > 0 || T.rest != null || late); t.est = t.v ?? (T.n || T.rest || late ? mv.v : null); t.why = closed && !T.n && !T.rest ? [] : T.n || T.rest || late ? mv.why : []; s.est = s.v ?? (S.v.s1 == null && S.v.s2 == null ? null : guess('s', S.v)); s.why = rested(dy, S.v);
  if (!open && !closed && !E.T.n && !T.n && !T.rest && s.est == null) { t.est = null; t.why = []; t.off = false; }   // un día sin ningún registro no enseña nada
  // Con descanso, la comida y el sueño se reparten su parte.
  const all = t.off ? c.v == null || s.v == null ? null : fix((c.v * PART.c + s.v * PART.s) / (PART.c + PART.s)) : total(c.v, t.v, s.v), known = [c, t, s].map((x, i) => [x.est, [PART.c, PART.t, PART.s][i]]).filter(x => x[0] != null), wt = sum(known, x => x[1]), sofar = c.est == null || (!open && t.est == null && !t.off) ? null : fix(sum(known, x => x[0] * x[1]) / wt), miss = [c.v == null && 'comida', t.v == null && !t.off && 'entreno', s.v == null && 'sueño'].filter(Boolean), tot = closed ? all : open ? null : sofar;
  return { d, open, closed, newer, ready: all, est: !closed && tot != null, live: open && !closed ? sofar : null, wt: closed && !t.off ? 100 : wt, total: tot, band: band(tot), word: WORD[band(tot)], miss, c, t, s, any: E.T.n > 0 || T.n > 0 || T.rest != null || Object.values(s.f).some(v => v != null) };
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
  return { days: D, ok: ok.length, of: past.length, running: b >= now.date, total: m(x => x.total), est: ok.filter(x => x.est).length, c: m(x => x.c.v ?? x.c.est), t: m(x => x.t.off ? null : x.t.v ?? x.t.est), s: m(x => x.s.v ?? x.s.est), sessions: sum(seen, x => x.t.n), rated: Q.length, quality: avg(Q), rests: seen.filter(x => x.t.isRest).length };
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
  if (T.v == null && !T.off) { if ((!T.n && !T.rest) || (T.n && T.skip.length)) out.push({ k: 't', id: 'rest' }); for (const x of T.list) if (!x.extra) out.push(...f('t', x.v, x.w.id)); }
  return [...out, ...(X.s.v == null ? f('s', X.s.f) : [])];
}
