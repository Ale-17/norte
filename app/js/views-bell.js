// Ajustes de los avisos del móvil.
import { h, ico } from './util.js';
import * as S from './store.js';
import * as A from './alarm.js';
import { DEF } from './bell.js';
import { act, $, sheet, closeSheet, toast, btn } from './ui.js';
import { st } from './core.js';
import { remSet, setRem } from './views-remind.js';

const conf = () => ({ ...DEF, ...(st().bell || {}) }), LEAD = { 10: '10 min', 30: '30 min', 60: '1 hora', 120: '2 horas' }; let el = null;
const sw = (k, on, t) => h`<label class="switch"><input type="checkbox" data-bell="${k}" ${on ? 'checked' : ''}><i></i><span>${t}</span></label>`;
const body = () => h`${phone()}${remSet()}`;
const phone = () => { const b = conf(); return A.on() ? h`${A.state.code && h`<div class="note">${ico('bell')}<div><p>${A.explain(A.state.code)}</p></div></div>`}
  ${sw('day', b.day, 'Resumen de la mañana')}${b.day && h`<div class="field inline"><label for="b-at">A las</label><input type="time" id="b-at" data-bell="at" value="${b.at}"></div>`}
  ${sw('ev', b.ev, 'Antes de citas y tareas con hora')}${b.ev && h`<div class="seg" role="radiogroup" aria-label="Con cuánta antelación">${Object.entries(LEAD).map(([k, n]) => h`<button data-a="belllead" data-x="${k}" role="radio" aria-checked="${b.lead === +k}">${n}</button>`)}</div>`}
  ${sw('night', b.night, 'Cerrar el día por la noche')}${sw('hide', b.hide, 'No enseñar de qué se trata')}<div class="btns">${btn('Probar', 'belltest', '', 'sm soft', 'bell')}${btn('Desactivar', 'belloff', '', 'sm ghost')}</div>` : h`<div class="btns" style="margin-top:0">${btn('Activar', 'bellon', '', 'hot wide', 'bell')}</div>`; };
const draw = () => { const q = $('#bell', el); if (q?.isConnected) q.innerHTML = String(body()); };
act.bell = () => { el = sheet('Avisos', h`<div id="bell">${body()}</div>`); };
act.bellon = async (x, b) => { b.disabled = true; b.textContent = 'Activando…'; try { await A.enable(); toast('Avisos activados'); } catch (e) { if (!e?.code) console.error('Avisos', e); sheet('No se han activado', h`<p class="lead">${A.explain(e?.code)}</p>`, { cls: 'small', foot: btn('Entendido', 'close') }); } draw(); };
act.belloff = async (x, b) => { b.disabled = true; const ok = await A.disable(); draw(); toast(ok ? 'Avisos desactivados' : 'Desactivados en este móvil'); };
act.belltest = async (x, b) => { b.disabled = true; try { await A.test(); toast('Enviado. Llega en unos segundos'); } catch (e) { toast(A.explain(e?.code)); } if (b.isConnected) b.disabled = false; };
const put = o => { S.setSettings({ bell: { ...conf(), ...o } }); draw(); };
act.remset = q => { const [k, v] = q.split('|'); setRem({ [k]: +v }); navigator.vibrate?.(8); draw(); };
act.belllead = k => put({ lead: +k });
document.addEventListener('change', e => { if (e.target.dataset?.rem) { if (e.target.value) setRem({ at: e.target.value }); return draw(); } const k = e.target.dataset?.bell; if (!k) return; if (k === 'at') return e.target.value ? put({ at: e.target.value }) : (e.target.value = conf().at); put({ [k]: e.target.checked }); });
export const line = () => A.on() ? A.state.code ? 'Pide atención' : 'Activados' : 'Desactivados', able = A.able;
