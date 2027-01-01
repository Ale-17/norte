// Nota del día: 40 % comida, 40 % entreno y 20 % sueño, con la vara de un deportista de alto nivel. Reglas puras y visibles.
// Norte propone lo que sale de los registros y la persona lo confirma. Lo que no se sabe queda pendiente: nunca vale cero.
// El 100 es hacerlo todo como en alto rendimiento; un día correcto a secas se queda a medias. De dónde sale cada medida: ARQUITECTURA.md.
// Un descanso ganado no suma ni resta: la nota sale de la comida y el sueño. No puntúan el peso ni comer de menos.
// Un día pasado sin confirmar lleva la nota estimada con los registros; si faltan las comidas, se queda sin nota.
import { addDays, sum, num, plural, plain, cap } from './util.js';
import * as F from './food.js';
import { meal as plate, foods } from './plate.js';
import { body, burn, protRef, DAYF } from './balance.js';
import { effort, join, line, reasons } from './effort.js';

export const VER = 4, PART = { c: 40, t: 40, s: 20 };
/** Factores: clave, nombre, peso y palabras para 0, 50, 75 y 100. */
export const FACT = {
  c: [['c1', 'Comida sana', 35, ['Nada', 'Poco', 'Bastante', 'Mucho']], ['c5', 'Proteína', 20, ['Muy poca', 'A medias', 'Casi', 'Toda']], ['c2', 'Verdura y fruta', 15, ['Nada', 'Algo', 'Bastante', 'Mucha']], ['c4', 'Sin caprichos', 20, ['Muchos', 'Alguno', 'Casi', 'Ninguno']], ['c3', 'Energía justa', 10, ['No', 'A medias', 'Casi', 'Sí']]],
  t: [['t1', 'Cantidad', 50, ['Nada', 'Poca', 'Bastante', 'Completa']], ['t2', 'Calidad', 50, ['Floja', 'Regular', 'Buena', 'Muy buena']]],
  s: [['s1', 'Duración', 45, ['Nada', 'Corta', 'Casi', 'Suficiente']], ['s2', 'Calidad', 20, ['Mala', 'Regular', 'Buena', 'Muy buena']], ['s3', 'Horario regular', 25, ['No', 'Regular', 'Bastante', 'Sí']], ['s4', 'Al despertar', 10, ['Fatal', 'Regular', 'Bien', 'Como nuevo']]]
};
export const LEVEL = [0, 50, 75, 100];
const fix = v => Math.round(v * 1e4) / 1e4, avg = L => L.length ? fix(sum(L, x => x) / L.length) : null;
/** Se redondea solo al mostrar, y el medio punto sube. */
export const show = v => v == null ? null : Math.floor(fix(v) + .5);
export const band = v => v == null ? 'no' : show(v) >= 90 ? 'top' : show(v) >= 80 ? 'alto' : show(v) >= 65 ? 'medio' : 'bajo';
export const WORD = { top: 'Muy bien', alto: 'Bien', medio: 'Con margen', bajo: 'Flojo', no: 'Pendiente' };
export const whole = (k, v) => FACT[k].every(([f]) => v[f] != null) ? k === 't' ? join(v.t1, v.t2) : fix(sum(FACT[k], ([f, , w]) => w * v[f]) / 100) : null;
const part = (k, v) => fix(sum(FACT[k], ([f, , w]) => w * (v[f] ?? 0)) / 100);
export const total = (c, t, s) => c == null || t == null || s == null ? null : fix((c * PART.c + t * PART.t + s * PART.s) / 100);

/* ---------- Lo que proponen los registros ---------- */
/** Una curva exigente: lo correcto se queda a medias y solo lo muy bueno pasa de 90. */
const HARD = [[0, 0], [35, 8], [50, 25], [65, 48], [75, 64], [85, 82], [92, 94], [97, 100]], GREEN = [[0, 0], [100, 15], [200, 40], [300, 68], [400, 90], [500, 100]], PROT = [[.4, 0], [.6, 25], [.75, 52], [.9, 82], [1, 100]], FUEL = [[.55, 0], [.7, 30], [.8, 60], [.9, 92], [.95, 100], [1.15, 100], [1.3, 75], [1.6, 40]];
/** Energía que pide el día: la elegida a mano o la que sale del cuerpo, el ejercicio y el objetivo. */
function fuel(db, st, d) {
  const B = body(db, st, d), W = db.workouts.filter(w => w.state === 'done' && w.date === d), need = B.rest ? B.rest * DAYF + sum(W, w => burn(w, B.kg, B.rest).kcal || 0) : null;
  return { rest: B.rest, prot: protRef(st, B.kg), kcal: st.gFix && st.kcalGoal ? st.kcalGoal : need ? Math.max(B.rest, need * (F.AIMS[st.bAim]?.k || 1)) : st.kcalGoal || null };
}
/** `ref`: lo que pide el día. `full`: el día ya está comido; antes no se juzga lo que aún puede llegar. */
function eaten(meals, d, ref, full) {
  const T = F.day(meals, d), main = T.list.filter(m => m.type !== 'snack'), J = T.list.map(m => plate(m)).filter(Boolean), K = sum(J, x => x.kcal), junk = sum(J, x => x.junk), green = sum(J, x => x.grams), n = new Set(main.map(m => m.type)).size, meals3 = Math.max(n, Math.min(3, main.length)), good = K ? fix(sum(J, x => x.v * x.kcal) / K) : J.length ? 100 : null, rich = main.length > 1 || T.n > 2, known = full && rich && !T.partial && T.kcal > 0, booze = T.list.some(m => m.tags?.includes('alcohol') || foods(m).some(x => x.tags.includes('alcohol')));
  // Proteína del día frente a la referencia y en cuántas tomas llega: de poco sirve toda de golpe.
  const P = T.list.filter(m => m.prot >= 20).length, p = known && ref.prot > 0 && T.prot != null ? fix(line(T.prot / ref.prot, PROT) * .8 + [0, 25, 60, 90, 100][Math.min(4, P)] * .2) : null;
  // Energía: comer mucho menos de lo que gasta el cuerpo parado nunca sube la nota, y quedarse corto resta antes que pasarse.
  const low = known && ref.rest > 0 && T.kcal < ref.rest * .85, e = low ? 0 : known && ref.kcal > 0 ? fix(line(T.kcal / ref.kcal, FUEL)) : null, gap = ref.kcal ? Math.round((T.kcal - ref.kcal) / 50) * 50 : 0;
  // Cualquier capricho resta; un tercio del día a base de ellos se lo lleva todo, y el alcohol frena la recuperación.
  const treat = K ? fix(Math.max(0, (100 - 40 * Math.min(1, junk / 60)) * (1 - Math.min(1, Math.max(junk / K / .35, junk / 800))) - (booze ? 20 : 0))) : J.length ? 100 : null, bad = [...new Set(J.flatMap(x => x.bad))], v2 = J.length ? fix(line(green, GREEN)) : null;
  const why = [], add = (ok, text) => why.push({ ok, text });
  if (T.n) {
    if (good != null) add(good >= 82 ? 1 : good < 65 ? -1 : 0, good >= 90 ? 'Comida muy sana' : good >= 82 ? 'Comida sana' : good >= 65 ? 'Comida normal' : good >= 38 ? 'Comida poco sana' : 'Comida nada sana'); if (bad.length) add(-1, cap(bad.slice(0, 3).join(', ')));
    if (J.length) add(green >= 400 ? 1 : green >= 250 || !full ? 0 : -1, green >= 30 ? `${num(Math.round(green / 10) * 10, 0)} g de verdura y fruta` : 'Sin verdura ni fruta');
    if (p != null) add(T.prot >= ref.prot * .97 ? 1 : T.prot >= ref.prot * .85 ? 0 : -1, `${num(T.prot, 0)} de ${num(ref.prot, 0)} g de proteína`); else if (full && !T.list.some(m => m.tags?.includes('proteina'))) add(-1, 'Sin proteína');
    if (low) add(-1, 'Muy poca comida'); else if (e != null && e < 90) add(e < 70 ? -1 : 0, gap < 0 ? `Faltan ${num(-gap, 0)} kcal` : `${num(gap, 0)} kcal de más`);
    if (full && meals3 < 3) add(meals3 === 2 ? 0 : -1, meals3 === 1 ? 'Solo una comida principal' : meals3 ? 'Dos comidas principales' : 'Solo picoteo');
  }
  return { T, why, bad, enough: rich, raw: J.length ? { green, junk, booze, prot: known ? T.prot ?? null : null, need: ref.prot || null } : null, v: { c1: good == null ? null : fix(line(good, HARD)), c5: p, c2: full || v2 >= 90 ? v2 : null, c4: treat, c3: e }, text: { c1: J.length ? plural(J.length, 'comida', 'comidas') : '', c5: T.prot != null && ref.prot > 0 ? `${num(T.prot, 0)} de ${num(ref.prot, 0)} g` : '', c2: J.length ? `${num(Math.round(green / 10) * 10, 0)} de 500 g` : '', c3: T.kcal != null && ref.kcal > 0 && rich ? `${num(T.kcal, 0)} de ${num(Math.round(ref.kcal / 10) * 10, 0)} kcal` : '', c4: junk > 0 ? `${num(junk, 0)} kcal` : '' } };
}
/** Estimación de un pilar con lo que se sabe de él; lo desconocido no pesa. */
const guess = (k, v) => { const L = FACT[k].filter(([f]) => v[f] != null), w = sum(L, f => f[2]); return w ? fix(sum(L, ([f, , x]) => x * v[f]) / w) : null; };
/** Entreno sin contestar: puntúa lo que se ha hecho. Sin entrenar la nota baja; solo un descanso que tocaba se queda fuera. */
function moved(db, st, d, T, day) {
  const on = i => db.workouts.some(w => w.state === 'done' && w.date === addDays(d, -i) && (effort(w).v ?? 60) >= 35), goal = Math.min(6, st?.wkGoal || 4), week = [1, 2, 3, 4, 5, 6].filter(on).length, tired = day?.recovery != null && day.recovery < 34, off = text => ({ v: null, off: true, why: [{ ok: 0, text }] }); let gap = 1, run = 0; while (gap < 15 && !on(gap)) gap++; while (run < 14 && on(run + 1)) run++;
  const none = T.skip.length ? 5 : week >= goal && gap < 3 ? 30 : gap === 1 ? 20 : gap === 2 ? 10 : 0;
  if (T.n) {
    const L = T.list.map(x => ({ x, v: join(x.v.t1 ?? 50, x.v.t2 ?? 55) })), all = fix(100 * (1 - L.reduce((a, l) => a * (1 - l.v / 100), 1))), over = all >= 35 && run >= 6 || tired && T.list.some(x => x.w.rpe >= 8 || x.w.strain >= 14), easy = all < 35;
    if (easy && (T.calm || tired || run >= 5)) return off('Descanso con algo suave');
    // Algo suave siempre es más que nada, pero no un entreno.
    const v = Math.max(none + all * .15, all - (over ? 20 : 0) - (T.skip.length ? 15 : 0)), much = 100 * (1 - L.reduce((a, { x }) => a * (1 - (x.v.t1 ?? 50) / 100), 1)), W = sum(L, l => l.x.v.t1 ?? 50) || 1, best = L.reduce((a, l) => l.v > a.v ? l : a), one = L.length === 1;
    // Lo que acompaña al entreno principal siempre suma: un paseo no le baja la calidad ni se señala como algo malo.
    const fine = Math.max(best.x.v.t2 ?? 55, sum(L, l => (l.x.v.t2 ?? 55) * (l.x.v.t1 ?? 50)) / W), sign = l => l.v >= 60 ? 1 : l !== best && all - best.v > 0 ? l.v >= 5 ? 1 : 0 : l.v >= 40 ? 0 : -1;
    return { v: fix(Math.min(100, v)), duo: [['Cantidad', fix(much)], ['Calidad', fix(fine)]], why: [...[...L].sort((a, b) => b.v - a.v).flatMap(l => { const x = l.x; return [{ ok: sign(l), text: `${x.w.title}${x.w.min > 0 ? `, ${num(x.w.min, 0)} min` : ''}` }, ...(one ? reasons(x.e, x.v.t2) : [])]; }), ...(over ? [{ ok: -1, text: run >= 6 ? `${run + 1} días sin descansar` : 'Recuperación baja' }] : []), ...T.skip.map(x => ({ ok: -1, text: `${x.title}, sin hacer` }))] };
  }
  const said = T.rest === 'no'; if (T.isRest && (week >= goal - 1 || run >= 3 || tired || !db.workouts.some(w => w.state === 'done' && w.date < d))) return off('Descanso ganado'); if (!said && tired) return off('Recuperación baja: descanso'); if (!said && run >= 5) return off(`Descanso tras ${run} días`);
  // Descansar con la semana a medias no es lo mismo que un descanso ganado.
  if (T.isRest) return { v: 25 + fix(40 * week / goal), why: [{ ok: -1, text: 'Descanso con la semana a medias' }, { ok: 0, text: `${week} de ${plural(goal, 'entreno', 'entrenos')}` }] };
  return { v: none, why: [{ ok: -1, text: T.skip.length ? `${T.skip.map(x => x.title).join(', ')}, sin hacer` : gap > 14 ? 'Dos semanas sin entrenar' : gap > 2 ? `${gap} días sin entrenar` : 'Sin entrenar' }, ...(week && !T.skip.length ? [{ ok: 0, text: `${plural(week, 'entreno', 'entrenos')} esos días` }] : [])] };
}
/** Lo que uno se mueve el resto del día: una décima parte del entreno. Diez mil pasos es estar bien; el 100 pide más. Un descanso ganado sigue fuera. */
const WALK = [[2000, 0], [5000, 28], [7500, 58], [10000, 84], [12500, 100]];
function stroll(mv, steps, kept) {
  const walk = steps != null ? fix(line(steps, WALK)) : kept; if (walk == null || mv.off || mv.v == null) return mv;
  return { ...mv, walk, steps, v: fix(mv.v * .9 + walk * .1), why: [...mv.why, ...(steps != null ? [{ ok: walk >= 80 ? 1 : walk >= 45 ? 0 : -1, text: `${num(Math.round(steps / 10) * 10, 0)} pasos` }] : [])] };
}
/** Fracción de series hechas, si el entreno llevaba series. Pasarse no suma. */
export function done(w) { const S = (w.ex || []).flatMap(e => e.sets || []), n = S.filter(s => s.d).length; return S.length ? { n, of: S.length, v: n >= S.length ? 100 : n / S.length >= .75 ? 75 : n ? 50 : null } : null; }
function trained(db, rec, d) {
  const W = db.workouts.filter(w => w.state === 'done' && w.date === d), P = db.sessions.filter(s => s.date === d && s.kind !== 'descanso'), own = new Set(), is = (p, w) => w.session === p.id || p.done === w.id;
  for (const p of P) { const w = W.find(w => is(p, w) && !own.has(w.id)); if (w) own.add(w.id); }
  let open = P.filter(p => !W.some(w => is(p, w))); for (const w of W) if (open.length && !own.has(w.id)) { own.add(w.id); open = open.slice(1); }   // hacer otra cosa también es cumplir el día
  const L = W.map(w => { const x = done(w), r = rec?.w?.[w.id] || {}, e = effort(w, db.workouts), v = { t1: r.t1 ?? e.t1, t2: r.t2 ?? e.t2 }; return { w, v, e, mine: r, text: { t1: w.min > 0 ? `${num(w.min, 0)} min` : x ? `${x.n} de ${plural(x.of, 'serie', 'series')}` : '' }, extra: P.length > 0 && !own.has(w.id), score: whole('t', v), part: part('t', v) }; });
  const rest = !W.length ? rec?.rest || (db.sessions.some(s => s.date === d && s.kind === 'descanso') ? 'plan' : null) : null, base = L.filter(x => !x.extra), skip = W.length ? open : P, gap = skip.length > 0 && !rec?.rest && !rest;
  const val = !W.length ? rest === 'no' ? 0 : null : gap || base.some(x => x.score == null) ? null : avg([...base.map(x => x.score), ...(rec?.rest === 'no' ? skip.map(() => 0) : [])]);
  return { list: L, planned: P, skip, rest, isRest: rest === 'plan' || rest === 'adapt', calm: db.sessions.some(s => s.date === d && s.kind === 'descanso'), v: val, part: val ?? avg(base.map(x => x.part)) ?? 0, quality: avg(L.map(x => x.score).filter(x => x != null)), n: W.length, rated: L.filter(x => x.score != null).length };
}
const LONG = [[.6, 0], [.7, 18], [.8, 42], [.85, 56], [.9, 72], [.95, 88], [1, 100]], EFF = [[70, 0], [80, 35], [85, 60], [90, 85], [94, 100]], SAME = [[40, 0], [60, 30], [70, 52], [80, 76], [90, 95], [95, 100]];
/** Horas frente a lo que pide el cuerpo. Por debajo de siete ya es dormir poco para quien entrena, pida lo que pida. */
const hours = (h, need) => fix(Math.min(line(h / need, LONG), h < 6 ? 30 : h < 7 ? 65 : 100));
/** Las horas que toca dormir: lo que el cuerpo pide de base y por el esfuerzo del día. La deuda de otras noches tiene su sitio y aquí no cuenta: ya restó entonces. */
export const target = y => y?.nBase > 0 ? Math.min(9, Math.max(7, y.nBase + Math.max(0, y.nLoad || 0))) : y?.need > 0 ? Math.min(8.5, Math.max(7, y.need)) : null;
function slept(day, rec) {
  const m = rec?.f || {}, goal = target(day), w = day?.sleep > 0 && goal > 0, v = { s1: m.s1 ?? (w ? hours(day.sleep, goal) : null), s2: m.s2 ?? (day?.eff != null ? fix(line(day.eff, EFF)) : null), s3: m.s3 ?? (day?.cons != null ? fix(line(day.cons, SAME)) : null), s4: m.s4 ?? (day?.energy > 0 ? (day.energy - 1) * 25 : null) };
  return { v, live: m.s1 == null && w || m.s2 == null && day?.eff != null || m.s3 == null && day?.cons != null, text: { s1: day?.sleep > 0 ? `${num(day.sleep)} h${goal ? ` de ${num(goal)} h` : ''}` : '', s2: day?.eff != null ? `${num(day.eff, 0)} %` : '', s3: day?.cons != null ? `${num(day.cons, 0)} %` : '' } };
}
const rested = (y, v) => [...(y?.sleep > 0 ? [{ ok: v.s1 == null ? 0 : v.s1 >= 90 ? 1 : v.s1 < 75 ? -1 : 0, text: `${num(y.sleep)} h${target(y) ? ` de ${num(target(y))} h` : ''}` }] : []), ...(v.s2 != null ? [{ ok: v.s2 >= 85 ? 1 : v.s2 < 70 ? -1 : 0, text: v.s2 >= 85 ? 'Buena calidad' : v.s2 < 70 ? 'Mala calidad' : 'Calidad normal' }] : []), ...(v.s3 != null && v.s3 < 52 ? [{ ok: -1, text: 'Horario irregular' }] : [])];
/** Dónde se han quedado los puntos: cada factor con lo que habría sumado hecho del todo. De más a menos. */
const LOST = { c4: 'Caprichos', c3: 'Energía', s1: 'Horas de sueño', s2: 'Calidad del sueño', s3: 'Horario de sueño' };
function gains(c, t, s, wt) {
  if (!wt) return []; const L = [], put = (k, id, name, text, pts) => pts >= 1 && L.push({ k, id, name, text, pts: fix(pts) });
  for (const [k, X] of [['c', c], ['s', s]]) if (X.est != null) { const F1 = FACT[k].filter(([f]) => X.f[f] != null), W = sum(F1, f => f[2]); for (const [f, n, w] of F1) put(k, f, LOST[f] || n, f === 'c1' ? '' : f === 'c4' && c.bad?.length ? cap(c.bad.slice(0, 2).join(', ')) : X.text[f] || '', (100 - X.f[f]) * w / W * PART[k] / wt); }
  if (!t.off && t.est != null) { const foot = t.walk == null ? 0 : (100 - t.walk) * .1; put('t', 'p', 'Pasos', t.steps != null ? num(t.steps, 0) : '', foot * PART.t / wt); if (t.duo) { const [a, b] = t.duo.map(x => x[1]), full = Math.max(0, 100 - t.est - foot) * PART.t / wt, da = 100 - a, dq = 100 - b; if (da + dq > 0) { put('t', 't1', 'Cantidad de entreno', t.list.map(x => x.text.t1).filter(Boolean).join(' y '), full * da / (da + dq)); put('t', 't2', 'Calidad del entreno', '', full * dq / (da + dq)); } } else put('t', 't', 'Entreno', t.why[0]?.text || '', Math.max(0, 100 - t.est - foot) * PART.t / wt); }
  return L.sort((a, b) => b.pts - a.pts);
}
/** Lo que suele valer un buen entreno suyo: la mitad mejor de las últimas seis semanas. Sin historia, 75. */
function habit(db, d) {
  const a = addDays(d, -42), M = new Map(); for (const w of db.workouts) if (w.state === 'done' && w.date >= a && w.date < d) { const v = effort(w).v ?? 0; if (v >= 35) M.set(w.date, Math.max(M.get(w.date) || 0, v)); }
  const L = [...M.values()].sort((x, y) => y - x); return L.length < 3 ? 75 : Math.min(95, avg(L.slice(0, Math.ceil(L.length / 2))));
}
/** Un día entero. `rec` es lo que la persona ha confirmado; sin cerrar, la nota sigue pendiente. */
export function score(db, st, d, now, rec = (db.scores || []).find(x => x.id === d)) {
  const full = d < now.date || now.min >= 1320 || (db.meals || []).some(x => x.date === d && x.type === 'cena'), E = eaten(db.meals || [], d, fuel(db, st || {}, d), full), m = rec?.f || {}, cv = { c1: m.c1 ?? E.v.c1, c2: m.c2 ?? E.v.c2, c3: m.c3 ?? E.v.c3, c4: m.c4 ?? E.v.c4, c5: m.c5 ?? E.v.c5 }, T = trained(db, rec, d), dy = db.daily.find(x => x.id === d), S = slept(dy, rec), closed = !!rec?.closed;
  const c = { v: whole('c', cv), f: cv, text: E.text, part: part('c', cv), T: E.T, bad: E.bad, raw: E.raw }, s = { v: whole('s', S.v), f: S.v, text: S.text, part: part('s', S.v), live: S.live }, t = { ...T };
  // El sueño leído de WHOOP no se guarda: si ahora no está, vale el resultado que se confirmó al cerrar.
  const old = closed && (rec.v || 1) < VER, gone = c.v == null;
  if (old) for (const [x, k] of [[c, 'C'], [t, 'T'], [s, 'S']]) if (rec[k] != null) { x.v = rec[k]; x.part = rec[k]; }   // las notas cerradas con las reglas de antes se quedan como estaban
  if (closed) for (const [x, k] of [[c, 'C'], [t, 'T'], [s, 'S']]) if (x.v == null && rec[k] != null) { x.v = rec[k]; x.part = rec[k]; }
  if (S.v.s1 == null && dy?.sleep > 0) S.v = { ...S.v, s1: hours(dy.sleep, 8) };   // sin saber cuánto necesita, ocho horas; solo para estimar
  // Sin confirmar: cada pilar con lo que se sabe. Hoy, no haber entrenado no cuenta hasta las diez de la noche.
  const free = moved(db, st, d, T, dy).off, newer = closed && (gone || T.v == null && T.rest !== 'no' && !free);
  const open = d === now.date, late = !open || now.min >= 1320, mv = stroll(moved(db, st, d, T, dy), old || !late ? null : dy?.steps != null ? dy.steps : null, old || !late ? null : rec?.P ?? null), said = Object.keys(m).some(k => k[0] === 'c');
  // Con todo sabido, el pilar es el mismo que se estima: cuentan todos los entrenos del día.
  if (!old && T.n && T.v != null) t.v = mv.off ? null : mv.v;
  // Decir «No entrené» da lo mismo que se había estimado; una nota ya cerrada conserva la suya.
  if (!T.n && T.rest === 'no') t.v = t.part = closed && rec.T != null ? rec.T : mv.v;
  c.est = c.v != null && said ? c.v : (open || E.enough) ? guess('c', cv) : null; c.why = E.why; t.duo = !old && !mv.off && mv.duo; t.walk = mv.walk ?? null; t.steps = mv.steps ?? null; t.off = (old ? rec.T == null && rec.N != null : !!mv.off) && !(closed && t.v != null) && (T.n > 0 || T.rest != null || late || !!mv.off); t.est = t.v ?? (T.n || T.rest || late ? mv.v : null); t.why = closed && !T.n && !T.rest ? [] : T.n || T.rest || late || mv.off ? mv.why : []; s.est = s.v ?? (S.v.s1 == null && S.v.s2 == null ? null : guess('s', S.v)); s.why = rested(dy, S.v);
  // Con WHOOP sin leer ese día no se sabe si hubo entreno: queda pendiente, no a cero.
  const blind = !T.n && !T.rest && t.v == null && !!db.blind?.(d); if (blind) { t.est = null; t.why = []; t.off = false; } t.blind = blind;
  if (!open && !closed && !E.T.n && !T.n && !T.rest && s.est == null) { t.est = null; t.why = []; t.off = false; }   // un día sin ningún registro no enseña nada
  // Con descanso, la comida y el sueño se reparten su parte.
  const all = t.off ? c.v == null || s.v == null ? null : fix((c.v * PART.c + s.v * PART.s) / (PART.c + PART.s)) : total(c.v, t.v, s.v), known = [c, t, s].map((x, i) => [x.est, [PART.c, PART.t, PART.s][i]]).filter(x => x[0] != null), wt = sum(known, x => x[1]), sofar = c.est == null || (!open && t.est == null && !t.off) ? null : fix(sum(known, x => x[0] * x[1]) / wt), 
    // Hoy sin entrenar: la nota que se lleva cuenta el día como está, y aparte se dice hasta dónde llega si se entrena. Un descanso ganado no entra aquí.
    pend = open && !closed && c.est != null && t.est == null && !t.off && !mv.off ? (v => ({ none: mv.v, train: v, now: fix((sofar * wt + mv.v * PART.t) / (wt + PART.t)), reach: fix((sofar * wt + v * PART.t) / (wt + PART.t)) }))(Math.max(mv.v, habit(db, d))) : null,
    miss = [c.v == null && 'comida', t.v == null && !t.off && 'entreno', s.v == null && 'sueño'].filter(Boolean), tot = closed ? old && rec.N != null ? rec.N : all : open ? null : sofar;
  const gain = old ? [] : gains(c, t, s.v == null ? { ...s, f: S.v } : s, pend ? wt + PART.t : wt);
  return { d, open, closed, newer, gain, ready: all, est: !closed && tot != null, live: open && !closed ? pend ? pend.now : sofar : null, pend, wt: closed && !t.off ? 100 : wt, total: tot, band: band(tot), word: WORD[band(tot)], miss, c, t, s, any: E.T.n > 0 || T.n > 0 || T.rest != null || Object.values(s.f).some(v => v != null) };
}
/** Lo que se guarda al confirmar: las respuestas y los resultados, no las cifras de WHOOP. */
export function seal(X, rec, at) {
  // Solo se guarda lo contestado: lo que sale de los registros se vuelve a calcular si cambian.
  const f = { ...(rec.f || {}) }, w = Object.fromEntries(X.t.list.map(x => [x.w.id, Object.fromEntries(Object.entries(x.v).filter(e => e[1] != null))])), out = { date: X.d, v: VER, f, w, rest: rec.rest || (X.t.rest === 'plan' ? 'plan' : ''), ...(rec.why && ['adapt', 'no'].includes(rec.rest) ? { why: rec.why } : {}), C: X.c.v, T: X.t.v, S: X.s.v, ...(X.t.walk != null ? { P: X.t.walk } : {}) };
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
