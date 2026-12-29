// Pedidos y reservas que asoman en el correo: reglas puras sobre remitente, asunto y extracto.
// Nada se crea aquí. Lo que no consta queda vacío y lo que no está claro se marca como dudoso.
import { plain, addDays, isDate, dow, diffDays, readNum, cap, MONTHS } from './util.js';

const MON = MONTHS.map(m => plain(m).slice(0, 3)), EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], WD = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
const monOf = s => { const k = s.slice(0, 3), i = MON.indexOf(k); return (i < 0 ? EN.indexOf(k) : i) + 1; }, MN = [...new Set([...MON, ...EN])].join('|');
/** Fechas de un texto ya sin acentos, en orden. Lo relativo se cuenta desde el día en que se envió el correo. */
export function dates(p, ref) {
  const out = [], mk = (i, d, m, y) => {
    const f = yy => `${yy}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; let v = f(y ? (String(y).length === 2 ? 2000 + +y : +y) : +ref.slice(0, 4));
    if (!y && isDate(v) && v < addDays(ref, -7)) v = f(+ref.slice(0, 4) + 1); if (isDate(v)) out.push({ i, d: v });
  };
  for (const m of p.matchAll(/\b(20\d\d)-(\d\d)-(\d\d)\b/g)) mk(m.index, +m[3], +m[2], m[1]);
  for (const m of p.matchAll(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/g)) mk(m.index, +m[1], +m[2], m[3]);
  for (const m of p.matchAll(new RegExp(`\\b(\\d{1,2})(?: de)? (${MN})[a-z]*\\.?(?:,? (?:del? )?(20\\d\\d))?\\b`, 'g'))) mk(m.index, +m[1], monOf(m[2]), m[3]);
  // Entre el 4 y el 6 de enero: el primer día hereda el mes del segundo
  for (const m of p.matchAll(new RegExp(`\\b(?:entre el|del) (\\d{1,2}) (?:y|al) (?:el )?\\d{1,2} de (${MN})[a-z]*(?: del? (20\\d\\d))?`, 'g'))) mk(m.index, +m[1], monOf(m[2]), m[3]);
  for (const m of p.matchAll(/\b(pasado manana|manana|hoy|tomorrow|today)\b/g)) if (!/\b(la|por la|de la|esta) $/.test(p.slice(0, m.index))) out.push({ i: m.index, d: addDays(ref, { hoy: 0, today: 0, manana: 1, tomorrow: 1 }[m[1]] ?? 2) });
  for (const m of p.matchAll(new RegExp(`\\b(${WD.join('|')})\\b(?!,? (?:dia )?\\d)`, 'g'))) out.push({ i: m.index, d: addDays(ref, ((WD.indexOf(m[1]) - dow(ref) + 7) % 7) || 7) });
  return out.sort((a, b) => a.i - b.i);
}
const LIMIT = /\b(hasta|antes|cancel\w*|caduca|limite|devol\w*|return)\b[^.]{0,28}$/, near = (p, L, re) => L.filter(x => re.test(p.slice(Math.max(0, x.i - 45), x.i)) && !LIMIT.test(p.slice(Math.max(0, x.i - 45), x.i)));
/** Un importe solo vale si es el único del texto o si lleva «total» delante. */
export function money(t) {
  const N = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)', L = [...t.matchAll(new RegExp(`${N}\\s?(?:€|EUR\\b|euros\\b)|€\\s?${N}`, 'gi'))].map(m => ({ v: readNum(m[1] || m[2]), i: m.index })), T = L.filter(x => /(total|importe)[^\d]{0,14}$/i.test(t.slice(Math.max(0, x.i - 24), x.i)));
  const one = a => new Set(a.map(x => x.v)).size === 1 ? a[0].v : null; return one(T) ?? one(L);
}
const digits = s => (s.match(/\d/g) || []).length;
const code = (t, re, min) => { for (const m of t.matchAll(re)) if (digits(m[1]) >= min && !/^(\d{4}-\d\d-\d\d|\d{1,2}-\d{1,2}-\d{2,4})$/.test(m[1])) return m[1]; return ''; };
export const key = s => plain(String(s || '')).replace(/[^a-z0-9]/g, '');
const shopOf = m => cap(m.name.replace(/\b(pedidos?|envios?|envíos?|noreply|no-reply|atenci[oó]n al cliente|notificaciones|info|tienda online|orders?|shipping)\b/gi, ' ').replace(/^[\s·|,.-]+|[\s·|,.-]+$/g, '').replace(/\s+/g, ' ')) || cap(m.name);
const quoted = s => /[«“"]([^»”"]{3,70})[»”"]/.exec(s)?.[1]?.replace(/(\.{3}|…)$/, '').trim() || '';

const STEP = [['cancelado', /\b(pedido|order|compra)\b.{0,40}\b(cancelad[oa]|cancell?ed)\b|\b(cancelacion|cancelado) (de |de tu |tu )?(pedido|compra)\b/], ['devuelto', /\b(devolucion (recibida|completada|aceptada)|reembolso (emitido|realizado|completado)|hemos recibido tu devolucion|refund(ed)? (issued|processed))\b/],
  ['recibido', /(^|[:.!] ?)entregad[oa]\b|\b(ha sido|fue|esta|hemos) entregad[oa]\b|\b(has been|was) delivered\b|^delivered\b/], ['camino', /\b(en camino|en reparto|enviado|ha salido|hemos enviado|shipped|on its way|out for delivery)\b/], ['pedido', /\b(pedido (ha sido )?(confirmado|recibido|realizado)|confirmacion (de|del|de tu) (pedido|compra)|gracias por tu (pedido|compra)|hemos recibido tu pedido|order confirm\w*|thanks? (you )?for your order)\b/]];
const ORDER = /\b(pedidos?|paquetes?|envio|compra|orders?|shipment|parcel|delivery)\b/, NOT = /\b(no (ha|hemos|se ha) (sido |podido )?entreg|codigo de descuento|haz tu pedido|envio gratis|free shipping|en tu (proximo|primer) pedido)/;
const BOOK = /\b(reservas?|booking|reservation|vuelos?|flight|billetes?|embarque|boarding|localizador|check-?in|entradas para|e-?ticket)\b/, SURE = /\b(reserva (esta |ha sido |queda )?(confirmada|completada)|confirmacion (de|de tu|de la) (reserva|vuelo|compra)|(booking|reservation) (is )?confirm\w*|billete electronico|e-?ticket|tarjeta de embarque|boarding pass|confirmed)\b/;
const TYPE = [['transporte', /\b(vuelos?|flight|tren|billetes?|embarque|boarding|autobus|ferry)\b/], ['alojamiento', /\b(hotel|hostal|alojamiento|apartamento|noches?|estancia|check-?in)\b/], ['comida', /\b(mesa|restaurante|comensales)\b/]], TNAME = { transporte: 'Transporte', alojamiento: 'Alojamiento', comida: 'Mesa', actividad: 'Reserva' };

/** Lee un correo ya normalizado. Devuelve la propuesta o `null` si no habla de un pedido ni de una reserva. */
export function read(m) {
  const t = `${m.subject}. ${m.snippet}`, p = plain(t).replace(/\s+/g, ' '), ref = m.date; if (!ref) return null; const L = dates(p, ref), shop = shopOf(m), amount = money(t), src = { mail: [m.id], at: m.ms, subject: m.subject, from: m.name, url: m.url || '' };
  if (BOOK.test(p) && !/\bpedido\b/.test(p)) {
    if (/\b(cancelad[oa]|cancell?ed)\b/.test(p)) return null; const k = TYPE.find(([, r]) => r.test(p))?.[0] || 'actividad', D = L.filter(x => x.d >= ref && !LIMIT.test(p.slice(Math.max(0, x.i - 45), x.i))), d = D[0]?.d || '';
    const num = code(t, /(?:localizador|pnr|c[oó]digo(?: de reserva)?|referencia|reserva|booking(?: number| reference)?|confirmaci[oó]n)[\s:#nº°.]*(?:es )?([A-Z0-9][A-Z0-9-]{4,14})\b/gi, 2) || /(?:[Ll]ocalizador|LOCALIZADOR|PNR)[\s:#]*([A-Z0-9]{6})\b/.exec(t)?.[1] || '';
    const tm = D.length ? /(?:\ba las |\b|, )([01]?\d|2[0-3])[:.]([0-5]\d)(?= ?h\b|\b(?![.,/]?\d| ?(?:€|eur)))/.exec(p.slice(D[0].i, D[0].i + 60)) : null, sure = SURE.test(p);
    if (!sure && !num) return null; return { type: 'booking', k, t: quoted(t) || `${TNAME[k]}, ${shop}`, date: d, time: tm ? `${tm[1].padStart(2, '0')}:${tm[2]}` : '', num, amount, sure: sure && !!d, idea: !sure, shop, ...src };
  }
  if (!ORDER.test(p) || NOT.test(p)) return null; const st = STEP.find(([, r]) => r.test(p))?.[0] || '';
  const num = code(t, /(?:pedido|order|compra|env[ií]o|seguimiento|tracking)(?: (?:number|n[uú]mero))?[\s:#nº°.()]*([A-Z0-9][A-Z0-9-]{4,29})\b/gi, 4); if (!st && !num) return null;
  const E = near(p, L, /\b(llega\w*|entrega\w*|recibiras|reparto|arriv\w*|deliver\w*|entre el)\b/).filter(x => x.d >= ref);
  return { type: 'order', t: quoted(t) || `Pedido de ${shop}`, shop, status: st || 'pedido', num, amount, date: st === 'pedido' ? ref : '', eta: ['pedido', 'camino', ''].includes(st) ? E.map(x => x.d).sort().at(-1) || '' : '', sure: !!st, ...src };
}
/** Varios correos del mismo pedido o reserva son una sola propuesta: manda el último y completa lo que falte. */
export function gather(list) {
  const G = new Map(); for (const x of list.map(read).filter(Boolean).sort((a, b) => a.at - b.at)) {
    const k = x.type + (x.num ? key(x.num) : x.mail[0]), o = G.get(k); if (!o) { G.set(k, x); continue; }
    const n = { ...o, mail: [...new Set([...o.mail, ...x.mail])], at: x.at, subject: x.subject, url: x.url, from: x.from }; for (const f of ['amount', 'eta', 'date', 'time']) if (x[f] || x[f] === 0) n[f] = f === 'date' && x.type === 'order' ? o[f] || x[f] : x[f];
    if (x.type === 'order') { if (x.sure) n.status = x.status; n.sure = o.sure || x.sure; } else { n.idea = o.idea && x.idea; n.sure = !n.idea && !!n.date; } if (/^Pedido de /.test(o.t) && !/^Pedido de /.test(x.t)) n.t = x.t; G.set(k, n);
  }
  return [...G.values()].sort((a, b) => b.at - a.at);
}
const RANK = { pedido: 0, camino: 1, recibido: 2, devuelto: 3, cancelado: 3 }, same = (o, x) => (x.num && key(o.num) === key(x.num)) || (o.mail || []).some(i => x.mail.includes(i));
/** Qué hacer con un pedido leído: `new`, `upd` con los cambios, `like` si se parece a uno sin número, o nada. */
export function against(x, orders) {
  const o = orders.find(q => same(q, x)), diff = q => { const c = {}; if (x.sure && RANK[x.status] > RANK[q.status || 'pedido']) c.status = x.status; if (x.eta && x.eta !== q.eta && !['recibido', 'devuelto', 'cancelado'].includes(q.status)) c.eta = x.eta; if (x.amount != null && q.amount == null) c.amount = x.amount; if (x.num && !q.num) c.num = x.num; return c; };
  if (o) { const c = diff(o); return Object.keys(c).length ? { k: 'upd', o, c } : { k: 'has', o }; }
  const s = key(x.shop), l = orders.find(q => !q.num && s.length > 2 && key(q.shop) && (key(q.shop).includes(s) || s.includes(key(q.shop))) && (x.amount == null || q.amount == null || Math.abs(x.amount - q.amount) < .01) && (!q.date || !x.date || Math.abs(diffDays(q.date, x.date)) <= 5));
  return l ? { k: 'like', o: l, c: diff(l) } : { k: 'new' };
}
/** Una reserva ya está si coincide su localizador o si salió del mismo correo. */
export const booked = (x, trips) => trips.some(t => (t.bookings || []).some(b => (x.num && key(b.ref) === key(x.num)) || (b.mail || []).some(i => x.mail.includes(i))));
/** Encaja en un viaje si cae en sus fechas, con un día de margen, o si nombra el destino. */
export function fits(x, t) {
  if (x.date && t.from) return x.date >= addDays(t.from, -1) && x.date <= addDays(t.to || t.from, 1);
  const p = plain(`${x.subject} ${x.t}`), W = plain(`${t.dest || ''}`).split(/[^a-z0-9]+/).filter(w => w.length > 3); return W.some(w => p.includes(w));
}
