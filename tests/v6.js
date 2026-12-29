// Pruebas de la 3.1: nota del día y presupuesto solo con gastos. Todos los datos son ficticios.
import * as L from '../app/js/logic.js';
import * as M from '../app/js/money.js';
import * as Q from '../app/js/legacy.js';
import { addDays } from '../app/js/util.js';

const R = '2026-12-28', NIGHT = { date: R, min: 1400, time: '23:20' }, NOON = { date: R, min: 900, time: '15:00' }, MORN = { date: R, min: 480, time: '08:00' };
export function run(eq, DB) {
  const me = { bSex: 'h', bCm: 180, bYear: 1996 }, meal = (type, kcal, o = {}) => ({ id: type + kcal + (o.date || ''), date: R, type, time: '14:00', title: type, kcal, prot: 45, carb: 0, fat: 0, tags: ['verdura', 'proteina', 'integral'], ...o }), w = (o = {}) => ({ id: 'w' + (o.date || ''), date: R, state: 'done', title: 'Fuerza', kind: 'fuerza', min: 60, ex: [], ...o }), day = { id: R, date: R, weight: 75 };
  const full = (k, o) => [meal('desayuno', k * .25, o), meal('comida', k * .4, o), meal('cena', k * .35, o)], sc = (o, now = NIGHT, s = me, d = R) => Q.score(DB({ daily: [day], ...o }), s, d, now), Y = addDays(R, -1);

  const good = sc({ meals: full(2650), workouts: [w()] }); eq('nota: día completo', [good.total >= 90, good.train.score, good.band], [true, 100, 'top']);
  eq('nota: siempre entre 0 y 100', [0, 1200, 2650, 9000].map(k => sc({ meals: full(k), workouts: [w()] })).every(x => x.total >= 0 && x.total <= 100 && x.food.score >= 0 && x.food.score <= 100), true);
  const f = k => sc({ meals: full(k) }).food.parts.find(p => p.k === 'energia').got; eq('nota: comer de menos resta igual que comer de más', [Math.round(f(2420 * .7)), Math.round(f(2420 * 1.3))].reduce((a, b) => Math.abs(a - b)) <= 1, true); eq('nota: un 10 % arriba o abajo no resta', [f(2420 * .92), f(2420 * 1.08)], [35, 35]);
  eq('nota: por la mañana empieza sin nota, no en cero', (x => [x.total, x.up.map(u => u.pts)])(sc({}, MORN)), [null, [50, 50]]);
  const a = sc({ meals: [meal('desayuno', 600)] }, MORN), b = sc({ meals: [meal('desayuno', 600), meal('comida', 950)] }, NOON); eq('nota: hoy sube al avanzar el día', b.total > a.total, true);
  eq('nota: un día pasado sin comidas se queda sin nota', (x => [x.total, x.food.score, x.train.score])(sc({ workouts: [w({ date: Y })] }, NIGHT, me, Y)), [null, null, 100]);
  eq('nota: un día pasado a medias no se inventa', sc({ meals: [meal('comida', 700, { date: Y })], workouts: [w({ date: Y })] }, NIGHT, me, Y).total, null);
  eq('nota: descanso con recuperación baja puntúa entero y no pide entrenar', (x => [x.train.score, x.up.some(u => u.icon === 'gym')])(sc({ daily: [{ ...day, recovery: 20 }], meals: full(2400) })), [100, false]);
  eq('nota: entrenar duro agotado resta', sc({ daily: [{ ...day, recovery: 20 }], workouts: [w({ rpe: 9 })] }).train.score, 85);
  const streak = [1, 2, 3, 4, 5, 6].map(i => w({ date: addDays(R, -i) })); eq('nota: tras seis días seguidos toca descansar', [sc({ workouts: streak }).train.score, sc({ workouts: [...streak, w()] }).train.score], [100, 85]);
  eq('nota: descanso elegido tras entrenar puntúa entero', sc({ workouts: [w({ date: Y })], sessions: [{ id: 'd', date: R, kind: 'descanso', title: 'Descanso' }] }).train.score, 100);
  eq('nota: elegir descanso sin haber entrenado no da el máximo', sc({ sessions: [{ id: 'd', date: R, kind: 'descanso', title: 'Descanso' }] }).train.score, 60);
  eq('nota: el objetivo semanal solo cuenta si se elige', [sc({ workouts: [w()] }).train.parts.map(p => p.k), sc({ workouts: [w()] }, NIGHT, { ...me, wkGoal: 4 }).train.parts.map(p => p.k)], [['entrenar', 'duracion'], ['entrenar', 'duracion', 'ritmo']]);
  eq('nota: sin datos del cuerpo sigue habiendo nota', sc({ daily: [], meals: full(2000), workouts: [w()] }, NIGHT, {}).total > 0, true);
  eq('nota: los puntos por sumar no pasan de 100', (x => (x.total || 0) + x.up.reduce((s, u) => s + u.pts, 0) <= 101)(sc({ meals: [meal('desayuno', 300, { tags: ['ultra'], prot: 5 })] }, NOON)), true);
  const days = [1, 2, 3].flatMap(i => full(2650, { date: addDays(R, -i) })), rr = Q.run(DB({ daily: [{ ...day, id: addDays(R, -9), date: addDays(R, -9) }], meals: days, workouts: [1, 2, 3].map(i => w({ date: addDays(R, -i) })) }), me, R, MORN); eq('nota: racha sin castigar que hoy no haya acabado', [rr.streak, rr.n], [3, 3]);

  /* ---------- Presupuesto ---------- */
  const g = (date, cat, amount, o = {}) => ({ id: date + cat + amount, type: 'gasto', date, cat, amount, title: cat, ...o }), S1 = { budgetLog: [{ m: '2026-12', total: 400, parts: [{ cat: 'Supermercado', v: 200 }, { cat: 'Ocio', v: 30 }] }], stale: 10, mutedNotices: [], noticeLevel: 'normal' }, bd = tx => M.budget(DB({ tx }), S1, '2026-12', R);
  eq('hoy: lo que queda entre los días que quedan', bd([g('2026-12-02', 'Supermercado', 200)]).hoy, 50);
  eq('hoy: gastar hoy baja lo de hoy, no lo recalcula', [bd([g('2026-12-02', 'Supermercado', 200), g(R, 'Ocio', 20)]).hoy, bd([g('2026-12-02', 'Supermercado', 200), g(R, 'Ocio', 70)]).hoy], [30, -20]);
  eq('hoy: un cobro fijo no cuenta como gasto del día', bd([g('2026-12-02', 'Supermercado', 200), g(R, 'Vivienda', 100, { fixed: true })]).hoy, 25);
  eq('ingresos: no cambian el presupuesto', bd([g('2026-12-02', 'Supermercado', 200), { ...g('2026-12-03', '', 5000), type: 'ingreso' }]).hoy, 50);
  const c = M.cover(S1, '2026-12', 'Supermercado', 'Ocio', 25), B = L.budgetOf({ ...S1, budgetLog: c }, '2026-12'); eq('cubrir: mueve sin cambiar el total y solo ese mes', [B.total, B.parts.map(p => p.v), L.budgetOf({ ...S1, budgetLog: c }, '2027-01').parts.map(p => p.v)], [400, [175, 55], [200, 30]]);
  eq('cubrir: hacia una categoría sin límite', L.budgetOf({ budgetLog: M.cover(S1, '2026-12', 'Supermercado', 'Viajes', 20) }, '2026-12').parts.find(p => p.cat === 'Viajes')?.v, 20);
}
