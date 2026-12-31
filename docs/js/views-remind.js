// Lo que falta por apuntar, en Hoy, y sus ajustes.
import { h, ico, stamp } from './util.js';
import { ibtn } from './core.js';
import * as S from './store.js';
import * as R from './remind.js';
import { act, toast } from './ui.js';
import { st } from './core.js';

const OPEN = { comida: () => act.meal(''), gastos: () => act.gasto(), entreno: () => act.train(), sueno: () => act.diabody(stamp().date), peso: () => act.diabody(stamp().date) };
act.remgo = k => OPEN[k]?.();
/** No había nada que anotar: la cuenta empieza otra vez desde ahora. */
act.remoff = k => { const old = st().remOff || {}, n = stamp(); S.setSettings({ remOff: { ...old, [k]: `${n.date}T${n.time}` } }); toast(`${R.KINDS[k].n}, nada que apuntar`, 'Deshacer', () => S.setSettings({ remOff: old })); };
export const dueStrip = (D, s, now) => { const L = R.late(D, s, now).slice(0, 4); return L.length > 0 && h`<section class="rmd" aria-label="Sin apuntar">${L.map(({ k, text }) => h`<div data-f="${R.KINDS[k].f}"><button data-a="remgo" data-x="${k}" aria-label="Apuntar ${R.KINDS[k].n.toLowerCase()}"><i>${ico(R.KINDS[k].icon)}</i><span><b>${R.KINDS[k].n}</b><small>${text}</small></span></button>${ibtn('x', 'remoff', k, `${R.KINDS[k].n}: nada que apuntar`)}</div>`)}</section>`; };

export const remSet = () => { const s = st(), c = R.conf(s); return h`<h3 class="rmh">Si no lo he apuntado en</h3><div class="rms">${R.kinds(s).map(k => { const K = R.KINDS[k]; return h`<div data-f="${K.f}" class="${!+c[k] && 'off'}"><p><i>${ico(K.icon)}</i><b>${K.n}</b></p><div class="seg" role="radiogroup" aria-label="${K.n}">${Object.entries(K.opts).map(([v, n]) => h`<button data-a="remset" data-x="${k}|${v}" role="radio" aria-checked="${+c[k] === +v}">${n}</button>`)}</div></div>`; })}</div>
  ${['gastos', 'entreno', 'peso'].some(k => +c[k]) && h`<div class="field inline"><label for="r-at">Gastos, entreno y peso, a las</label><input type="time" id="r-at" data-rem="at" value="${c.at}"></div>`}`; };
export const setRem = o => S.setSettings({ rem: { ...R.conf(st()), ...o } });

/** Un aviso tocado llega como #apunta-comida: se abre Hoy y encima la hoja para anotar. */
export function fromBell() { const k = location.hash.match(/^#apunta-(\w+)$/)?.[1]; if (!k) return null; history.replaceState(history.state, '', '#hoy'); return () => OPEN[k]?.(); }
