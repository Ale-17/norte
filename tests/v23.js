import { parse } from '../app/js/parse.js';
import * as PA from '../app/js/path.js';
// Suscripciones y Gastos cuadran solos. Datos inventados.
import * as H from '../app/js/homes.js';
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

  // Buscador de vivienda: criterios, zonas, portales, avisos del anuncio y preguntas
  const C = { city: 'Ávila', zones: 'Barrio Norte, Molinos/Estación', max: 100000, top: 110000, m2: 40, rooms: 1 }, h1 = (id, o = {}) => ({ id, title: 'Piso ' + id, city: 'Ávila', zone: 'Estación', price: 90000, m2: 50, rooms: 1, use: 'vivienda', legal: 'acreditada', seen: '2027-03-01', ...o }), R1 = '2027-03-02', v1 = (x, c = C) => H.verdict(x, [], c, R1), F1 = (x, all = [], c = C) => Object.fromEntries(H.fit(x, all, c, R1).map(f => [f.k, f.ok]));
  eq('vivienda: zona por cualquiera de sus nombres', [H.zoneIn('Piso junto a la estacion', C), H.zoneIn('Molinos', C), H.zoneIn('Barrio Norteño', C), H.zoneOf({ title: 'Ático en Molinos', zone: 'Sur' }, C)], ['Molinos/Estación', 'Molinos/Estación', '', '']);
  eq('vivienda: cumple, no cumple o no se sabe', F1(h1('a', { rooms: null, price: 108000, legal: 'pendiente' })), { zona: true, precio: null, metros: true, dorm: null, valor: null, uso: null, vigente: true });
  eq('vivienda: ideal, estirando y fuera', [90000, 108000, 120000].map(price => [F1(h1('a', { price })).precio, v1(h1('a', { price })).no.length]), [[true, 0], [null, 0], [false, 1]]); eq('vivienda: más metros nunca descarta', [F1(h1('a', { m2: 300 })).metros, v1(h1('a', { m2: 300 })).no], [true, []]);
  eq('vivienda: sin criterios no se inventan', Object.keys(F1(h1('a'), [], {})), ['valor', 'uso', 'vigente']);
  eq('vivienda: motivos para descartar', [v1(h1('a', { rooms: 0 })).no, v1(h1('a', { city: 'Soria' })).no, v1(h1('a', { ad: 'Se vende OCUPADO, sin visitas' })).no, v1(h1('a', { ad: 'No ocupado. Bajo consumo' }), { ...C, skip: ['ocupada', 'bajo'] }).no], [['Sin dormitorio'], ['Está en Soria'], ['Ocupada'], []]);
  eq('vivienda: fuera de zona se avisa, no se descarta', [v1(h1('a', { zone: 'Sur' })).k, v1(h1('a', { zone: 'Sur' })).miss.includes('Fuera de tus zonas')], ['look', true]);
  eq('vivienda: mediana solo con tres', [H.market([h1('a'), h1('b')], C)[1].med, H.market([h1('a'), h1('b', { price: 100000 }), h1('c', { price: 110000 })], C)[1]], [null, { z: 'Molinos/Estación', n: 3, of: 3, med: 2000 }]);
  eq('vivienda: portales con tus criterios', [H.portals(C).map(p => p.u)[0], H.portals(C)[1].u, H.portals({ city: 'Pueblo' })[0].u], ['https://www.idealista.com/venta-viviendas/avila-avila/con-precio-hasta_110000,metros-cuadrados-mas-de_40/', 'https://www.fotocasa.es/es/comprar/viviendas/avila-capital/todas-las-zonas/l?maxPrice=110000&minSurface=40&minRooms=1', 'https://www.idealista.com/']);
  eq('vivienda: manda tu enlace', H.portals(C, ['https://www.fotocasa.es/mia', 'https://casas.example/x']).map(p => [p.n, p.own || 0]), [['Idealista', 0], ['yaencontre', 0], ['Fotocasa', 1], ['Casas', 1]]);
  eq('anuncios: resumen de una IA', H.readAds('1. **Piso en Molinos** — antes 120.000 €, ahora 99.500 € · 48 m² · un dormitorio · [Ver](https://casas.example/1)\n2. **Dúplex** · 80.000 € · 55 m² · 2 hab. · [Ver](https://casas.example/2)', [], C).map(b => [b.title, b.price, b.m2, b.rooms, b.zone, b.city, b.url]), [['Piso en Molinos', 99500, 48, 1, 'Molinos/Estación', 'Ávila', 'https://casas.example/1'], ['Dúplex', 80000, 55, 2, '', '', 'https://casas.example/2']]);
  eq('vivienda: solo se pregunta lo que falta', [/nota simple/.test(H.askText(h1('a'))), /IBI/.test(H.askText(h1('a'))), /IBI/.test(H.askText(h1('a', { ibi: 200 })))], [false, true, false]);

  eq('proyectos: avances por semana', PA.pulse({ id: 'p', log: [{ d: '2027-03-01' }, { d: '2027-02-20' }, { d: '2026-12-01' }] }, [{ project: 'p', doneAt: '2027-03-02' }, { project: 'x', doneAt: '2027-03-02' }, { project: 'p' }], '2027-03-02'), [0, 0, 0, 0, 0, 0, 1, 2]);
  eq('planes: tipo por lo escrito', ['Cenar en la taberna del puerto', 'Escapada al norte', 'Clase de cerámica', 'Comer percebes'].map(PA.planKind), ['restaurante', 'destino', '', 'restaurante']);

  const Q = (x, ...k) => { const r = parse(x, '2026-12-30'); return [r.kind, r.title, ...k.map(i => r[i])]; };
  eq('apuntar: gasto sin €', Q('25 cena con amigos', 'amount', 'cat'), ['gasto', 'Cena con amigos', 25, 'Restaurantes']);
  eq('apuntar: gasto de ayer', Q('gasté 12,50 en el súper ayer', 'amount', 'due'), ['gasto', 'El súper', 12.5, '2026-12-29']);
  eq('apuntar: el viernes de un gasto es el pasado', Q('60 gasolina el viernes', 'amount', 'due'), ['gasto', 'Gasolina', 60, '2026-12-25']);
  eq('apuntar: comida y entreno en pasado', [Q('comí pollo con arroz', 'meal', 'due'), Q('anoche cené pizza', 'meal', 'due'), Q('ayer corrí 5 km en 28 min', 'km', 'min', 'due')], [['comida', 'Pollo con arroz', 'comida', ''], ['comida', 'Pizza', 'cena', '2026-12-29'], ['entreno', 'Carrera', 5, 28, '2026-12-29']]);
  eq('apuntar: cuota', [Q('netflix 13 al mes', 'amount', 'every'), Q('seguro del coche 300 € al año', 'amount', 'every')], [['sub', 'Netflix', 13, 'monthly'], ['sub', 'Seguro del coche', 300, 'yearly']]);
  eq('apuntar: fecha sin «de»', Q('dentista 14 enero 17:30', 'due', 'time'), ['event', 'Dentista', '2027-01-14', '17:30']);
  eq('apuntar: lo que queda por hacer no es un gasto', ['comprar 2 entradas de cine', 'reservar hotel 3 noches', 'mirar lo de ayer', 'leer libro 3', '3 personas cena sábado', '14 enero cena', 'pagar 40 gimnasio al mes', 'Examen 2'].map(x => Q(x)[0]), ['task', 'task', 'task', 'task', 'task', 'task', 'task', 'task']);
  eq('apuntar: lo dudoso sigue en la bandeja', ['mirar cortinas', 'cortinas', 'cena 25'].map(x => parse(x, '2026-12-30').sure), [false, false, false]);
}
