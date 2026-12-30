// Regalos por fecha y persona, sus dibujos y la calle de cada vivienda.
import * as G from '../app/js/gifts.js';
import { street, sky } from '../app/js/facade.js';
import { brand } from '../app/js/brand.js';
export function run(eq) {
  const R = '2027-01-01', ev = (id, title, type, d) => ({ e: { id, title, type }, d }), g = (id, title, who, date, status = 'idea', cost) => ({ id, title, who, date, status, cost });
  const O = G.occasions([ev('a', 'Reyes', 'fecha', '2027-01-06'), ev('b', 'Cumple de Alma', 'cumple', '2027-01-12'), ev('c', 'Cumple de Teo', 'cumple', '2027-06-01')], [g('1', 'Libro', 'Teo', '2027-01-06', 'recibido', 10), g('2', 'Vela', 'Alma', '2027-01-06', 'pedido', 5), g('3', 'Taza', 'alma', '2027-01-10'), g('4', 'Bufanda', 'Teo', ''), g('5', 'Puzle', 'Nora', '2027-02-14'), g('6', 'Algo', '', '')], R);
  eq('regalos: cada uno en su fecha', O.map(x => [x.name, x.gifts.map(i => i.id).join('')]), [['Reyes', '12'], ['Cumple de Alma', '3'], ['San Valentín', '5'], ['Cumple de Teo', '4'], ['', '6']]);
  eq('regalos: cuenta, en casa y total', [O[0].n, O[0].ready, O[0].asked, O[0].total, O[0].left], [2, 1, 1, 15, 5]);
  eq('regalos: por persona, sin distinguir mayúsculas', G.people([g('1', 'x', 'Alma'), g('2', 'y', 'alma '), g('3', 'z', ''), g('4', 'w', 'Teo')]).map(p => [p.who, p.n]), [['Alma', 2], ['Teo', 1], ['', 1]]);
  eq('regalos: el dibujo sale del nombre', ['Consola con mando', 'Mando azul', 'Camiseta retro de fútbol', 'Camiseta básica', 'Caja de la tableta', 'Tableta de chocolate', 'Tablet', 'Lámina con marco', 'Juego de mesa', 'Juego de la Switch', 'Algo raro'].map(G.kindOf), ['consola', 'mando', 'futbol', 'camiseta', 'caja', 'chocolate', 'tableta', 'lamina', 'dados', 'juego', 'regalo']);
  eq('regalos: dibujos válidos', Object.keys(G.DRAW).filter(k => { const s = `<svg xmlns="http://www.w3.org/2000/svg">${G.DRAW[k]('#123456', 'x')}</svg>`; return /undefined|NaN/.test(s) || new DOMParser().parseFromString(s, 'image/svg+xml').querySelector('parsererror'); }), []);
  eq('fechas: su dibujo', [['Cumple de Teo', 'cumple'], ['Reyes 2027', 'fecha'], ['Navidad', 'fecha'], ['Aniversario', 'fecha'], ['Otra', 'fecha']].map(x => G.occKind(...x)), ['tarta', 'corona', 'arbol', 'anillos', 'fecha']);
  const P = G.plates([g('1', 'a', 'Teo'), g('2', 'b', 'Alma'), g('3', 'c', 'Teo')]); eq('regalos: los de una persona no repiten fondo', P.get('1') !== P.get('3'), true);
  const s = String(street({ id: 'a', title: '<b>Ático</b> con patio' }, true)); eq('calle: dibujo válido y sin texto', [/undefined|NaN|<b>/.test(s), !!new DOMParser().parseFromString(s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml').querySelector('parsererror'), /^--s1:#\w+;--s2:#\w+$/.test(sky({ id: 'a' }))], [false, false, true]);
  eq('portales con su logotipo', ['Idealista', 'Fotocasa', 'yaencontre', 'Habitaclia', 'Milanuncios'].map(brand), ['idealista', 'fotocasa', 'yaencontre', 'habitaclia', 'milanuncios']);
}
