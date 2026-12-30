// Editor de alimentos: una fila por alimento con piezas, gramos y calorías. Lo comparten el registro de un plato, el del día y la edición de lo guardado.
import { h, ico, num, cap, plain, readNum } from './util.js';
import * as F from './food.js';
import { foodPic } from './dish.js';
import { act, $, sheet, closeSheet, btn } from './ui.js';

/** Quién se está editando: `list` son comidas con `items` y `unknown`; `draw(i, full)` repinta, y solo rehace las filas con `full`. */
let E = null;
export const edit = ctx => { E = ctx; };
const step = g => g < 50 ? 5 : g < 200 ? 10 : 25;
const kc = (i, j) => { const b = $(`#fk-${i}-${j}`); if (b) b.textContent = val(E.list[i].items[j]); };
/** «≈» en lo que ha calculado la IA sin una tabla detrás. */
const val = x => (x.fix || x.parts || F.known(x.n) ? '' : '≈ ') + num(x.kcal, 0);
const udOf = x => Number.isInteger(x.ud) ? num(x.ud, 0) : x.ud === .5 ? '½' : num(x.ud, 1);

export const rows = (m, i) => h`<div class="fis">${m.items.map((x, j) => { const last = x.ud != null ? x.ud <= .5 : x.g <= step(x.g); return h`<div class="fi">${foodPic(x.n, '', 1)}<button class="fin" data-a="fipick" data-x="${i}|${j}" aria-label="Cambiar ${x.n}"><b>${cap(x.n)}</b></button><strong id="fk-${i}-${j}">${val(x)}</strong>
  <div class="fiq"><span class="fst"><button data-a="fiud" data-x="${i}|${j}|-1" aria-label="${last ? 'Quitar' : 'Menos'} ${x.n}">${ico(last ? 'trash' : 'minus')}</button>${x.ud != null ? h`<b>${udOf(x)}</b>` : ''}${x.g && x.ud == null ? h`<label><input inputmode="numeric" value="${x.g}" data-fig="${i}|${j}" aria-label="Gramos de ${x.n}">g</label>` : ''}<button data-a="fiud" data-x="${i}|${j}|1" aria-label="Más ${x.n}">${ico('plus')}</button></span>${x.g && x.ud != null ? h`<label class="fgr"><input inputmode="numeric" value="${x.g}" data-fig="${i}|${j}" aria-label="Gramos de ${x.n}">g</label>` : ''}</div></div>`; })}
  ${(m.unknown || []).map((u, j) => h`<div class="fi q"><span class="fiw">?</span><span class="fin"><b>${cap(u)}</b></span><button class="btn sm soft" data-a="fipick" data-x="${i}|u${j}" aria-label="Completar ${u}">Completar</button></div>`)}</div>`;

const set = (i, j, v, full) => { const m = E.list[i]; if (!v) E.drop?.(m.items[j]); v ? m.items.splice(j, 1, { ...v, set: true }) : m.items.splice(j, 1); m.touched = true; if (!v || full) m.tags = null; E.draw(i, true); };
act.fiud = x => {
  const [i, j, s] = x.split('|').map(Number), it = E?.list[i]?.items[j]; if (!it) return;
  if (it.ud != null) { const n = s > 0 ? it.ud < 1 ? 1 : it.ud + 1 : it.ud > 1 ? Math.max(1, Math.ceil(it.ud) - 1) : it.ud > .5 ? .5 : 0; return set(i, j, n ? F.portion(it, n) : null); }
  const g = it.g + s * step(s < 0 ? it.g - 1 : it.g); set(i, j, g > 0 ? F.scale(it, Math.min(5000, g)) : null);
};
document.addEventListener('input', e => {
  const x = e.target.dataset?.fig; if (!x || !E) return; const [i, j] = x.split('|').map(Number), g = readNum(e.target.value), m = E.list[i]; if (!(g >= 1 && g <= 5000) || !m?.items[j]) return;
  m.items[j] = { ...F.weigh(m.items[j], g), set: true, ...(m.items[j].ud != null ? { fix: true } : {}) }; m.touched = true; kc(i, j); E.draw(i, false);
});

/* ---------- Buscar un alimento: para completar, cambiar o añadir ---------- */
let P = null;
act.fipick = x => {
  const [i, k] = x.split('|'), m = E?.list[+i]; if (!m) return; const un = k[0] === 'u' ? m.unknown[+k.slice(1)] : null, old = un == null && k !== 'new' ? m.items[+k] : null; P = { i: +i, k, un, old, L: [], n: un || '', per: old?.g ? '1' : '' }; const q = old ? old.g ? 100 / old.g : 1 / (old.ud || 1) : 0, V = old && { k: Math.round(old.kcal * q), p: +(old.p * q).toFixed(1), c: +(old.c * q).toFixed(1), f: +(old.f * q).toFixed(1) };
  const el = P.el = sheet(un ? cap(un) : old ? cap(old.n) : 'Añadir alimento', h`${old && h`<div class="fcard">${foodPic(old.n, '', 1)}<div><strong>${val(old)}<small>kcal</small></strong><span>${[old.g && `${num(old.g, 0)} g`, old.g && `${num(V.k, 0)} kcal/100 g`].filter(Boolean).join(' · ')}</span></div><div class="fc3">${[['Proteína', old.p], ['Hidratos', old.c], ['Grasa', old.f]].map(([t, v], n) => h`<span class="m${n}"><small>${t}</small><b>${num(v, v < 10 && v % 1 ? 1 : 0)}<small>g</small></b></span>`)}</div></div>`}<label class="fsr">${ico('search')}<input id="fps" type="search" placeholder="${old ? 'Cambiar por otro' : 'Buscar'}" autocomplete="off" enterkeyhint="search" aria-label="Buscar alimento"></label><div id="fpl" class="fpl" aria-live="polite"></div>
    <details class="fhand" ${un && 'open'}><summary>${ico('edit')}${old ? 'Corregir con la etiqueta' : 'A mano'}${ico('next')}</summary><div class="seg" role="radiogroup" aria-label="Las cifras son de">${[['', 'Una pieza'], ['1', '100 g']].map(([k, t]) => h`<button data-a="fiper" data-x="${k}" role="radio" aria-checked="${k === P.per}">${t}</button>`)}</div><div class="fh4">${[['k', 'kcal'], ['p', 'Proteína'], ['c', 'Hidratos'], ['f', 'Grasa']].map(([k, t]) => h`<label><small>${t}</small><input id="fp${k}" inputmode="decimal" placeholder="0" value="${V ? num(V[k], V[k] % 1 ? 1 : 0).replace(/\./g, '') : ''}"></label>`)}</div>${btn('Poner', 'fihand', '', 'hot')}</details>`, { sec: 'comida', cls: 'fpick', focus: old ? '' : '#fps', foot: old && btn('Quitar alimento', 'fioff', '', 'soft', 'trash'), onClose: () => { P = null; } });
  $('#fps', el).oninput = e => { P.n = e.target.value.trim() || un || ''; look(e.target.value); }; look(un || '');
};
function look(t) {
  const e = F.estimate(t).items, seen = new Set(e.map(x => x.n)); P.L = [...e, ...F.search(t, 7).filter(x => !seen.has(x.n))].slice(0, 7);
  $('#fpl').innerHTML = String(P.L.length ? P.L.map((x, i) => h`<button data-a="fiset" data-x="${i}">${foodPic(x.n, '', 1)}<span><b>${cap(x.n)}</b><small>${num(x.g, 0)} g</small></span><strong>${num(x.kcal, 0)}</strong></button>`).join('') : '');
}
const put = v => {
  const { i, k, un, old } = P, m = E.list[i]; if (un != null) { m.unknown.splice(+k.slice(1), 1); E.learn?.(un, v); m.items.push({ ...v, set: true, added: true }); } else if (old) m.items.splice(+k, 1, { ...v, set: true, added: true }); else m.items.push({ ...v, set: true, added: true });
  if (old) E.drop?.(old); m.touched = true; m.tags = null; const E0 = E; closeSheet(true); E0.draw(i, true);
};
act.fiset = i => { const v = P?.L[+i]; if (v) put(v); };
act.fiper = k => {
  const o = P.old, u = o?.g && o.g / (o.ud || 1); if (u && k !== P.per) for (const z of 'kpcf') { const i = $('#fp' + z), v = readNum(i.value); if (v != null) i.value = num(v * (k ? 100 / u : u / 100), z === 'k' ? 0 : 1).replace(/\./g, ''); }
  P.per = k; P.el.querySelectorAll('[data-a=fiper]').forEach(b => b.setAttribute('aria-checked', b.dataset.x === k)); };
act.fihand = () => {
  const n = k => Math.max(0, readNum($('#fp' + k)?.value) || 0), p = n('p'), c = n('c'), f = n('f'), v = n('k') || Math.round(4 * p + 4 * c + 9 * f), g = P.per ? 100 : null; if (!(v > 0 && v <= (g ? 900 : 5000)) || p + c + f > (g ? 105 : 2000)) return $('#fpk')?.focus();
  const o = P.old; if (o && (!P.per || o.g)) { const k = P.per ? o.g / 100 : o.ud || 1, r = z => +(z * k).toFixed(1); return put({ ...o, kcal: Math.round(v * k), p: r(p), c: r(c), f: r(f), fix: true }); }
  put({ n: (plain(P.n).length > 1 ? P.n : P.old?.n || 'Otro alimento').slice(0, 60), g, ud: 1, ...(g ? { ug: 100 } : {}), kcal: Math.round(v), p, c, f, tags: p >= 8 ? ['proteina'] : [], fix: true });
};
act.fioff = () => { const { i, k, old } = P, E0 = E, m = E0.list[i]; m.items.splice(+k, 1); E0.drop?.(old); m.touched = true; m.tags = null; closeSheet(true); E0.draw(i, true); };
