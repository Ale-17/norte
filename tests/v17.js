// Pedidos y reservas desde el correo. Tiendas, números e importes inventados.
import * as P from '../app/js/parcel.js';

const D = '2026-12-29', ms = n => Date.parse('2026-12-29T10:00:00Z') + n * 36e5;
const m = (id, subject, snippet, name = 'Tienda Ejemplo', o = {}) => ({ id, subject, snippet, name, date: D, ms: ms(0), url: '', ...o });
export function run(eq) {
  const f = (s, n, name) => { const x = P.read(m('a', s, n, name)); return x && [x.t, x.status, x.num, x.amount, x.eta, x.sure]; };
  eq('correo: fechas desde el día del mensaje', ['llega manana', 'el 4 de enero', '15 ene 2027', '03/01', 'entre el 4 y el 6 de enero', 'el viernes', '2027-01-15', 'por la manana', '31/02'].map(t => P.dates(t, D).map(x => x.d).join()), ['2026-12-30', '2027-01-04', '2027-01-15', '2027-01-03', '2027-01-04,2027-01-06', '2027-01-01', '2027-01-15', '', '']);
  eq('correo: confirmación', f('Confirmación de pedido 40512-778', 'Total: 45,90 €. Envío 3,95 €. Entrega estimada entre el 4 y el 6 de enero.'), ['Pedido de Tienda Ejemplo', 'pedido', '40512-778', 45.9, '2027-01-06', true]);
  eq('correo: en camino', f('Tu pedido «Botas de prueba» está en camino', 'Llegará mañana. Número de seguimiento: ZX99887766'), ['Botas de prueba', 'camino', 'ZX99887766', null, '2026-12-30', true]);
  eq('correo: entregado', f('Entregado: tu paquete', 'Pedido nº 40512-778')?.slice(1, 3), ['recibido', '40512-778']);
  eq('correo: «será entregado» no es recibido', f('Tu pedido 40512-778 será entregado el viernes', '')?.slice(1), ['pedido', '40512-778', null, '2027-01-01', false]);
  eq('correo: varios importes sin total no se eligen', P.money('Camisa 20 € y gorra 15 €'), null);
  eq('correo: la devolución no es la entrega', f('Pedido confirmado', 'Pedido 40512-778. Puedes devolverlo hasta el 28 de enero')?.[4], '');
  eq('correo: publicidad y otras cosas, nada', [f('Haz tu pedido hoy', 'Envío gratis en todo'), f('Reunión del lunes', 'Nos vemos a las 10'), f('Novedades', 'Compra lo que quieras')], [null, null, null]);

  const G = P.gather([m('a', 'Confirmación de pedido 40512-778', 'Total: 45,90 €', undefined, { ms: ms(0) }), m('b', 'Tu pedido 40512-778 ha sido enviado', 'Llegará el 4 de enero', undefined, { ms: ms(5) })]);
  eq('correo: dos mensajes, un pedido', [G.length, G[0].status, G[0].amount, G[0].eta, G[0].date, G[0].mail], [1, 'camino', 45.9, '2027-01-04', D, ['a', 'b']]);
  const o = (x = {}) => ({ id: 'o', title: 'X', shop: 'Tienda Ejemplo', status: 'pedido', date: D, ...x }), a = q => { const r = P.against(G[0], [q]); return [r.k, r.c || {}]; };
  eq('correo: se actualiza por número', a(o({ num: '40512778', amount: 45.9 })), ['upd', { status: 'camino', eta: '2027-01-04' }]);
  eq('correo: ya al día, nada', a(o({ num: '40512-778', amount: 45.9, status: 'camino', eta: '2027-01-04' }))[0], 'has');
  eq('correo: no retrocede ni reabre', [a(o({ num: '40512-778', amount: 45.9, status: 'recibido' }))[0], a(o({ num: '40512-778', amount: 45.9, status: 'cancelado' }))[0]], ['has', 'has']);
  eq('correo: parecido sin número, se pregunta', [a(o())[0], a(o({ amount: 12 }))[0], a(o({ num: '9999999' }))[0]], ['like', 'new', 'new']);

  const b = (s, n, name = 'Aerolínea Ejemplo') => { const x = P.read(m('r', s, n, name)); return x && [x.type, x.k, x.t, x.date, x.time, x.num, x.sure]; };
  eq('correo: vuelo confirmado', b('Reserva confirmada', 'Vuelo del 14 de febrero a las 09:35. Localizador: QWERTY'), ['booking', 'transporte', 'Transporte, Aerolínea Ejemplo', '2027-02-14', '09:35', 'QWERTY', true]);
  eq('correo: la cancelación gratis no es el día', b('Tu reserva está confirmada', 'Hotel. Cancelación gratuita hasta el 3 de febrero. Entrada el 14 de febrero', 'Hotel Ejemplo')?.slice(1, 5), ['alojamiento', 'Alojamiento, Hotel Ejemplo', '2027-02-14', '']);
  eq('correo: sin fecha o sin confirmar, dudosa', [b('Reserva confirmada', 'Localizador: QWERTY')?.[6], b('Recuerda tu vuelo', 'Código de reserva AB12C3 el 14 de febrero')?.[6], b('Ofertas de hotel', 'Reserva ya'), b('Tu reserva ha sido cancelada', 'Localizador: QWERTY')], [false, false, null, null]);
  const v = P.read(m('r', 'Reserva confirmada', 'Vuelo del 14 de febrero. Localizador: QWERTY')), t = { from: '2027-02-15', to: '2027-02-18', dest: 'Villaejemplo' };
  eq('correo: reserva en su viaje y sin repetir', [P.fits(v, t), P.fits(v, { ...t, from: '2027-05-01', to: '' }), P.fits({ ...v, date: '', subject: 'Hotel en Villaejemplo' }, t), P.booked(v, [{ bookings: [{ ref: 'qwerty' }] }]), P.booked(v, [{ bookings: [{ mail: ['r'] }] }]), P.booked(v, [{}])], [true, false, true, true, true, false]);
}
