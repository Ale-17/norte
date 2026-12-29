// Vivienda, pedidos, respuestas pendientes y platos. Datos ficticios.
import * as H from '../app/js/homes.js';
import * as O from '../app/js/orders.js';
import * as L from '../app/js/logic.js';
import { range } from '../app/js/food.js';
import * as S from '../app/js/store.js';

const R = '2027-02-17';
export function run(eq, DB) {
  const f = (id, price, o = {}) => ({ id, title: 'Piso ' + id, price, m2: 80, city: 'Ciudad Uno', zone: 'Centro', legal: 'acreditada', use: 'vivienda', seen: '2027-02-10', ...o }), A = [f('a', 160000), f('b', 200000), f('c', 208000), f('d', 192000)], v = (x, c, L0 = A) => H.verdict(x, L0, c, R);
  eq('vivienda: destacada con prueba y comparables', (r => [r.k, r.why[1], Math.round(r.S.diff * 100), r.S.scope])(v(A[0], {})), ['top', '20 % más barata que las parecidas', -20, 'zona']);
  eq('vivienda: barata sin papeles no se destaca', ['pendiente', 'pedida', 'problema'].map(legal => v({ ...A[0], price: 60000, legal }, {}).k), ['look', 'look', 'no']); eq('vivienda: un local queda fuera', v({ ...A[0], use: 'local' }, {}).k, 'no'); eq('vivienda: acreditada, pero sin decir que es vivienda', v({ ...A[0], use: '' }, {}).k, 'look');
  eq('vivienda: pocos comparables no concluyen', (r => [r.k, r.S.med, r.miss])(v(A[0], {}, A.slice(0, 3))), ['look', null, ['Comparables: 2 de 3']]); eq('vivienda: un dato antiguo hay que comprobarlo', v({ ...A[0], seen: '2027-01-10' }, {}).miss, ['Comprobar si sigue publicada']);
  eq('vivienda: tope, margen y exclusiones', [v(A[0], { max: 150000 }).k, v(A[0], { max: 150000, flex: 10 }).k, v({ ...A[0], notes: 'Es un BAJO interior' }, { no: 'bajo, sin ascensor' }).no, v({ ...A[0], notes: 'Trabajo cerca' }, { no: 'bajo' }).k], ['no', 'top', ['Excluida: bajo'], 'top']); eq('vivienda: si desaparece no se da por vendida', v({ ...A[0], avail: 'no' }, {}).no, ['El anuncio ya no aparece']);
  eq('vivienda: histórico de precio', H.history({ price: 90, createdAt: Date.parse('2027-01-01T12:00:00Z'), seen: '2027-02-10', prices: [{ d: '2027-01-10', v: 110 }, { d: '2027-01-20', v: 100 }] }, R).map(p => p.y), [110, 100, 90, 90]);
  const ads = H.readAds('Piso en la calle Falsa\n185.000 € · 82 m² · 3 hab.\nhttps://www.ejemplo.com/inmueble/1/?utm=x\n\nLocal diáfano\n60.000 €\n70 m²\nhttps://ejemplo.com/inmueble/2\n\nPiso en la calle Falsa\nhttps://ejemplo.com/inmueble/1\n185.000 €\n\nÁtico\n2.300 €/m²\nhttps://ejemplo.com/inmueble/3', [{ id: 'z', url: 'https://ejemplo.com/inmueble/2/', price: 65000 }]);
  eq('alertas: lee, no repite y avisa del cambio de precio', ads.map(b => [b.title, b.price, b.m2, b.rooms, b.use, b.state]), [['Piso en la calle Falsa', 185000, 82, 3, '', 'new'], ['Local diáfano', 60000, 70, null, 'local', 'price'], ['Ático', null, null, null, '', 'new']]); eq('alertas: un texto cualquiera no da nada', H.readAds('Hola, ¿quedamos a las 10?\nTrae 20 € para el regalo'), []);

  const o = (x = {}) => ({ id: 'o', title: 'Zapatillas', status: 'pedido', date: '2027-02-10', ...x }), k = x => O.risk(o(x), R)?.k;
  eq('pedidos: riesgos', [k({ eta: '2027-02-16' }), k({ eta: '2027-02-25', need: '2027-02-22' }), k({ need: '2027-02-20' }), k({ eta: '2027-02-20', need: '2027-02-21' }), k({ eta: '2027-02-25' }), k({ status: 'recibido', back: '2027-02-19' }), k({ status: 'recibido', back: '2027-02-19', keep: true }), k({ status: 'recibido', eta: '2027-02-16' })], ['late', 'late', 'risk', 'risk', undefined, 'back', undefined, undefined]);
  const tx = [{ id: 't1', type: 'gasto', amount: 50, date: '2027-02-11', title: 'Otra cosa' }, { id: 't2', type: 'gasto', amount: 50, date: '2027-02-12', title: 'Tienda Uno' }]; eq('pedidos: encuentra su gasto y no lo repite', [O.match(o({ amount: 50, shop: 'Tienda Uno' }), tx)?.id, O.match(o({ amount: 50, shop: 'Tienda Uno' }), tx, new Set(['t2']))?.id, O.match(o({ amount: 51 }), tx)], ['t2', 't1', null]);
  const T = [{ id: 'a', title: 'Reclamar', wait: 'Tienda', since: '2027-02-10', review: '2027-02-17', status: 'blocked' }, { id: 'b', title: 'Presupuesto', wait: 'Taller', since: '2027-02-16', review: '2027-02-25', status: 'blocked' }, { id: 'c', title: 'Hecha', wait: 'X', status: 'done' }]; eq('esperando: lo que toca revisar va primero', O.waiting(T, R).map(w => [w.t.id, w.days, w.due]), [['a', 7, true], ['b', 1, false]]);
  const N = L.notices(DB({ tasks: T, orders: [o({ eta: '2027-02-16', gift: 'g' })], gifts: [{ id: 'g', title: 'Zapatillas', status: 'pedido', eta: '2027-02-16' }], dishes: [] }), R, { ...S.DEFAULTS, mutedNotices: [] }); eq('avisos: un pedido y su regalo avisan una vez', [N.filter(n => /llegar/.test(n.text)).length, N.filter(n => n.act === 'esperando').length], [1, 1]);
  eq('comida fuera de casa: rango redondeado', [range(800), range(0)], [{ lo: 550, hi: 1050 }, {}]);
}
