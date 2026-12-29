// Suscripciones y Gastos cuadran solos. Datos inventados.
import * as M from '../app/js/money.js';

export function run(eq) {
  const R = '2026-12-20', sub = o => ({ id: 'n', title: 'Netflix', amount: 10, every: 'monthly', next: '2027-01-05', anchor: 5, auto: true, ...o }), g = (id, date, o) => ({ id, type: 'gasto', title: 'Netflix', amount: 10, date, ...o }), P = (subs, tx) => M.planSubs({ subs: [].concat(subs), tx }, R);
  const none = { link: [], drop: [], add: [], next: {} };
  eq('enlace: el gasto a mano de este mes', P(sub(), [g('a', '2026-12-05')]), { ...none, link: [{ tx: 'a', sub: 'n' }] });
  eq('enlace: concepto del banco y meses anteriores', P(sub(), [g('a', '2026-12-07', { title: 'Compra tarj. NETFLIX.COM' }), g('b', '2026-11-05'), g('c', '2026-10-04')]).link.map(x => x.tx), ['c', 'b', 'a']);
  eq('enlace: ni otra fecha, ni otro importe, ni otro nombre, ni ingresos', P(sub(), [g('a', '2026-12-16'), g('b', '2026-12-05', { amount: 45 }), g('c', '2026-12-05', { title: 'Netflixeria' }), g('d', '2026-12-05', { type: 'ingreso' }), g('e', '2026-12-05', { solo: true })]), none);
  eq('enlace: uno por cobro', P(sub(), [g('a', '2026-12-04'), g('b', '2026-12-05')]).link.map(x => x.tx), ['a']);
  eq('enlace: el real sustituye al anotado solo', P(sub(), [g('sn-2026-12-05', '2026-12-05', { sub: 'n' }), g('a', '2026-12-06', { amount: 10.5 })]), { ...none, link: [{ tx: 'a', sub: 'n' }], drop: ['sn-2026-12-05'] });
  eq('enlace: el anotado a mano no se toca', P(sub(), [g('z', '2026-12-05', { sub: 'n' }), g('a', '2026-12-06')]), none);
  eq('cobro: vence, se anota y avanza', P(sub({ next: '2026-12-15', anchor: 15 }), []), { ...none, add: [{ id: 'sn-2026-12-15', sub: 'n', date: '2026-12-15' }], next: { n: '2027-01-15' } });
  eq('cobro: si ya estaba en Gastos no se repite', P(sub({ next: '2026-12-15', anchor: 15 }), [g('a', '2026-12-14')]), { ...none, link: [{ tx: 'a', sub: 'n' }], next: { n: '2027-01-15' } });
  eq('cobro: adelantado unos días', P(sub({ next: '2026-12-22', anchor: 22 }), [g('a', '2026-12-19')]).next, { n: '2027-01-22' });
  eq('cobro: sin automático espera', P(sub({ next: '2026-12-15', auto: false }), []), none);
  eq('cobro: de baja no hace nada', P(sub({ next: '2026-12-15', off: true }), [g('a', '2026-12-15')]), none);
  eq('cobro: dos servicios, cada uno el suyo', P([sub(), sub({ id: 'x', title: 'Netflix', amount: 12 })], [g('a', '2026-12-05', { amount: 12 }), g('b', '2026-12-05')]).link.map(x => [x.tx, x.sub]), [['a', 'x'], ['b', 'n']]);
  const X = { subs: [sub()], tx: [] }, m = (o, tx = []) => M.missed({ subs: [sub(o)], tx }, R).map(x => x.date);
  eq('sin anotar: el cobro que falta este mes', [m(), m({}, [g('a', '2026-12-05', { sub: 'n' })]), m({ skip: '2026-12' }), m({ next: '2027-01-25', anchor: 25 }), m({ every: 'yearly' }), m({ off: true })], [['2026-12-05'], [], [], [], [], []]);
  eq('sin anotar: solo se propone', P(X.subs, X.tx), none);
  eq('fechas: cobro anterior', [M.prevCharge({ every: 'monthly', anchor: 31 }, '2027-03-31'), M.prevCharge({ every: 'yearly' }, '2027-01-19'), M.prevCharge({ every: 'weekly' }, '2027-01-03'), M.prevCharge({ every: 'monthly', anchor: 31 }, '2027-02-28')], ['2027-02-28', '2026-01-19', '2026-12-27', '2027-01-31']);
}
