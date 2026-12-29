// Avisos del móvil: permiso, lista guardada en el teléfono y horas en el servidor propio.
// El servidor recibe solo la dirección de aviso del navegador y las horas. El texto no sale del móvil.
import { stamp } from './util.js';
import * as S from './store.js';
import * as WL from './wlive.js';
import { schedule, merge } from './bell.js';
import { db } from './core.js';

const BOX = 'norte:avisos', mem = () => { try { return JSON.parse(localStorage.getItem(BOX)) || {}; } catch { return {}; } }, keep = o => localStorage.setItem(BOX, JSON.stringify({ ...mem(), ...o }));
export const state = { code: '' }, able = () => S.own && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const on = () => able() && !!mem().on && Notification.permission === 'granted';
const paint = () => document.dispatchEvent(new Event('rerender'));
async function call(method, body) {
  const { url, key } = WL.conf(); if (!url || !key) throw { code: 'sin_servidor' }; let r;
  try { r = await fetch(url + '/avisos', { method, headers: { Authorization: 'Bearer ' + key }, ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000) }); } catch { throw { code: navigator.onLine ? 'servidor' : 'offline' }; }
  const o = await r.json().catch(() => null); if (!r.ok) throw { code: r.status === 404 ? 'version' : o?.error || 'servidor' }; return o;
}
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function sub() {
  const { clave } = await call('GET'), r = await navigator.serviceWorker.ready, K = bytes(clave); let p = await r.pushManager.getSubscription(); const k = p?.options?.applicationServerKey && new Uint8Array(p.options.applicationServerKey);
  if (p && (!k || k.length !== K.length || k.some((x, i) => x !== K[i]))) { await p.unsubscribe(); p = null; }
  try { return p || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: K }); } catch (e) { console.error('Avisos', e); throw { code: 'movil' }; }
}
const read = async () => { try { return await (await (await caches.open('avisos')).match('lista'))?.json() || []; } catch { return []; } };
const write = async l => (await caches.open('avisos')).put('lista', new Response(JSON.stringify(l)));
let busy = null, again = false, timer = 0;
/** Guarda la lista en el móvil y manda las horas si han cambiado. */
export function sync(force) {
  if (!on()) return Promise.resolve(); if (busy) { again = true; return busy; }
  return busy = (async () => {
    const n = stamp(), L = merge(await read(), schedule(db(), S.settings(), { date: n.date, ms: Date.now() }), Date.now()), T = [...new Set(L.filter(x => x.id !== 'prueba').map(x => x.at))], sig = T.join(); await write(L); if (!force && mem().sig === sig && Date.now() - (mem().ok || 0) < 864e5) return;
    const p = await sub(); await call('PUT', { url: p.endpoint, horas: T }); keep({ sig, ok: Date.now() }); state.code = '';
  })().catch(e => { state.code = e?.code || 'servidor'; if (!e?.code) console.error('Avisos', e); if (force) throw { code: state.code }; }).finally(() => { busy = null; if (again) { again = false; later(); } });
}
const later = () => { clearTimeout(timer); timer = setTimeout(() => sync(), 2500); };
export async function enable() {
  if (!WL.conf().url) throw { code: 'sin_servidor' }; const p = await Notification.requestPermission(); if (p !== 'granted') throw { code: p === 'denied' ? 'denegado' : 'sin_permiso' };
  if (busy) await busy; keep({ on: true, sig: '' }); try { await sync(true); } catch (e) { localStorage.removeItem(BOX); await caches.delete('avisos'); throw e; } paint();
}
export async function disable() {
  localStorage.removeItem(BOX); clearTimeout(timer); again = false; await caches.delete('avisos'); const r = await navigator.serviceWorker.ready, p = await r.pushManager.getSubscription(); await p?.unsubscribe().catch(() => {}); state.code = ''; paint();
  try { await call('DELETE'); return true; } catch { return false; }
}
/** Pide al servidor un aviso ahora mismo, para comprobar el recorrido completo. */
export async function test() { await sync(true); const L = (await read()).filter(x => x.id !== 'prueba'); await write([{ id: 'prueba', at: Date.now(), title: 'Los avisos funcionan', body: '', go: 'avisos' }, ...L]); await call('POST'); }
export const explain = c => ({ sin_servidor: 'Primero conecta tu servidor en Ajustes, WHOOP.', denegado: 'El móvil tiene bloqueados los avisos de Norte. Actívalos en Ajustes del móvil, Aplicaciones, Norte, Notificaciones.', sin_permiso: 'Falta tu permiso para avisar.', version: 'Tu servidor aún no tiene los avisos. Hay que actualizarlo.', clave: 'La clave del servidor no coincide.', offline: 'Sin conexión.', movil: 'El móvil no ha podido activar los avisos. Prueba otra vez.', caducado: 'El móvil ha retirado el permiso. Vuelve a activarlos.' }[c] || 'Tu servidor no responde.');
export function start() { if (!able()) return; S.onChange(() => on() && later()); if (on()) later(); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && on() && later()); }
