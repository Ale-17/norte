// Fachada dibujada para cada vivienda. La planta, el ático, el patio o los balcones solo salen si el anuncio los nombra.
import { plain, Safe } from './util.js';

const ORD = { primero: 1, primera: 1, segundo: 2, segunda: 2, tercero: 3, tercera: 3, tercer: 3, cuarto: 4, cuarta: 4, quinto: 5, quinta: 5, sexto: 6, sexta: 6, septimo: 7, septima: 7, octavo: 8 };
/** Lo que se puede dibujar porque está escrito. */
export function look(x) {
  const t = plain([x.title, x.ad].filter(Boolean).join(' ')), ti = plain(x.title || ''), w = Object.keys(ORD).find(k => new RegExp(`(^|[^a-z])${k}([^a-z]|$)`).test(ti)), n = t.match(/(?:^|[^\d.,])([1-9])\s*[ºª°]?\s*planta\b|\bplanta\s+([1-9])(?!\d|[.,]\d)/) || ti.match(/(?:^|\s)([1-9])[ºª°]/);
  const low = /\bbajo\b(?! consumo)|planta baja/.test(ti), attic = /\batico\b/.test(ti);
  return { kind: x.use === 'local' ? 'local' : /\b(chalet|adosad[oa]|pareado|unifamiliar|casa)\b/.test(ti) ? 'casa' : 'piso', attic, low, floor: attic || low ? null : w ? ORD[w] : n ? +(n[1] || n[2]) : null, bal: /\bbalcon(es)?\b/.test(t), ter: attic || /\bterraza\b/.test(t), patio: /\b(patio|jardin)\b/.test(t) };
}
// cielo alto, cielo bajo, fachada, sombra, remate
const PAL = [['#2f4f8f', '#e58f6b', '#f0c9a0', '#d9a878', '#8c4f3a'], ['#244a7c', '#7fb4d6', '#e9ddc8', '#cbb999', '#6d5a46'], ['#3b3f86', '#d987a0', '#d97f63', '#b96048', '#6e2f27'], ['#1f5a6b', '#8fcabb', '#f3e3b8', '#d8c08a', '#7d6530'], ['#4a3a7a', '#f0a878', '#b9c7d8', '#94a6bc', '#46566d'], ['#2a5a50', '#e8c77f', '#cfd8b8', '#a9b68c', '#4f5f3a']];
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), r = (x, y, w, h, f, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${q ? ` rx="${q}"` : ''} fill="${f}"/>`;
const LIT = '#ffe08a', tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-1.5 0V-9h3V0z" fill="#5a3b26"/><circle cx="0" cy="-14" r="8" fill="#3f8a5a"/><circle cx="-3" cy="-17" r="3.5" fill="#64ad78"/></g>`;
let uid = 0;
/** El edificio en un cuadro de 96, con el suelo en 84. */
function build(x) {
  const o = look(x), H = hash(x.id || x.title), [s1, s2, a, b, c] = PAL[H % PAL.length], bit = i => (H >> (i % 24)) & 1; let g = '';
  if (o.kind === 'casa') g = r(24, 46, 48, 38, a) + r(60, 46, 12, 38, b) + `<path d="M17 49L48 24l31 25z" fill="${c}"/>` + r(62, 26, 7, 14, c) + r(43, 64, 11, 20, c, 1.5) + r(29, 55, 10, 10, LIT, 1) + r(58, 55, 10, 10, LIT, 1);
  else {
    const n = o.kind === 'local' ? 4 : Math.min(8, Math.max(5, (o.floor || 0) + 2)), top = o.attic ? 24 : 14, fh = (84 - top) / n, on = o.kind === 'local' || o.low ? 0 : o.attic ? n : o.floor;
    g = r(22, top, 52, 84 - top, a) + r(64, top, 10, 84 - top, b) + r(20, top - 3, 56, 4, c, 1);
    if (o.attic) g += r(32, 11, 30, 11, a) + r(55, 11, 7, 11, b) + r(30, 9, 34, 3, c, 1) + r(36, 14, 7, 7.5, LIT, 1) + r(47, 14, 7, 7.5, LIT, 1) + `<circle cx="27" cy="18.5" r="3" fill="#4b9a66"/><circle cx="68" cy="18.5" r="3" fill="#4b9a66"/>`;
    for (let f = 0; f < n; f++) {
      const y = 84 - (f + 1) * fh, me = f === on, hgt = fh * .56, wy = y + fh * .2; if (me && f) g += r(22, y + .6, 52, fh - .8, '#ffffff40');
      if (!f) { if (o.kind === 'local') { g += r(26, wy, 44, fh * .8, LIT) + Array.from({ length: 6 }, (_, i) => r(24 + i * 8, wy - 2, 8, 5, i % 2 ? '#fff' : '#d8483a')).join(''); continue; } g += r(43, y + fh * .16, 10, fh * .84, c, 1) + [27, 60].map(X => r(X, wy, 9, hgt, me ? LIT : '#33456a', 1)).join(''); continue; }
      [27, 43.5, 60].forEach((X, i) => { g += r(X, wy, 9, hgt, me ? LIT : bit(f * 3 + i) && on == null ? '#f4cf86' : '#33456a', 1); if (o.bal && (me || on == null)) g += r(X - 1.5, wy + hgt * .62, 12, hgt * .5, c, .8); });
    }
  }
  return { g, o, H, s1, s2 };
}
export function facade(x, cls = '') {
  const { g, o, H, s1, s2 } = build(x), id = `fa${++uid}`;
  return new Safe(`<svg class="fac ${cls}" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs><rect width="96" height="96" fill="url(#${id})"/><circle cx="${H % 2 ? 80 : 14}" cy="32" r="7" fill="#fff2c4"/><path d="M0 66q16-14 30-4t30-3 36 2v35H0z" fill="${s1}" opacity=".55"/>${g}<rect y="84" width="96" height="12" fill="#1b2440"/>${o.patio ? tree(13, 85, 1) + tree(84, 85, .8) : ''}</svg>`);
}
/** Su calle: el mismo edificio entre vecinos, con farolas y árboles. En cabecera (`ground`) acaba en la loma de la página. */
export function street(x, ground) {
  const { g, o, H, s1, s2 } = build(x), id = `st${++uid}`, at = 268, k = 1.62, lit = i => (H >> (i % 27)) & 1, Y = 184; let nb = '';
  for (let i = 0, X = -14; X < 400; i++) { const w = 34 + (H >> i & 3) * 7, t = 44 + ((H >> (i * 2 + 3)) & 7) * 7, mid = X + w > at - 46 && X < at + 46; if (!mid || o.kind === 'casa') { const top = Y - (mid ? t * .55 : t); nb += r(X, top, w - 3, Y - top, s1) + (i % 3 === 1 ? `<path d="M${X - 2} ${top}l${w / 2}-13 ${w / 2} 13z" fill="${s1}"/>` : ''); for (let y = top + 9, j = 0; y < Y - 12; y += 15, j++) for (let q = 0; q < 2; q++) nb += r(X + 7 + q * (w - 24), y, 6, 8, lit(i * 5 + j * 2 + q) ? '#ffd98c' : '#ffffff1c', 1); } X += w; }
  const lamp = X => `<path d="M${X} ${Y}v-34q0-6 7-6" fill="none" stroke="#141b30" stroke-width="2.4"/><circle cx="${X + 9}" cy="${Y - 38}" r="11" fill="#ffe08a" opacity=".22"/><circle cx="${X + 9}" cy="${Y - 38}" r="3.6" fill="#ffe9ad"/>`, big = (X, z) => tree(X, Y + 1, z);
  return new Safe(`<svg class="land str" viewBox="3 ${ground ? 0 : 34} 394 ${ground ? 208 : 162}" preserveAspectRatio="xMidYMax slice" style="--s1:${s1};--s2:${s2}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>${ground ? '' : `<rect y="-60" width="400" height="270" fill="url(#${id})"/>`}<circle cx="${H % 2 ? 92 : 178}" cy="92" r="27" fill="#fff2c4" opacity=".2"/><circle cx="${H % 2 ? 92 : 178}" cy="92" r="15" fill="#fff2c4"/><path d="M0 150q70-52 130-18t130-14 140 8v80H0z" fill="${s1}" opacity=".4"/><g opacity=".72">${nb}</g><g transform="translate(${at - 48 * k} ${Y - 84 * k}) scale(${k})">${g}</g>${big(at - 62, 1.5)}${o.patio ? big(at + 60, 1.7) + big(at + 84, 1.2) : big(at + 74, 1.25)}${lamp(48)}${lamp(150)}${big(18, 1.3)}<rect y="${Y}" width="400" height="30" fill="#141b30"/><path d="M0 ${Y + 6}h400" stroke="#ffffff30" stroke-width="1.6" stroke-dasharray="16 12"/>${ground ? '<path class="gd" d="M0 220V195C60 208 130 206 214 193S340 206 400 194V220Z"/>' : ''}</svg>`);
}
/** Colores del cielo de esa calle, para que la cabecera siga el mismo degradado. */
export const sky = x => { const [s1, s2] = PAL[hash(x.id || x.title) % PAL.length]; return `--s1:${s1};--s2:${s2}`; };
