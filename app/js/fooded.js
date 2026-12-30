// Editor de alimentos: una fila por alimento con piezas, gramos y calorías. Lo comparten el registro de un plato, el del día y la edición de lo guardado.
import { h, ico, num, cap, plain, readNum } from './util.js';
import * as F from './food.js';
import { foodPic } from './dish.js';
import { act, $, sheet, closeSheet, btn } from './ui.js';

/** Quién se está editando: `list` son comidas con `items` y `unknown`; `draw(i, full)` repinta, y solo rehace las filas con `full`. */
let E = null;
export const edit = ctx => { E = ctx; };
const step = g => g < 50 ? 5 : g < 200 ? 10 : 25;
const kc = (i, j) => { const b = $(`#fk-${i}-${j}`); if (b) b.textContent = num(E.list[i].items[j].kcal, 0); };
const udOf = x => Number.isInteger(x.ud) ? num(x.ud, 0) : x.ud === .5 ? '½' : num(x.ud, 1);

export const rows = (m, i) => h`<div class="fis">${m.items.map((x, j) => { const last = x.ud != null ? x.ud <= .5 : x.g <= step(x.g); return h`<div class="fi">${foodPic(x.n, '', 1)}<button class="fin" data-a="fipick" data-x="${i}|${j}" aria-label="Cambiar ${x.n}"><b>${cap(x.n)}</b></button><strong id="fk-${i}-${j}">${num(x.kcal, 0)}</strong>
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
  m.items[j] = { ...F.scale(m.items[j], g), set: true }; m.touched = true; kc(i, j); const u = e.target.closest('.fiq').querySelector('.fst>b'); if (u) u.textContent = udOf(m.items[j]); E.draw(i, false);
});

/* ---------- Buscar un alimento: para completar, cambiar o añadir ---------- */
let P = null;
act.fipick = x => {
  const [i, k] = x.split('|'), m = E?.list[+i]; if (!m) return; const un = k[0] === 'u' ? m.unknown[+k.slice(1)] : null, old = un == null && k !== 'new' ? m.items[+k] : null; P = { i: +i, k, un, old, L: [], n: un || '' };
  const el = P.el = sheet(un ? cap(un) : old ? 'Cambiar alimento' : 'Añadir alimento', h`<label class="fsr">${ico('search')}<input id="fps" type="search" placeholder="${old ? cap(old.n) : 'Buscar'}" autocomplete="off" enterkeyhint="search" aria-label="Buscar alimento"></label><div id="fpl" class="fpl" aria-live="polite"></div>
    <div class="fhand"><label for="fpk">O sus calorías</label><span><input id="fpk" inputmode="numeric" placeholder="0" aria-label="Calorías">kcal</span>${btn('Poner', 'fihand', '', 'sm soft')}</div>`, { sec: 'comida', cls: 'fpick', focus: '#fps', foot: old && btn('Quitar alimento', 'fioff', '', 'ghost wide', 'trash'), onClose: () => { P = null; } });
  $('#fps', el).oninput = e => { P.n = e.target.value.trim() || un || ''; look(e.target.value); }; look(un || old?.n || '');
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
act.fihand = () => { const v = readNum($('#fpk')?.value); if (!(v > 0 && v <= 5000)) return $('#fpk')?.focus(); const t = plain(P.n).length > 1 ? P.n : P.old?.n || 'Otro alimento'; put({ n: t.slice(0, 60), g: null, ud: 1, kcal: Math.round(v), p: 0, c: 0, f: 0, tags: [] }); };
act.fioff = () => { const { i, k, old } = P, E0 = E, m = E0.list[i]; m.items.splice(+k, 1); E0.drop?.(old); m.touched = true; m.tags = null; closeSheet(true); E0.draw(i, true); };
