// Logotipo de una marca por su nombre. Sin marca conocida, un icono de lo que es.
import { h, ico, plain, Safe } from './util.js';
import { LOGOS } from './logos.js';
import { CAT_ICO, shade } from './money.js';

const norm = t => plain(String(t ?? '')).replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, ' ').trim();
/** [nombre, clave, exacto], los más largos primero: «amazon prime» antes que «amazon». */
const NAMES = Object.entries(LOGOS).flatMap(([k, [, , al]]) => al.split(',').map(a => a[0] === '=' ? [norm(a.slice(1)), k, 1] : [norm(a), k, 0])).sort((a, b) => b[0].length - a[0].length);
const seen = new Map(), URIS = {};
/** Clave de la marca o ''. Solo palabras completas. */
export function brand(name) { const t = norm(name); if (!t) return ''; if (seen.has(t)) return seen.get(t); const s = ` ${t} `, k = NAMES.find(([a, , only]) => only ? t === a : s.includes(` ${a} `))?.[1] || ''; if (seen.size > 2000) seen.clear(); seen.set(t, k); return k; }
/** Quien escribe: manda el dominio, no el nombre, que cualquiera puede ponerse el que quiera. */
export function sender(addr) { const d = String(addr || '').toLowerCase().split('@')[1]?.replace(/[^a-z0-9.-]/g, '').split('.') || [], n = d.length > 2 && d.at(-1).length === 2 && ['co', 'com', 'org'].includes(d.at(-2)) ? d.at(-3) : d.at(-2); return n ? brand(n.replace(/-/g, ' ')) : ''; }
/** La marca de un enlace, por su dirección. */
export function siteOf(u) { let x; try { x = new URL(u); } catch { return ''; } if (/(^|\.)google\.[a-z.]+$/.test(x.hostname)) return /^\/maps/.test(x.pathname) || x.hostname.startsWith('maps.') ? 'googlemaps' : { 'mail': 'gmail', 'calendar': 'gcal', 'drive': 'drive', 'play': 'googleplay' }[x.hostname.split('.')[0]] || 'google'; return sender('x@' + x.hostname); }
/** Lo que no es una marca concreta: «Gimnasio», «Luz», «Seguro del coche»… */
const KINDS = [['shield', /\bseguros?\b/], ['gym', /\b(gimnasio|gym|crossfit|padel|tenis|piscina|box)\b/], ['phone', /\b(movil|telefono|tarifa|linea)\b/], ['wifi', /\b(internet|fibra|wifi|digi|yoigo|masmovil|jazztel|pepephone)\b/], ['drop', /\bagua\b/], ['bolt', /\b(luz|electricidad|gas|calefaccion|iberdrola|endesa|naturgy|repsol|totalenergies)\b/], ['home', /\b(alquiler|hipoteca|comunidad|piso|garaje|trastero|idealista|fotocasa|yaencontre|pisos|habitaclia)\b/], ['news', /\b(periodico|diario|prensa|revista|pais|mundo|vanguardia)\b/], ['music', /\bmusica\b/], ['tv', /\b(tv|television|cine|peliculas|series|filmin)\b/], ['game', /\b(juegos?|videojuegos?)\b/], ['car', /\b(coche|parking|taller|gasolina|peaje|itv)\b/], ['cloud', /\b(nube|almacenamiento|hosting|dominio)\b/], ['paw', /\b(perro|gato|mascota|veterinario)\b/], ['book', /\b(curso|academia|clases|libros?)\b/], ['heart', /\b(medico|dentista|farmacia|fisio|salud)\b/], ['bus', /\b(abono|metro|bus|tren|transporte)\b/], ['bank', /\b(banco|tarjeta|cuota)\b/]];
export const kindIco = (name, cat) => { const t = norm(name); return KINDS.find(([, r]) => r.test(t))?.[0] || (cat && cat !== 'Suscripciones' && CAT_ICO[cat]) || 'loop'; };
const uri = k => URIS[k] ||= 'data:image/svg+xml,' + encodeURIComponent(LOGOS[k][3]);
/** Baldosa con el logotipo. `c`: clases que dan el tamaño. */
export const tile = (k, c = '') => h`<span class="mono lg ${LOGOS[k][1] === 100 && 'full'} ${c}" style="--c:${LOGOS[k][0]};--z:${LOGOS[k][1]}%"><img src="${new Safe(uri(k))}" alt="" decoding="sync" draggable="false"></span>`;
export const logo = (name, c = '', cat = '') => { const k = brand(name); return k ? tile(k, c) : h`<span class="mono ${c}" style="--c:${shade(name)}">${ico(kindIco(name, cat))}</span>`; };
/** Lo mismo con un icono fijo cuando no hay marca. */
export const logoOr = (name, i, c = 'sm', tone = name) => { const k = brand(name); return k ? tile(k, c) : h`<span class="mono ${c}" style="--c:${tone[0] === '#' ? tone : shade(tone)}">${ico(i)}</span>`; };
/** Para las filas que ya tienen icono: el logotipo si lo hay, y si no, lo que hubiera. */
export const orIco = (name, alt) => { const k = brand(name); return k ? tile(k, 'sm') : alt; };
