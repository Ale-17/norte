// El plato dibujado: reconoce los alimentos de un texto y los pinta. Puro, sin conexión. Lo que no reconoce no lo inventa.
import { plain, Safe } from './util.js';

export const o = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, e = (x, y, a, b, f, t = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${t ? ` transform="rotate(${t} ${x} ${y})"` : ''}/>`;
export const p = (d, f) => `<path d="${d}" fill="${f}"/>`, l = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, r = (x, y, w, h, q, f, t = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"${t ? ` transform="rotate(${t})"` : ''}/>`;
export const dots = (P, k, f) => P.map(([x, y]) => o(x, y, k, f)).join('');
const bowl = (rim, fill, top = '') => o(0, 0, 15, rim) + o(0, 0, 12.2, fill) + top;
const cup = (fill, top = '') => o(0, 1, 15, '#dfe5ea') + r(9, -2.5, 9, 6, 3, '#fff') + o(0, 0, 11.5, '#fff') + o(0, 0, 9, fill) + top;
const glass = (fill, top = '') => p('M-8.5-14h17l-1.8 25.5a3 3 0 01-3 2.8h-7.4a3 3 0 01-3-2.8z', '#d5e6ef') + p('M-7.4-7.5H7.4L6 10.8a2 2 0 01-2 1.9h-8a2 2 0 01-2-1.9z', fill) + top;
const leaf = (x, y, k, f, v, t = 0) => `<g transform="translate(${x} ${y}) rotate(${t}) scale(${k})">${p('M0-10C7-7 8 4 0 11-8 4-7-7 0-10z', f)}${l('M0-6V9M0 1l3.5-3.5M0 4.5l-3.5-3.5', v, 1.2)}</g>`;
const toast = (top = '') => p('M-11-4C-15-6-13.5-13-7-13H7c6.5 0 8 7 4 9v13a4 4 0 01-4 4H-7a4 4 0 01-4-4z', '#b4702f') + p('M-8.5-5.5C-12-7-10.5-10.5-6.5-10.5h13c4 0 5.5 3.5 2 5V8.5a2 2 0 01-2 2h-13a2 2 0 01-2-2z', '#f0c582') + top;
const fillet = (a, b, c) => p('M-14 3C-15-5-6-11 3-10 11-9 15-4 14 2 13 9 5 10-2 9.5-8 9-13 9-14 3z', a) + p('M-11.5 1.5C-12-4-5-8.5 3-7.8 9.5-7 12-3.5 11.5 1 11 5.5 4 6.5-2 6-8 5.5-11 5.5-11.5 1.5z', b) + (c ? l('M-7-1.5l3.5 5M-1.5-4l5 7M5-4.5l3 4.5', c, 1.9) : '');
const pile = (f, g) => p('M-14 7C-14-4-7-10 0-10S14-4 14 7c0 3-28 3-28 0z', f) + g;
const drum = (a, b) => l('M5 5l6 6', '#fff3e0', 4.5) + o(12.5, 9.5, 2.8, '#fff3e0') + o(9.5, 12.5, 2.8, '#fff3e0') + p('M-12-3C-12-10-5-13 1-11 8-8.5 11-2 8 4 5 9 0 10-5 8-10 6-12 2-12-3z', a) + p('M-8.5-3.5C-8-8-3-9.5 1-7.5', 'none') + l('M-8-3.5C-7.5-7-3.5-8.5 0-7.5', b, 2.4);
const slice = (a, b, c) => p('M-13-6Q0-13 13-6L1.5 13a2 2 0 01-3 0z', a) + p('M-10.5-4.5Q0-9.5 10.5-4.5L0 11z', b) + c;

export const DRAW = {
  huevo: () => p('M-4-12C4-14 6-9 10-7c6 3 4 11-1 13-4 2-5 6-11 5-7-1-6-6-10-9-5-5 1-12 8-14z', '#fff') + p('M-4-12C4-14 6-9 10-7c6 3 4 11-1 13-4 2-5 6-11 5-7-1-6-6-10-9-5-5 1-12 8-14z', '#e9e4d844') + o(0, -1, 5.8, '#f7a81b') + o(-1.8, -2.8, 1.6, '#ffd46e'),
  pollo: () => fillet('#b96a22', '#e39a45', '#a65818'), alitas: () => drum('#c96f22', '#f0a758'), carne: () => fillet('#7c3423', '#a94f38', '#6a2718'), jamon: () => p('M-13-3C-11-12 2-14 9-8c6 5 5 13-2 16C-2 12-15 7-13-3z', '#e8909a') + p('M-10-2.5C-8-9 2-11 7-6.5c4.5 4 3 9.5-2 11.5C-2 8-11 5-10-2.5z', '#f4b3b8') + l('M-5-1C-2-5 3-5 5-1', '#fff0ee', 1.8),
  embutido: () => [[-6, -5], [6.5, -3], [-1, 7]].map(([x, y]) => o(x, y, 7, '#9c2a23') + o(x, y, 5.4, '#c5453a') + dots([[x - 2, y - 1], [x + 1.5, y - 2.5], [x + 1.5, y + 2]], 1, '#f6cfc4')).join(''), salchicha: () => l('M-10 5C-4 9 6 7 10-3', '#8f3a1e', 9) + l('M-10 5C-4 9 6 7 10-3', '#c65f35', 6) + l('M-6 4.5l1.5 2.5M0 4l1.5 3M5.5 0l3 2', '#8f3a1e', 1.5), bacon: () => [-6, 4].map(y => l(`M-12 ${y}q4-5 8 0t8 0 8 0`, '#a8352c', 7) + l(`M-12 ${y}q4-5 8 0t8 0 8 0`, '#f5c0ae', 2)).join(''),
  hamburguesa: () => p('M-13-2C-13-10-7-13 0-13S13-10 13-2z', '#d98a35') + dots([[-5, -8], [1, -10], [6, -7], [-1, -5.5]], .9, '#ffe9bd') + l('M-13 1q3.3 3 6.5 0t6.5 0 6.5 0 6.5 0', '#5fae45', 3.4) + r(-13, 2.5, 26, 5, 2.5, '#7a3320') + p('M-12.5 9h25c0 3-2 4.5-5 4.5h-15c-3 0-5-1.5-5-4.5z', '#d98a35'),
  salmon: () => p('M-13 6C-14-4-4-11 6-10c6 .5 8 4 7 8C11 6 2 10-6 10c-4 0-7-1-7-4z', '#e9704a') + l('M-8 5C-7-1-2-5 5-6.5M-3 6.5C-1 2 3-1.5 9-3', '#ffc3a6', 2), pescado: () => p('M-14 0C-8-9 3-9 8-2l6-6v16L8 2C3 9-8 9-14 0z', '#7fa6bd') + p('M-14 0C-8 9 3 9 8 2L8-0C2 5-7 4-14 0z', '#c6dbe6') + o(-8, -1.5, 1.5, '#22343f') + l('M-3.5-4.5Q-1 0-3.5 4', '#557c93', 1.5), marisco: () => l('M7-8C-3-12-12-4-9 4c2 6 10 7 13 3', '#f07a52', 7) + l('M-3-9l1.5 4M-9-3l4.5 1.5M-7.5 5l3.5-2.5', '#ffd3bf', 1.6) + p('M3 5l8-2-2 5 3 4z', '#f7a184') + l('M7-9l6-3M7-7l7 1', '#f07a52', 1.4),
  tortilla: () => slice('#c98a1f', '#f6c945', dots([[-4, -4], [3, -3], [0, 2]], 1.5, '#e2a72b')), legumbre: () => bowl('#c96f3a', '#8d4522', [[-5, -5, 20], [3, -6, -30], [7, 1, 60], [-1, 0, 10], [-7, 3, -40], [2, 6, 0]].map(([x, y, t]) => e(x, y, 3.3, 2.2, '#d9935a', t)).join('')), hummus: () => bowl('#e8ded0', '#e4c184', l('M-6 0a6 6 0 1112 0 4 4 0 01-8 0', '#c99b55', 1.8) + dots([[4, 5], [-5, 5]], 1.3, '#c4502e')), tofu: () => [[-11, -8], [1, -5], [-7, 3]].map(([x, y]) => r(x, y, 10.5, 9, 2, '#d8b980') + r(x, y, 10.5, 6.5, 2, '#fbf0d8')).join(''),
  leche: () => glass('#fffdf6'), yogur: () => bowl('#7fa7d6', '#fffaf0', l('M-6 1C-5-6 5-6 5 0c0 4-6 4-6 1', '#e6dcc8', 1.8)), queso: () => p('M-14 3L6-11c5 1 8 5 8 10v4z', '#ffd65a') + p('M-14 3h28v7a1.5 1.5 0 01-1.5 1.5h-25A1.5 1.5 0 01-14 10z', '#f3b32b') + dots([[-6, 7], [5, 7.5]], 1.9, '#d48f14') + o(6, -2.5, 2, '#eab02e'), 'queso fresco': () => p('M-13-2C-13-8 13-8 13-2v7c0 6-26 6-26 0z', '#e8e2d2') + e(0, -2, 13, 5.5, '#fffdf5'),
  arroz: () => pile('#efe9da', [[-7, 1, 30], [-2, -5, -20], [4, -4, 50], [8, 2, -30], [1, 1, 10], [-4, 5, -40], [5, 6, 20]].map(([x, y, t]) => e(x, y, 2.6, 1.2, '#fff', t)).join('') + l('M-10 5l2 .5M-1-2l2 .5M9-2l1 1.5', '#d5cbb2', 1.1)), paella: () => l('M-17 0h4M13 0h4', '#3b3f46', 3) + o(0, 0, 14.5, '#3b3f46') + o(0, 0, 12, '#f0ae2c') + dots([[-5, -5], [6, 3], [-2, 7]], 1.6, '#5a9c3e') + l('M2-7c4-1 6 2 4 5', '#ef6a45', 2.8) + l('M-8 2l5 1', '#c8372b', 2.2) + e(2, 3, 2.8, 1.7, '#2c3240', 30),
  pasta: () => pile('#e6b04a', l('M-10 5C-9-6 7-9 9 3M-6 6C-6-3 5-5 5 5M-11 2C-5-2 6-1 11 5', '#ffdb85', 2.2)) + p('M-6-8C-3-13 4-13 6-8 5-3-5-3-6-8z', '#d2432f') + leaf(1.5, -10, .35, '#4f9e3d', '#2f7426', 40), patata: () => e(-1, 0, 14, 10, '#b5813f', -18) + e(-1.5, -1, 12, 8, '#dcae68', -18) + dots([[-6, 0], [1, -3], [5, 1], [-1, 4]], 1, '#a87334'), fritas: () => [[-8, -12, -8], [-4, -14, -2], [0, -12.5, 3], [4, -14, 6], [7, -11, 10]].map(([x, y, t]) => r(x - 1.7, y, 3.6, 15, 1, '#f8c53c', t)).join('') + p('M-10-1Q0 4 10-1L7.5 12a2 2 0 01-2 1.5h-11a2 2 0 01-2-1.5z', '#d8382b') + p('M-9.3 3.5Q0 8 9.3 3.5l-.6 3Q0 11-8.7 6.5z', '#f05d4d'), boniato: () => p('M-14 3C-10-7 4-12 13-7c3 2 1 6-3 9C2 9-10 12-14 3z', '#b04a2a') + p('M-9 2.5C-6-4 4-8 10-5.5 11-2-3 8-9 2.5z', '#f28c3a'),
  tostada: () => toast(), pan: () => p('M-14 5C-16 0 8-15 13-10c4 5-14 19-20 18-3 0-5-1-7-3z', '#a9642a') + p('M-12.5 3.5C-12 0 7-12 11-9 13-6-4 7-9 6c-2 0-3-1-3.5-2.5z', '#dc9c50') + l('M-7-1l2.5 4M-1-5l2.5 4M5-8.5l2 3.5', '#fbe2b2', 2), bocadillo: () => p('M-14 1C-14-7-8-9 0-9s14 2 14 10z', '#d3924a') + l('M-7-5l3 3M0-6l3 3', '#f3cf96', 1.7) + l('M-13 2q3.3 3 6.5 0t6.5 0 6.5 0 6.5 0', '#61ad48', 3) + r(-13, 3, 26, 3, 1.5, '#e58087') + p('M-14 7h28c0 3-2 4.5-6 4.5H-8c-4 0-6-1.5-6-4.5z', '#d3924a'), wrap: () => p('M-10 11L-6-8c1-4 11-4 12 0l4 19a3 3 0 01-3 3H-7a3 3 0 01-3-3z', '#e9c48a') + e(0, -8, 6.5, 3.6, '#7bb84f') + dots([[-3, -8.5], [2.5, -7.5]], 1.7, '#d64432') + o(0, -9.5, 1.5, '#f4c33b') + l('M-6 0L7 5M-8 7l11 5', '#c99a58', 1.6),
  avena: () => bowl('#5b8f8a', '#ead2a3', dots([[-6, -3], [0, 5], [-3, 1]], 1.5, '#cfa866') + e(4, -4, 4, 4, '#ffe58a') + dots([[4, -4]], 1.2, '#d8b34a') + dots([[6, 4], [-4, -7]], 2.3, '#4a5fae')), cereales: () => bowl('#d9a13b', '#fffaf0', [[-5, -4], [3, -6], [6, 2], [-1, 2], [-6, 5], [2, 7]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="none" stroke="#c9842d" stroke-width="1.8"/>`).join('')), tortitas: () => [7, 2, -3].map(y => e(0, y + 1.5, 13, 5.5, '#a8621f') + e(0, y, 13, 5.5, '#e2a24b')).join('') + r(-3, -7, 6, 4, 1, '#ffe27a') + l('M5-3c4 0 4 4 4 8', '#8c4413', 2.4), 'tortitas de arroz': () => [[-4, 4], [4, -4]].map(([x, y]) => o(x, y, 9.5, '#d9ccb0') + o(x, y, 8, '#fbf5e6') + dots([[x - 3, y - 2], [x + 2, y - 4], [x + 3, y + 2], [x - 1, y + 3]], 1, '#dccfae')).join(''),
  taco: () => p('M-14 6C-14-6-7-12 0-12S14-6 14 6c0 2-28 2-28 0z', '#e0a63c') + l('M-12-1q3-4 5-2t4-5 6-1 5 2 4 4', '#6fb545', 3.6) + dots([[-6, -5], [1, -9], [7, -4]], 2.1, '#d8402c') + p('M-13.5 7C-13.5-1-7-5 0-5S13.5-1 13.5 7c0 2-27 2-27 0z', '#f6cd72') + dots([[-6, 3], [1, 0], [7, 4]], 1, '#d19a34'),
  gominolas: () => [[-6, -6, '#e8483f'], [6, -4, '#f5b921'], [-4, 6, '#57b04a'], [7, 7, '#e86aa6']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${p('M-5.5 5.5C-7-3-3-6.5 0-6.5S7-3 5.5 5.5C5 7-5 7-5.5 5.5z', c)}${l('M-2.6-1.5C-2-3-1-3.8.4-3.8', '#ffffffb0', 1.6)}</g>`).join(''),
  ensalada: () => bowl('#e9e2d2', '#4d9a3c', leaf(-4, -3, .75, '#86c653', '#4d9a3c', -40) + leaf(5, -2, .7, '#a4d868', '#63a944', 50) + leaf(0, 5, .6, '#6fb545', '#3f8432', 160) + o(-5, 5, 2.8, '#e0402f') + o(4, 6, 2.5, '#e0402f') + o(1, -6, 2, '#fff3c9')), brocoli: () => p('M-3 2h6l2 9a2 2 0 01-2 2h-6a2 2 0 01-2-2z', '#a9cf7a') + dots([[-7, -1], [7, -1], [0, -3], [-4, -8], [4, -8]], 6, '#3d8b37') + dots([[-6, -3], [4, -9], [6, -2], [-1, -5]], 2, '#69b455'), hojas: () => leaf(-5, 1, 1.05, '#3f8f3b', '#256b28', -28) + leaf(6, 2, .95, '#5bae49', '#317f31', 28), calabacin: () => [[-6, -5], [6, -2], [-2, 7]].map(([x, y]) => o(x, y, 7, '#3f8a35') + o(x, y, 5.5, '#dcecab') + dots([[x - 1.8, y], [x + 1.8, y], [x, y - 2]], .8, '#a9c56b')).join(''), verduras: () => o(-6, -4, 6.5, '#d63b2c') + o(-7.5, -6, 1.7, '#ff8d7b') + p('M2-9c6 0 11 1 11 3S6 0 2 0c-2 0-2-9 0-9z', '#f28a2e') + dots([[-4, 7], [3, 5], [0, 10]], 4.3, '#3d8b37') + p('M7 4c4-1 6 2 5 6s-6 4-7 1 0-6 2-7z', '#f2c22f'), gazpacho: () => bowl('#e9ded0', '#dd4a2c', dots([[-4, -3], [3, 3]], 1.8, '#7cbb4d') + dots([[4, -4], [-3, 4]], 1.6, '#ffd9a0')), crema: () => bowl('#e9ded0', '#7fb24c', l('M-6 1C-3-5 4-5 6 0', '#f2f7dc', 2.2)), 'crema naranja': () => bowl('#e9ded0', '#ee9130', l('M-6 1C-3-5 4-5 6 0', '#fff0d2', 2.2)),
  tomate: () => o(0, 1.5, 12, '#d93a2b') + e(-4, -3, 3, 2, '#ff8a79', -30) + p('M0-7l2-5 1 4 5-2-3 4 4 2-6 0-3 3-3-3-6 0 4-2-3-4 5 2z', '#4a9a3a'), zanahoria: () => p('M12-7C14-3-6 13-13 13-13 6 3-14 7-12c3 1 4 3 5 5z', '#f0812c') + l('M4-5l3 2.5M-2 1l3 2.5M-6.5 6l2 1.5', '#c85c14', 1.5) + l('M9-9l3-5M10-8l5-2', '#4e9d3e', 3), setas: () => p('M-4 1h8l1.5 9a3 3 0 01-3 3h-5a3 3 0 01-3-3z', '#f3e6d1') + p('M-14 1C-14-8-7-13 0-13S14-8 14 1C14 4-14 4-14 1z', '#b98455') + dots([[-6, -4], [2, -7], [7, -2]], 1.9, '#e2bd93'), guisantes: () => p('M-14-6C-8 9 8 9 14-6 12 14-12 14-14-6z', '#3f8f3b') + dots([[-7, 1], [0, 3.5], [7, 1]], 4, '#8fd05a'), maiz: () => p('M-3 13C-9 6-7-10 0-14 7-10 9 6 3 13z', '#f7c630') + l('M-3.5-6v14M0-10v20M3.5-6v14', '#dd9f16', 1.1) + p('M-2 14C-11 12-12 2-9-3-7 4-4 8-2 14zM2 14C11 12 12 2 9-3 7 4 4 8 2 14z', '#64ad45'),
  aguacate: () => p('M0-14C6-14 7-6 10 0c4 9-3 14-10 14S-14 9-10 0C-7-6-6-14 0-14z', '#2f6b2f') + p('M0-11C4-11 5-4 7.5 1 10 8 5 11.5 0 11.5S-10 8-7.5 1C-5-4-4-11 0-11z', '#cfe07c') + o(0, 4.5, 5, '#80502a') + o(-1.5, 3, 1.4, '#b98554'), platano: () => p('M-10-12c1 12 9 18 22 17 2 0 2 3 0 4C-3 14-15 5-13-11c0-2 3-3 3-1z', '#fbd03b') + l('M-10.5-7C-8 3-1 8 9 8', '#e0a81a', 1.6) + r(-13.5, -14.5, 4, 4, 1, '#7d5a20'), manzana: () => p('M0-6C5-11 14-7 12 2 11 10 5 14 0 11-5 14-11 10-12 2-14-7-5-11 0-6z', '#db3a31') + e(-6, -2, 2, 3.5, '#ff8e82', 20) + l('M0-7c0-3 1-5 3-7', '#6d4522', 2) + leaf(6, -11, .45, '#5dab43', '#3a7f2d', 70), naranja: () => o(0, 0, 13, '#ee8118') + o(0, 0, 11, '#ffd9a3') + [0, 60, 120, 180, 240, 300].map(t => `<path transform="rotate(${t})" d="M0-1.5L4-8.5Q0-11-4-8.5z" fill="#ff9d2e"/>`).join(''), 'frutos rojos': () => p('M-5-6C1-9 6-4 3 3 1 8-3 11-6 11-10 9-14 3-13-2c1-4 5-5 8-4z', '#e0323a') + dots([[-8, 0], [-3, -1], [-6, 5], [-1, 4]], .8, '#ffd98a') + p('M-9-6l3-4 3 3 4 0-4 3z', '#4d9e3c') + o(8, 4, 5, '#3f52a3') + o(8, 3, 1.6, '#7d8fd6') + o(7, -7, 4.3, '#5262b5') + o(7, -8, 1.3, '#97a6e6'), kiwi: () => o(0, 0, 13, '#7c5a30') + o(0, 0, 11, '#8cc63e') + o(0, 0, 3.5, '#f3f4d3') + Array.from({ length: 10 }, (_, i) => `<ellipse transform="rotate(${i * 36})" cx="0" cy="-6" rx=".8" ry="1.5" fill="#25301a"/>`).join(''), uvas: () => dots([[-6, -4], [1, -5], [7, -3], [-3, 2], [4, 2], [0, 8]], 4.6, '#7a3f93') + dots([[-7, -5.5], [0, -6.5], [6, -4.5], [-4, .5], [3, .5], [-1, 6.5]], 1.3, '#c08fd6') + l('M1-9v-5', '#6d4522', 2), sandia: () => p('M-14-5h28C14 6 7 12 0 12S-14 6-14-5z', '#3c8b38') + p('M-11.5-5h23C11.5 4 6 9.3 0 9.3S-11.5 4-11.5-5z', '#f5f3cf') + p('M-10-5h20C10 3 5 7.5 0 7.5S-10 3-10-5z', '#ea4a4b') + dots([[-4, -1], [1, 2], [5, -1]], 1.1, '#2c2420'), pina: () => leaf(0, -9, .6, '#3f8f3b', '#256b28') + leaf(-5, -8, .55, '#5bae49', '#317f31', -35) + leaf(5, -8, .55, '#5bae49', '#317f31', 35) + e(0, 4, 9, 10.5, '#f2b52c') + l('M-7-1L6 11M-2-5L9 5M7-1L-6 11M2-5L-9 5', '#c57f12', 1.3), fruta: () => o(-5, 3, 8.5, '#db3a31') + e(-8, 0, 1.6, 2.6, '#ff8e82', 20) + o(7, 5, 7, '#f28a1e') + dots([[4, -7], [9, -5], [6, -2]], 3.5, '#7a3f93') + l('M-5-5c0-3 1-5 3-6', '#6d4522', 1.8), dulcefruta: () => [[-6, -3, -30], [5, -5, 25], [0, 6, 0]].map(([x, y, t]) => e(x, y, 7, 4.5, '#6b3318', t) + e(x - 1, y - 1.2, 3.5, 1.3, '#a86236', t)).join(''),
  'frutos secos': () => [[-6, -4, -35], [6, -5, 30], [0, 6, 5]].map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(${t})">${p('M0-8C5-4 6 4 0 8-6 4-5-4 0-8z', '#a5672f')}${l('M-1.5-3v6M1.5-4v7', '#d59a5c', 1.1)}</g>`).join(''), aceite: () => p('M0-14C5-6 10-1 10 5A10 10 0 01-10 5C-10-1-5-6 0-14z', '#c2ad24') + l('M-5 5c0 3 2 5 5 5', '#f4ea9a', 2.4), aceitunas: () => [[-6, 2, -20], [6, -3, 20]].map(([x, y, t]) => e(x, y, 7.5, 6, '#7d8f2c', t) + o(x + 3, y - 1, 1.9, '#d8402c') + e(x - 3, y - 2.5, 2, 1.2, '#b9c95f', t)).join('') + l('M-13-10L13 9', '#c99a58', 1.4), mantequilla: () => p('M-13 0l6-7h20v9l-6 7h-20z', '#e9b93a') + p('M-13 0l6-7h20l-6 7z', '#ffe68e') + p('M-13 0h20v9h-20z', '#fbd458'), salsa: () => bowl('#e9ded0', '#f3e3a8', l('M-6 0C-2-5 3 4 7-1', '#fffbe6', 2.2)), 'salsa queso': () => bowl('#e9ded0', '#f6a21f', l('M-6 0C-2-5 3 4 7-1', '#ffd675', 2.2)), 'salsa bacon': () => bowl('#e9ded0', '#f3d3ac', l('M-6-2C-2-6 3 1 7-3', '#fff0d8', 1.8) + [[-4, 3, 20], [2, 5, -25], [5, 1, 40], [-1, -5, -10]].map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(${t})">${r(-2.2, -1.2, 4.4, 2.4, 1, '#b5352c')}</g>`).join('')), 'salsa burger': () => bowl('#e9ded0', '#f0a07f', l('M-6 0C-2-5 3 4 7-1', '#ffd2bd', 2.2) + dots([[-4, 4], [3, -5], [4, 4]], 1.2, '#6f9a35')), 'salsa marron': () => bowl('#e9ded0', '#7d3517', l('M-6 0C-2-5 3 4 7-1', '#c4754a', 2.2)), 'salsa azul': () => bowl('#e9ded0', '#f1efe2', l('M-6-1C-2-6 3 2 7-2', '#fff', 1.8) + dots([[-4, 3], [1, 5], [5, 2], [-1, -5]], 1.4, '#5b7fae')), 'salsa roja': () => bowl('#e9ded0', '#cf3626', l('M-6 0C-2-5 3 4 7-1', '#f57f6d', 2.2)), 'salsa verde': () => bowl('#e9ded0', '#5f9a35', l('M-6 0C-2-5 3 4 7-1', '#b7da85', 2.2)), miel: () => p('M-9-6H9l2 5v10a4 4 0 01-4 4H-7a4 4 0 01-4-4V-1z', '#efa21f') + r(-10, -12, 20, 6, 2, '#a8692c') + r(-7, 1, 14, 6, 1.5, '#fff1cd'), azucar: () => [[-11, 0], [1, 1], [-5, -10]].map(([x, y]) => r(x, y, 10, 10, 2, '#d6dee6') + r(x, y, 10, 7, 2, '#fff')).join(''),
  batido: () => l('M3-8l3-8', '#e05a4b', 2.4) + glass('#c99a72', l('M-5-3h9', '#ead0b5', 2)), batidofruta: () => l('M3-8l3-8', '#4a90c9', 2.4) + glass('#f7dd8a', l('M-5-3h9', '#fff4cd', 2)), barrita: () => r(-14, -5, 28, 11, 3, '#5d3019') + r(-14, -5, 28, 8, 3, '#86482a') + dots([[-8, -2], [-1, 0], [6, -2.5], [10, 1]], 1.5, '#e6b777'), 'cafe con leche': () => cup('#c08a5a', p('M0 5C-5 1-4.5-3-2-3-.5-3 0-1.5 0-1.5S.5-3 2-3C4.5-3 5 1 0 5z', '#fbeedd')), cafe: () => cup('#4b2a17', l('M-5-2.5a6 6 0 013-3', '#8a5a39', 1.6)), infusion: () => cup('#c98a2c', leaf(0, 0, .5, '#6aa845', '#3f7d2c', 30)), cacao: () => cup('#6b3a20', dots([[-3, -2], [2, -3], [1, 2]], 2.2, '#fff3ea')), zumo: () => glass('#ff9d2e', l('M3-8l3-8', '#fff', 2.2)), agua: () => glass('#8fd0f2', l('M-3-3v7', '#d9f1fd', 2)), refresco: () => l('M3-8l3-8', '#e0402f', 2.4) + glass('#4a2517', r(-4.5, -5, 4.5, 4.5, 1, '#a3796a') + r(1, -2, 4, 4, 1, '#a3796a')), energetica: () => r(-7, -14, 14, 27, 3.5, '#22303c') + r(-6, -14.5, 12, 3, 1.5, '#b9c5ce') + p('M2-8l-6 9h4l-2 8 7-10h-4z', '#8bea3f'), cerveza: () => l('M8-4c6-1 7 10 0 10', '#d7e4ea', 3) + r(-9, -9, 17, 22, 3, '#f3a81e') + l('M-4.5-1v9M0-1v9M4-1v9', '#ffcf6b', 1.8) + dots([[-7, -9], [-2, -11], [4, -10.5], [8, -8]], 4, '#fffaf0') + r(-9, -10, 17, 4.5, 2, '#fffaf0'), vino: () => l('M0 4v8M-6 13H6', '#c3d3dc', 2.4) + p('M-8-13H8C10-3 6 5 0 5S-10-3-8-13z', '#d5e6ef') + p('M-8.3-7H8.3C8 0 5 3.5 0 3.5S-8 0-8.3-7z', '#8f1f3c'), copa: () => l('M0 2v10M-6 13H6', '#c3d3dc', 2.4) + p('M-11-10H11C11-1 6 3 0 3S-11-1-11-10z', '#d9eef2') + p('M-10.5-5h21C9 0 5 2 0 2S-9 0-10.5-5z', '#a9dcd4') + o(6, -9, 4.5, '#7fbf3f') + o(6, -9, 3, '#dff0a8'),
  pizza: () => slice('#c57f2e', '#f8cf57', o(-4, -3, 2.8, '#c63a2c') + o(4, -3.5, 2.6, '#c63a2c') + o(0, 4, 2.3, '#c63a2c') + dots([[0, -1], [-2, 1.5]], 1, '#4f9e3d')), kebab: () => p('M-12-4C-8-14 10-13 13-3L1 13c-2 1-4 0-5-2z', '#e3b877') + p('M-9-5C-5-11 8-10 10-4L0 6z', '#7a3a22') + l('M-7-4q3-3 5 0t5 0 4-1', '#6fb545', 2.5) + dots([[-2, 0], [4, 0]], 1.6, '#e0402f'), croquetas: () => [[-5, -5, -20], [5, 0, 15], [-4, 7, -5]].map(([x, y, t]) => e(x, y, 8, 5, '#b06a1f', t) + e(x, y - .8, 6.5, 3.5, '#dc9a3f', t) + dots([[x - 2, y - 1], [x + 2, y]], .7, '#f6d08e')).join(''), empanada: () => p('M-14 6C-14-6-6-11 0-11S14-6 14 6c0 2-28 2-28 0z', '#d9983f') + l('M-12 6q2-3 4 0t4 0 4 0 4 0 4 0 4 0', '#a9661c', 2) + l('M-4-5l2 3M2-6l2 3', '#f7d593', 1.8), sushi: () => [[-6, -4], [6, 4]].map(([x, y]) => o(x, y, 8, '#20302c') + o(x, y, 6.3, '#fffdf6') + o(x, y, 3, '#f0764c') + o(x + 1, y - 1, 1, '#ffc1a3')).join(''), sopa: () => bowl('#e9ded0', '#efb945', l('M-7-2c4-4 6 4 10 0M-5 4c3-3 6 3 10-1', '#fff0c2', 1.8) + dots([[5, -5], [-2, 7]], 1.7, '#f0812c')), ramen: () => bowl('#c4362c', '#e8a94c', l('M-8 2C-5-3-2 6 1 0s5 5 7 1', '#ffe9b0', 2.2) + o(-3, -5, 4, '#fff') + o(-3, -5, 2, '#f7a81b') + r(3, -8, 5, 6, 1, '#22382f')), poke: () => bowl('#4b6b86', '#fffaf0', p('M0 0V-12A12 12 0 0110-6z', '#f0764c') + p('M0 0L10-6A12 12 0 018 9z', '#8cc152') + p('M0 0L8 9A12 12 0 01-7 10z', '#f7c630') + p('M0 0L-7 10A12 12 0 01-11-5z', '#8c4a86')), curry: () => bowl('#e9ded0', '#e0982a', [[-4, -3], [4, -1], [-1, 5]].map(([x, y]) => r(x - 2.8, y - 2.3, 5.6, 4.6, 1.5, '#b06a22')).join('') + dots([[2, -7], [-7, 3]], 1.3, '#5fa53f')),
  bizcocho: () => p('M-14 0C-14-8-8-10 0-10S14-8 14 0v8a3 3 0 01-3 3h-22a3 3 0 01-3-3z', '#a9642a') + p('M-11 1h22v5.5a2 2 0 01-2 2H-9a2 2 0 01-2-2z', '#f4cf86') + l('M-6-6h5M2-7h4', '#dc9c50', 2), croissant: () => p('M-14 7C-14-4-7-11 0-11S14-4 14 7c0 3-5 3-6 0C7 2 4 0 0 0S-7 2-8 7c-1 3-6 3-6 0z', '#d98f35') + l('M-9-4l3 6M-3-9l1 9M3-9l-1 9M9-4L6 2', '#a9621b', 1.7), donut: () => o(0, 0, 13.5, '#d99a4e') + o(0, -.5, 12, '#ee7fa7') + o(0, 0, 4.5, '#fff8ee') + [[-7, -4, 30, '#fff'], [0, -8.5, 0, '#ffe05a'], [7, -3, 60, '#6fd0e8'], [5, 6, 20, '#fff'], [-5, 6, 80, '#ffe05a']].map(([x, y, t, c]) => e(x, y, 2, .9, c, t)).join(''), galletas: () => o(-4, 3, 10, '#b9762f') + o(-4, 2.5, 8.8, '#dda055') + dots([[-7, 0], [-1, 1], [-5, 6], [-9, 4]], 1.5, '#5b2f17') + o(7, -6, 7.5, '#b9762f') + o(7, -6.5, 6.4, '#dda055') + dots([[5, -8], [9, -6], [7, -3.5]], 1.2, '#5b2f17'), magdalena: () => p('M-10 0h20L7.5 12a2 2 0 01-2 1.5h-11a2 2 0 01-2-1.5z', '#d2643f') + l('M-5 3l1 8M0 3v8M5 3l-1 8', '#f0977a', 1.5) + p('M-13 1C-14-5-9-7-8-8-6-14 6-14 8-8c1 1 6 3 5 9 0 2-26 2-26 0z', '#e0a24c') + dots([[-4, -6], [3, -8], [5, -2]], 1.4, '#7d431c'), tarta: () => p('M-14 0L8-11c4 2 6 6 6 11z', '#fff1d8') + p('M-14 0h28v9a2 2 0 01-2 2h-24a2 2 0 01-2-2z', '#f6d99b') + r(-14, 4, 28, 3, 0, '#d64a4f') + r(-14, 9, 28, 3, 1.5, '#b1743a') + o(4, -7, 3.2, '#d6303a'), flan: () => p('M-9-8H9l4 16H-13z', '#f3b844') + e(0, -8, 9, 3.5, '#8c4413') + l('M-8-6l-1 6M4-5l1 8M9-5l1 4', '#8c4413', 2.4) + e(0, 9, 14, 3.5, '#a85a1d'), helado: () => p('M-7 0H7L0 14z', '#dca254') + l('M-4 2l5 7M4 2l-5 7', '#a9702a', 1.2) + o(-4, -3, 6.5, '#f7a8bd') + o(4.5, -3, 6.5, '#fff0cf') + o(0, -9, 6, '#8a5233'), chocolate: () => r(-11, -13, 22, 26, 2.5, '#4a2514') + [-9.5, .5].flatMap(x => [-11.5, -3.5, 4.5].map(y => r(x, y, 9, 7, 1.5, '#7a4227') + l(`M${x + 2} ${y + 2}h4`, '#a3684a', 1))).join(''), churros: () => [-6, 0, 6].map((x, i) => l(`M${x - 3} 11L${x + 3}-11`, '#a9661c', 6) + l(`M${x - 3} 11L${x + 3}-11`, '#e0a247', 3)).join(''), turron: () => r(-13, -7, 26, 14, 2, '#c79a5c') + r(-13, -8, 26, 12, 2, '#f7e6c4') + dots([[-8, -3], [-1, -5], [6, -2], [2, 1], [-5, 1]], 1.8, '#b87a3c'), palomitas: () => p('M-10-2h20L7.5 12a2 2 0 01-2 1.5h-11a2 2 0 01-2-1.5z', '#fff') + p('M-10-2h4l1.5 15.5h-1a2 2 0 01-2-1.5zM-2.5-2h5l-.5 15.5h-4zM10-2H6L4.5 13.5h1a2 2 0 002-1.5z', '#d8382b') + dots([[-7, -5], [-1, -7], [6, -5], [2, -11], [-4, -10]], 4.2, '#ffeeb8') + dots([[-6, -5], [2, -10], [5, -5]], 1.3, '#eec35c'),
  remolacha: () => p('M0-6c9-3 13 3 10 9C7 9 3 10 0 14-3 10-7 9-10 3-13-3-9-9 0-6z', '#8c2350') + l('M-6-1C-4-3-2-3 0-2', '#c75a88', 2) + l('M-1-7l-4-7M1-7l4-7', '#5aa544', 3), cebolla: () => p('M0-13c1 4 13 6 13 14S7 13 0 13-13 9-13 1-1-9 0-13z', '#d9a35e') + l('M-5-3C-8 2-7 7-4 10M5-3c3 5 2 10-1 13M0-6v17', '#a86f2c', 1.4), nachos: () => [[-6, 3, -20], [6, 1, 25], [0, -6, 0]].map(([x, y, t]) => `<path transform="translate(${x} ${y}) rotate(${t})" d="M0-8L8 6Q0 9-8 6z" fill="#efab35"/>`).join('') + p('M-7 3C-3-1 4-1 8 3c1 4-3 3-4 6-2 1-3-2-5 0-3 1-5-5-6-6z', '#ffd75a') + dots([[0, 3], [4, 2]], 1.2, '#c63a2c'), albondigas: () => p('M-14 4C-14-6 14-6 14 4S-14 14-14 4z', '#cf3d28') + dots([[-6, 0], [5, -1], [0, 6]], 5.3, '#7a3a22') + dots([[-7.5, -1.5], [3.5, -2.5], [-1.5, 4.5]], 1.4, '#b76a48'), pure: () => pile('#f4d98f', l('M-8 3C-4-4 4-4 8 3M-4 6c2-4 6-4 8 0', '#e0b95a', 1.8)), 'pan de molde': () => toast(), nata: () => p('M-12 8C-13 2-9 1-8 0-8-5-3-5-2-7c1-3 1-4 0-6 6 1 6 6 5 8 4 0 5 4 4 6 3 1 4 7 2 8-2 2-20 2-21-1z', '#e4ddd0') + p('M-10 7C-11 3-7 2-6 1-6-3-2-4 0-6c3 4 0 5 2 7 4 0 3 3 3 4 3 0 3 3 2 4z', '#fffdf8')
};
/** Dibujo | palabras. Gana la más larga; así «leche de almendras» no pinta almendras. */
const WORDS = `salsa verde|mojo verde
salsa roja|mojo,mojo picon,sweet chili,pico de gallo,consome rojo,romesco,bolonesa
salsa marron|teriyaki,hoisin
salsa burger|barbacoa coreana
salsa bacon|carbonara
salsa|crema agria,raita,tahini,tahin
carne|ribeye,chuletillon,costilla asada,costilla,brocheta,pincho moruno,pinchos morunos,contramuslo,guiso,ropa vieja,redondo,lengua,higado,rinones,mollejas,criadillas,sesos,gallinejas,zarajos,morro,oreja,churrasco,parrillada,asado,vacio,matambre,t bone,txuleton,strogonoff,caza,ciervo,jabali,venado,caldereta,kofta,kefta,rendang,rogan josh,bulgogi,sancocho,bandeja paisa,goulash,gulash,tataki,carne en su jugo,mole
embutido|longaniza,butifarra,morcillas,morcon,salame,salamis,mortadelas,pepperoni,tabla de embutidos,tabla de ibericos,surtido de ibericos,tabla mixta,tabla de quesos y embutidos,foie
salchicha|chistorra,txistorra,perrito,hot dog,corn dog,choripan,perrito completo
bacon|chicharrones,cortezas,manteca,manteca colora,lardo
pollo|pechugas,mediopollo,cuartopollo,butter chicken,tikka masala,tandoori,magret,confit,codorniz,codornices,perdiz,pavita,yakitori,pollo peruano,aji de gallina
alitas|contramuslo asado,karaage,kfc,cubo de pollo,korean fried chicken,crispy chicken,fingers
croquetas|nugget,cordon bleu,schnitzel,tempura,adobo,cazon en adobo,pescadito frito,samosa,samosas,pakora,pakoras,tonkatsu,takoyaki,rebozado,bunuelos de queso
marisco|rabas,almeja,langosta,bogavante,cangrejo,chopito,calamar,gambon,gambones,carabineros,cigalas,centollo,buey de mar,necoras,ostras,ostra,vieiras,zamburinas,volandeiras,percebes,tigres,salpicon,zarzuela
pescado|bonito,truchas,gallo a la plancha,lenguados,anchoa,sardina,sardinillas,arenque,arenques,salazones,mojama,suquet,caldereta de pescado,tiradito,gulas,angulas,caviar,moqueca,encocado,causa
hamburguesa|cheeseburger,burger,smash,mcfish,mcmenu,happy meal,cuarto de libra,quarter pounder,mcroyal,cbo,mcextreme,big king,big tasty,long chicken,mccrispy,menu de mcdonalds,menu mcdonalds,menu burger
legumbre|judiones,caparrones,michirones,potaje,puchero,olla podrida,olla gitana,escudella,berza,pote gallego,pote asturiano,caldo gallego,dal,dhal,chana masala,rajma,frijoles,frijoles refritos,feijoada,haba,natto
hummus|baba ganoush,babaganoush,mutabal
tofu|quorn,proteina vegetal,tiras vegetales,not chicken
arroz|gallo pinto,moros y cristianos,biryani,nasi goreng,gyudon,oyakodon,katsudon,onigiri,mijo,cebada,amaranto,espelta,sarraceno,trigo sarraceno,polenta,caldereta de arroz
pasta|macarrones,fettuccine,fideos,espaguetis aglio,cacio e pepe,mac and cheese
ramen|chow mein,japchae,mie goreng,fideos chinos,fideos instantaneos,yatekomo,pho,bun bo,bun cha,tteokbokki
sushi|california roll,rollo california
wrap|gyros,gyro,souvlaki,twister,summer rolls,lumpia,dolmas,hojas de parra
empanada|dumpling,wantan,wantanes,wonton,dim sum,siu mai,har gow,xiaolongbao,pierogi,pelmeni,varenyky,cachapa,pupusa,pupusas,tamal,tamales,hallaca,reina pepiada,pastela,bastela,spanakopita,panini,piadina,baos
pizza|coca de verduras,coca de recapte,coca de trampo,coca
taco|chilaquiles
nachos|totopos,doritos
maiz|esquites,elote
curry|massaman,palak paneer,paneer
poke|buddha bowl,bowl vegano,bowl de quinoa,bowl
batidofruta|acai bowl,bowl de acai
patata|trinxat,papas,yuca
fritas|yuca frita,salchipapas,poutine,tostones,patacones,tajadas
platano|maduros,platano macho
sopa|porra antequerana,ajiaco,pozole,porrusalda,purrusalda,bisque,vichyssoise,minestrone,consome,borsch,galianos
crema|vichyssoise de puerro,compota,potito
verduras|calabacines,berenjenas a la parmesana,parmigiana,escalivada,samfaina,ratatouille,fritada,titaina,alboronia,zarangollo,tumbet,tajine,tajin,piquillos,okra,quimbombo
hojas|endivia,endivias,escarola,cogollo,cogollos,lombarda,repollo,coles de bruselas,apio,hinojo,algas,wakame,brotes de soja,germinados,soja verde,pencas,kimchi,chucrut,perejil,oregano,albahaca,cilantro,hierbas,cebolleta,esparrago
remolacha|remolachas,rabanos,rabano,nabo,chirivia
cebolla|chalota
ensalada|moje,remojon,caprese
huevo|revuelto,shakshuka
tortilla|frittata,okonomiyaki
bocadillo|pulguita,pincho,pintxo,montado,montaditos,catalana,bikini,croque monsieur,croque madame
tostada|avocado toast,waffle
pan|baguette,brioche,pita,panes de pita,centeno,chapata,medianoche,grisines,tostas,wasa,krisprolls,pa amb tomaquet
tortitas|creps,galette
naranja|nectarina,paraguaya,lima
manzana|coco
frutos rojos|cereza,picotas,mora
uvas|higo,brevas
dulcefruta|orejon,higos secos
frutos secos|pistacho,almendra,anacardo,avellana,cacahuete,macadamia,pecanas,pinones,castanas,linaza,sesamo,lino,crema de pistacho
azucar|sal,especias,canela,comino,pimenton,eritritol,bcaa,aminoacidos,glutamina,preentreno,electrolitos
miel|sirope,sirope de agave
batido|proteina,scoop de proteina,scoop,cazo de proteina,merienda proteica,mousse proteica,pudding de proteinas,pudin de proteinas,yopro,milkshake,gainer,ganador de peso,colageno,proteina vegana
cafe|descafeinado,americano
cafe con leche|moka,mocaccino,mochaccino,caramel macchiato,chai
cacao|nesquik
leche|chorro de condensada
refresco|cocacola zero,pepsi max,pepsi zero,pepsi,sprite,powerade,gaseosa,casera,bitter kas,mosto,tonicas,isotonica
agua|hielo
zumo|limonada
energetica|gel,gel energetico
cerveza|brandy sidra
vino|tintos de verano,kalimotxo
copa|spritz,brandy,conac,pacharan,prosecco,ghee copa
aceite|ghee
croissant|bollo,caracola,palmera,berlina,palmerita,palmeritas,xuxo,milhojas,bollo relleno,bollycao,cinnamon roll,rollo de canela
donut|donette,donettes,bomba,rosquillas,rosquilla
churros|pestinos,pestino,bunuelos
magdalena|sobao,sobaos,mantecado,mantecados
bizcocho|plum cake,plumcake,phoskitos,tigreton,pantera rosa,crumble,apple crumble
galletas|barquillo,barquillos,neula,crackers,tuc,ritz,reganas,filipinos
chocolate|huesitos,m y ms,mars,kitkat,toblerone,milka,lindt,lindor,after eight,bounty,milky way,smarties,crunch
cereales|fibra,salvado,germen de trigo,trigo inflado,espelta inflada,choco krispies,chocapic,cheerios,all bran
tarta|cheesecake,san marcos,lemon pie,tres leches,red velvet,carrot cake,sacher,banoffee,profiteroles,petit choux,eclair
flan|crema catalana,creme brulee,panna cotta,pannacotta
helado|mcflurry,sundae,blizzard,frozen yogurt,sorbete,ben & jerrys,haagen dazs,flash
gominolas|nube
helado|mochi,mochis
cereales|gofio
queso|gouda,grana padano,feta,roquefort,gorgonzola,cabrales,torta del casar,halloumi,provoleta,tabla de quesos
queso fresco|mascarpone,ricotta
hamburguesa|big mac,whopper,mcpollo,smash burger
croquetas|cachopo,cachopos,san jacobo,san jacobos,flamenquin,flamenquines,escalope,milanesa,mcnuggets,falafel,tequeno
sopa|gazpachuelo,marmitako,ajoblanco,sopa castellana,sopa de pescado
carne|rabo de toro,rabo de ternera,carrilleras,carrillada,carrillera,lechazo,cochinillo,cabrito,ragut,ossobuco,steak tartar,carpaccio,roast beef,rosbif,chanfaina,presa,pluma,pulled pork,codillo,pastel de carne,chuleta,torreznos,torrezno,chili con carne
embutido|farinato,sobrasada,pate,fuet
jamon|lacon
empanada|hornazo,quiche,calzone,bao,hojaldre
pasta|musaka,moussaka,ravioli,tortellini,tortelinis
marisco|puntillitas,chopitos,navajas,chipirones,mejillon,langostino
pescado|rodaballo,sashimi,tartar de atun,boqueron,pescaito,brandada,esqueixada,huevas,ceviche,palitos de merluza
kebab|shawarma
pan|naan,focaccia,biscotes,biscote,bagel,regana,picos,hogaza,mollete
sushi|makis,nigiris,uramaki,uramakis
wrap|rollitos,rollito,nem
ramen|pad thai,noodles,udon,soba
arroz|risotto,tabule,bibimbap,donburi
galletas|oreo,oreos,digestive,cookie,cookies
avena|overnight oats
cereales|corn flakes,special k
yogur|cuajada,actimel,danone,danonino,petit suisse,yogur bebible
queso|brie,camembert,emmental,gruyere,babybel,quesitos,quesito,provolone,tranchetes,queso light
salsa|vinagreta,bechamel
naranja|caqui,caquis,papaya,nispero,nisperos
manzana|chirimoya,granada
tofu|heura,soja texturizada
cafe con leche|frappuccino,te matcha,matcha
cafe|carajillo
copa|ron cola,ron con cola,vodka con limon,whisky con cola,whisky,ron,ginebra,vodka,tequila,chupito,licor,baileys,caipirinha,daiquiri,pina colada,aperol spritz,vermut,vermu,orujo,cava,champan
cerveza|clara de cerveza,cerveza con limon,radler,sidra
refresco|nestea,aquarius,gatorade,isotonica,granizado,kombucha
chocolate|kinder bueno,kinder,huesito,ferrero rocher,ferrero,conguitos,lacasitos,m&ms,kit kat,twix,snickers,mousse de chocolate,bombon
helado|magnum,cornete,polo
bizcocho|coulant,torrija,torrijas,panettone,roscon,tiramisu
tortitas|crepe,crepes,pancakes,tortitas de avena,tortita de camaron
gominolas|chicle,chicles,gelatina
maiz|kikos
frutos secos|chia
aceitunas|encurtidos,banderilla,banderillas,gilda,gildas,pepinillos,pepinillo
azucar|sacarina,edulcorante,stevia,creatina
leche|horchata,leche merengada
bocadillo|serranito,pepito de ternera
verduras|berenjenas rellenas,wok de verduras
hojas|coleslaw
pure|migas,gachas manchegas
turron|membrillo,dulce de membrillo
batido|caseina,natillas proteicas,pudin proteico
huevo|huevos,huevo,claras,clara
pollo|pechuga de pollo,pechuga de pavo,pollo,pavo,pechuga
alitas|alitas de pollo,alitas,alita,muslo de pollo,muslos de pollo,muslo,conejo,pato
carne|carne picada,carne de ternera,ternera,filete,filetes,entrecot,solomillo,chuleton,cerdo,lomo de cerdo,lomo,chuletas,chuletillas,costillas,costillar,cordero,higaditos,higado de pollo,carne
jamon|fiambre de pavo,jamon york,jamon cocido,jamon serrano,jamon iberico,jamon,mortadela,lomo embuchado,cecina
embutido|chorizo,salchichon,embutido,salami,fuet,morcilla
salchicha|salchichas,salchicha,frankfurt,perrito caliente
bacon|bacon,panceta
hamburguesa|smash burger,hamburguesa,hamburguesas,burger
salmon|salmon ahumado,salmon,trucha
pescado|atun en lata,lata de atun,atun,merluza,pescado blanco,bacalao,lubina,dorada,pescado,sardinas,caballa,boquerones,lenguado,pez espada,emperador,anchoas,varitas de merluza,palitos de pescado,rape
marisco|gambas,gamba,langostinos,marisco,mejillones,sepia,calamares,pulpo,almejas,berberechos,palitos de cangrejo,surimi
tortilla|tortilla de patatas,tortilla de patata,tortilla espanola,tortilla francesa,tortilla
legumbre|lentejas,garbanzos,cocido,alubias,judias pintas,judias blancas,fabada,legumbres,legumbre,habas
hummus|hummus
tofu|tofu,seitan,tempeh
leche|leche de almendras,leche de avena,leche de soja,leche de coco,bebida de almendras,bebida de avena,bebida de soja,leche condensada,leche desnatada,leche,kefir
yogur|yogur griego,yogur natural,yogures,yogur,skyr,queso batido,arroz con leche,natillas
queso|tranchete,queso cheddar,cheddar,queso curado,queso manchego,queso gouda,queso parmesano,parmesano,queso
queso fresco|queso fresco batido,queso fresco,queso de cabra,rulo de cabra,queso de untar,queso crema,requeson,cottage,mozzarella,burrata
arroz|arroz integral,arroz blanco,arroz tres delicias,arroz,quinoa,cuscus,bulgur
paella|paella,fideua
pasta|pasta integral,macarrones,espaguetis,spaghetti,pasta,tallarines,lasana,canelones,noquis,raviolis
fritas|patatas fritas,patatas de bolsa,patatas bravas,bravas,chips
patata|patata cocida,patata asada,patatas,patata
boniato|boniato,batata
tostada|tostadas integrales,tostada integral,tostadas,tostada,tosta,pan de molde,pan con tomate,pan con aguacate
pan|pan integral,barra de pan,pan de centeno,picos de pan,colines,pan
bocadillo|bocadillo,bocata,sandwich,sandwich mixto,pepito,montadito
wrap|wrap,fajitas,fajita,burrito
kebab|kebab,durum,pan de pita
avena|copos de avena,gachas,porridge,avena,muesli,granola
cereales|cereales
tortitas|tortitas de avena,tortitas,gofres,gofre
tortitas de arroz|tortitas de arroz,tortita de arroz,tortitas de maiz
ensalada|ensalada cesar,ensalada de pasta,ensaladilla rusa,ensaladilla,ensalada
brocoli|brocoli,coliflor
hojas|espinacas,espinaca,acelgas,rucula,lechuga,canonigos,judias verdes,esparragos,alcachofas,alcachofa,kale,col
calabacin|calabacin,berenjena,pepino,puerros,puerro
verduras|verduras,verdura,menestra,pisto,parrillada de verduras,pimientos,pimiento
gazpacho|gazpacho,salmorejo
crema|crema de verduras,pure de verduras,crema de calabacin
crema naranja|crema de calabaza,pure de calabaza,crema de zanahoria,calabaza
tomate|tomates cherry,tomates,tomate
zanahoria|zanahorias,zanahoria
setas|champinones,champinon,setas,seta
guisantes|guisantes,edamame,edamames
maiz|mazorca de maiz,maiz,mazorca
remolacha|remolacha
cebolla|cebolla,cebollas,ajo
aguacate|aguacate,guacamole
platano|platanos,platano,banana
manzana|manzanas,manzana,peras,pera
naranja|naranjas,naranja,mandarinas,mandarina,melocoton,melocotones,albaricoque,limon,pomelo
frutos rojos|frutos rojos,fresas,fresa,frambuesas,arandanos,moras,cerezas
kiwi|kiwis,kiwi
uvas|uvas,uva,ciruelas,ciruela,higos
sandia|sandia,melon
pina|pina,mango,papaya
fruta|macedonia,frutas,fruta
dulcefruta|datiles,datil,pasas,ciruelas pasas,orejones
frutos secos|frutos secos,nueces,nuez,almendras,anacardos,avellanas,cacahuetes,pistachos,pipas,semillas,crema de cacahuete,mantequilla de cacahuete
aceite|vinagre,aceite de oliva,aceite,aove
aceitunas|aceitunas,aceituna,olivas
mantequilla|mantequilla,margarina
salsa|mayonesa,alioli,mostaza,*kebab,*yogur,tzatziki,salsa
salsa queso|*queso cheddar,*cheddar,*queso,*cuatro quesos
salsa bacon|*bacon y cheddar,*bacon y queso,*queso y bacon,*cheddar y bacon,*bacon,*carbonara
salsa burger|*hamburguesa,*burger,*rosa,*mil islas,*cocktail,*coctel
salsa marron|*barbacoa,*bbq,*teriyaki,*soja,*pimienta,barbacoa
salsa azul|*roquefort,*queso azul,*gorgonzola,*cabrales
salsa roja|ketchup,*tomate,tomate frito,*brava,*bolonesa,*picante,*agridulce,*romesco,sriracha,tabasco
salsa verde|*guacamole,pesto,*pesto,*verde
miel|miel,mermelada
azucar|azucar
nata|nata montada,nata
batido|batido de proteina de chocolate,batido de proteinas de chocolate,batido proteico,proteina en polvo,batido de proteinas,batido de proteina,batido de chocolate,batido,proteina whey,whey
batidofruta|batido de platano,batido de frutas,smoothie,licuado
barrita|barrita de avena proteica,barrita de avena,barrita de cereales,barrita de proteinas,barritas,barrita
cafe con leche|cafe con leche,cortado,capuchino,cappuccino,latte,cafe bombon
cafe|cafe solo,cafe americano,cafe,espresso
infusion|te verde,te rojo,infusion,manzanilla,poleo,te
cacao|cola cao,colacao,cacao,chocolate a la taza
zumo|zumo de naranja,zumo
agua|agua con gas,agua
refresco|coca cola zero,coca cola,coca zero,refresco zero,refresco,fanta,tonica
energetica|bebida energetica,monster,red bull
cerveza|cervezas,cerveza,canas,cana,tercio
vino|copa de vino,copas de vino,vino,tinto de verano,calimocho,sangria
copa|gin tonic,cubata,copas,copa,mojito
pizza|pizza
croquetas|croquetas,croqueta,nuggets
empanada|empanada,empanadas,empanadillas,empanadilla,hojaldre,gyozas,gyoza,arepa,arepas,tequenos,quesadilla,quesadillas
taco|taco,tacos,enchilada,enchiladas
carne|cochinita pibil,cochinita,carnitas,secreto iberico,secreto,estofado,callos
gominolas|gominolas,gominola,golosinas,golosina,chuches,chuche,caramelos,caramelo,regaliz,nubes
sushi|sushi,maki,nigiri
sopa|sopa de fideos,sopa de pollo,sopa,caldo
ramen|yakisoba,ramen,noodles
poke|poke bowl,poke
curry|curry de pollo,pollo al curry,curry
bizcocho|bizcocho,brownie
croissant|croissant,cruasan,napolitana,bolleria,ensaimada
donut|donuts,donut,rosquilla
galletas|galletas,galleta
magdalena|magdalenas,magdalena,muffin
tarta|tarta de queso,tarta,pastel
flan|flan
helado|helado,helados
chocolate|chocolatina,chocolate negro,chocolate con leche,chocolate,crema de cacao y avellanas,nocilla,nutella,bombones
churros|churros,porras
turron|turron,polvorones,polvoron,mazapan
palomitas|palomitas
nachos|nachos con queso,nachos
albondigas|albondigas en salsa,albondigas,albondiga
pure|pure de patatas,pure de patata,pure`.split('\n').flatMap(x => { const [k, n] = x.split('|'); return n.split(',').flatMap(w => w[0] === '*' ? [`salsa ${w.slice(1)}`, `salsa de ${w.slice(1)}`, `salsa al ${w.slice(1)}`, `salsa a la ${w.slice(1)}`] : w).map(w => [w, k]); }).sort((a, b) => b[0].length - a[0].length).map(([w, k]) => [new RegExp(`(^|[^a-z0-9])${w}(?![a-z0-9])`, 'g'), k]);
const SAUCES = ['salsa', 'salsa roja', 'salsa verde', 'salsa queso', 'salsa bacon', 'salsa burger', 'salsa marron', 'salsa azul'];
const SIDE = new Set([...SAUCES, 'aceite', 'azucar', 'salsa', 'salsa roja', 'salsa verde', 'miel', 'mantequilla', 'cebolla', 'agua', 'nata']);
/** Hasta `max` alimentos en el orden en que se escriben; aliños y agua solo si queda sitio. */
const seen = new Map();
export function foods(text, max = 3) { const k = max + '|' + text; if (!seen.has(k)) { if (seen.size > 500) seen.clear(); seen.set(k, find(text, max)); } return seen.get(k); }
function find(text, max) {
  let s = plain(text || ''); const L = []; for (const [re, k] of WORDS) s = s.replace(re, (m, a, i) => { L.push([i, k]); return ' '.repeat(m.length); });
  const K = [...new Set(L.sort((a, b) => a[0] - b[0]).map(x => x[1]))]; return [...K.filter(k => !SIDE.has(k)), ...K.filter(k => SIDE.has(k))].slice(0, max);
}
const ALONE = new Set([...SAUCES, 'leche', 'yogur', 'legumbre', 'hummus', 'avena', 'cereales', 'ensalada', 'gazpacho', 'crema', 'crema naranja', 'salsa', 'salsa roja', 'salsa verde', 'paella', 'batido', 'batidofruta', 'cafe con leche', 'cafe', 'infusion', 'cacao', 'zumo', 'agua', 'refresco', 'energetica', 'cerveza', 'vino', 'copa', 'sopa', 'ramen', 'poke', 'curry', 'miel']);
const AT = { 1: [[24, 24, 1.08]], 2: [[15.8, 20, .8], [32.4, 28.5, .8]], 3: [[24, 13.8, .66], [14.2, 30, .66], [33.8, 30, .66]] };
/** Plato con lo reconocido en el texto, o cubiertos si no se reconoce nada. */
export function foodPic(text, cls = '', max = 3) {
  const K = foods(text, max), solo = K.length === 1 && ALONE.has(K[0]), base = solo ? '' : '<circle class="pl" cx="24" cy="24" r="23.5"/><circle class="pi" cx="24" cy="24" r="17.5"/>';
  const top = K.length ? (solo ? [[24, 24, 1.42]] : AT[K.length]).map(([x, y, k], i) => `<g transform="translate(${x} ${y}) scale(${k})">${DRAW[K[i]]()}</g>`).join('') : '<path class="pk" d="M19 14v6.5a2.5 2.5 0 01-5 0V14M16.5 14v20M31 34V14c-3 2-4.5 5.5-4.5 9.5H31"/>';
  return new Safe(`<svg class="fp ${cls}" viewBox="0 0 48 48" aria-hidden="true">${base}${top}</svg>`);
}
