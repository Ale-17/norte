// Comida: sugerencias al escribir, «lo mismo que ayer» y la semana en columnas.
import { h, Safe, ico, num, cap, plain, addDays, longDate, dow, DAY1, sum } from './util.js';
import * as F from './food.js';
import { foodPic } from './dish.js';
import { act, $, tag } from './ui.js';
import { sec } from './core.js';

/* ---------- Sugerencias: completan lo último que se está escribiendo ---------- */
let box = null;
/** Une las sugerencias a un cuadro de texto. `id` es donde se pintan. */
export function suggest(area, id) {
  box = { area, id, L: [] };
  const end = area.selectionStart == null || area.selectionStart >= area.value.trimEnd().length, el = $('#' + id); if (!el) return;
  box.L = end ? F.complete(area.value) : []; el.innerHTML = String(h`${box.L.map((x, i) => h`<button type="button" data-a="fsug" data-x="${i}">${foodPic(x.n, '', 1)}${cap(x.n)}</button>`)}`);
}
/** Lo que falta por reconocer, sin la palabra que aún se está escribiendo. */
export const settled = (text, L) => L.length && plain(text).endsWith(plain(L.at(-1))) && F.complete(text).length ? L.slice(0, -1) : L;
act.fsug = i => { const x = box?.L[+i], t = box?.area; if (!x || !t?.isConnected) return; t.value = x.text; t.focus(); t.setSelectionRange(t.value.length, t.value.length); t.dispatchEvent(new Event('input', { bubbles: true })); };
// Tocar una sugerencia no cierra el teclado.
document.addEventListener('mousedown', e => { if (e.target.closest?.('[data-a=fsug]')) e.preventDefault(); });

/* ---------- La semana: una columna por día, con su objetivo ---------- */
let what = 'kcal';
act.fweek = (k, el) => { what = k; const c = el.closest('.fwk'); c.outerHTML = String(card(...last)); };
let last = [];
const card = (W, X, P, sel) => {
  const V = W.days.map((x, i) => ({ d: x.d, v: what === 'kcal' ? x.kcal : x.kcal == null ? null : x.prot, t: what === 'kcal' ? X[i]?.target : P })), top = Math.max(1, ...V.flatMap(x => [x.v || 0, x.t || 0])) * 1.04, avg = W[what], pc = v => (v / top * 100).toFixed(1), u = what === 'kcal' ? 'kcal' : 'g';
  return h`<div class="fwk"><div class="fwh"><span><b>${avg == null ? '—' : num(avg, 0)}<em>${avg == null ? '' : ' ' + u}</em></b><small>Media al día</small></span><div class="seg" role="radiogroup" aria-label="Ver">${[['kcal', 'Calorías'], ['prot', 'Proteína']].map(([k, n]) => h`<button data-a="fweek" data-x="${k}" role="radio" aria-checked="${what === k}">${n}</button>`)}</div></div>
    <div class="fwc">${V.map(x => h`<button data-a="fgo" data-x="${x.d}" ${x.d === sel && new Safe('aria-current="true"')} aria-label="${longDate(x.d)}: ${x.v == null ? 'sin datos' : `${num(x.v, 0)} ${u}${x.t ? ` de ${num(x.t, 0)}` : ''}`}"><span>${x.v != null && h`<i style="height:${pc(x.v)}%"><b>${num(x.v, 0)}</b></i>`}${x.t > 0 && h`<u style="bottom:${pc(x.t)}%"></u>`}</span><small>${DAY1[dow(x.d)]}</small></button>`)}</div>
    <div class="fwl">${V.some(x => x.t) && h`<span><u></u>Objetivo</span>`}<span>${ico('leaf')}Verdura o fruta <b>${num(W.veg, 0)}</b></span></div></div>`;
};
export const weekCard = (...a) => (last = a, a[0].days.some(x => x.kcal != null) && sec('Siete días', card(...a), tag('est')));

/* ---------- Calidad de una comida: lo que tiene, lo que falta y lo que resta ---------- */
export const marks = q => h`<div class="fmk">${q.good.map(t => h`<span class="g">${ico('check')}${F.MTAG[t]}</span>`)}${q.bad.map(t => h`<span class="b">${ico('minus')}${F.MTAG[t]}</span>`)}${q.miss.map(t => h`<span>Falta ${F.MTAG[t].toLowerCase()}</span>`)}</div>`;
