// El tiempo del lugar elegido, leído de Open-Meteo. Solo salen las coordenadas de ese lugar; nada de Norte.
import { plain } from './util.js';
import * as S from './store.js';

const API = 'https://api.open-meteo.com/v1/forecast', GEO = 'https://geocoding-api.open-meteo.com/v1/search', BOX = 'norte:tiempo', FRESH = 45 * 6e4, KEEP = 36 * 36e5;
export const offered = () => !!S.own;
export const home = () => offered() && S.settings().wx?.lat != null ? S.settings().wx : null;
const paint = () => document.dispatchEvent(new Event('rerender')), key = p => `${(+p.lat).toFixed(2)},${(+p.lon).toFixed(2)}`;
let box = null; const all = () => { if (!box) try { box = JSON.parse(localStorage.getItem(BOX)) || {}; } catch { box = {}; } return box; };
const store = () => { try { localStorage.setItem(BOX, JSON.stringify(box)); } catch { /* sin sitio: vive en memoria */ } };
export const forget = () => { box = {}; localStorage.removeItem(BOX); };

/* ---------- Códigos de la OMM ---------- */
export const KIND = c => c == null ? '' : c === 0 ? 'claro' : c <= 2 ? 'claros' : c === 3 ? 'nublado' : c === 45 || c === 48 ? 'niebla' : [71, 73, 75, 77, 85, 86].includes(c) ? 'nieve' : c >= 95 ? 'tormenta' : c >= 51 && c <= 82 ? c <= 57 ? 'llovizna' : 'lluvia' : '';
export const SAY = { claro: 'Despejado', claros: 'Nubes y claros', nublado: 'Nublado', niebla: 'Niebla', llovizna: 'Llovizna', lluvia: 'Lluvia', nieve: 'Nieve', tormenta: 'Tormenta' };
export const icon = (k, day = true) => ({ claro: day ? 'sun' : 'moon', claros: day ? 'suncl' : 'mooncl', nublado: 'cloud', niebla: 'fog', llovizna: 'rain', lluvia: 'rain', nieve: 'snow', tormenta: 'storm' })[k] || 'cloud';
export const wet = k => ['llovizna', 'lluvia', 'tormenta', 'nieve'].includes(k);
/** Para el paisaje: nubes, lluvia, nieve y niebla, de 0 a 1. */
export const sky = n => !n ? null : [Math.max({ claro: 0, claros: .3, nublado: .9, niebla: .7, llovizna: .85, lluvia: 1, nieve: .85, tormenta: 1 }[n.k] || 0, (n.k === 'claro' ? 0 : (n.cloud || 0) / 100 * .9)), { llovizna: .35, lluvia: .8, tormenta: 1 }[n.k] || 0, n.k === 'nieve' ? 1 : 0, n.k === 'niebla' ? 1 : 0];

/** Solo deja pasar lo esperado. */
export function tidy(o) {
  const H = o?.hourly, D = o?.daily, ok = v => typeof v === 'number' && isFinite(v) ? v : null; if (!Array.isArray(H?.time) || !Array.isArray(D?.time)) return null; const at = (a, i) => ok(a?.[i]);
  return { off: ok(o.utc_offset_seconds) || 0,
    h: H.time.map((t, i) => ({ t: String(t).slice(0, 16), c: at(H.temperature_2m, i), f: at(H.apparent_temperature, i), p: at(H.precipitation_probability, i), k: KIND(at(H.weather_code, i)), w: at(H.wind_speed_10m, i), cloud: at(H.cloud_cover, i), day: at(H.is_day, i) !== 0 })).filter(x => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.t) && x.c != null),
    d: D.time.map((t, i) => ({ d: String(t).slice(0, 10), hi: at(D.temperature_2m_max, i), lo: at(D.temperature_2m_min, i), p: at(D.precipitation_probability_max, i), k: KIND(at(D.weather_code, i)) })).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.d) && x.hi != null && x.lo != null) };
}
const get = async u => { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('tiempo ' + r.status); return r.json(); };
const busy = new Map(), bad = new Map();
export async function load(p) {
  const k = key(p); if (busy.has(k)) return busy.get(k);
  const job = (async () => {
    const [lat, lon] = k.split(','), d = tidy(await get(`${API}?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,cloud_cover,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=10`));
    if (!d?.h.length) throw new Error('tiempo vacío'); all()[k] = { at: Date.now(), d }; for (const [x, v] of Object.entries(box)) if (Date.now() - v.at > KEEP) delete box[x]; store(); bad.delete(k); return d;
  })(); busy.set(k, job); try { return await job; } finally { busy.delete(k); }
}
/** Lo guardado de un lugar; si está viejo lo pide y repinta al llegar. Pasadas 36 horas sin leer no se enseña. */
export function read(p) {
  if (!p || !offered()) return null; const k = key(p), x = all()[k];
  if ((!x || Date.now() - x.at > FRESH) && !busy.has(k) && Date.now() - (bad.get(k) || 0) > 5 * 6e4 && navigator.onLine !== false) load(p).then(paint, () => { bad.set(k, Date.now()); paint(); });
  return x && Date.now() - x.at < KEEP ? x.d : null;
}
export const failed = p => !!p && bad.has(key(p));
/** Lugares con ese nombre. Se pregunta al darle a buscar, no mientras se escribe. */
export async function find(q) {
  const o = await get(`${GEO}?name=${encodeURIComponent(String(q).trim().slice(0, 60))}&count=6&language=es&format=json`);
  return (o.results || []).filter(x => x.name && isFinite(x.latitude) && isFinite(x.longitude)).map(x => ({ name: String(x.name).slice(0, 60), more: [...new Set([x.admin2, x.admin1, x.country].filter(v => v && plain(v) !== plain(x.name)))].slice(-2).join(', ').slice(0, 80), lat: +(+x.latitude).toFixed(2), lon: +(+x.longitude).toFixed(2) }));
}

/* ---------- Lecturas ---------- */
/** La hora de ese lugar, «AAAA-MM-DDTHH:00». */
export const hourOf = (d, now = Date.now()) => new Date(now + d.off * 1000).toISOString().slice(0, 13) + ':00';
export const nowOf = (d, now) => d?.h.find(x => x.t === hourOf(d, now)) || null;
export const next = (d, n = 24, now) => { const t = hourOf(d, now), i = d.h.findIndex(x => x.t >= t); return i < 0 ? [] : d.h.slice(i, i + n); };
export const dayOf = (d, date) => d?.d.find(x => x.d === date) || null;
const hh = t => +t.slice(11, 13);
/** El cambio que importa en las próximas doce horas: cuándo empieza a llover o cuándo para. */
export function turn(d, now) {
  const L = next(d, 13, now); if (!L.length) return null; const on = x => wet(x.k) && (x.p == null || x.p >= 50), a = on(L[0]) || wet(L[0].k), i = L.findIndex((x, j) => j && (a ? !wet(x.k) : on(x)));
  return i < 0 ? null : { start: !a, k: a ? L[0].k : L[i].k, h: hh(L[i].t) };
}
/** Lo que cuesta correr a esa hora: calor, frío, lluvia y viento. Cero es ideal. */
const cost = x => { const f = x.f ?? x.c; return Math.max(0, f - 16) * 2.2 + Math.max(0, 6 - f) * 1.8 + (x.p || 0) * .45 + (wet(x.k) ? 25 : 0) + Math.max(0, (x.w || 0) - 15) * 1.2; };
/** La mejor hora para correr entre las 7 y las 21 de hoy, o de mañana si hoy ya no queda. `busy(fecha, hora)` descarta las ocupadas. */
export function runAt(d, now, busy = () => false) {
  const t = hourOf(d, now), today = t.slice(0, 10), days = [...new Set(d.h.map(x => x.t.slice(0, 10)))].filter(x => x >= today).slice(0, 2);
  for (const day of days) { const L = d.h.filter(x => x.t.startsWith(day) && x.t > t && hh(x.t) >= 7 && hh(x.t) <= 21 && !busy(day, hh(x.t))); if (!L.length) continue; const b = L.reduce((p, q) => cost(q) < cost(p) - .5 ? q : p), c = cost(b); if (day === today && c > 30 && days.length > 1) continue; return { ...b, date: day, today: day === today, h: hh(b.t), ok: c <= 30 }; }
  return null;
}
