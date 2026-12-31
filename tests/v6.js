// Pruebas de la 3.1: nota del día y presupuesto solo con gastos. Todos los datos son ficticios.
import * as L from '../app/js/logic.js';
import * as M from '../app/js/money.js';
import { addDays } from '../app/js/util.js';

const R = '2026-12-28', NIGHT = { date: R, min: 1400, time: '23:20' }, NOON = { date: R, min: 900, time: '15:00' }, MORN = { date: R, min: 480, time: '08:00' };
export function run(eq, DB) {
  const me = { bSex: 'h', bCm: 180, bYear: 1996 }, meal = (type, kcal, o = {}) => ({ id: type + kcal + (o.date || ''), date: R, type, time: '14:00', title: type, kcal, prot: 45, carb: 0, fat: 0, tags: ['verdura', 'proteina', 'integral'], ...o }), w = (o = {}) => ({ id: 'w' + (o.date || ''), date: R, state: 'done', title: 'Fuerza', kind: 'fuerza', min: 60, ex: [], ...o }), day = { id: R, date: R, weight: 75 };
  /* ---------- Presupuesto ---------- */
  const g = (date, cat, amount, o = {}) => ({ id: date + cat + amount, type: 'gasto', date, cat, amount, title: cat, ...o }), S1 = { budgetLog: [{ m: '2026-12', total: 400, parts: [{ cat: 'Supermercado', v: 200 }, { cat: 'Ocio', v: 30 }] }], stale: 10, mutedNotices: [], noticeLevel: 'normal' }, bd = tx => M.budget(DB({ tx }), S1, '2026-12', R);
  eq('hoy: lo que queda entre los días que quedan', bd([g('2026-12-02', 'Supermercado', 200)]).hoy, 50);
  eq('hoy: gastar hoy baja lo de hoy, no lo recalcula', [bd([g('2026-12-02', 'Supermercado', 200), g(R, 'Ocio', 20)]).hoy, bd([g('2026-12-02', 'Supermercado', 200), g(R, 'Ocio', 70)]).hoy], [30, -20]);
  eq('hoy: un cobro fijo no cuenta como gasto del día', bd([g('2026-12-02', 'Supermercado', 200), g(R, 'Vivienda', 100, { fixed: true })]).hoy, 25);
  eq('ingresos: no cambian el presupuesto', bd([g('2026-12-02', 'Supermercado', 200), { ...g('2026-12-03', '', 5000), type: 'ingreso' }]).hoy, 50);
  const c = M.cover(S1, '2026-12', 'Supermercado', 'Ocio', 25), B = L.budgetOf({ ...S1, budgetLog: c }, '2026-12'); eq('cubrir: mueve sin cambiar el total y solo ese mes', [B.total, B.parts.map(p => p.v), L.budgetOf({ ...S1, budgetLog: c }, '2027-01').parts.map(p => p.v)], [400, [175, 55], [200, 30]]);
  eq('cubrir: hacia una categoría sin límite', L.budgetOf({ budgetLog: M.cover(S1, '2026-12', 'Supermercado', 'Viajes', 20) }, '2026-12').parts.find(p => p.cat === 'Viajes')?.v, 20);
}
