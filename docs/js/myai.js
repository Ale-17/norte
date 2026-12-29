// La IA del servidor propio: permiso, tope mensual y una sola llamada a la vez. Nunca se llama sola.
import * as S from './store.js';
import * as WL from './wlive.js';
import { today } from './util.js';

export const WHY = { sin_ia: 'Tu servidor aún no tiene la IA.', limite_ia: 'La IA ha llegado a su límite de hoy.', tope: 'Has llegado a tu tope de este mes.', clave: 'La clave del servidor no coincide.', ia: 'La IA no ha podido responder.', servidor: 'Tu servidor no responde.', origen: 'Tu servidor no acepta esta web.', no_encontrado: 'Tu servidor necesita actualizarse.', datos: 'El texto es demasiado largo. Quita alguna categoría.' };
export const MAX = 12000;
export const ready = () => S.own && !!WL.address(WL.conf().url) && !!WL.conf().key;
export const used = (s = S.settings()) => s.aiUse === today().slice(0, 7) ? s.aiCount : 0;
export const left = (s = S.settings()) => s.aiLimit > 0 ? Math.max(0, s.aiLimit - used(s)) : 0;
const kept = new Map();
/** Lanza { code }. La misma pregunta con los mismos datos no se vuelve a pedir mientras Norte siga abierto. */
export async function call(path, body, signal) {
  const t = JSON.stringify(body), k = path + t; if (kept.has(k)) return kept.get(k); if (!left()) throw { code: 'tope' };
  const { url, key } = WL.conf(); let r; S.setSettings({ aiUse: today().slice(0, 7), aiCount: used() + 1 });
  const back = () => S.setSettings({ aiCount: Math.max(0, used() - 1) });
  try { r = await fetch(url + path, { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: t, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]) }); }
  catch { if (signal.aborted) throw { code: 'fuera' }; back(); throw { code: 'servidor' }; }
  const o = await r.json().catch(() => null); if (!r.ok) { if (r.status !== 502) back(); throw { code: o?.error || 'servidor' }; }
  if (kept.size > 19) kept.delete(kept.keys().next().value); kept.set(k, o); return o;
}
/** La respuesta llega con marcas de formato: se dejan solo el texto y las listas. */
export const plainText = s => String(s || '').replace(/\r/g, '').replace(/^#{1,6}\s*/gm, '').replace(/\*\*|__|`/g, '').replace(/^[ \t]*[*•-][ \t]+/gm, '– ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 6000);
