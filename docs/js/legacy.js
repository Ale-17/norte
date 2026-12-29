// Nota anterior a la 3.2: mitad comida, mitad entreno. Solo se usa para enseñar, aparte y sin mezclarlos, los días previos al cambio.
// Hoy los puntos se suman según avanza el día. Un día pasado con comidas sin anotar se queda sin nota: no se inventa.
// Cuidado: comer de menos resta igual que comer de más, el descanso merecido puntúa y entrenar agotado no suma más.
import { addDays, sum, num } from './util.js';
import * as B from './balance.js';

const cut = v => Math.max(0, Math.min(1, v));
export const band = n => n == null ? 'no' : n >= 85 ? 'top' : n >= 70 ? 'alto' : n >= 50 ? 'medio' : 'bajo';
export const WORD = { top: 'Día redondo', alto: 'Muy buen día', medio: 'Buen día', bajo: 'Día flojo', no: 'Sin nota' };
const LIVE = { top: 'Día redondo', alto: 'Vas muy bien', medio: 'Vas bien', bajo: 'En marcha', no: 'Sin nota' };
/** Proteína de referencia: la que eligió el usuario o 1,6 g por kilo si ha dado su peso. */
export const protRef = (st, kg) => st.protGoal || (kg > 0 ? Math.round(kg * 1.6 / 5) * 5 : null);
const close = P => { const m = sum(P, p => p.max); return m ? Math.round(sum(P, p => p.got) / m * 100) : null; };   // lo que no se puede medir no cuenta

function food(A, st) {
  const T = A.food, P = [], pr = protRef(st, A.kg); if (!T.n) return { score: null, parts: [] };
  if (A.target && T.kcal != null) { const r = T.kcal / A.target, off = Math.abs(r - 1), v = !A.closed && r <= 1.1 ? cut(r / .9) : off <= .1 ? 1 : cut(1 - (off - .1) / .4); P.push({ k: 'energia', name: 'Energía', max: 35, got: 35 * v, text: `${num(T.kcal, 0)} de ${num(A.target, 0)} kcal` }); }
  if (pr && T.prot != null) P.push({ k: 'proteina', name: 'Proteína', max: 25, got: 25 * cut(T.prot / pr / .95), text: `${num(T.prot, 0)} de ${num(pr, 0)} g` });
  if (T.q != null) P.push({ k: 'calidad', name: 'Calidad', max: 25, got: 25 * cut((T.q - 1) / 3) * (A.closed ? 1 : cut(T.n / 3)), text: T.q >= 3.5 ? 'Alta' : T.q >= 2.5 ? 'Media' : 'Baja' });
  P.push({ k: 'verdura', name: 'Verdura y fruta', max: 15, got: 15 * cut(T.veg / 2), text: `${T.veg} de 2` });
  return { score: A.state === 'faltan' ? null : close(P), parts: P };
}
const trained = (db, d) => db.workouts.some(w => w.state === 'done' && w.date === d);
function train(db, st, A) {
  const d = A.d, W = A.works.map(x => x.w), n7 = [0, 1, 2, 3, 4, 5, 6].filter(i => trained(db, addDays(d, -i))).length, G = st.wkGoal || null, day = db.daily.find(x => x.id === d), tired = day?.recovery != null && day.recovery < 34;
  let run = 0; while (run < 14 && trained(db, addDays(d, -run - 1))) run++;
  const planned = db.sessions.some(s => s.date === d && s.kind === 'descanso'), earned = tired || run >= 1 || trained(db, addDays(d, -2)) || (G && n7 >= G);
  const rest = planned && earned || tired || run >= 6 || (G && n7 >= G && !W.length) ? 100 : planned ? 60 : !A.isToday && run >= 1 ? 70 : null;
  if (!W.length) {
    if (rest != null) return { score: rest, rest: true, stop: tired || run >= 6, parts: [{ k: 'descanso', name: 'Descanso', max: 100, got: rest, text: tired ? 'Recuperación baja' : run >= 6 ? `${run} días seguidos` : planned ? 'Elegido' : 'Entrenaste ayer' }], n7 };
    return { score: A.isToday ? 0 : Math.round(cut(n7 / (G || 3)) * 40), parts: [{ k: 'entrenar', name: 'Entreno', max: 100, got: A.isToday ? 0 : cut(n7 / (G || 3)) * 40, text: A.isToday ? 'Pendiente' : 'Sin entrenar' }], n7 };
  }
  const min = A.min || sum(W, w => (w.ex || []).reduce((a, e) => a + (e.sets || []).filter(s => s.d).length, 0)) * 3, hard = W.some(w => w.rpe >= 8 || w.strain >= 14), P = [{ k: 'entrenar', name: 'Entreno', max: 60, got: 60, text: 'Hecho' }];
  P.push({ k: 'duracion', name: 'Duración', max: G ? 25 : 40, got: (G ? 25 : 40) * cut(min / 45), text: min ? `${num(min, 0)} min` : 'Sin anotar' }); if (G) P.push({ k: 'ritmo', name: 'Esta semana', max: 15, got: 15 * cut(n7 / G), text: `${n7} de ${G} días` });
  let s = close(P); if ((tired && hard) || run >= 6) { P.push({ k: 'exceso', name: run >= 6 ? 'Sin descanso' : 'Recuperación baja', max: 0, got: -15, text: run >= 6 ? `${run + 1} días seguidos` : `${num(day.recovery, 0)} %` }); s = Math.max(0, s - 15); }
  return { score: s, parts: P, stop: tired || run >= 6, n7 };
}
/** Nota del día con sus dos mitades, cómo se reparten los puntos y lo que más sumaría ahora. */
export function score(db, st, d, now) {
  const A = B.analyse(db, st, d, now), F = food(A, st), T = train(db, st, A), open = A.isToday, total = open ? A.food.n || A.works.length || T.rest ? Math.round(((F.score || 0) + (T.score || 0)) / 2) : null : F.score == null ? null : Math.round((F.score + T.score) / 2);
  const up = [], half = p => Math.round((p.max - p.got) / sum(F.parts, x => x.max) * 50), part = k => F.parts.find(p => p.k === k), add = (pts, icon, text, act) => pts >= 3 && up.push({ pts, icon, text, act });
  if (open || F.score == null) {
    if (!A.food.n) add(50, 'food', open ? 'Anota tus comidas' : 'Anota lo que comiste', ['diameal', d]);
    else {
      const e = part('energia'), p = part('proteina'), v = part('verdura'), pr = protRef(st, A.kg);
      if (p && !A.closed) add(half(p), 'food', `${num(Math.max(0, pr - A.food.prot), 0)} g de proteína`, ['diameal', d]); if (v && !A.closed) add(half(v), 'heart', A.food.veg ? 'Una ración más de verdura' : 'Verdura o fruta', ['diameal', d]); if (e && !A.closed && A.food.kcal < A.target * .9) add(half(e), 'bolt', `Quedan ${num(A.left, 0)} kcal`, ['diameal', d]);
      if (A.state === 'faltan') add(25, 'food', 'Completa las comidas', ['diameal', d]);
    }
  }
  if (open && !A.works.length && !T.rest) { const s = db.sessions.find(x => x.date === d && !x.done && x.kind !== 'descanso'); add(50, 'gym', s ? s.title : 'Entrena', s ? ['startses', s.id] : ['train', '']); }
  return { d, open, total, band: band(total), word: (open ? LIVE : WORD)[band(total)], food: F, train: T, A, up: up.sort((a, b) => b.pts - a.pts).slice(0, 3), stop: T.stop && !A.works.length };
}
/** Varios días seguidos, media y racha de días con 70 o más. Hoy solo cuenta para la racha cuando ya llega. */
export function run(db, st, ref, now, n = 7) {
  const D = Array.from({ length: n }, (_, i) => score(db, st, addDays(ref, i - n + 1), now)), ok = D.filter(x => x.total != null && !x.open); let streak = 0;
  for (let i = n - 1; i >= 0; i--) { if (D[i].total >= 70) streak++; else if (!(D[i].open)) break; }
  return { days: D, n: ok.length, avg: ok.length ? Math.round(sum(ok, x => x.total) / ok.length) : null, streak };
}
