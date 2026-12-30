// Copia automática: los datos se comprimen y se cifran en el móvil, y al servidor propio solo llega el bloque cifrado.
// El código no se guarda en ningún sitio. En el móvil queda una llave que cifra pero no se puede sacar.
import { stamp } from './util.js';
import * as S from './store.js';
import * as WL from './wlive.js';
import { b64, b64long, un, cleanCode, newCode } from './vault.js';

const C = crypto.subtle, te = new TextEncoder(), BOX = 'norte:copia', EVERY = 6 * 36e5, LATE = 3 * 864e5;
export const conf = () => { try { return JSON.parse(localStorage.getItem(BOX)) || {}; } catch { return {}; } };
const keep = o => localStorage.setItem(BOX, JSON.stringify({ ...conf(), ...o }));
export const ready = () => S.own && !!WL.address(WL.conf().url) && !!WL.conf().key;
export const on = () => S.own && !!conf().kid;
/** Hace tres días o más que no sale ninguna copia. */
export const late = (now = Date.now()) => on() && now - (conf().ok || 0) > LATE;

/* ---------- Cifrado ---------- */
const pipe = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
const aad = o => te.encode(`norte-copia|${o.v}|${o.kid}|${o.at}`);
/** La llave solo depende del código y de una sal que viaja con cada copia. */
export const keyOf = async (code, salt) => C.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: un(salt), info: te.encode('norte-copia') }, await C.importKey('raw', te.encode(cleanCode(code)), 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
export const head = () => ({ v: 1, kid: b64(crypto.getRandomValues(new Uint8Array(9))).replace(/\+/g, '-').replace(/\//g, '_'), salt: b64(crypto.getRandomValues(new Uint8Array(16))) });
export async function pack(text, key, h, at = Date.now()) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), o = { v: 1, kid: h.kid, salt: h.salt, at };
  return JSON.stringify({ ...o, iv: b64(iv), ct: b64long(await C.encrypt({ name: 'AES-GCM', iv, additionalData: aad(o) }, key, await pipe(te.encode(text), new CompressionStream('gzip')))) });
}
/** Devuelve el texto, o null si el código no abre esa copia. */
export async function unpack(body, key) {
  const o = JSON.parse(body); let u; try { u = await C.decrypt({ name: 'AES-GCM', iv: un(o.iv), additionalData: aad(o) }, key, un(o.ct)); } catch (e) { if (e?.name === 'OperationError') return null; throw e; }
  return new TextDecoder().decode(await pipe(u, new DecompressionStream('gzip')));
}

/* ---------- Llave de este móvil ---------- */
const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function store(f) {
  const o = indexedDB.open('norte-llave', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); const d = await ask(o);
  try { return await ask(f(d.transaction('k', 'readwrite').objectStore('k'))); } finally { d.close(); }
}
export const mine = () => store(s => s.get('copia'));

/* ---------- Servidor ---------- */
async function call(method, path = '', body) {
  if (!ready()) throw { code: 'sin_servidor' }; const { url, key } = WL.conf(); let r;
  try { r = await fetch(url + '/copia' + path, { method, headers: { Authorization: 'Bearer ' + key }, ...(body ? { body } : {}), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(45000) }); } catch { throw { code: navigator.onLine ? 'servidor' : 'offline' }; }
  const t = await r.text(); if (!r.ok) { let e = ''; try { e = JSON.parse(t).error; } catch { /* respuesta sin cuerpo útil */ } throw { code: e || 'servidor' }; } return t;
}
const where = (d, k) => `?dia=${d}&llave=${encodeURIComponent(k)}`;
export const list = async () => JSON.parse(await call('GET')).copias;
export const read = (d, k) => call('GET', where(d, k));
export const drop = () => call('DELETE');
export const WHY = { sin_servidor: 'Primero conecta tu servidor en Ajustes, WHOOP.', offline: 'Sin conexión.', servidor: 'Tu servidor no responde o hay que actualizarlo.', clave: 'La clave del servidor no coincide.', tamano: 'La copia es demasiado grande para tu servidor.', origen: 'Tu servidor no acepta esta web.', vacio: 'Todavía no hay nada que copiar.', llave: 'Este móvil ha perdido la llave. Apágala y vuelve a activarla.', no_encontrado: 'Esa copia ya no está.' };
export const why = e => WHY[e?.code] || 'No se ha podido copiar.';

/* ---------- Hacer la copia ---------- */
let busy = null, timer = 0;
const paint = () => document.dispatchEvent(new Event('rerender'));
async function send(h, key) {
  if (!S.hasAny()) throw { code: 'vacio' }; const at = Date.now();
  await call('PUT', where(stamp(at).date, h.kid), await pack(JSON.stringify(S.dump()), key, h, at)); return at;
}
/** Como mucho cada seis horas, o la primera vez que se abre Norte cada día. */
export const due = (o, now) => now - (o.ok || 0) > EVERY || stamp(now).date !== stamp(o.ok).date;
export function run(force) {
  if (!on()) return Promise.resolve(false); if (busy) return busy; const c = conf();
  if (!force && (!due(c, Date.now()) || Date.now() - (c.bad || 0) < 6e5 || document.visibilityState !== 'visible' || !navigator.onLine)) return Promise.resolve(false);
  if (!S.hasAny() || S.sync.error || !S.ready()) return force ? Promise.reject({ code: 'vacio' }) : Promise.resolve(false);
  return busy = (async () => { const k = await mine(); if (!k) throw { code: 'llave' }; const at = await send(c, k); if (conf().kid !== c.kid) return false; keep({ ok: at, bad: 0, err: '' }); paint(); return true; })()
    .catch(e => { if (!e?.code) console.error('Copia', e?.name); if (conf().kid === c.kid) keep({ bad: Date.now(), err: e?.code || 'servidor' }); if (force) throw e; return false; }).finally(() => { busy = null; });
}
/** Los cambios seguidos no retrasan la que ya está pedida. */
const later = ms => { timer ||= setTimeout(() => { timer = 0; run(); }, ms); };
/** Solo queda activada si la primera copia llega, se vuelve a leer y el código la abre. */
export async function enable(code) {
  const h = head(), key = await keyOf(code, h.salt), at = await send(h, key), t = await unpack(await read(stamp(at).date, h.kid), await keyOf(code, h.salt)); if (!t || JSON.parse(t).app !== 'norte') throw { code: 'servidor' };
  await store(s => s.put(key, 'copia')); localStorage.setItem(BOX, JSON.stringify({ kid: h.kid, salt: h.salt, ok: at })); paint();
}
export async function disable() { clearTimeout(timer); timer = 0; localStorage.removeItem(BOX); await store(s => s.delete('copia')); paint(); }
export { newCode, cleanCode };
export function start() { if (!S.own) return; S.onChange(() => on() && later(8000)); if (on()) later(6000); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && on() && later(4000)); addEventListener('online', () => on() && later(4000)); }
