// Catálogos públicos de series, películas y libros. Se pregunta al darle a buscar y solo sale el título escrito; nada de Norte.
import { plain } from './util.js';
import { picOk } from './poster.js';
import * as S from './store.js';

const TV = 'https://api.tvmaze.com', OL = 'https://openlibrary.org', WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&action=', WP = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=';
export const offered = () => !!S.own;
const get = async u => { const r = await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('catálogo ' + r.status); return r.json(); };
const txt = (v, n = 120) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '', yr = v => { const y = +String(v || '').slice(0, 4); return y > 1000 && y < 2200 ? y : null; }, day = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v : '', int = v => Number.isInteger(v) && v > 0 ? v : null;
const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== ''));

/* ---------- Lo que se acepta de cada uno ---------- */
export const serie = s => s?.id && txt(s.name) ? clean({ kind: 'serie', src: 'tvmaze:' + s.id, title: txt(s.name), year: yr(s.premiered), by: '', where: txt(s.webChannel?.name || s.network?.name, 40), img: picOk(txt(s.image?.medium, 300).replace('http:', 'https:')), live: ['Running', 'To Be Determined', 'In Development'].includes(s.status) }) : null;
const claim = (e, p) => (Array.isArray(e?.claims?.[p]) ? e.claims[p] : []).map(c => c?.mainsnak?.datavalue?.value).filter(Boolean), label = e => txt(e?.labels?.es?.value) || txt(e?.labels?.en?.value);
export const peli = (e, pics = {}) => {
  const t = label(e); if (!/^Q\d+$/.test(e?.id || '') || !t) return null; const Y = claim(e, 'P577').map(v => yr(txt(v.time).replace('+', ''))).filter(Boolean), m = claim(e, 'P2047').find(v => /Q7727$/.test(v.unit || ''));
  return clean({ kind: 'peli', src: 'wikidata:' + e.id, title: t, year: Y.length ? Math.min(...Y) : null, by: txt(/dirigid[ao] por (.+)$/.exec(txt(e.descriptions?.es?.value))?.[1], 80), min: m ? int(Math.round(+m.amount)) : null, img: picOk(pics[e.sitelinks?.enwiki?.title]) });
};
const calm = t => t && t === t.toUpperCase() && t.length > 4 ? t[0] + t.slice(1).toLowerCase() : t;
/** Un libro; si hay edición en español, su título y su portada. */
export const libro = b => {
  if (!txt(b?.key) || !txt(b.title)) return null; const ed = b.editions?.docs?.[0], es = ed?.language?.includes?.('spa') && txt(ed.title) ? ed : null, c = int(es?.cover_i) || int(b.cover_i);
  return clean({ kind: 'libro', src: 'openlibrary:' + txt(b.key, 40), title: calm(txt(es?.title || b.title)), year: yr(b.first_publish_year), by: txt(b.author_name?.[0], 80), pages: int(b.number_of_pages_median), img: c ? `https://covers.openlibrary.org/b/id/${c}-M.jpg` : '' });
};
/** Capítulos ya emitidos por temporada, si sigue y cuándo sale el próximo. */
export function chapters(o, ref) {
  const E = o?._embedded?.episodes; if (!Array.isArray(E)) return null; const caps = []; let air = null;
  for (const e of E) { const s = int(e?.season), n = int(e?.number), d = day(e?.airdate); if (!s || !n || s > 99) continue; if (d && d <= ref) caps[s - 1] = Math.max(caps[s - 1] || 0, n); else if (d && (!air || d < air.d)) air = { d, s, e: n }; }
  return { caps: Array.from(caps, v => v || 0), air, live: !!air || ['Running', 'To Be Determined', 'In Development'].includes(o.status) };
}
const near = (q, x) => { const p = plain(q).trim(), t = plain(x.title).trim(); return t === p ? 0 : t.startsWith(p) ? 1 : ` ${t}`.includes(' ' + p) ? 2 : 3; };
/** Los más parecidos a lo escrito delante; sin repetidos. */
export function rank(q, L) {
  const seen = new Set(), A = L.filter(Boolean), hit = A.some(x => near(q, x) < 2); return A.filter(x => !(hit && near(q, x) > 2) && !(x.kind === 'libro' && !x.by && A.some(o => o.by && o.kind === 'libro' && plain(o.title) === plain(x.title)))).filter(x => { const id = `${x.kind}|${plain(x.title)}|${x.kind === 'libro' ? plain(x.by || '') : x.year || ''}`; return !seen.has(id) && seen.add(id); }).map((x, i) => [near(q, x), x.img ? 0 : 1, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]).map(a => a[3]);
}
/** Fichas de Wikidata que cumplen un filtro. */
async function items(q, f) {
  const w = encodeURIComponent(q.replace(/[^\p{L}\p{N} ]/gu, ' ').trim() + ' haswbstatement:' + f), ids = ((await get(`${WD}query&list=search&srlimit=8&srsearch=${w}`)).query?.search || []).map(x => x.title).filter(t => /^Q\d+$/.test(t)); if (!ids.length) return [];
  const E = (await get(`${WD}wbgetentities&props=labels|descriptions|claims|sitelinks&languages=es|en&sitefilter=enwiki&ids=${ids.join('|')}`)).entities || {}; return ids.map(i => E[i]).filter(Boolean);
}
/** Carteles de cine, por título de su artículo. Solo los verticales. */
const posters = L => covers(L.map(e => e.sitelinks?.enwiki?.title).filter(Boolean));
export async function covers(T) { if (!T.length) return {}; const P = (await get(`${WP}query&prop=pageimages&piprop=thumbnail&pithumbsize=330&pilicense=any&titles=${encodeURIComponent(T.join('|'))}`)).query?.pages || []; return Object.fromEntries(P.filter(p => p.thumbnail?.height > p.thumbnail?.width).filter(p => picOk(p.thumbnail.source)).map(p => [p.title, p.thumbnail.source])); }
/** Los títulos en español que el catálogo de series no conoce se buscan por su ficha. */
async function spanish(q) { const L = (await items(q, 'P8600')).filter(e => near(q, { title: label(e) }) < 3).slice(0, 3), R = await Promise.allSettled(L.map(async e => { const x = serie(await get(`${TV}/shows/${+claim(e, 'P8600')[0]}`)); return x && { ...x, title: label(e) }; })); return R.map(r => r.value).filter(Boolean); }
const FIND = {
  serie: async q => { const L = (await get(`${TV}/search/shows?q=${encodeURIComponent(q)}`)).map(x => serie(x?.show)).filter(Boolean); if (L.some(x => near(q, x) < 2)) return L; const E = await spanish(q).catch(() => []); return [...E, ...L.filter(x => !E.some(e => e.src === x.src))]; },
  peli: async q => { const L = await items(q, 'P31=Q11424|P31=Q202866|P31=Q24869|P31=Q506240'), P = await posters(L).catch(() => ({})); return L.map(e => peli(e, P)); },
  libro: async q => ((await get(`${OL}/search.json?q=${encodeURIComponent(q)}&lang=es&limit=12&fields=key,title,author_name,cover_i,number_of_pages_median,first_publish_year,editions,editions.title,editions.cover_i,editions.language`)).docs || []).map(libro)
};
/** Busca en uno o en los tres. Si alguno falla, valen los demás; `off` si no responde ninguno. */
export async function search(text, kind) {
  const q = String(text).trim().slice(0, 80), K = kind ? [kind] : Object.keys(FIND), R = await Promise.allSettled(K.map(k => FIND[k](q)));
  return { off: R.every(r => r.status === 'rejected'), list: rank(text, interleave(R.map(r => r.status === 'fulfilled' ? rank(text, r.value).slice(0, kind ? 12 : 5) : []))) };
}
const interleave = A => Array.from({ length: Math.max(0, ...A.map(a => a.length)) }, (_, i) => A.map(a => a[i])).flat();
/** Los capítulos de una serie del catálogo. */
export async function episodes(src, ref) { const m = /^tvmaze:(\d+)$/.exec(src || ''); return m ? chapters(await get(`${TV}/shows/${m[1]}?embed=episodes`), ref) : null; }
