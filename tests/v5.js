// Pruebas de la 2.1: presupuesto por categorías, balance del día y accesos. Todos los datos son ficticios.
import * as L from '../app/js/logic.js';
import * as M from '../app/js/money.js';
import * as B from '../app/js/balance.js';
import * as F from '../app/js/food.js';
import { parse } from '../app/js/parse.js';
import { allowed, context } from '../app/js/ai.js';

const R = '2026-12-28', NIGHT = { date: R, min: 1400, time: '23:20' }, NOON = { date: R, min: 900, time: '15:00' };
export function run(eq, DB) {
  /* ---------- Presupuesto ---------- */
  const g = (date, cat, amount, o = {}) => ({ id: date + cat + amount, type: 'gasto', date, cat, amount, title: cat, ...o }), st = { mBudget: null, budgets: [], budgetLog: [], stale: 10, mutedNotices: [], noticeLevel: 'normal' };
  const TX = [g('2026-12-02', 'Supermercado', 120), g('2026-12-10', 'Supermercado', 60), g('2026-12-11', 'Ocio', 40), g('2026-12-12', '', 15, { title: 'Bizum' }), g('2026-11-10', 'Supermercado', 300), { ...g('2026-12-01', '', 2000), type: 'ingreso' }];
  const S1 = { ...st, budgetLog: [{ m: '2026-12', total: 400, parts: [{ cat: 'Supermercado', v: 200 }, { cat: 'Ocio', v: 30 }] }] }, D = DB({ tx: TX, subs: [{ id: 's', title: 'Tele', amount: 10, every: 'monthly', next: '2026-12-30', cat: 'Suscripciones' }] });
  const b = M.budget(D, S1, '2026-12', R), c = n => b.cats.find(x => x.cat === n);
  eq('presupuesto: gastado, queda y cobros por llegar', [b.total, b.f.exp, b.left, b.due, b.free], [400, 235, 165, 10, 155]);
  eq('presupuesto: reparto por categoría', [c('Supermercado'), c('Ocio')].map(x => [x.v, x.b, x.left, x.state]), [[180, 200, 20, 'near'], [40, 30, -10, 'over']]);
  eq('presupuesto: sin repartir y gasto fuera del reparto', [b.given, b.rest, b.out], [230, 170, 15]);
  eq('presupuesto: al día cuenta hoy y descuenta los cobros', [b.days, b.day], [4, 38.75]);
  eq('presupuesto: lo que no tiene categoría se ve', c('Sin categoría').v, 15);
  const n = M.budget(D, st, '2026-12', R); eq('presupuesto: sin poner no se inventa', [n.total, n.left, n.cats.every(x => x.b == null)], [null, undefined, true]);
  eq('presupuesto: formato anterior sigue valiendo', L.budgetOf({ mBudget: 900, budgets: [{ cat: 'Ocio', v: 50 }] }, '2026-12'), { total: 900, parts: [{ cat: 'Ocio', v: 50 }], only: false });
  eq('presupuesto: solo con categorías, el total es la suma', L.budgetOf({ budgets: [{ cat: 'A', v: 50 }, { cat: 'B', v: 25 }] }, '2026-12').total, 75);
  const s2 = { ...st, mBudget: 900 }, l2 = M.setBudget(s2, '2026-12', { total: 700, parts: [] }), t2 = m => L.budgetOf({ ...s2, budgetLog: l2 }, m)?.total; eq('presupuesto: cambiarlo no toca los meses pasados', ['2026-11', '2026-12', '2027-01'].map(t2), [900, 700, 700]);
  const l3 = M.setBudget({ ...s2, budgetLog: l2 }, '2027-01', { total: 1500, parts: [] }, true), t3 = m => L.budgetOf({ budgetLog: l3 }, m)?.total; eq('presupuesto: solo este mes no se arrastra', ['2026-12', '2027-01', '2027-02'].map(t3), [700, 1500, 700]);
  eq('presupuesto: volver a «todos» quita la excepción del mes', L.budgetOf({ budgetLog: M.setBudget({ budgetLog: l3 }, '2027-01', { total: 800, parts: [] }) }, '2027-02').total, 800);
  eq('presupuesto: quitarlo lo quita de verdad', L.budgetOf({ mBudget: 900, budgetLog: M.setBudget(s2, '2026-12', { total: null, parts: [] }) }, '2026-12'), null);
  eq('presupuesto: un mes pasado no reserva cobros ni reparte por día', [S1, { ...st, mBudget: 900 }].map(s => M.budget(D, s, '2026-11', R)).map(x => [x.total, x.due, x.days, x.day ?? null, x.end]), [[null, 0, 0, null, null], [900, 0, 0, 0, null]]);
  eq('presupuesto: previsión sin lo fijo ni lo extraordinario', M.budget(DB({ tx: [g('2026-12-02', 'Vivienda', 500, { fixed: true }), g('2026-12-03', 'Ocio', 280), g('2026-12-04', 'Viajes', 200, { extra: true })] }), st, '2026-12', R).end, 1010);
  eq('presupuesto: la primera semana no se atreve', M.budget(DB({ tx: [g('2026-12-02', 'Ocio', 50)] }), st, '2026-12', '2026-12-04').end, null);
  eq('medias: solo meses cerrados con datos', M.averages([...TX, g('2026-10-05', 'Supermercado', 100), g('2026-10-06', 'Viajes', 900, { extra: true })], R), { n: 2, by: { Supermercado: 200 } });
  eq('redondeo cómodo', [12, 95, 101, 200].map(M.roundUp), [15, 95, 110, 200]);
  eq('categoría: manda la última elección del usuario', [M.catFor('mercadona', [g('2026-12-01', 'Regalos', 5, { title: 'Mercadona' })]), M.catFor('Mercadona', []), M.catFor('xyz', [])], ['Regalos', 'Supermercado', '']);
  eq('sin categoría: agrupa por concepto', M.loose([g(R, '', 5, { title: 'Bizum' }), g('2026-12-01', '', 7, { title: 'bizum' }), g(R, 'Ocio', 9)]).map(x => [x.ids.length, x.sum]), [[2, 12]]);
  const ids = s => L.notices(D, R, s).map(x => x.id); eq('avisos: categoría pasada', ids(S1).includes('bud-Ocio-2026-12'), true); eq('avisos: total superado', ids({ ...S1, budgetLog: [{ m: '2026-12', total: 200, parts: [] }] }).includes('bud-total-2026-12'), true); eq('avisos: sin presupuesto no hay', ids(st).some(x => /^(bud|near)/.test(x)), false);

  /* ---------- Balance del día ---------- */
  const me = { bSex: 'h', bCm: 180, bYear: 1996 }, meal = (type, kcal, o = {}) => ({ id: type + kcal, date: R, type, time: '14:00', title: type, kcal, prot: 30, carb: 0, fat: 0, tags: ['verdura', 'proteina'], ...o }), w = (o = {}) => ({ id: 'w', date: R, state: 'done', title: 'Fuerza', kind: 'fuerza', min: 60, ...o }), day = { id: R, date: R, weight: 75 };
  const an = (o, now = NIGHT, s = me) => B.analyse(DB(o), s, R, now), full = k => [meal('desayuno', k * .25), meal('comida', k * .4), meal('cena', k * .35)];
  const rest = F.resting({ sex: 'h', kg: 75, cm: 180, age: 30 }); eq('reposo por fórmula', rest, 1730);
  eq('gasto: cuerpo × 1,4 más ejercicio aparte', (x => [x.base, x.ex, x.need])(an({ daily: [day], workouts: [w()], meals: full(2600) })), [2420, 230, 2650]);
  eq('ejercicio: WHOOP manda y se le quita el reposo', B.burn(w({ kcal: 500 }), 75, 1730), { kcal: 430, src: 'dato' });
  eq('ejercicio: carrera por kilómetros', B.burn(w({ kind: 'carrera', km: 10, min: 50 }), 75, 1730), { kcal: 750, src: 'est' });
  eq('ejercicio: sin peso o sin duración no se inventa', [B.burn(w(), null, null).kcal, B.burn(w({ min: null }), 75, 1730).kcal, B.burn(w({ kind: 'otro', title: 'Algo' }), 75, 1730).kcal], [null, null, null]);
  eq('sin datos del cuerpo no hay gasto', (x => [x.need, x.target, x.state])(an({ meals: full(2000) }, NIGHT, {})), [null, null, 'sinref']);
  const state = (k, o = {}, now, s) => an({ daily: [day], meals: full(k), ...o }, now, s).state; eq('veredicto según lo comido', [1600, 2100, 2420, 2800, 3300].map(k => state(k)), ['poco', 'algo', 'bien', 'pasado', 'mucho']);
  eq('el mismo plato, con entreno, se queda corto', [state(2300), state(2300, { workouts: [w({ min: 120 })] })], ['bien', 'algo']);
  eq('a mediodía no se juzga el día', (x => [x.state, x.left])(an({ daily: [day], meals: [meal('comida', 900)] }, NOON)), ['marcha', 1520]);
  eq('día sin comidas: no se supone ayuno', an({ daily: [day], workouts: [w()] }).title, 'Comidas sin anotar'); eq('día sin nada', an({}).state, 'vacio');
  eq('una comida sin calorías deja el día abierto', an({ daily: [day], meals: [meal('comida', null), meal('cena', 700)] }).title, 'Faltan comidas por contar');
  const over = an({ daily: [day], meals: full(4000), workouts: [] }), txt = JSON.stringify(over.acts); eq('pasarse no lleva a compensar', [/ayun|restring|quema|come menos|compensar/i.test(txt.replace('no hay que compensarlo', '')), over.acts.length <= 3], [false, true]);
  eq('definir no baja del gasto en reposo ni recorta más del 10 %', (x => x.target >= rest && x.target >= x.need * .9 - 10)(an({ daily: [day], meals: full(2000) }, NIGHT, { ...me, bAim: 'definir' })), true);
  eq('recuperación baja: aflojar, no apretar', an({ daily: [{ ...day, recovery: 20 }], meals: [meal('comida', 900)], sessions: [{ id: 's', date: R, title: 'Series', kind: 'carrera' }] }, NOON).acts.some(x => x.act?.[1] === 'startses'), false);
  const dd = i => `2026-12-${22 + i}`, wk = k => DB({ daily: [{ id: '2026-12-01', weight: 75 }], meals: [0, 1, 2, 3, 4, 5].flatMap(i => full(k).map(x => ({ ...x, id: x.id + i, date: dd(i) }))) }), wa = B.week(wk(1500), me, R, NOON), wb = B.week(wk(2400), me, R, NOON); eq('semana: avisa si se come muy poco varios días', [wa.ok, wa.low, wb.low], [6, true, false]);
  const wx = B.week(DB({ daily: [day], meals: [meal('comida', 300, { date: dd(1) })] }), me, R, NOON); eq('semana: los días a medias no cuentan', [wx.ok, wx.eat, wx.low], [0, null, false]);

  /* ---------- Captura y privacidad ---------- */
  const p = t => { const r = parse(t, R); return [r.kind, r.log || null]; }; eq('captura: peso y sueño', ['peso 74,5', 'He dormido 7 horas y media', 'dormí 6h 30', 'peso 900'].map(p).map(x => x[1]), [{ weight: 74.5 }, { sleep: 7.5 }, { sleep: 6.5 }, null]);
  eq('captura: no confunde una tarea con el peso', p('Comprar peso para la cocina mañana')[0], 'task');
  const priv = DB({ tx: TX, daily: [day], workouts: [w()], meals: full(2000) }), base = { ...S1, ...me, lens: 'todo', aiFin: false, aiHealth: false }, now = { date: R, time: '23:20', min: 1400 };
  eq('IA: presupuesto y balance no salen sin permiso', /Presupuesto del mes|Balance de hoy|kcal/.test(context(priv, base, now)), false);
  const c2 = context(priv, { ...base, aiFin: true, aiHealth: true }, now); eq('IA: con permiso los recibe y sabe que es estimado', [/Presupuesto del mes/.test(c2), /Balance de hoy que calcula la app, ESTIMADO/.test(c2)], [true, true]);
  eq('IA: en modo trabajo no ve el balance', /Balance de hoy/.test(context(priv, { ...base, aiFin: true, aiHealth: true, lens: 'trabajo' }, now)), false); eq('IA: el filtro sigue cerrado', allowed(priv, base).meals.length, 0);
}
