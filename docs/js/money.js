// Reglas de Gastos y Suscripciones. Funciones puras.
import { addDays, addMonths, diffDays, monthEnd, ym, plain, sum, by, isDate, MONTHS } from './util.js';
import { nextCharge, monthFlow, budgetOf, isFixed, spreadOf, HOUSE } from './logic.js';
import { flow, net, monthly } from './fund.js';
import { guessCat } from './parse.js';
import { CATS } from './schema.js';

export const CAT_ICO = { Vivienda: 'home', Supermercado: 'cart', Restaurantes: 'food', Transporte: 'bus', Deporte: 'gym', Salud: 'heart', Suministros: 'bolt', Suscripciones: 'loop', Ocio: 'ticket', Viajes: 'plane', Ropa: 'shirt', Regalos: 'gift', Tecnología: 'laptop', Formación: 'book', Impuestos: 'bank', Otros: 'dots', Nómina: 'work', Variable: 'spark', Venta: 'swap', Devolución: 'loop', Intereses: 'bank', 'Otros ingresos': 'money' };
export const catIco = (t = {}) => t.type === 'aporte' ? 'up' : CAT_ICO[t.cat] || (t.type === 'ingreso' ? 'money' : 'dots');

/* ================= Mes ================= */
/** Gasto de cada día del mes, en orden. */
export function spendDays(tx, m) { const n = +monthEnd(m + '-01').slice(8), o = Array(n).fill(0); for (const t of tx) if (t.type === 'gasto' && ym(t.date || '') === m) o[+t.date.slice(8) - 1] += t.amount; return o; }
/** Acumulado hasta el día `to`, incluido. */
export function pace(days, to = days.length) { let v = 0; return days.slice(0, to).map((x, i) => ({ x: i + 1, y: Math.round((v += x) * 100) / 100 })); }
/** Lo que queda del límite mensual y a cuánto sale por día, contando hoy. */
export function leftover(spent, limit, ref) { if (!(limit > 0)) return null; const left = limit - spent, d = diffDays(ref, monthEnd(ref)) + 1; return { left, days: d, day: left > 0 ? left / d : 0 }; }
/** Categorías ordenadas por uso reciente; las que nunca se usan van detrás en su orden habitual. */
export function topCats(tx, ref, all = CATS) { const c = {}; for (const t of tx) if (t.type === 'gasto' && t.cat && t.date > addDays(ref, -90)) c[t.cat] = (c[t.cat] || 0) + 1; return [...all].sort((a, b) => (c[b] || 0) - (c[a] || 0) || all.indexOf(a) - all.indexOf(b)); }
/** Gastos que se repiten con el mismo nombre, para anotarlos de un toque. */
export function habits(tx, n = 6) { const m = new Map(); for (const t of [...tx].sort(by(t => t.date))) { if (t.type !== 'gasto' || !t.title || isFixed(t)) continue; const k = plain(t.title), o = m.get(k); m.set(k, { title: t.title, cat: t.cat || '', amount: t.amount, n: (o?.n || 0) + 1 }); } return [...m.values()].filter(x => x.n > 1).sort((a, b) => b.n - a.n).slice(0, n); }

/* ================= Presupuesto ================= */
/** Estado del mes: lo gastado, lo que falta por cobrarse y lo que queda en cada categoría. Sin presupuesto, `total` es null. */
export function budget(all, st, m, ref) {
  // Lo que pagó el fondo no sale del mes; lo que se aparta para él, sí, y desde el día 1.
  const X = flow(all, st, ref), db = net(all, X), fund = X.of(m), raw = monthFlow(all, m), B = budgetOf(st, m), f = monthFlow(db, m), now = m === ym(ref), last = monthEnd(m + '-01'), n = +last.slice(8), dues = m >= ym(ref) ? charges(db.subs, m + '-01', last) : [], by1 = {}; for (const x of dues) { const c = x.s.cat || 'Suscripciones'; by1[c] = (by1[c] || 0) + x.s.amount; }
  const cats = [...new Set([...(B?.parts || []).map(p => p.cat), ...raw.cats.map(c => c[0]), ...Object.keys(by1)])].map(cat => {
    const v = f.cats.find(c => c[0] === cat)?.[1] || 0, b = B?.parts.find(p => p.cat === cat)?.v ?? null, due = by1[cat] || 0, left = b == null ? null : b - v;
    return { cat, v, b, due, left, fund: (raw.cats.find(c => c[0] === cat)?.[1] || 0) - v, p: b ? v / b : null, state: b == null ? '' : v > b ? 'over' : v + due > b ? 'tight' : v >= b * .85 && !HOUSE.includes(cat) ? 'near' : 'ok' };
  }).sort((x, y) => (y.b != null) - (x.b != null) || y.v - x.v || (y.b || 0) - (x.b || 0));
  const due = sum(Object.values(by1)), today = now ? +ref.slice(8) : n, days = now ? n - today + 1 : 0, o = { f: raw, net: f.exp, fund, saved: X.bal, cats, due, today, n, days, total: null, parts: B?.parts || [], only: !!B?.only };
  // Lo que no es mensual pesa su parte cada mes: el mes del cobro no se hunde y los demás ya lo van apartando.
  const sp = spreadOf(db, m), used = f.exp - sp.real + sp.paid, wait = sum(dues.filter(x => !sp.ids.has(x.s.id)), x => x.s.amount) + (m >= ym(ref) ? sp.wait : 0);
  // Previsión: solo con una semana de datos y sin arrastrar lo fijo ni lo extraordinario.
  const vari = sum(db.tx.filter(t => t.type === 'gasto' && ym(t.date || '') === m && !isFixed(t) && !t.extra), t => t.amount); o.end = now && today >= 7 && f.exp > 0 ? Math.round((used + wait + vari / today * (n - today)) / 5) * 5 : null;
  // Lo fijo del mes, pagado o por llegar, se aparta entero desde el día 1; el resto es lo que se reparte por días.
  o.fix = sum(db.tx.filter(t => t.type === 'gasto' && ym(t.date || '') === m && isFixed(t)), t => t.amount); o.vari = Math.max(0, f.exp - o.fix); o.fix += sp.paid - sp.real; o.wait = wait;
  if (!B) return o; const given = sum(B.parts, p => p.v), left = B.total - used - fund, free = left - wait;
  // Lo de hoy: lo que tocaba al empezar el día menos lo ya gastado hoy. Los cobros fijos no se comen el día.
  const spent = now ? sum(db.tx.filter(t => t.type === 'gasto' && t.date === ref && !isFixed(t)), t => t.amount) : 0, allow = days ? Math.max(0, (free + spent) / days) : 0;
  return { ...o, room: Math.max(0, B.total - o.fix - wait - fund), spent, allow, hoy: allow - spent, total: B.total, given, rest: B.total - given - monthly(st, m), left, free, day: days && free > 0 ? free / days : 0, p: used / B.total, out: B.parts.length ? sum(cats.filter(c => c.b == null), c => c.v) : 0 };
}
/** Media por categoría de los últimos meses completos con gastos. Lo extraordinario no cuenta. */
export function averages(tx, ref, n = 3) {
  const M = Array.from({ length: n }, (_, i) => ym(addMonths(ym(ref) + '-01', -i - 1))).filter(m => tx.some(t => t.type === 'gasto' && ym(t.date || '') === m)), o = {};
  for (const t of tx) if (t.type === 'gasto' && !t.extra && t.cat && M.includes(ym(t.date || ''))) o[t.cat] = (o[t.cat] || 0) + t.amount; for (const k in o) o[k] /= M.length; return { n: M.length, by: o };
}
/** Redondeo cómodo hacia arriba para proponer cifras. */
export const roundUp = v => { const s = v < 100 ? 5 : 10; return Math.ceil(v / s - 1e-9) * s; };
/** Guarda un presupuesto en el historial sin tocar los meses anteriores. */
export function setBudget(st, m, b, only) {
  let H = [...(st.budgetLog || [])]; if (!H.length && (st.mBudget || st.budgets?.length)) H.push({ m: '2000-01', total: st.mBudget || null, parts: st.budgets || [] });
  H = H.filter(x => x.m !== m || (only && !x.only)); return [...H, { m, total: b.total, parts: b.parts, ...(only ? { only: true } : {}) }].slice(-60);
}
/** Pasa dinero de una categoría a otra, solo en ese mes. El total no cambia. */
export function cover(st, m, from, to, v) {
  const B = budgetOf(st, m); if (!B || !(v > 0)) return null; const get = c => B.parts.find(p => p.cat === c)?.v || 0, set = { [from]: Math.max(0, get(from) - v), [to]: get(to) + v };
  return setBudget(st, m, { total: B.total, parts: [...B.parts, ...(B.parts.some(p => p.cat === to) ? [] : [{ cat: to, v: 0 }])].map(p => p.cat in set ? { ...p, v: Math.round(set[p.cat] * 100) / 100 } : p) }, true);
}
/** Color fijo de cada categoría en las barras de reparto. */
const TONE = { Vivienda: '#8a5a2b', Supermercado: '#2f8f4e', Restaurantes: '#e0672a', Transporte: '#2f6fde', Deporte: '#d63d22', Salud: '#d0406f', Suministros: '#b07d00', Suscripciones: '#4a52d6', Ocio: '#8a55d7', Viajes: '#0f8a99', Ropa: '#b03a9a', Regalos: '#c93a4b', Tecnología: '#4a6078', Formación: '#1f7f9c', Impuestos: '#5b6470', Otros: '#6b7280' };
const HUES = ['#2f6fde', '#0f8f74', '#e0672a', '#8a55d7', '#c93a4b', '#1c8fb5', '#b98a00', '#5a6b7c', '#d0508f', '#3f9142'];
export const hue = c => { if (TONE[c]) return TONE[c]; const i = CATS.indexOf(c); if (i >= 0) return HUES[i % HUES.length]; let x = 7; for (const k of plain(c)) x = (x * 31 + k.charCodeAt(0)) >>> 0; return HUES[x % HUES.length]; };
/** Categoría para un concepto: primero la última que usó el usuario, después las palabras conocidas. */
export function catFor(title, tx) { const p = plain(title).trim(); if (!p) return ''; const l = tx.filter(t => t.type === 'gasto' && t.cat && plain(t.title).trim() === p).sort(by(t => t.date + String(t.updatedAt || 0))).at(-1); return l?.cat || guessCat(title); }
/** Gastos sin categoría agrupados por concepto. */
export function loose(tx) { const m = new Map(); for (const t of tx) if (t.type === 'gasto' && !t.cat) { const k = plain(t.title).trim() || t.id, o = m.get(k) || { title: t.title || 'Sin concepto', ids: [], sum: 0 }; o.ids.push(t.id); o.sum += t.amount; m.set(k, o); } return [...m.values()].sort((a, b) => b.sum - a.sum); }

/* ================= Suscripciones ================= */
/** Cobros previstos entre dos fechas, a partir del próximo que indicó el usuario. */
export const charges = (subs, a, b) => subs.filter(s => !s.off && s.next).flatMap(s => { const o = []; for (let d = s.next, i = 0; d <= b && i < 600; d = nextCharge(s, d), i++) if (d >= a) o.push({ date: d, s }); return o; }).sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : y.s.amount - x.s.amount);
/** Cobros de un mes: los ya anotados en Gastos y los que faltan. Lo anual cuenta entero en su mes. */
export function subMonth(db, m) {
  const of = new Map(db.subs.map(s => [s.id, s])), done = db.tx.filter(t => t.sub && t.type === 'gasto' && ym(t.date || '') === m).map(t => ({ date: t.date, amount: t.amount, s: of.get(t.sub) || { title: t.title, cat: t.cat, every: 'monthly' }, done: true }));
  return [...done, ...charges(db.subs, m + '-01', monthEnd(m + '-01')).map(x => ({ ...x, amount: x.s.amount, done: false }))].sort(by(x => x.date));
}
/** Servicios habituales: solo nombre, categoría y color. Los precios los pone el usuario. */
export const SERVICES = [
  ['Netflix', '#c8102e', '', 'Vídeo'], ['Prime', '#0f6fb0', '', 'Vídeo'], ['Max', '#2a1fae', '', 'Vídeo'], ['Disney+', '#14357e', '', 'Vídeo'], ['YouTube', '#d21f1f', '', 'Vídeo'], ['DAZN', '#1c1c1c', '', 'Vídeo'], ['Apple TV', '#1c1c1c', '', 'Vídeo'], ['SkyShowtime', '#3a1f78', '', 'Vídeo'], ['Crunchyroll', '#c2500a', '', 'Vídeo'], ['Twitch', '#6d3fd0', '', 'Vídeo'], ['Atresplayer', '#c8420e', '', 'Vídeo'], ['MUBI', '#1c1c1c', '', 'Vídeo'], ['Plex', '#1f2326', '', 'Vídeo'], ['Patreon', '#1c1c1c', '', 'Vídeo'],
  ['Spotify', '#1b8a45', '', 'Música y lectura'], ['Apple Music', '#c8203c', '', 'Música y lectura'], ['Audible', '#a8600a', '', 'Música y lectura'], ['Kindle', '#0f79af', '', 'Música y lectura'], ['Tidal', '#1c1c1c', '', 'Música y lectura'], ['El País', '#1c1c1c', '', 'Música y lectura'], ['El Mundo', '#1c1c1c', '', 'Música y lectura'], ['Periódico', '#4b5c6b', '', 'Música y lectura'],
  ['Claude', '#c8623f', '', 'IA y trabajo'], ['ChatGPT', '#26544a', '', 'IA y trabajo'], ['Gemini', '#5a55b8', '', 'IA y trabajo'], ['Google One', '#2d6fe0', '', 'IA y trabajo'], ['iCloud', '#2f74b8', '', 'IA y trabajo'], ['Microsoft 365', '#b8431b', 'Tecnología', 'IA y trabajo'], ['GitHub', '#24292f', 'Tecnología', 'IA y trabajo'], ['LinkedIn', '#0a5aa8', '', 'IA y trabajo'], ['Notion', '#24292f', 'Tecnología', 'IA y trabajo'], ['Canva', '#0f7f8a', 'Tecnología', 'IA y trabajo'], ['Adobe', '#c01508', 'Tecnología', 'IA y trabajo'], ['Dropbox', '#0a50c8', 'Tecnología', 'IA y trabajo'], ['Perplexity', '#1f4e54', '', 'IA y trabajo'], ['Cursor', '#1c1c1c', 'Tecnología', 'IA y trabajo'], ['1Password', '#1a5fd8', 'Tecnología', 'IA y trabajo'], ['NordVPN', '#2f6be0', 'Tecnología', 'IA y trabajo'],
  ['Gimnasio', '#d3311a', 'Deporte', 'Deporte'], ['WHOOP', '#15181b', 'Deporte', 'Deporte'], ['Strava', '#d9480f', 'Deporte', 'Deporte'], ['Garmin', '#1c1c1c', 'Deporte', 'Deporte'], ['Basic-Fit', '#c84e00', 'Deporte', 'Deporte'], ['McFIT', '#6b6000', 'Deporte', 'Deporte'], ['Hevy', '#1c1c1c', 'Deporte', 'Deporte'], ['Zwift', '#c8480f', 'Deporte', 'Deporte'],
  ['PlayStation', '#1f3fa8', 'Ocio', 'Juegos'], ['Xbox', '#107c10', 'Ocio', 'Juegos'], ['Nintendo', '#c8102e', 'Ocio', 'Juegos'], ['Steam', '#14284b', 'Ocio', 'Juegos'], ['EA Play', '#1c1c1c', 'Ocio', 'Juegos'], ['Discord', '#4752c4', 'Ocio', 'Juegos'],
  ['Alquiler', '#7a4a1e', 'Vivienda', 'Casa'], ['Hipoteca', '#8f2d56', 'Vivienda', 'Casa'], ['Comunidad', '#4b6b1f', 'Vivienda', 'Casa'], ['Luz', '#a86a00', 'Suministros', 'Casa'], ['Agua', '#1470b0', 'Suministros', 'Casa'], ['Gas', '#b8431b', 'Suministros', 'Casa'], ['Móvil', '#6a45b8', 'Suministros', 'Casa'], ['Internet', '#0f7f7a', 'Suministros', 'Casa'], ['Movistar', '#0a7fc2', 'Suministros', 'Casa'], ['Vodafone', '#c80000', 'Suministros', 'Casa'], ['Orange', '#b85500', 'Suministros', 'Casa'], ['O2', '#0a1f8f', 'Suministros', 'Casa'], ['Iberdrola', '#4a7a1e', 'Suministros', 'Casa'], ['Endesa', '#1b5cff', 'Suministros', 'Casa'], ['Octopus Energy', '#3a1060', 'Suministros', 'Casa'], ['TotalEnergies', '#c8102e', 'Suministros', 'Casa'], ['Seguro', '#4b5c6b', 'Otros', 'Casa'], ['Garaje', '#4b5c6b', 'Vivienda', 'Casa'], ['IBI', '#5b6470', 'Impuestos', 'Casa'], ['Mapfre', '#b80f1e', 'Otros', 'Casa'], ['Adeslas', '#1f6fb0', 'Otros', 'Casa']];
const SHADES = ['#2338e0', '#0f7f7a', '#b8431b', '#6a45b8', '#0a6d9e', '#8f2d56', '#4b6b1f', '#4b5c6b'];
const HOMES = { idealista: '#2f7d4f', fotocasa: '#2a55c0', yaencontre: '#b8431b', pisos: '#6a45b8', habitaclia: '#0f7f7a' };
export function shade(title) { const own = HOMES[plain(title).trim()]; if (own) return own; const p = plain(title), s = SERVICES.find(([n]) => p.split(/[^a-z0-9+]+/).join(' ').startsWith(plain(n))); if (s) return s[1]; let x = 7; for (const c of p) x = (x * 31 + c.charCodeAt(0)) >>> 0; return SHADES[x % SHADES.length]; }

const nameKey = t => plain(t).replace(/\b(recibo|cargo|pago|compra|tarjeta|tarj|domiciliacion|adeudo|sepa|en|de|con)\b/g, ' ').replace(/[^a-z+ ]/g, ' ').replace(/\s+/g, ' ').trim();
/** Busca cobros que se repiten cada mes, trimestre, semestre o año entre los movimientos. Solo propone. */
export function findSubs(tx, subs, ref) {
  const G = new Map(), have = subs.map(s => nameKey(s.title)).filter(Boolean), out = [];
  for (const t of tx) if (t.type === 'gasto' && !t.sub && t.title && t.date <= ref) { const k = nameKey(t.title); if (k.length > 2) G.set(k, [...(G.get(k) || []), t]); }
  for (const [k, L] of G) {
    if (L.length < 2 || have.some(h => k.includes(h) || h.includes(k))) continue; L.sort(by(t => t.date));
    const g = L.slice(1).map((t, i) => diffDays(L[i].date, t.date)), all = (a, b) => g.every(x => x >= a && x <= b), every = all(26, 35) ? 'monthly' : all(85, 98) ? 'quarterly' : all(175, 190) ? 'semiannual' : all(350, 380) ? 'yearly' : '', last = L.at(-1), same = L.every(t => Math.abs(t.amount - last.amount) < .02), near = L.length > 2 && L.every(t => Math.abs(t.amount - last.amount) <= last.amount * .2);
    if (!every || !(same || near)) continue; const next = nextCharge({ every, next: last.date, anchor: +last.date.slice(8) }, last.date); if (diffDays(next, ref) > 10) continue;
    out.push({ title: last.title, amount: last.amount, every, next, cat: last.cat || 'Suscripciones', n: L.length, from: 'tx' });
  }
  return out.sort((a, b) => b.amount - a.amount);
}
/** ¿Es un gasto de la casa? El resto son suscripciones. */
export const isHome = s => HOUSE.includes(s.cat) || /\b(seguro|seguros|mapfre|adeslas|alquiler|hipoteca|comunidad)\b/.test(plain(s.title || ''));
/** Recibos de la casa apuntados a mano que aún no se anotan solos. El último de cada nombre. */
export function toRepeat(tx, subs, ref) {
  const have = subs.filter(s => !s.off), key = t => nameKey(t.title || t.cat) || plain(t.title || t.cat), m = new Map();
  for (const t of [...tx].sort(by(t => t.date || ''))) if (t.type === 'gasto' && HOUSE.includes(t.cat) && !t.sub && t.amount > 0 && t.date <= ref && t.date > addDays(ref, -40)) m.set(key(t), t);
  const no = new Set(tx.filter(t => t.once).map(key));
  return [...m].filter(([k, t]) => !no.has(k) && !have.some(s => { const q = nameKey(s.title) || plain(s.title); return k.includes(q) || q.includes(k) || (!t.title && s.cat === t.cat); })).map(x => x[1]).sort(by(t => t.amount, -1));
}
/** ¿Este gasto es el cobro de esa suscripción? Mismo nombre con importe parecido, o el nombre dentro del concepto del banco con importe casi igual. */
export function isCharge(s, t) {
  if (!t.title && t.cat && t.cat === s.cat && HOUSE.includes(t.cat) && s.amount > 0) return Math.abs(t.amount - s.amount) <= s.amount * .02;
  const a = nameKey(s.title), b = nameKey(t.title); if (a.length < 3 || !b || !(s.amount > 0)) return false;
  return Math.abs(t.amount - s.amount) <= s.amount * (a === b ? .35 : ` ${b} `.includes(` ${a} `) ? .15 : -1);
}
/** Cobro anterior a una fecha, respetando el día original. */
export function prevCharge(s, d) {
  if (s.every === 'weekly') return addDays(d, -7); const n = addMonths(ym(d) + '-01', -({ quarterly: 3, semiannual: 6, yearly: 12 }[s.every] || 1)), last = +monthEnd(n).slice(8);
  return `${ym(n)}-${String(Math.min(s.anchor || +d.slice(8), last)).padStart(2, '0')}`;
}
/** Parte recorrida entre el cobro anterior y el próximo, de 0 a 1. */
export function cycle(s, ref) { if (!s.next) return null; if (s.next <= ref) return 1; const p = prevCharge(s, s.next), n = diffDays(p, s.next); return n > 0 ? Math.max(0, Math.min(1, diffDays(p, ref) / n)) : null; }
/** El último cobro real no coincide con el importe guardado. Los que anota Norte no cuentan: copian ese importe. */
export function shift(s, tx, ref) {
  const l = tx.filter(t => t.sub === s.id && t.type === 'gasto' && !String(t.id).startsWith(`s${s.id}-`) && t.date <= ref && t.date > addDays(ref, -400)).sort(by(t => t.date)).at(-1); if (!l || s.off || s.seen === l.amount) return null;
  const d = l.amount - s.amount; return Math.abs(d) >= .05 && Math.abs(d) >= s.amount * .01 ? { from: s.amount, to: l.amount, date: l.date } : null;
}
/** Reparte un rectángulo de 100 × 100 en piezas proporcionales a su valor, lo más cuadradas posible. `ratio` es ancho entre alto. */
export function patch(values, ratio = 1) {
  const T = sum(values, v => v), W = 100 * ratio, out = []; if (!(T > 0)) return out; const A = values.map(v => v / T * W * 100); let x = 0, y = 0, w = W, k = 100, i = 0;
  const worst = (row, side) => { const s = sum(row, v => v), t = s / side; return Math.max(...row.map(v => Math.max(t / (v / t), v / t / t))); };
  while (i < A.length) { const side = Math.min(w, k), row = [A[i]]; let j = i + 1; while (j < A.length && worst([...row, A[j]], side) <= worst(row, side)) row.push(A[j++]); const t = sum(row, v => v) / side; let o = 0; for (const v of row) { const l = v / t; out.push(w >= k ? { x, y: y + o, w: t, h: l } : { x: x + o, y, w: l, h: t }); o += l; } if (w >= k) { x += t; w -= t; } else { y += t; k -= t; } i = j; }
  return out.map(r => ({ x: r.x / ratio, y: r.y, w: r.w / ratio, h: r.h }));
}
/** Cobro del calendario al que corresponde una fecha; vacío si no cae cerca de ninguno. */
export function slotOf(s, date) {
  if (!s.next || !date) return ''; const w = s.every === 'weekly' ? 2 : 6; let d = s.next;
  for (let i = 0; i < 300 && diffDays(d, date) > w; i++) d = nextCharge(s, d); for (let i = 0; i < 300 && diffDays(date, d) > w; i++) d = prevCharge(s, d);
  return Math.abs(diffDays(d, date)) <= w ? d : '';
}
/** Qué falta para que Suscripciones y Gastos cuadren: gastos que ya son un cobro, cobros vencidos por anotar y próximas fechas. No escribe nada. */
export function planSubs({ subs, tx }, ref) {
  const A = subs.filter(s => !s.off && s.next && s.amount > 0), seen = new Map(A.map(s => [s.id, new Map()])), link = [], drop = [], add = [], next = {};
  for (const t of tx) { const s = t.sub && t.type === 'gasto' && A.find(x => x.id === t.sub), k = s && slotOf(s, t.date); if (k) seen.get(s.id).set(k, t); }
  for (const t of [...tx].sort(by(x => x.date || ''))) {
    if (t.type !== 'gasto' || t.sub || t.solo || !t.date || t.date > ref) continue;
    const c = A.filter(s => isCharge(s, t)).map(s => ({ s, k: slotOf(s, t.date), e: Math.abs(s.amount - t.amount) })).filter(x => x.k).sort(by(x => x.e))
      .find(x => { const o = seen.get(x.s.id).get(x.k); return !o || o.id === `s${x.s.id}-${x.k}`; });
    if (!c) continue; const o = seen.get(c.s.id).get(c.k); if (o) drop.push(o.id); link.push({ tx: t.id, sub: c.s.id }); seen.get(c.s.id).set(c.k, t);
  }
  for (const s of A) { let d = s.next, i = 0; while (i++ < 60) { const has = seen.get(s.id).has(d); if (!has && (d > ref || !s.auto)) break; if (!has) add.push({ id: `s${s.id}-${d}`, sub: s.id, date: d }); d = nextCharge(s, d); } if (d !== s.next) next[s.id] = d; }
  return { link, drop, add, next };
}
/** Cobros de este mes, anteriores al próximo, que no constan en Gastos. Se proponen; no se dan por hechos. */
export const missed = ({ subs, tx }, ref) => subs.filter(s => !s.off && s.next > ref && s.amount > 0 && s.skip !== ym(ref)).map(s => ({ s, date: prevCharge(s, s.next) })).filter(({ s, date }) => ym(date) === ym(ref) && date <= ref && !tx.some(t => t.sub === s.id && t.type === 'gasto' && slotOf(s, t.date) === date)).sort(by(x => x.date));
const MON = MONTHS.map(m => m.slice(0, 3)).join('|');
/** Lee un aviso de suscripción a partir del asunto y el extracto de un correo. Lo que no aparece queda vacío. */
export function readReceipt(m) {
  const t = `${m.subject} ${m.snippet}`.replace(/\s+/g, ' '), p = plain(t);
  if (!/\b(suscripcion|subscription|membresia|membership|renovara|renueva|se renueva|renews?|renovacion|per month|monthly|- month)\b/.test(p)) return null;
  const x = t.match(/suscripci[oó]n (?:de|a) (.{2,60}?)(?= de Google Commerce| en Google Play| se (?:cancel|renov|ha)|[.,;:!]|$)/i)?.[1]?.trim() || '', own = x && !/google commerce|prueba|tu |nuestr/i.test(x) ? x : '', eu = t.match(/(\d{1,4}[.,]\d{2})\s?€|€\s?(\d{1,4}[.,]\d{2})/), us = t.match(/\$\s?\d{1,4}[.,]\d{2}/), d = p.match(new RegExp(`(?:renovara|renueva|renews?|proximo (?:cobro|pago|cargo))[^.]{0,40}?(\\d{1,2}) (?:de )?(${MON})[a-z]*\\.? (?:de )?(\\d{4})`));
  const date = d ? `${d[3]}-${String(MON.split('|').indexOf(d[2]) + 1).padStart(2, '0')}-${d[1].padStart(2, '0')}` : '';
  return { title: own || m.name, amount: eu ? parseFloat((eu[1] || eu[2]).replace(',', '.')) : null, other: !eu && us ? us[0] : '', next: isDate(date) ? date : '', every: 'monthly', end: /se cancelara|ha sido cancelad|has cancelado|cancell?ed|will be cancel|ha finalizado/.test(p), date: m.date, id: m.id, from: 'mail' };
}
/** Una propuesta por servicio, sin las que ya constan ni las que se han cancelado. */
export function mailSubs(list, subs) {
  const R = [...list].sort(by(m => m.ms, -1)).map(readReceipt).filter(Boolean), seen = new Set(subs.map(s => plain(s.title))), out = [];
  for (const r of R) { const k = plain(r.title); if ([...seen].some(s => s && (k.includes(s) || s.includes(k)))) continue; seen.add(k); if (!r.end) out.push(r); }
  return out;
}
export { addMonths, sum };
