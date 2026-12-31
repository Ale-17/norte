// Portadas: la escena de un viaje o un plan, y lo que se dibuja solo al escribir en un formulario.
import { h, Safe, plain } from './util.js';
import { placeOf, placePic, tone, SCENES } from './places.js';
import { giftPic, kindOf, plate, occPic } from './gifts.js';
import { foodPic } from './dish.js';
import { brand, tile } from './brand.js';
import { poster } from './poster.js';

const COOK = [['pizza', /ital|pizz|tratt|napol/], ['sushi', /japo|sushi|nikkei|izaka/], ['ramen', /ramen|noodle|udon/], ['hamburguesa', /burger|hambur|goiko|smash|five guys/], ['tacos', /mex|taco|burrit/], ['chuleton', /asador|parrill|brasa|chulet|carne|steak|vaca/], ['paella', /arroc|paella/], ['gambas', /maris|gamb|pulp|percebe/], ['pescado', /pesca|lonja/], ['curry', /indi[oa]|curry|tail|thai|vietn/], ['croquetas', /tapa|tabern|bar\b|croquet|vermut|pincho|raciones/], ['tortitas', /brunch|desayun|cafe/], ['ensalada', /vegan|vegeta|verde/], ['tarta', /pastel|dulce|postre|helad|obrador/], ['kebab', /kebab|turc|liban/]];
/** Lo que se come allí, según el nombre. */
export const cookOf = t => { const p = plain(t || ''); return COOK.find(([, r]) => r.test(p))?.[0] || ''; };
export const placeKey = x => placeOf(x.title, x.dest ?? x.place ?? '', x.kind);
const art = (k, x) => { const c = k === 'mesa' && (cookOf(x.title) || cookOf(x.notes)); return h`${placePic(k)}${c && h`<span class="scf">${foodPic(c)}</span>`}`; };
/** Escena de una tarjeta. */
export const cover = x => { const k = placeKey(x); return h`<span class="sce" style="background:${tone(k)}" data-k="${k}">${art(k, x)}</span>`; };
/** La misma escena para una cabecera, con la loma de la que sale el contenido. */
export const stage = x => { const k = typeof x === 'string' ? x : placeKey(x); return h`<div class="sce big" style="background:${tone(k)}" data-k="${SCENES.includes(k) ? k : 'playa'}">${art(k, typeof x === 'string' ? {} : x)}${new Safe('<svg class="wav" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12C60 0 120 18 190 14S330 2 400 11V25H0z"/></svg>')}</div>`; };
/** Dibujo de un pedido o un regalo, con la tienda al lado si se conoce. */
export const goods = (title, shop, cls = '') => { const b = shop && brand(shop); return h`<span class="gds gp${plate(title)} ${cls}">${giftPic(title)}${b && h`<i>${tile(b, 'xs')}</i>`}</span>`; };
export const known = title => kindOf(title) !== 'regalo';

/** Lo que enseña cada formulario mientras se escribe: una escena entera o un dibujo a la derecha. */
export function live(kind, v) {
  const t = String(v.title || '').trim();
  if (kind === 'trip' || kind === 'wish') { const x = { ...v, title: t }; return t || v.dest || v.place || v.kind !== 'viaje' ? { scene: cover(x), tone: tone(placeKey(x)) } : {}; }
  if (kind === 'media') return { pic: t ? poster({ ...v, title: t, kind: v.kind || 'serie' }, 'sm') : '' };
  if (kind === 'gift' || kind === 'order') return { pic: t ? goods(t, v.shop) : '' };
  if (kind === 'sub') { const b = t && brand(t); return { pic: b ? h`<span class="gds">${tile(b, 'lg')}</span>` : '' }; }
  if (kind === 'event' && ['cumple', 'fecha'].includes(v.type)) return { pic: h`<span class="gds gp5">${occPic(t, v.type)}</span>` };
  return {};
}
