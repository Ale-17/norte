// Series, películas y libros: por dónde vas, qué toca después y qué has terminado. Funciones puras.
import { addDays, diffDays, num, plural, sum, plain, shortDate } from './util.js';

export const KIND = { serie: 'Serie', peli: 'Película', libro: 'Libro' };
export const MANY = { serie: ['serie', 'series'], peli: ['película', 'películas'], libro: ['libro', 'libros'] };
export const ICON = { serie: 'tv', peli: 'clap', libro: 'book' };
export const STATE = { quiero: 'Pendiente', ahora: 'En marcha', hecho: 'Terminado', dejado: 'Lo dejé' };
/** Cómo se dice cada estado según lo que sea. */
export const SAY = { serie: { ahora: 'La estoy viendo', quiero: 'Quiero verla', hecho: 'Ya la he visto' }, peli: { ahora: 'La tengo a medias', quiero: 'Quiero verla', hecho: 'Ya la he visto' }, libro: { ahora: 'Lo estoy leyendo', quiero: 'Quiero leerlo', hecho: 'Ya lo he leído' } };

const int = v => Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0;
/** Capítulos ya emitidos de cada temporada, si se conocen. */
export const caps = x => Array.isArray(x.caps) && x.caps.length ? x.caps.map(int) : null;
export const at = x => ({ s: Math.max(1, int(x.season)), e: int(x.ep) });
const inSeason = (x, s) => caps(x)?.[s - 1] ?? (s === at(x).s ? int(x.eps) : 0);
/** El capítulo que toca. `null` si no queda ninguno conocido; sin saber cuántos hay, el siguiente número. */
export function next(x) {
  if (x.kind !== 'serie') return null; const { s, e } = at(x), C = caps(x), n = inSeason(x, s);
  if (!n || e < n) return C && !n ? null : { s, e: e + 1 };
  if (C) { for (let i = s; i < C.length; i++) if (C[i]) return { s: i + 1, e: 1 }; return null; }
  return int(x.seasons) && s >= int(x.seasons) ? null : { s: s + 1, e: 1 };
}
/** Todo lo emitido está visto, pero la serie sigue. */
export const upToDate = x => x.kind === 'serie' && x.live === true && !next(x);
export const code = p => p ? `T${p.s} · E${p.e}` : '';
/** De 0 a 1, o `null` si no se sabe cuánto queda. */
export function progress(x) {
  if (x.state === 'hecho') return 1;
  if (x.kind === 'libro') return int(x.pages) ? Math.min(1, int(x.page) / int(x.pages)) : null;
  if (x.kind !== 'serie') return null; const C = caps(x), { s, e } = at(x);
  if (C) { const all = sum(C, v => v); return all ? Math.min(1, (sum(C.slice(0, s - 1), v => v) + Math.min(e, C[s - 1] || 0)) / all) : null; }
  return int(x.eps) ? Math.min(1, e / int(x.eps)) : null;
}
/** Una línea con por dónde va. */
export function where(x, ref) {
  if (x.kind === 'peli') return x.min ? `${x.min} min` : x.year ? String(x.year) : '';
  if (x.kind === 'libro') return int(x.page) ? `Página ${num(int(x.page), 0)}${int(x.pages) ? ` de ${num(int(x.pages), 0)}` : ''}` : int(x.pages) ? `${num(int(x.pages), 0)} páginas` : 'Por empezar';
  if (upToDate(x)) return airs(x, ref) || 'Al día'; return code(next(x)) || 'Vista entera';
}
export const airs = (x, ref) => !x.air?.d || x.air.d < ref ? '' : x.air.d === ref ? 'Capítulo nuevo hoy' : `Vuelve ${x.air.d === addDays(ref, 1) ? 'mañana' : `el ${shortDate(x.air.d, ref)}`}`;
/** Lo que queda, contado. */
export function left(x) {
  if (x.kind === 'libro') { const n = int(x.pages) - int(x.page); return int(x.pages) && n > 0 ? `Quedan ${plural(n, 'página', 'páginas')}` : ''; }
  if (x.kind !== 'serie' || !next(x)) return ''; const { s, e } = at(x), n = inSeason(x, s) - e; return n > 0 ? n === 1 ? 'Último de la temporada' : `Quedan ${n} en la T${s}` : '';
}
const note = (x, d, n) => n > 0 ? [...(x.log || []), { d, n }].slice(-400) : x.log || [];
const start = (x, d) => ({ state: 'ahora', from: x.from || d, doneAt: '' });
/** Cambios al ver el siguiente capítulo. */
export function watch(x, d) { const p = next(x); return p ? { ...start(x, d), season: p.s, ep: p.e, ...(p.s !== at(x).s && !caps(x) ? { eps: null } : {}), log: note(x, d, 1), seenAt: d } : null; }
/** Cambios al decir «voy por aquí». Volver atrás no cuenta como visto. */
export function jump(x, s, e, d) {
  const C = caps(x), pos = (a, b) => (C ? sum(C.slice(0, a - 1), v => v) : 0) + b, a = at(x), n = C || a.s === s ? pos(s, e) - pos(a.s, a.e) : e;
  return { ...start(x, d), season: s, ep: e, ...(a.s !== s && !C ? { eps: null } : {}), log: note(x, d, n), seenAt: d };
}
export function read(x, page, d) { const p = Math.max(0, int(x.pages) ? Math.min(int(page), int(x.pages)) : int(page)); return { ...start(x, d), page: p, log: note(x, d, p - int(x.page)), seenAt: d }; }
export const finish = (x, d) => ({ state: 'hecho', doneAt: d, from: x.from || d, ...(x.kind === 'libro' && int(x.pages) ? { page: int(x.pages) } : {}), ...(x.kind === 'serie' && caps(x) ? { season: caps(x).length, ep: caps(x).at(-1) } : {}) });
/** Se ha acabado: no queda capítulo y la serie no sigue, o es la última página. */
export const ended = x => x.kind === 'libro' ? int(x.pages) > 0 && int(x.page) >= int(x.pages) : x.kind === 'serie' ? !next(x) && !upToDate(x) : false;

/** Páginas al día en las dos últimas semanas y cuándo se acabaría. Hacen falta tres días leídos. */
export function pace(x, ref) {
  if (x.kind !== 'libro' || !int(x.pages) || x.state !== 'ahora') return null; const from = addDays(ref, -13), L = (x.log || []).filter(l => l.d >= from && l.d <= ref); if (new Set(L.map(l => l.d)).size < 3) return null;
  const first = L.reduce((a, l) => l.d < a ? l.d : a, ref), a = sum(L, l => l.n) / (diffDays(first, ref) + 1), days = Math.ceil((int(x.pages) - int(x.page)) / a); return days > 0 && days < 400 ? { n: Math.round(a), at: addDays(ref, days) } : null;
}
const touched = x => x.seenAt || x.from || '';
export const active = L => L.filter(x => x.state === 'ahora').sort((a, b) => (upToDate(a) - upToDate(b)) || (touched(b) > touched(a) ? 1 : touched(b) < touched(a) ? -1 : (b.updatedAt || 0) - (a.updatedAt || 0)));
/** Lo terminado en un año, por tipo. */
export const year = (L, y) => Object.fromEntries(Object.keys(KIND).map(k => [k, L.filter(x => x.kind === k && x.state === 'hecho' && x.doneAt?.startsWith(y)).length]));
/** Ya está en la lista: el mismo del catálogo, o el mismo nombre y tipo. */
export const twin = (L, x) => L.find(o => x.src && o.src === x.src) || L.find(o => o.kind === x.kind && plain(o.title).trim() === plain(x.title).trim() && (!o.year || !x.year || Math.abs(o.year - x.year) < 2));

/** Lo visto y leído en un año, contado por lo apuntado. */
export function tally(L, y) { const n = k => sum(L.filter(x => x.kind === k), x => sum((x.log || []).filter(l => l.d.startsWith(y)), l => l.n)), D = L.filter(x => x.state === 'hecho' && x.doneAt?.startsWith(y)), R = D.filter(x => x.rate > 0); return { done: D, eps: n('serie'), pages: n('libro'), rate: R.length ? sum(R, x => x.rate) / R.length : null }; }
/** Series con capítulo ya fechado, por orden de llegada. */
export const coming = (L, ref) => L.filter(x => x.kind === 'serie' && ['ahora', 'quiero'].includes(x.state) && x.air?.d >= ref).sort((a, b) => a.air.d < b.air.d ? -1 : 1);
