// Radar de vivienda: reglas puras. Un precio bajo no basta para destacar: antes van el uso residencial, la vigencia y los comparables.
// Todo son precios pedidos en anuncios que ha guardado la persona. No es una tasación.
import { diffDays, plain, eur, num, stamp, readNum, cap } from './util.js';

export const FRESH = 21, LOW = .05, OPEN = x => !['descartada', 'comprada'].includes(x.status);
export const perM = x => x.price > 0 && x.m2 > 0 ? x.price / x.m2 : null;
export const seenOf = x => x.seen || (x.updatedAt && !x.imp ? stamp(x.updatedAt).date : '');
/** Precio pedido a lo largo del tiempo. Cada cambio guarda el precio que había hasta ese día. */
export function history(x, ref) {
  if (!x.price) return []; const P = [...(x.prices || [])].sort((a, b) => a.d < b.d ? -1 : 1), out = [{ x: stamp(x.createdAt || Date.now()).date, y: P[0]?.v ?? x.price }];
  P.forEach((p, i) => out.push({ x: p.d, y: P[i + 1]?.v ?? x.price })); const last = seenOf(x) || ref; if (last > out.at(-1).x) out.push({ x: last, y: x.price }); return out;
}
/* ---------- Criterios ---------- */
const words = s => String(s || '').split(/[,;\n]/).map(w => w.trim()).filter(Boolean), has = (t, w) => new RegExp(`(^|[^a-z0-9])${plain(w).trim().replace(/[^a-z0-9 ]/g, '.')}($|[^a-z0-9])`).test(t);
export const zones = c => words(c?.zones);
/** Zona buscada que aparece en un texto. «Barrio Norte/Ensanche» vale por cualquiera de sus dos nombres. */
export const zoneIn = (text, c) => { const t = plain(text); return zones(c).find(z => has(t, z) || z.split(/[\/-]/).some(w => w.trim().length > 3 && has(t, w))) || ''; };
export const zoneOf = (x, c) => zoneIn(x.zone, c) || (x.zone ? '' : zoneIn(x.title, c));
/** Lo que se puede descartar de entrada, leído en el anuncio. */
export const RISK = { ocupada: ['Ocupada', /(?<!no |sin |ni )\b(ocupad[oa]s?|okupad[oa]s?|okupas?)\b|sin posesion/], nuda: ['Nuda propiedad', /nuda propiedad/], subasta: ['Subasta', /\bsubasta/], estudio: ['Estudio', /\bestudio\b|\bloft\b/], bajo: ['Bajo', /\bplanta baja\b|\bbajo\b(?! consumo)|semisotano|\bsotano\b/], sinasc: ['Sin ascensor', /(sin|no (tiene|hay|dispone de)) ascensor/], interior: ['Interior', /\b(piso|vivienda|apartamento|todo) interior\b/], reformar: ['A reformar', /(a|para) reformar|necesita reforma|reforma integral/] };
export const skips = c => c?.skip || ['ocupada', 'nuda'];
const blob = x => plain([x.title, x.zone, x.notes, x.city, x.ad].filter(Boolean).join(' '));
export const risks = x => { const t = blob(x); return Object.keys(RISK).filter(k => RISK[k][1].test(t)); };
/** Hasta dónde se estiraría. `flex` es el margen en porcentaje de versiones anteriores. */
export const topOf = c => c?.top || (c?.max ? c.max * (1 + (c.flex || 0) / 100) : null);
/** Cada cosa que se busca: `true` la cumple, `false` no y `null` no se sabe o no decide. Solo entran los criterios puestos. */
export function fit(x, all, c = {}, ref, r = verdict(x, all, c, ref)) {
  const out = [], put = (k, icon, n, ok, v) => out.push({ k, icon, n, ok, v }), S = r.S, max = topOf(c), z = zoneOf(x, c), y = x.price && x.rent ? x.rent * 1200 / (x.offer || x.price) : null;
  if (zones(c).length) put('zona', 'pin', 'Zona', x.city && c.city && plain(x.city) !== plain(c.city) ? false : z ? true : x.zone ? false : null, z || x.zone || 'Sin zona');
  const goal = c.max || max; if (max) put('precio', 'money', 'Precio', !x.price ? null : x.price <= goal ? true : x.price <= max ? null : false, !x.price ? 'Sin precio' : x.price <= goal ? `${eur(goal - x.price, false)} de margen` : x.price <= max ? `Estirando ${eur(x.price - goal, false)}` : `${eur(x.price - max, false)} de más`);
  if (c.m2) put('metros', 'home', 'Metros', x.m2 ? x.m2 >= c.m2 : null, x.m2 ? `${num(x.m2, 0)} m²` : 'Sin metros');
  if (c.rooms) put('dorm', 'moon', 'Dormitorios', x.rooms == null ? null : x.rooms >= c.rooms, x.rooms == null ? 'Sin dato' : num(x.rooms, 0));
  put('valor', 'down', 'Precio por m²', S.diff == null || Math.abs(S.diff) < LOW ? null : S.diff < 0, S.diff == null ? perM(x) ? `${Math.min(3, S.list.length)} de 3 parecidas` : 'Sin dato' : Math.abs(S.diff) < .005 ? 'En la media' : `${num(Math.abs(S.diff) * 100, 0)} % ${S.diff < 0 ? 'menos' : 'más'}`);
  if (c.yield) put('renta', 'loop', 'Rentabilidad', y == null ? null : y >= c.yield, y == null ? 'Sin alquiler' : `${num(y, 1)} % bruta`);
  put('uso', 'lock', 'Uso residencial', x.legal === 'problema' || x.use === 'local' ? false : x.legal === 'acreditada' && x.use === 'vivienda' ? true : null, x.use === 'local' ? 'Es un local' : { pedida: 'Nota pedida', acreditada: x.use === 'vivienda' ? 'Acreditado' : 'Falta confirmar', problema: 'Incompatible' }[x.legal] || 'Sin verificar');
  put('vigente', 'timer', 'Anuncio', x.avail === 'no' ? false : r.age != null && r.age <= FRESH ? true : null, x.avail === 'no' ? 'Retirado' : r.age == null ? 'Sin comprobar' : r.age === 0 ? 'Visto hoy' : r.age === 1 ? 'Visto ayer' : `Hace ${r.age} días`);
  return out;
}
/** Precio por metro en cada zona buscada. La mediana necesita tres viviendas. */
export function market(all, c) {
  const G = zones(c).map(z => ({ z, v: [], n: 0 })); for (const x of all) { const g = x.use !== 'local' && G.find(o => o.z === zoneOf(x, c)); if (!g) continue; if (OPEN(x)) g.n++; if (perM(x)) g.v.push(perM(x)); }
  return G.map(({ z, n, v }) => { v.sort((a, b) => a - b); const k = v.length >> 1; return { z, n, of: v.length, med: v.length < 3 ? null : v.length % 2 ? v[k] : (v[k - 1] + v[k]) / 2 }; });
}

/* ---------- Dónde buscar ---------- */
const CAPITAL = 'albacete almeria avila badajoz barcelona burgos caceres cadiz cordoba cuenca granada guadalajara huelva huesca jaen leon lugo madrid malaga murcia palencia salamanca segovia sevilla soria teruel toledo valladolid zamora zaragoza'.split(' ');
export const hostOf = u => { try { return new URL(u).hostname.replace(/^(www|m)\./, ''); } catch { return ''; } };
/** Portales con los criterios puestos donde el enlace lo admite. El de la persona manda sobre el preparado. */
export function portals(c = {}, own = []) {
  const s = plain(c.city).trim(), cap = CAPITAL.includes(s), max = Math.round(topOf(c) || 0), m = Math.floor((c.m2 || 0) / 20) * 20, f = [max && `con-precio-hasta_${max}`, m && `metros-cuadrados-mas-de_${m}`].filter(Boolean).join(','), q = Object.entries({ maxPrice: max, minSurface: c.m2, minRooms: c.rooms }).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join('&');
  const P = [['Idealista', 'https://www.idealista.com/' + (cap ? `venta-viviendas/${s}-${s}/${f && f + '/'}` : '')], ['Fotocasa', 'https://www.fotocasa.es/es/' + (cap ? `comprar/viviendas/${s}-capital/todas-las-zonas/l${q && '?' + q}` : '')], ['yaencontre', 'https://www.yaencontre.com/' + (cap ? `venta/pisos/${s}` : '')]];
  const mine = own.map(u => ({ n: P.find(p => hostOf(p[1]) === hostOf(u))?.[0] || cap1(hostOf(u).replace(/\.[a-z]+$/, '')), u, k: hostOf(u), own: 1 }));
  return [...P.filter(p => !own.some(u => hostOf(u) === hostOf(p[1]))).map(([n, u]) => ({ n, u, k: hostOf(u) })), ...mine];
}
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- Qué preguntar ---------- */
export const ASKS = { uso: ['Uso residencial en la nota simple', '¿Consta como vivienda en la nota simple? ¿Me la podéis enviar?'], libre: ['Libre de ocupantes y cargas', '¿Está libre de ocupantes y de cargas?'], comu: ['Comunidad y derramas', '¿Cuánto es la comunidad y hay derramas aprobadas o previstas?'], ibi: ['IBI', '¿Cuánto se paga de IBI al año?'], dorm: ['Dormitorios con ventana', '¿Cuántos dormitorios independientes tiene y dan al exterior?'], asc: ['Planta y ascensor', '¿En qué planta está y hay ascensor?'], obra: ['Reformas pendientes', '¿Cuándo se reformaron la instalación eléctrica y la fontanería?'], nego: ['Tiempo a la venta', '¿Cuánto lleva a la venta y es negociable el precio?'] };
export const asked = x => ({ ...(x.legal === 'acreditada' ? { uso: 1 } : {}), ...(x.community != null ? { comu: 1 } : {}), ...(x.ibi != null ? { ibi: 1 } : {}), ...(x.qa || {}) });
export const askText = x => { const d = asked(x), Q = Object.keys(ASKS).filter(k => !d[k]); return [`Hola, me interesa ${x.title}${x.price ? `, anunciada por ${eur(x.price, false)}` : ''}.`, x.url, 'Antes de visitarla, ¿me podéis confirmar esto?', ...Q.map(k => `- ${ASKS[k][1]}`), 'Gracias.'].filter(Boolean).join('\n'); };

/** Parecidas: misma zona si hay tres, si no misma ciudad; hasta un 30 % de diferencia en metros. */
export function similar(x, all, c) {
  const m = perM(x), near = a => a.id !== x.id && perM(a) && a.use !== 'local' && a.m2 >= x.m2 * .7 && a.m2 <= x.m2 * 1.3 && x.city && plain(a.city || '') === plain(x.city); if (!m) return { list: [], med: null, diff: null, scope: '' };
  const C = all.filter(near), zk = a => zoneOf(a, c) || plain(a.zone || ''), Zn = zk(x) ? C.filter(a => zk(a) === zk(x)) : [], list = Zn.length >= 3 ? Zn : C, v = list.map(perM).sort((a, b) => a - b), k = v.length >> 1, med = v.length >= 3 ? v.length % 2 ? v[k] : (v[k - 1] + v[k]) / 2 : null;
  return { list: list.sort((a, b) => perM(a) - perM(b)), med, diff: med ? m / med - 1 : null, scope: list === Zn ? 'zona' : 'ciudad' };
}
/** `top` se destaca, `look` tiene algo por comprobar y `no` queda fuera. Siempre dice por qué. */
export function verdict(x, all, crit = {}, ref) {
  const why = [], miss = [], no = [], S = similar(x, all, crit), age = seenOf(x) ? diffDays(seenOf(x), ref) : null, text = blob(x), max = topOf(crit), R = risks(x);
  if (x.legal === 'problema') no.push('Uso residencial incompatible'); if (x.use === 'local') no.push('Es un local'); if (x.avail === 'no') no.push('El anuncio ya no aparece');
  for (const k of skips(crit)) if (R.includes(k)) no.push(RISK[k][0]); for (const w of words(crit.no)) if (has(text, w)) no.push(`Excluida: ${w}`);
  if (crit.city && x.city && plain(crit.city) !== plain(x.city)) no.push(`Está en ${x.city}`); if (crit.rooms && x.rooms != null && x.rooms < crit.rooms) no.push(x.rooms ? `Solo ${num(x.rooms, 0)} dorm.` : 'Sin dormitorio');
  if (max && x.price > max) no.push(`Pasa de tu tope en ${eur(x.price - max, false)}`); if (crit.m2 && x.m2 && x.m2 < crit.m2) no.push(`Menos de ${num(crit.m2, 0)} m²`);
  if (x.legal === 'acreditada' && x.use === 'vivienda') why.push('Uso residencial acreditado'); else if (!no.length) miss.push(x.legal === 'pedida' ? 'Esperando la nota simple' : x.legal === 'acreditada' ? 'Confirmar que es vivienda' : 'Acreditar el uso residencial');
  if (age == null || age > FRESH) miss.push('Comprobar si sigue publicada'); if (!perM(x)) miss.push('Precio y metros'); else if (S.med == null) miss.push(`Comparables: ${S.list.length} de 3`);
  if (!no.length && zones(crit).length && !zoneOf(x, crit)) miss.push(x.zone ? 'Fuera de tus zonas' : 'Poner la zona'); if (crit.rooms && x.rooms == null) miss.push('Cuántos dormitorios tiene');
  if (S.diff != null) (S.diff <= -LOW ? why : miss).push(Math.abs(S.diff) < .005 ? 'En la media de las parecidas' : `${num(Math.abs(S.diff) * 100, 0)} % ${S.diff < 0 ? 'más barata' : 'más cara'} que las parecidas`);
  if (max && x.price && x.price <= (crit.top && crit.max || max)) why.push('Dentro de tu presupuesto');
  return { k: no.length ? 'no' : miss.length ? 'look' : 'top', why, miss, no, S, age };
}

/* ---------- Alertas pegadas ---------- */
export const urlKey = u => { try { const x = new URL(u); return (x.hostname.replace(/^(www|m)\./, '') + x.pathname.replace(/\/+$/, '')).toLowerCase(); } catch { return ''; } };
const PRICE = /(\d{1,3}(?:[.\s]\d{3})+|\d{5,8})\s*(?:€|euros?\b|eur\b)(?!\s*\/\s*(?:m|mes))/i;
// «Antes 200.000 €» no es el precio de ahora.
const OLD = /\b(antes|previo|anterior|ha bajado|bajada de|rebajad[oa] de|baja de|baj[oó] de)[^\d€]{0,14}[\d.\s]+(€|euros)/gi, NUMS = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4 };
/** Saca lo que pone, sin rellenar huecos. Compara con lo guardado para no repetir. */
export function readAds(text, have = [], c = {}) {
  const B = []; let cur = null; const done = () => { if (cur && (cur.price || cur.url)) B.push(cur); cur = null; };
  for (const raw of String(text || '').split('\n')) {
    const l = raw.replace(/!?\[([^\]]*)\]\((https?:[^)\s]+)\)/g, '$1 $2').replace(/\*\*|__|^\s*(#+|\d{1,2}[.)](?=\s)|>)\s*/g, '').trim(); if (!l) { if (cur?.price && (cur.url || cur.m2)) done(); continue; }
    const u = /https?:\/\/[^\s<>()"]+/.exec(l)?.[0].replace(/[.,;]+$/, ''), rest = u ? l.replace(u, ' ') : l, p = PRICE.exec(rest.replace(OLD, m => ' '.repeat(m.length))), price = p ? readNum(p[1].replace(/[.\s]/g, '')) : null;
    if (cur && ((u && cur.url) || (price >= 10000 && cur.price))) done(); cur ||= { title: '', url: '', price: null, m2: null, rooms: null, use: '', raw: '' }; cur.raw += l + '\n';
    if (u) cur.url = u; if (price >= 10000) cur.price = price; const m = /(\d{2,4})(?:[.,]\d+)?\s*(?:m²|m2|metros)/i.exec(rest), r = /(\d{1,2}|un|una|dos|tres|cuatro)\s*(?:hab|dorm)/i.exec(rest); if (m && !cur.m2 && !/€\s*\/\s*m/i.test(m[0])) cur.m2 = +m[1]; if (r) cur.rooms = NUMS[plain(r[1])] || +r[1];
    const t = rest.replace(p?.[0] || '', ' ').replace(/^[\s\-•·*]+|[\s\-•·*|:]+$/g, '').replace(/\s+/g, ' '); if (!cur.title && /[a-záéíóúñ]{4}/i.test(t.replace(/\b(hab\w*|dorm\w*|metros|euros?)\b/gi, ''))) cur.title = cap((s => /[a-záéíóúñ]{4}/i.test(s) ? s : t)(t.split(/\s[—–·|]\s/)[0].trim())).slice(0, 90);
  }
  done(); const K = new Map(have.filter(x => x.url).map(x => [urlKey(x.url), x])), seen = new Set();
  return B.map(b => { const k = b.url && urlKey(b.url), old = k ? K.get(k) : have.find(x => x.price === b.price && x.m2 && x.m2 === b.m2 && plain(x.title) === plain(b.title)), dup = k && seen.has(k); if (k) seen.add(k); const text = b.raw.replace(/https?:\S+/g, ''), zone = zoneIn(text, c); return { ...b, zone, city: c.city && (zone || has(plain(text), c.city)) ? c.city : '', ad: text.replace(/\s+/g, ' ').trim().slice(0, 600), use: /\b(local|oficina|nave|trastero|garaje)\b/i.test(b.raw) ? /cambio de uso|convertid|c[eé]dula|loft|vivienda/i.test(b.raw) ? '' : 'local' : '', old: old || null, state: dup ? 'dup' : !old ? 'new' : b.price && old.price !== b.price ? 'price' : 'same' }; }).filter(b => b.state !== 'dup');
}
