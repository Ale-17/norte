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
/** Parecidas: misma zona si hay tres, si no misma ciudad; hasta un 30 % de diferencia en metros. */
export function similar(x, all) {
  const m = perM(x), near = a => a.id !== x.id && perM(a) && a.use !== 'local' && a.m2 >= x.m2 * .7 && a.m2 <= x.m2 * 1.3 && x.city && plain(a.city || '') === plain(x.city); if (!m) return { list: [], med: null, diff: null, scope: '' };
  const C = all.filter(near), Zn = x.zone ? C.filter(a => plain(a.zone || '') === plain(x.zone)) : [], list = Zn.length >= 3 ? Zn : C, v = list.map(perM).sort((a, b) => a - b), k = v.length >> 1, med = v.length >= 3 ? v.length % 2 ? v[k] : (v[k - 1] + v[k]) / 2 : null;
  return { list: list.sort((a, b) => perM(a) - perM(b)), med, diff: med ? m / med - 1 : null, scope: list === Zn ? 'zona' : 'ciudad' };
}
const words = s => String(s || '').split(/[,;\n]/).map(w => w.trim()).filter(Boolean);
/** `top` se destaca, `look` tiene algo por comprobar y `no` queda fuera. Siempre dice por qué. */
export function verdict(x, all, crit = {}, ref) {
  const why = [], miss = [], no = [], S = similar(x, all), age = seenOf(x) ? diffDays(seenOf(x), ref) : null, text = plain([x.title, x.zone, x.notes, x.city].filter(Boolean).join(' ')), max = crit.max ? crit.max * (1 + (crit.flex || 0) / 100) : null;
  if (x.legal === 'problema') no.push('Uso residencial incompatible'); if (x.use === 'local') no.push('Es un local'); if (x.avail === 'no') no.push('El anuncio ya no aparece');
  for (const w of words(crit.no)) if (new RegExp(`(^|[^a-z0-9])${plain(w).replace(/[^a-z0-9 ]/g, '.')}($|[^a-z0-9])`).test(text)) no.push(`Excluida: ${w}`);
  if (max && x.price > max) no.push(`Pasa de tu tope en ${eur(x.price - max, false)}`); if (crit.m2 && x.m2 && x.m2 < crit.m2) no.push(`Menos de ${num(crit.m2, 0)} m²`);
  if (x.legal === 'acreditada' && x.use === 'vivienda') why.push('Uso residencial acreditado'); else if (!no.length) miss.push(x.legal === 'pedida' ? 'Esperando la nota simple' : x.legal === 'acreditada' ? 'Confirmar que es vivienda' : 'Acreditar el uso residencial');
  if (age == null || age > FRESH) miss.push('Comprobar si sigue publicada'); if (!perM(x)) miss.push('Precio y metros'); else if (S.med == null) miss.push(`Comparables: ${S.list.length} de 3`);
  if (S.diff != null) (S.diff <= -LOW ? why : miss).push(Math.abs(S.diff) < .005 ? 'En la media de las parecidas' : `${num(Math.abs(S.diff) * 100, 0)} % ${S.diff < 0 ? 'más barata' : 'más cara'} que las parecidas`);
  if (max && x.price && x.price <= max) why.push('Dentro de tu presupuesto');
  return { k: no.length ? 'no' : miss.length ? 'look' : 'top', why, miss, no, S, age };
}

/* ---------- Alertas pegadas ---------- */
export const urlKey = u => { try { const x = new URL(u); return (x.hostname.replace(/^(www|m)\./, '') + x.pathname.replace(/\/+$/, '')).toLowerCase(); } catch { return ''; } };
const PRICE = /(\d{1,3}(?:[.\s]\d{3})+|\d{5,8})\s*(?:€|euros?\b|eur\b)(?!\s*\/\s*(?:m|mes))/i;
/** Saca lo que pone, sin rellenar huecos. Compara con lo guardado para no repetir. */
export function readAds(text, have = []) {
  const B = []; let cur = null; const done = () => { if (cur && (cur.price || cur.url)) B.push(cur); cur = null; };
  for (const raw of String(text || '').split('\n')) {
    const l = raw.trim(); if (!l) { if (cur?.price && (cur.url || cur.m2)) done(); continue; }
    const u = /https?:\/\/[^\s<>()"]+/.exec(l)?.[0].replace(/[.,;]+$/, ''), rest = u ? l.replace(u, ' ') : l, p = PRICE.exec(rest), price = p ? readNum(p[1].replace(/[.\s]/g, '')) : null;
    if (cur && ((u && cur.url) || (price >= 10000 && cur.price))) done(); cur ||= { title: '', url: '', price: null, m2: null, rooms: null, use: '', raw: '' }; cur.raw += l + '\n';
    if (u) cur.url = u; if (price >= 10000) cur.price = price; const m = /(\d{2,4})(?:[.,]\d+)?\s*(?:m²|m2|metros)/i.exec(rest), r = /(\d{1,2})\s*(?:hab|dorm)/i.exec(rest); if (m && !cur.m2 && !/€\s*\/\s*m/i.test(m[0])) cur.m2 = +m[1]; if (r) cur.rooms = +r[1];
    const t = rest.replace(p?.[0] || '', ' ').replace(/^[\s\-•·*]+|[\s\-•·*|:]+$/g, '').replace(/\s+/g, ' '); if (!cur.title && /[a-záéíóúñ]{4}/i.test(t.replace(/\b(hab\w*|dorm\w*|metros|euros?)\b/gi, ''))) cur.title = cap(t).slice(0, 90);
  }
  done(); const K = new Map(have.filter(x => x.url).map(x => [urlKey(x.url), x])), seen = new Set();
  return B.map(b => { const k = b.url && urlKey(b.url), old = k ? K.get(k) : have.find(x => x.price === b.price && x.m2 && x.m2 === b.m2 && plain(x.title) === plain(b.title)), dup = k && seen.has(k); if (k) seen.add(k); return { ...b, use: /\b(local|oficina|nave|trastero|garaje)\b/i.test(b.raw) ? /cambio de uso|convertid|c[eé]dula|loft|vivienda/i.test(b.raw) ? '' : 'local' : '', old: old || null, state: dup ? 'dup' : !old ? 'new' : b.price && old.price !== b.price ? 'price' : 'same' }; }).filter(b => b.state !== 'dup');
}
