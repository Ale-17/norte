// Una sola nota, calculada con los registros, y presupuesto sin barras. Datos ficticios.
import * as Q from '../app/js/score.js';
import * as F from '../app/js/food.js';
import { addDays } from '../app/js/util.js';

const R = '2027-02-16', now = { date: '2027-02-17', min: 600 };
export async function run(eq) {
  const eat = (t, d = R) => F.splitDay(t).map((m, i) => ({ id: d + i, date: d, type: m.type, title: m.title, tags: m.tags, items: m.items, ...F.total(m.items) })), w = n => ({ id: 'w' + n, date: addDays(R, -n), state: 'done', title: 'Fuerza', ex: [] });
  const go = (meals, W = [], o = {}, at = now, d = R) => Q.score({ workouts: W, sessions: [], daily: [], scores: [], meals: meals ? eat(meals, d) : [], ...o }, {}, d, at), night = { daily: [{ id: R, sleep: 7.2, need: 8, eff: 90, cons: 70 }] };
  const BAD = 'Desayuno: croissant y cafe con leche. Comida: hamburguesa con patatas fritas y coca cola. Cena: pizza y 2 cervezas', GOOD = 'Desayuno: yogur con avena y platano. Comida: lentejas y ensalada. Cena: salmon con verduras';
  const a = go(BAD, [w(1), w(3)], night), b = go(GOOD, [{ ...w(0), min: 60 }, w(2)], night);
  eq('nota: comer mal y no entrenar suspende; comer bien y entrenar es un buen día', [a.total < 50, a.c.est < 35, b.total >= 75, a.est, a.closed], [true, true, true, true, false]);
  eq('nota: cada pilar dice qué suma y qué resta', [a.c.why.filter(x => x.ok < 0).map(x => x.text), a.t.why[0].text, b.t.why[0]], [['Comida nada sana', 'Croissant, hamburguesa, patatas fritas', 'Sin verdura ni fruta'], 'Sin entrenar', { ok: 1, text: 'Fuerza, 60 min' }]);
  eq('nota: sin comidas bastantes no se inventa', [go('', [w(0)]).total, go('Comida: paella', [w(0)]).total], [null, null]);
  eq('nota: sin sueño se reparte entre las otras dos', (x => [x.wt, Math.abs(x.total - (x.c.est + x.t.est) / 2) < .01])(go(GOOD, [w(0)])), [80, true]);
  const t = (W, o) => go(GOOD, W, o).t.est; eq('nota: sin entrenar siempre baja, salvo un descanso que tocaba', [t([1, 2, 4].map(w)), t([w(1)]), t([w(2)]), t([w(6)]), t([]), t([1, 2, 3, 4, 5].map(w)), t([], { daily: [{ id: R, recovery: 20 }] }), t([], { sessions: [{ id: 'd', date: R, kind: 'descanso' }] })], [20, 20, 10, 0, 0, null, null, null]);
  eq('nota: decir «No entrené» no cambia lo estimado', go(GOOD, [w(1)], { scores: [{ id: R, rest: 'no' }] }).t.v, 20);
  eq('nota: comer muy poco resta más que comer de más', ['Comida: ensalada. Cena: manzana', BAD, BAD + ' y 3 pizzas'].map(m => Q.score({ workouts: [], sessions: [], daily: [{ id: R, weight: 75 }], scores: [], meals: eat(m) }, { bSex: 'h', bCm: 180, bYear: 1996 }, R, now).c.f.c3), [0, 100, 40]);
  const noon = { date: R, min: 900 }, x = go('Desayuno: yogur con avena y platano', [], {}, noon); eq('nota: hoy no cierra ni castiga el entreno que falta', [x.total, x.live > 0, x.t.est, x.t.why], [null, true, null, []]);
  const DAY = 'Desayuno: yogur con avena y platano. Comida: lentejas y ensalada', hoy = go(DAY, [w(1), w(3)], night, noon), hecho = go(DAY, [{ ...w(0), min: 60 }, w(1), w(3)], night, noon), libre = go(DAY, [], { ...night, sessions: [{ id: 'd', date: R, kind: 'descanso' }], scores: [{ id: R, rest: 'plan' }] }, noon), media = x => (x.c.est * 40 + x.s.est * 20) / 60;
  eq('nota: hoy sin entrenar no se enseña la media de lo demás', [hoy.live < media(hoy) - 15, Math.abs(hoy.live - (hoy.c.est * 40 + hoy.pend.none * 40 + hoy.s.est * 20) / 100) < .01, hoy.total, hoy.pend.reach > hoy.live + 15, hoy.pend.reach < 100], [true, true, null, true, true]);
  eq('nota: al entrenar desaparece el aviso y sube', [hecho.pend, hecho.live > hoy.live + 10], [null, true]);
  eq('nota: un descanso ganado no cuenta como falta', [libre.t.off, libre.pend, Math.abs(libre.live - media(libre)) < .01], [true, null, true]);
  eq('nota: lo que falta de noche es lo mismo que ya se decía', Math.abs(go(DAY, [w(1), w(3)], night, { date: R, min: 1380 }).t.est - hoy.pend.none) < .01, true);
  eq('nota: de día, un descanso ganado ya sale libre', (x => [x.t.off, x.pend, x.t.why[0].text])(go(DAY, [w(3)], { daily: [{ ...night.daily[0], recovery: 20 }] }, noon)), [true, null, 'Recuperación baja: descanso']);
  eq('nota: los días pasados no llevan nada pendiente', go(GOOD, [], {}, now).pend, null);
  eq('nota: de noche ya cuenta no haber entrenado', go(GOOD, [w(1)], {}, { date: R, min: 1380 }).t.est, 20);
  const P = Q.period({ workouts: [], sessions: [], daily: [], scores: [], meals: [...eat(GOOD), ...eat(BAD, addDays(R, -1))] }, {}, addDays(R, -2), R, now); eq('nota: la semana usa las estimadas', [P.ok, P.of, P.est, P.total > 0], [2, 3, 2, true]);
  const js = async f => (await fetch('../app/js/' + f)).text(); eq('presupuesto: ninguna barra que se mueva al bajar', /type="range"/.test(await js('views-money.js')), false);
  eq('nota: no queda rastro de la antigua', /Nota anterior|legacy/.test(await js('views-balance.js')), false);
}
