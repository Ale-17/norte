// Zona privada: patrimonio cifrado con AES-GCM. Fuera de aquí nadie ve estos datos, ni siquiera con la zona abierta.
// Una clave aleatoria cifra el contenido y se guarda envuelta varias veces: con el código de recuperación, con el PIN
// unido a una clave propia de este dispositivo y, si el móvil lo permite, con la huella o la cara.
// El PIN, el código y la clave nunca se escriben. Sin PIN ni código no hay forma de recuperar los datos.
import * as S from './store.js';

const C = crypto.subtle, te = new TextEncoder(), td = new TextDecoder(), rnd = n => crypto.getRandomValues(new Uint8Array(n));
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
export const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const b64long = b => { const u = new Uint8Array(b); let o = ''; for (let i = 0; i < u.length; i += 8192) o += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(o); };

/* ---------- Cifrado ---------- */
const aes = raw => C.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function lockUp(raw, bytes, aad) { const iv = rnd(12); return { iv: b64(iv), ct: b64long(await C.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(aad) }, await aes(raw), bytes)) }; }
const unlock = async (raw, x, aad) => new Uint8Array(await C.decrypt({ name: 'AES-GCM', iv: un(x.iv), additionalData: te.encode(aad) }, await aes(raw), un(x.ct)));
const hkdf = async (bytes, salt, info) => C.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: te.encode(info) }, await C.importKey('raw', bytes, 'HKDF', false, ['deriveBits']), 256);
const ROUNDS = 600000;
const pbkdf = async (pin, salt, n) => C.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, await C.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveBits']), 256);

/** Código de 25 letras y números, sin caracteres que se confundan (125 bits). */
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => [...rnd(25)].map((b, i) => (i && i % 5 === 0 ? '-' : '') + ABC[b & 31]).join('');
export const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const fromCode = (code, salt) => hkdf(te.encode(cleanCode(code)), salt, 'norte-codigo');

/* ---------- Clave del dispositivo: no se puede exportar y no viaja en las copias ---------- */
const ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function device(make) {
  const o = indexedDB.open('norte-llave', 1); o.onupgradeneeded = () => o.result.createObjectStore('k'); const d = await ask(o);
  try {
    if (!make) return await ask(d.transaction('k').objectStore('k').get('zona'));
    const k = await C.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), t = d.transaction('k', 'readwrite'); t.objectStore('k').put(k, 'zona'); await new Promise((ok, no) => { t.oncomplete = ok; t.onabort = () => no(t.error); }); return k;
  } finally { d.close(); }
}
const pinKey = async (pin, salt, n, k) => C.sign('HMAC', k, await pbkdf(pin, salt, n));

/* ---------- Estado: solo en memoria y solo mientras está abierta ---------- */
let raw = null, box = null, chain = Promise.resolve();
const BLANK = () => ({ accounts: [], goals: [], tx: [], proj: {}, idle: 2 });
export const rec = () => S.get('vault', 'main');
export const state = () => raw ? 'open' : rec() ? 'locked' : 'none';
export const has = k => !!rec()?.wraps?.[k];
export const data = () => box;
const aad = r => `norte-zona|${r.v}|${r.kid}`;
/** Datos que solo pueden vivir aquí. */
const AUTOS = ['patrimonio', 'liquidez', 'aportado'];
export const mine = (c, d) => c === 'accounts' || c === 'tx' && d.type === 'aporte' || c === 'goals' && d.mode === 'auto' && AUTOS.includes(d.auto);
const loose = () => ['accounts', 'goals', 'tx'].flatMap(c => S.raw(c).filter(d => mine(c, d)).map(d => [c, d]));
const join = (a, b) => { const M = new Map(a.map(x => [x.id, x])); for (const x of b) if (!M.has(x.id) || (M.get(x.id).updatedAt || 0) < (x.updatedAt || 0)) M.set(x.id, x); return [...M.values()]; };

/** Cifra lo que hay en memoria. Se encadena para que dos cambios seguidos no se pisen. */
function save(extra = {}) {
  const k = raw.slice(), text = te.encode(JSON.stringify(box));
  return chain = chain.catch(() => 0).then(async () => { const r = { ...rec(), ...extra }, x = await lockUp(k, text, aad(r)); S.put('vault', 'main', { ...r, ...x }); });
}
export const change = f => { f(box); return save(); };
export function lock() { if (!raw) return; raw.fill(0); raw = null; box = null; }

async function open(k, r) {
  const b = { ...BLANK(), ...JSON.parse(td.decode(await unlock(k, r, aad(r)))) }; raw = k; box = b; if (box.past) { delete box.past; await save(); } await tidy(); return true;
}
/** Recoge lo que hubiera sin cifrar y solo lo borra cuando la versión cifrada está escrita y se ha podido leer. */
async function gather() {
  const L = loose(), s = S.settings(), pj = ['pMonth', 'pRate', 'pYears'].filter(k => s[k] != null); if (!L.length && !pj.length) return;
  for (const c of ['accounts', 'goals', 'tx']) box[c] = join(box[c], L.filter(x => x[0] === c).map(x => x[1]));
  for (const k of pj) box.proj[k] ??= s[k];
  await save(); const r = rec(), back = JSON.parse(td.decode(await unlock(raw, r, aad(r))));
  if (JSON.stringify(back) !== JSON.stringify(box) || !L.every(([c, d]) => back[c].some(x => x.id === d.id)) || !await S.settled('vault')) throw new Error('No se ha podido comprobar el cifrado');
  S.purge(L.map(([c, d]) => [c, d.id])); if (pj.length) S.setSettings(Object.fromEntries(pj.map(k => [k, null])));
}

/** Si algo falla no se borra nada: se vuelve a intentar la próxima vez que se abra. */
const tidy = () => gather().catch(e => console.error('Zona privada: se reintentará', e?.name, e?.message));

/* ---------- Crear y abrir ---------- */
const wrapCode = async (code, k, kid) => { const salt = rnd(16); return { salt: b64(salt), ...await lockUp(await fromCode(code, salt), k, 'codigo|' + kid) }; };
const wrapPin = async (pin, k, kid) => { const salt = rnd(16); return { salt: b64(salt), n: ROUNDS, ...await lockUp(await pinKey(pin, salt, ROUNDS, await device(true)), k, 'pin|' + kid) }; };
export async function create(pin, code) {
  if (rec()) throw new Error('Ya existe'); const k = rnd(32), kid = b64(rnd(9)), r = { v: 1, kid, wraps: { rec: await wrapCode(code, k, kid), pin: await wrapPin(pin, k, kid) } };
  // Antes de guardar nada se comprueba que el código abre la clave.
  if (b64(await unlock(await fromCode(code, un(r.wraps.rec.salt)), r.wraps.rec, 'codigo|' + kid)) !== b64(k)) throw new Error('El código no abre');
  raw = k; box = BLANK(); try { await save(r); } catch (e) { lock(); throw e; } await tidy();
}
const wraps = w => save({ wraps: { ...rec().wraps, ...w } });
export const setPin = async pin => { const k = raw.slice(); return wraps({ pin: await wrapPin(pin, k, rec().kid) }); };
export const setCode = async code => { const k = raw.slice(); return wraps({ rec: await wrapCode(code, k, rec().kid) }); };

/* Cinco fallos seguidos obligan a esperar, cada vez más. */
export const wait = () => Math.max(0, Math.ceil(((S.ls.get('zt')?.until || 0) - Date.now()) / 1000));
export async function openPin(pin) {
  if (wait()) return false; const r = rec(), w = r.wraps.pin, d = w && await device(); if (!d) throw new Error('sin-pin');
  try { const k = await unlock(await pinKey(pin, un(w.salt), w.n, d), w, 'pin|' + r.kid); S.ls.del('zt'); return await open(k, r); }
  catch (e) { if (e?.name !== 'OperationError') throw e; const n = (S.ls.get('zt')?.n || 0) + 1; S.ls.set('zt', { n, until: n >= 5 ? Date.now() + 3e4 * 2 ** Math.min(n - 5, 7) : 0 }); return false; }
}
const viaCode = async (code, r) => { const w = r.wraps.rec; try { return await unlock(await fromCode(code, un(w.salt)), w, 'codigo|' + r.kid); } catch (e) { if (e?.name === 'OperationError') return null; throw e; } };
export async function openCode(code) { const r = rec(), k = await viaCode(code, r); if (!k) return false; S.ls.del('zt'); return open(k, r); }

/* ---------- Huella o cara: la clave sale del propio móvil (extensión PRF) ---------- */
export const canFinger = async () => { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; } };
const evalWith = async (id, salt) => (await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: salt } } } } }))?.getClientExtensionResults().prf?.results?.first;
export async function addFinger() {
  const k = raw.slice(), salt = rnd(32), c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'Norte' }, user: { id: rnd(16), name: 'Norte', displayName: 'Norte' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' }, timeout: 60000, extensions: { prf: { eval: { first: salt } } } } });
  const p = c.getClientExtensionResults().prf, out = p?.results?.first || (p?.enabled ? await evalWith(c.rawId, salt) : null); if (!out) return false; if (!raw) throw new Error('cerrada');
  await wraps({ bio: { id: b64(c.rawId), salt: b64(salt), ...await lockUp(await hkdf(out, salt, 'norte-huella'), k, 'huella|' + rec().kid) } }); return true;
}
export const dropFinger = () => { const w = { ...rec().wraps }; delete w.bio; return save({ wraps: w }); };
export async function openFinger() { const r = rec(), w = r.wraps.bio, salt = un(w.salt), out = await evalWith(un(w.id), salt); if (!out) return false; return open(await unlock(await hkdf(out, salt, 'norte-huella'), w, 'huella|' + r.kid), r); }

/* ---------- Copias ---------- */
/** En la copia solo va lo cifrado y la llave del código: ni el PIN ni la huella sirven fuera de este móvil. */
export const forCopy = d => ({ ...d, wraps: { rec: d.wraps?.rec } });
/** Une a la zona abierta lo que hubiera en una copia, cifrado o de antes. Devuelve null si el código no abre. */
export async function absorb(o, code) {
  const v = o.data?.vault?.[0], P = { accounts: (o.data?.accounts || []), goals: (o.data?.goals || []).filter(d => mine('goals', d)), tx: (o.data?.tx || []).filter(d => mine('tx', d)) };
  if (v) { const k = v.kid === rec().kid ? raw.slice() : await viaCode(code, v); if (!k) return null; const b = JSON.parse(td.decode(await unlock(k, v, aad(v)))); for (const c of ['accounts', 'goals', 'tx']) P[c] = [...P[c], ...(b[c] || [])]; }
  const n = () => box.accounts.length + box.goals.length + box.tx.length, a = n(); for (const c of ['accounts', 'goals', 'tx']) box[c] = join(box[c], P[c].filter(d => d && typeof d === 'object' && typeof d.id === 'string')); await save(); return n() - a;
}
export const needsCode = o => !!o.data?.vault?.[0] && o.data.vault[0].kid !== rec()?.kid;

/** Las cuentas pasan siempre por aquí, así los formularios de la app funcionan sin saber que están cifradas. */
S.setPrivate({
  get: id => box?.accounts.find(a => a.id === id) || null,
  put: (id, d) => { if (!box) return null; const i = box.accounts.findIndex(a => a.id === id); i < 0 ? box.accounts.push(d) : box.accounts[i] = d; save(); return d; },
  del: id => { if (!box) return null; const a = box.accounts.find(x => x.id === id); box.accounts = box.accounts.filter(x => x.id !== id); save(); return a || null; },
  on: () => !!rec(), mine, forCopy
});
