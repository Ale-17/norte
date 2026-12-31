// Portada de una serie, película o libro: la real si se conoce y, si no, un cartel dibujado que sale de su título.
import { h, ico, Safe, plain } from './util.js';
import { ICON } from './media.js';

const INK = [['#1b1440', '#6a4bd8', '#ff9d7a', '#0d0a24'], ['#06283a', '#1c8a95', '#ffd27a', '#03151f'], ['#3a0d1f', '#d2425a', '#ffc978', '#1d0610'], ['#10261a', '#3f9a62', '#f6e39a', '#07130d'], ['#33180a', '#d9752c', '#ffe0a3', '#1a0b04'], ['#0c1c4a', '#3a6fe0', '#ffb3c7', '#060e28'], ['#2a1038', '#b04ab0', '#9fe8ff', '#14071c'], ['#1a2024', '#5f7a86', '#ffd9a0', '#0b0e10']];
const hash = t => { let n = 7; for (const c of plain(t || '')) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0; return n; };
const hill = (y, a, c, s) => `<path fill="${c}" d="M0 180V${y}C${20 + s} ${y - a} ${44 + s} ${y + a * .7} 68 ${y - a * .2}S104 ${y - a} 120 ${y - a * .3}V180z"/>`;
const peaks = (P, c, l) => `<path fill="${c}" d="M0 180L${P.map(p => p.join(' ')).join('L')}L120 180z"/>${P.filter((p, i) => i && P[i + 1] && p[1] < P[i - 1][1] && p[1] < P[i + 1][1]).map(p => `<path fill="${l}" fill-opacity=".28" d="M${p[0]} ${p[1]}l16 26-9-5-4 9-5-12z"/>`).join('')}`;
const tower = (x, w, y, c, o, r) => `<path fill="${c}" d="M${x} 180V${y}h${w}v${180 - y}z"/>${Array.from({ length: 8 }, (_, i) => (r >> i) & 1 ? `<rect x="${x + 3 + (i % 2) * (w / 2 - 1)}" y="${y + 6 + (i >> 1) * 11}" width="3.500" height="5" rx=".6" fill="${o}" fill-opacity=".85"/>` : '').join('')}`;
/** Ocho escenas: sierra, mar, ciudad, bosque, planetas, rayos, faro y laberinto de luz. */
const ART = [
  ([a, b, o, d]) => `<circle cx="80" cy="66" r="21" fill="${o}"/>${peaks([[0, 118], [26, 84], [50, 112], [76, 74], [120, 124]], b, o)}${peaks([[0, 140], [34, 118], [70, 146], [98, 122], [120, 138]], d, o)}`,
  ([a, b, o, d]) => `<circle cx="60" cy="86" r="30" fill="${o}"/><path fill="${d}" d="M0 96h120v84H0z"/><g fill="${o}" fill-opacity=".7"><path d="M38 102h44v2.500H38zM30 110h34v2.500H30zM52 118h36v2.500H52zM44 127h22v2.500H44z"/></g><path fill="${b}" d="M70 96l3-34 17 30zM68 96V70L56 92zM50 97h44l-7 9H57z"/>`,
  ([a, b, o, d], r) => `<circle cx="34" cy="46" r="14" fill="${o}" fill-opacity=".9"/><g opacity=".75">${tower(4, 18, 82, b, o, r)}${tower(46, 20, 60, b, o, r >> 3)}${tower(88, 20, 76, b, o, r >> 5)}</g>${tower(22, 22, 98, d, o, r >> 2)}${tower(68, 19, 90, d, o, r >> 6)}${tower(100, 20, 108, d, o, r >> 4)}<path fill="${d}" d="M0 140h120v40H0z"/>`,
  ([a, b, o, d]) => `<circle cx="60" cy="58" r="24" fill="${o}" fill-opacity=".92"/>${hill(116, 14, b, 0)}${[[14, 128, 52], [36, 136, 40], [88, 134, 46], [108, 128, 60]].map(([x, y, z]) => `<path fill="${d}" d="M${x} ${y - z}l${z * .26} ${z * .5}h-${z * .1}l${z * .16} ${z * .3}h-${z * .1}l${z * .12} ${z * .3}h-${z * .68}l${z * .12}-${z * .3}h-${z * .1}l${z * .16}-${z * .3}h-${z * .1}z"/>`).join('')}${hill(136, 8, d, 6)}`,
  ([a, b, o, d]) => `<circle cx="66" cy="72" r="32" fill="${b}"/><path fill="#000" fill-opacity=".22" d="M66 40a32 32 0 010 64c14-8 20-20 20-32S80 48 66 40z"/><ellipse cx="66" cy="72" rx="52" ry="11" fill="none" stroke="${o}" stroke-width="4" transform="rotate(-18 66 72)"/><path fill="${b}" d="M35 66a32 32 0 0162-2l-60 19z"/><circle cx="20" cy="28" r="5" fill="${o}"/>${hill(142, 7, d, 0)}`,
  ([a, b, o, d]) => `<g fill="${b}" fill-opacity=".75">${Array.from({ length: 9 }, (_, i) => `<path d="M60 92L${-60 + i * 30}-40h15z"/>`).join('')}</g><circle cx="60" cy="92" r="19" fill="${o}"/>${hill(108, 6, d, 0)}`,
  ([a, b, o, d]) => `<path fill="${o}" fill-opacity=".35" d="M74 56L-20 22v52z"/><path fill="${o}" fill-opacity=".35" d="M78 56l70-24v44z"/><path fill="${b}" d="M68 62h16l5 72H63z"/><path fill="#fff" fill-opacity=".85" d="M66.500 84h19l1 14H65.500zM65 112h22l1 14H64z"/><path fill="${d}" d="M66 48h20v14H66zM64 44l12-9 12 9z"/><rect x="71" y="50" width="10" height="9" fill="${o}"/>${hill(134, 9, d, 0)}`,
  ([a, b, o, d]) => `${[46, 35, 24, 13].map((r, i) => `<path fill="none" stroke="${i % 2 ? o : b}" stroke-width="6" stroke-linecap="round" d="M${60 - r} 120V${76}a${r} ${r} 0 01${2 * r} 0V120"/>`).join('')}<path fill="${d}" d="M0 118h120v62H0z"/><path fill="${o}" fill-opacity=".5" d="M56 118h8l16 62H40z"/>`
];
const memo = new Map();
function art(x) {
  const n = hash(x.title), k = `${n}`; if (memo.has(k)) return memo.get(k); const c = INK[n % INK.length];
  const v = new Safe(`<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="pg${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path fill="url(#pg${k})" d="M0 0h120v180H0z"/>${ART[(n >>> 5) % ART.length](c, n >>> 9)}</svg>`);
  if (memo.size > 400) memo.clear(); memo.set(k, v); return v;
}
/** Iconos ilustrados de cada tipo. */
const PIC = {
  serie: '<path d="M16 4l8 9 7-10" fill="none" stroke="#ffcf6b" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 40l-2.500 4.500M35 40l2.500 4.500" stroke="#5a1fb0" stroke-width="3" stroke-linecap="round"/><rect x="4" y="12" width="40" height="29" rx="8.500" fill="#8d43f2"/><path d="M4 32v.5A8.500 8.500 0 0012.500 41h23a8.500 8.500 0 008.500-8.500V32a8.500 8.500 0 01-8.500 6h-23A8.500 8.500 0 014 32z" fill="#6a26cc"/><rect x="9" y="17" width="25" height="18.500" rx="5.500" fill="#1c0a3a"/><path d="M9 28c5-4 9-3 13-.5s8 1.500 12-1.500v4a5.500 5.500 0 01-5.500 5.500h-14A5.500 5.500 0 019 30z" fill="#ff7a5c"/><circle cx="27.500" cy="22.500" r="2.800" fill="#ffcf6b"/><circle cx="39" cy="21" r="2.100" fill="#ffcf6b"/><circle cx="39" cy="28" r="2.100" fill="#fff"/>',
  peli: '<rect x="4" y="20" width="40" height="24" rx="6.500" fill="#f2503d"/><path d="M4 35v2.500A6.500 6.500 0 0010.500 44h27a6.500 6.500 0 006.500-6.500V35a6.500 6.500 0 01-6.500 5h-27A6.500 6.500 0 014 35z" fill="#c23122"/><g transform="rotate(-13 5 19)"><rect x="4" y="9.500" width="40" height="9.500" rx="3" fill="#2b1236"/><path fill="#fff" d="M10 9.500h6.500L12 19H5.500zM23 9.500h6.500L25 19h-6.500zM36 9.500h6.500L38 19h-6.500z"/></g><path d="M20 25.500v11.500a.8.8 0 001.200.7l9.600-5.700a.8.8 0 000-1.400l-9.600-5.800a.8.8 0 00-1.200.7z" fill="#fff"/>',
  libro: '<path d="M24 14.500C18.500 9.500 11 9 5.500 10.500A2 2 0 004 12.400V37a2 2 0 002.500 2C12 37.600 19 38 24 42z" fill="#12a597"/><path d="M24 14.500c5.500-5 13-5.500 18.500-4a2 2 0 011.500 1.900V37a2 2 0 01-2.500 2C36 37.600 29 38 24 42z" fill="#0b8579"/><path d="M24 17C19.500 13 13 12.300 8 13.200v20.700c5.500-.9 11.500 0 16 3.800z" fill="#fff7e2"/><path d="M24 17c4.500-4 11-4.700 16-3.800v20.700c-5.500-.9-11.500 0-16 3.800z" fill="#ffe8b8"/><path d="M12 19c3-.2 5.500.4 8 1.700M12 24c3-.2 5.500.4 8 1.700M12 29c2 0 4 .3 6 1.100" fill="none" stroke="#c9a96a" stroke-width="1.700" stroke-linecap="round"/><path d="M30 12.500v14.300l3.200-2.700 3.300 2.200V11.500z" fill="#f2503d"/>'
};
export const pic = (k, c = '') => new Safe(`<svg class="mpc3 ${c}" viewBox="0 0 48 48" aria-hidden="true">${PIC[k] || PIC.serie}</svg>`);
/** Solo portadas de los catálogos conocidos: cualquier otra dirección se ignora. */
export const picOk = u => /^https:\/\/(static\.tvmaze\.com|covers\.openlibrary\.org|upload\.wikimedia\.org)\//.test(u || '') ? u : '';
export const tone = x => INK[hash(x.title) % INK.length];
/** El cartel. `c` da el tamaño; el título va escrito solo si no hay portada real. */
export const poster = (x, c = '') => { const u = picOk(x.img); return h`<span class="pos k-${x.kind} ${c}">${art(x)}<b>${x.title}</b><em>${ico(ICON[x.kind] || 'star')}</em>${u && h`<img src="${u}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" draggable="false">`}</span>`; };
// Si una portada no carga se ve el cartel dibujado.
if (typeof document !== 'undefined') document.addEventListener('error', e => { if (e.target?.matches?.('.pos img,.mbk img')) e.target.remove(); }, true);
/** El mismo cartel, sin letras, para poner detrás y difuminado. */
export const glow = x => { const u = picOk(x.img); return h`<div>${art(x)}${u && h`<img src="${u}" alt="" decoding="async" referrerpolicy="no-referrer">`}</div>`; };
