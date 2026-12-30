// Suscripciones: reparto, ciclo y cambios de precio.
import { patch, cycle, shift, quiet } from '../app/js/money.js';

export async function run(eq) {
  const V = [40, 35, 27, 23, 10, 25], R = patch(V, 1.3), T = 160, area = r => r.w * r.h / 100, hit = (a, b) => a.x < b.x + b.w - .01 && b.x < a.x + a.w - .01 && a.y < b.y + b.h - .01 && b.y < a.y + a.h - .01;
  eq('reparto: cada pieza ocupa lo que vale', R.every((r, i) => Math.abs(area(r) - V[i] / T * 100) < .01), true);
  eq('reparto: sin solaparse ni salirse', [R.some((a, i) => R.some((b, j) => i < j && hit(a, b))), R.every(r => r.x >= 0 && r.y >= 0 && r.x + r.w < 100.01 && r.y + r.h < 100.01)], [false, true]);
  eq('reparto: sin datos no hay piezas', [patch([]), patch([0, 0]), patch([5]).map(r => [r.w, r.h])], [[], [], [[100, 100]]]);
  const s = (o = {}) => ({ id: 's', title: 'Revista', amount: 10, every: 'quarterly', next: '2027-04-10', anchor: 10, ...o }), n2 = v => v == null ? v : Math.round(v * 100) / 100;
  eq('subs: parte del ciclo recorrida', [n2(cycle(s(), '2027-02-24')), cycle(s(), '2027-04-10'), cycle(s(), '2027-01-10'), cycle(s({ next: '' }), '2027-02-24')], [.5, 1, 0, null]);
  const t = (id, amount, date) => ({ id, type: 'gasto', sub: 's', amount, date }), ref = '2027-02-17', f = (o, ...l) => shift(s(o), l, ref)?.to ?? null;
  eq('subs: avisa si el último cobro real es otro', [f({}, t('a', 10, '2026-10-10'), t('b', 12, '2027-01-10')), f({}, t('b', 12, '2026-10-10'), t('a', 10, '2027-01-10'))], [12, null]);
  eq('subs: no avisa con lo anotado por Norte, lo descartado ni lo dado de baja', [f({}, t('ss-2027-01-10', 12, '2027-01-10')), f({ seen: 12 }, t('b', 12, '2027-01-10')), f({ off: true }, t('b', 12, '2027-01-10')), f({}, t('b', 10.02, '2027-01-10'))], [null, null, null, null]);
  eq('media: la etiqueta va donde las barras son más bajas', [quiet([9, 1, 1, 1, 9, 2, 2, 2], 3), quiet([1, 1, 1, 9, 9], 3), quiet([5, 5, 5, 5], 3), quiet([1], 3)], [1, 0, 1, 0]);
}
