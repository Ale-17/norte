// Importar un histórico preparado fuera de Norte. Reglas puras: lee, compara con lo que hay y prepara el lote.
// Nada se da por cierto: lo dudoso entra solo si la persona lo marca, y lo que ya existe no se toca nunca.
import { ENT, byCol, sanitize } from './schema.js';
import { plain, readNum, isDate, diffDays, shortDate } from './util.js';
import { live } from './orders.js';

export const FORMAT = 'norte-historical-candidates-v1', DOC = 'historico';
/** Orden de guardado: primero lo que otros enlazan. Cuentas, suscripciones, tareas y sesiones no se importan. */
export const INTO = { goals: 'Metas', projects: 'Proyectos', trips: 'Viajes', gifts: 'Regalos', routines: 'Rutinas', events: 'Agenda', orders: 'Pedidos', homes: 'Vivienda', certs: 'Certificaciones', wins: 'Logros', wishes: 'Planes', workouts: 'Entrenos', meals: 'Comidas', daily: 'Días', notes: 'Cuaderno', memory: 'Sobre mí', tx: 'Gastos' };
export const STATE = { nuevo: 'Nuevos', revisar: 'Por revisar', conflicto: 'Parecidos', existe: 'Ya están', no: 'No se importan' };
const WHY = { conflicto: 'Datos contradictorios', fechas_inferidas: 'Fechas deducidas', incompleto: 'Faltan datos', historico: 'Dato antiguo', historial: 'Sin comprobante', correo: 'Sin confirmar' };
const SECRET = /\b(?:\d[ -]?){13,19}\b|\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,}|\b(?:pin|cvv|contraseña|password|token|localizador|pnr)\s*[:=]\s*\S/i;
const bad = m => { throw new Error(m); }, own = Object.hasOwn;

/* ---------- Leer ---------- */
export function open(text) {
  if (text.length > 5e6) bad('El archivo es demasiado grande.'); const o = JSON.parse(text);
  if (/private-finance/.test(o?.format || '')) throw Object.assign(new Error('Este archivo va cifrado en la zona privada: Ajustes de la zona, Traer de un archivo.'), { zone: true });
  if (o?.app === 'norte') bad('Es una copia de Norte. Usa «Restaurar copia» en Ajustes.');
  if (o?.format !== FORMAT || !Array.isArray(o.records)) bad('El archivo no es un histórico de Norte.');
  if (!o.records.length) bad('El histórico está vacío.'); if (o.records.length > 3000) bad('El histórico tiene demasiados registros.');
  return { records: o.records, on: isDate(o.generated_on) ? o.generated_on : '', missing: (Array.isArray(o.not_recovered) ? o.not_recovered : []).filter(x => typeof x === 'string').slice(0, 40).map(x => x.slice(0, 400)) };
}
const text = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const EXTRA = { workouts: ['state'], tx: ['type'], notes: [], daily: [] };
/** Campos válidos del registro y lista de lo que no se ha podido leer. */
function read(col, raw) {
  if (col === 'notes') { const d = { title: text(raw.title, 80), text: text(raw.text, 20000), fav: raw.fav === true }; return { doc: d, lost: [], need: d.text ? [] : ['Texto'] }; }
  const e = ENT[byCol[col]], doc = sanitize(byCol[col], raw, readNum, isDate), F = Object.fromEntries(e.fields.map(f => [f[0], f]));
  const lost = Object.keys(raw).filter(k => raw[k] != null && raw[k] !== '' && !own(doc, k) && !EXTRA[col]?.includes(k)).map(k => own(F, k) ? F[k][1] : k);
  return { doc, lost, need: e.fields.filter(([k, , , x]) => x?.req && (doc[k] == null || doc[k] === '')).map(f => f[1]), day: e.fields.some(([k, , , x]) => k === 'date' && x?.req) && !doc.date };
}
/** Valores que la app necesita. Ninguna fecha se rellena. */
const base = (col, d) => ({ ...{ goals: { status: 'activo', mode: 'hitos', history: [] }, projects: { status: 'idea', area: 'proyectos', log: [] }, trips: { kind: 'viaje' }, gifts: { status: 'idea' }, events: { type: 'evento' }, orders: { status: 'pedido' }, homes: { status: 'vista', legal: 'pendiente' }, certs: { status: 'pendiente' }, wishes: { kind: 'experiencia' }, workouts: { state: 'done', ex: [], kind: 'otro' }, meals: { type: 'comida', tags: [] }, memory: { kind: 'hecho', src: 'archivo' }, tx: { type: 'gasto' } }[col], ...d });

/* ---------- Comparar con lo que ya hay ---------- */
const norm = s => plain(s).replace(/[^a-z0-9]+/g, ' ').trim(), STOP = new Set(['para', 'con', 'los', 'las', 'del', 'por', 'una', 'the', 'and']);
const words = s => new Set(norm(s).split(' ').filter(w => w.length > 2 && !STOP.has(w)));
export function alike(a, b) { const A = words(a), B = words(b), n = Math.min(A.size, B.size); if (!n) return norm(a) === norm(b); return [...A].filter(w => B.has(w)).length / n >= .75; }
const name = d => d.title || d.text || '', near = (a, b, n) => a && b ? Math.abs(diffDays(a, b)) <= n : true;
const same = (a, b) => Object.keys(a).every(k => ['notes', 'note', 'fav', 'trip', 'gift', 'project', 'goal', 'parent', 'routine'].includes(k) || a[k] == null || typeof a[k] === 'object' || b[k] == null || b[k] === '' || norm(a[k]) === norm(b[k]));
/** Lo guardado que es lo mismo (`existe`) o se le parece (`conflicto`). */
export function twin(col, d, have) {
  if (col === 'daily') { const x = have.find(o => o.id === d.date || o.date === d.date); return x && { k: same(d, x) && (!d.note || d.note === x.note) ? 'existe' : 'conflicto', d: x, hard: true }; }
  const eq = o => norm(name(o)) === norm(name(d)), like = o => alike(name(o), name(d)), T = {
    meals: o => o.date === d.date && (eq(o) || o.type === d.type), workouts: o => o.date === d.date, events: o => o.date === d.date && like(o), tx: o => Math.abs((o.amount || 0) - d.amount) < .01 && near(o.date, d.date, 7),
    trips: o => like(o) && near(o.from, d.from, 30) || !!(o.from && d.from) && o.from <= (d.to || d.from) && (o.to || o.from) >= d.from, orders: o => !!d.num && o.num === d.num || like(o) && near(o.date, d.date, 30), gifts: o => like(o) && near(o.date, d.date, 60), wins: o => like(o) && near(o.date, d.date, 30), memory: o => eq(o), notes: o => d.title ? like(o) : eq(o)
  }[col] || like, C = have.filter(T); if (!C.length) return null;
  const x = C.find(o => eq(o) && same(d, o)); return x ? { k: 'existe', d: x } : { k: 'conflicto', d: C.find(eq) || C.find(like) || C[0] };
}

/* ---------- Clasificar ---------- */
export const lots = meta => (meta?.lots || []).filter(l => l?.items?.length);
/** `have(col)` da lo guardado y `meta` los lotes ya importados: la misma clave no entra dos veces. */
export function classify(records, have, meta, ref) {
  const past = new Map(lots(meta).flatMap(l => l.items.map(([c, id, k]) => [k, [c, id]]))), seen = new Set(), days = new Set();
  return records.map((r, i) => {
    const key = typeof r?.key === 'string' && /^[\w.:-]{1,100}$/.test(r.key) ? r.key : '', col = typeof r?.collection === 'string' ? r.collection : '', raw = r?.data && typeof r.data === 'object' && !Array.isArray(r.data) ? r.data : null, x = { i, key, col, on: false, lock: true, why: [], links: [], doc: {}, title: text(raw?.title || raw?.text, 160) || 'Sin nombre', source: text(r?.source, 200), level: text(r?.evidence_level, 40), raw };
    const no = w => ({ ...x, state: 'no', why: [w] });
    if (!key || !raw) return no('Registro incompleto'); if (seen.has(key)) return no('Repetido en el archivo'); seen.add(key); if (!own(INTO, col)) return no('Norte no lo importa');
    const { doc, lost, need, day } = read(col, raw); x.need = need; x.day = day;
    if (raw.state != null && col === 'workouts' && raw.state !== 'done') return no('El entreno no consta como hecho');
    if (col === 'tx' && raw.type != null && raw.type !== 'gasto') return no('Solo se importan gastos');
    x.title = text(doc.title || doc.text, 160) || (doc.date ? 'Registro del día' : x.title);
    const E = col === 'notes' ? [] : ENT[byCol[col]].fields.filter(f => f[2] === 'ref' && doc[f[0]]); x.links = E.map(f => [f[0], doc[f[0]], f[3].col]); for (const [k] of x.links) delete doc[k];
    // Una compra antigua no debe avisar de un retraso que ya pasó: la fecha prevista queda escrita en las notas.
    if (col === 'orders' && live({ status: doc.status || 'pedido' }) || col === 'gifts' && doc.status === 'pedido') for (const [k, t] of [['eta', 'Entrega prevista'], ['need', 'Hacía falta']]) if (doc[k] && doc[k] < ref) { doc.notes = [doc.notes, `${t}: ${shortDate(doc[k])} ${doc[k].slice(0, 4)}.`].filter(Boolean).join(' '); delete doc[k]; x.why.push('Entrega sin confirmar'); }
    if (col === 'tx') x.why.push('Compruébalo con tu banco');
    x.doc = base(col, doc); const was = past.get(key), kept = was && have(was[0]).find(o => o.id === was[1]);
    if (kept) return { ...x, state: 'existe', id: kept.id, why: ['Ya importado'] }; if (was) return { ...x, lock: need.length > 0, state: 'revisar', why: ['Lo importaste y lo borraste'] };
    if (lost.length) x.why.push(`Sin leer: ${lost.join(', ')}`);
    const t = twin(col, x.doc, have(col)), sure = r.policy === 'preview_insert';
    if (t?.k === 'existe') return { ...x, state: 'existe', id: t.d.id, why: ['Ya lo tienes'] };
    if (col === 'daily' && doc.date) { if (t || days.has(doc.date)) return { ...x, state: 'conflicto', id: t?.d.id, why: ['Ese día ya tiene datos'] }; days.add(doc.date); }
    if (t) return { ...x, state: 'conflicto', near: name(t.d).slice(0, 120), lock: need.length > 0, why: [`Se parece a «${name(t.d).slice(0, 80)}»`, ...x.why] };
    const secret = SECRET.test(Object.values(raw).filter(v => typeof v === 'string' && !/^https:/.test(v)).join('\n')); if (secret) x.why.unshift('Puede llevar datos privados');
    if (need.length) return { ...x, state: 'revisar', why: [`Falta: ${need.join(', ').toLowerCase()}`, ...x.why] };
    if (!sure || secret || lost.length) return { ...x, lock: false, state: 'revisar', why: x.why.length || r.review_note ? [...x.why, ...(r.review_note ? [text(r.review_note, 300)] : [])] : [own(WHY, x.level) ? WHY[x.level] : 'Sin confirmar'] };
    return { ...x, lock: false, state: 'nuevo', on: true };
  });
}
/** Poner el día que faltaba desbloquea el registro, sin marcarlo. */
export function setDay(x, d) { if (!x.day || !isDate(d)) return x; const need = x.need.filter(n => !['Día', 'Fecha'].includes(n)); return { ...x, doc: { ...x.doc, date: d }, need, lock: need.length > 0, why: need.length ? x.why : ['Fecha puesta por ti'] }; }

/* ---------- Guardar y deshacer ---------- */
/** Huella del contenido, para saber si la persona lo ha cambiado desde que se importó. */
export const print = d => { const s = JSON.stringify(Object.entries(d).filter(([k, v]) => !['id', 'createdAt', 'updatedAt', 'imp'].includes(k) && v != null && v !== '').sort(([a], [b]) => a < b ? -1 : 1)); let n = 5381; for (let i = 0; i < s.length; i++) n = (n * 33 ^ s.charCodeAt(i)) >>> 0; return n.toString(36); };
/** Lista para el almacén. Un enlace solo sobrevive si su destino existe o entra en este lote. */
export function build(rows, uid, at) {
  const lot = uid(), R = rows.filter(x => x.on && !x.lock && x.key), id = new Map(rows.filter(x => x.state === 'existe' && x.id).map(x => [x.key, [x.col, x.id]])), order = Object.keys(INTO), cut = [];
  for (const x of R) id.set(x.key, [x.col, x.col === 'daily' ? x.doc.date : uid()]);
  const list = [...R].sort((a, b) => order.indexOf(a.col) - order.indexOf(b.col)).map(x => {
    const L = {}; for (const [f, to, c] of x.links) { const t = id.get(to); if (t?.[0] === c) L[f] = t[1]; else cut.push([x.key, to]); }
    const d = JSON.parse(JSON.stringify({ ...x.doc, ...L })); return [x.col, id.get(x.key)[1], { ...d, imp: { k: x.key, lot, h: print(d), ...(x.source ? { s: x.source } : {}), ...(x.level ? { l: x.level } : {}) } }];
  });
  return { list, cut, lot: { id: lot, at, items: list.map(([c, i, d]) => [c, i, d.imp.k]) } };
}
export const loose = (x, rows) => x.links.filter(([, to, c]) => { const t = rows.find(r => r.key === to); return !(t && t.col === c && (t.on && !t.lock || t.state === 'existe')); }).map(([, to]) => rows.find(r => r.key === to)?.title || '').filter(Boolean);
/** Qué se quita y qué se queda porque la persona lo ha cambiado después. `refs`: enlaces que quedarían colgando. */
export function unmake(lot, get, all) {
  const out = [], keep = []; for (const [c, id, k] of lot.items) { const d = get(c, id); if (!d || d.imp?.k !== k) continue; (d.imp.h !== print(d) ? keep : out).push([c, id, k]); }
  const gone = new Set(out.map(([c, id]) => c + '/' + id)), refs = [];
  for (const e of Object.values(ENT)) for (const [f, , t, o] of e.fields) if (t === 'ref') for (const d of all(e.col)) if (d[f] && gone.has(o.col + '/' + d[f]) && !gone.has(e.col + '/' + d.id)) refs.push([e.col, d.id, f]);
  return { out, keep, refs };
}
