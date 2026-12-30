// El repaso del año y del mes. Datos inventados.
import * as R from '../app/js/recap.js';

export function run(eq) {
  const D = (o = {}) => ({ tasks: [], events: [], goals: [], projects: [], workouts: [], sessions: [], daily: [], meals: [], tx: [], subs: [], wins: [], certs: [], wishes: [], trips: [], scores: [], accounts: [], routines: [], ...o });
  const w = (id, date, x = {}) => ({ id, date, state: 'done', kind: 'fuerza', min: 60, ex: [], ...x }), g = (id, date, amount, title, x = {}) => ({ id, type: 'gasto', date, amount, title, cat: 'Ropa', ...x }), k = r => r.slides.map(s => s.k), of = (r, n) => r.slides.find(s => s.k === n);
  eq('repaso: cuándo toca', ['2026-12-19', '2026-12-20', '2027-01-10', '2027-01-11', '2026-05-02', '2026-05-04', '2026-03-01'].map(d => R.due(d)), ['', '2026', '2026', '', '2026-04', '', '2026-02']);
  eq('repaso: visto no se repite', R.due('2026-12-25', ['2026']), '');
  eq('repaso: claves', ['2026', '2026-12', '2026-13', 'x'].map(R.isKey), [true, true, false, false]);
  eq('repaso: sin datos no cuenta nada', [R.recap(D(), '2026', '2026-12-30').slides.length, R.worth(R.recap(D(), '2026', '2026-12-30'))], [0, false]);
  const T = D({ workouts: [w('a', '2026-01-05'), w('b', '2026-06-05', { kind: 'carrera', km: 12 }), w('c', '2025-06-05'), w('d', '2026-07-01', { state: 'live' })], tx: [g('1', '2026-02-01', 10, 'Zara'), g('2', '2026-02-02', 20, 'ZARA Centro'), g('3', '2026-03-01', 5, 'Bar Uno'), g('4', '2026-04-01', 5, 'bar uno'), g('5', '2026-04-02', 9, 'Netflix', { sub: 's' }), g('6', '2026-05-02', 9, 'Netflix', { sub: 's' }), { ...g('7', '2026-05-02', 900, 'Nómina'), type: 'ingreso' }, g('8', '2026-12-31', 1000, 'Futuro')] });
  const Y = R.recap(T, '2026', '2026-12-30');
  eq('repaso: solo lo del año y ya hecho', [of(Y, 'sport').n, of(Y, 'sport').bars.map(b => b.v)], [2, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]]);
  eq('repaso: gasto sin ingresos ni futuro', of(Y, 'money').n, 58);
  eq('repaso: junta la misma marca y deja fuera las cuotas', of(Y, 'shops').list.map(x => x.n), [2, 2]);
  eq('repaso: kilómetros', [of(Y, 'km').n, of(Y, 'km').best.d], [12, '2026-06-05']);
  eq('repaso: el dinero va marcado como privado', Y.slides.filter(s => s.priv).map(s => s.k), ['money', 'shops']);
  eq('repaso: en Trabajo no sale nada personal', k(R.recap(T, '2026', '2026-12-30', 'trabajo')), []);
  eq('repaso: lo confidencial cuenta pero no se nombra', (x => [x.n, x.list])(of(R.recap(D({ wins: [{ id: 'q', date: '2026-02-02', title: 'Secreto', conf: true }, { id: 'r', date: '2026-02-03', title: 'Charla' }] }), '2026', '2026-12-30'), 'goals')), [2, [['star', 'Charla']]]);
  eq('repaso: un mes va por semanas', R.buckets('2026-02', T.tx, t => t.date).map(b => b.v), [2, 0, 0, 0]);
  eq('repaso: años con algo', R.years(T, '2026-12-30'), ['2026', '2025']);
}
