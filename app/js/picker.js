// Fecha, hora y listas con el aspecto de la app. El control del sistema sigue debajo, oculto: quien lee su valor no nota nada.
import { h, ico, today, addDays, addMonths, monthEnd, ym, dow, DAY1, MONTHS, cap, longDate } from './util.js';
import { $, $$ } from './ui.js';
import { CAT_ICO, hue } from './money.js';

const SEL = 'input[type=date],input[type=time],select', proto = { INPUT: HTMLInputElement.prototype, SELECT: HTMLSelectElement.prototype };
const kind = el => el.tagName === 'SELECT' ? 'list' : el.type, pad = n => String(n).padStart(2, '0');
/** «Hoy», «Mañana» o «Jueves 7 ene», con el año solo si no es el actual. */
export const dayText = (d, ref = today()) => { if (!d) return ''; if (d === ref) return 'Hoy'; if (d === addDays(ref, 1)) return 'Mañana'; if (d === addDays(ref, -1)) return 'Ayer'; const w = cap(longDate(d).split(' ')[0]).slice(0, 3); return `${w} ${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}${d.slice(0, 4) !== ref.slice(0, 4) ? ' ' + d.slice(0, 4) : ''}`; };
/** Las semanas de un mes, de lunes a domingo, con huecos al principio. */
export const grid = m => { const a = m + '-01', n = +monthEnd(a).slice(8); return [...Array(dow(a)).fill(null), ...Array.from({ length: n }, (_, i) => `${m}-${pad(i + 1)}`)]; };
const label = el => el.getAttribute('aria-label') || $(`label[for="${el.id}"]`)?.textContent.trim() || el.closest('label')?.firstChild?.textContent.trim() || '';
const text = el => kind(el) === 'date' ? dayText(el.value) : kind(el) === 'time' ? el.value : el.value === '' && /^(Ninguno|Sin )/.test(el.selectedOptions[0]?.text || '') ? '' : el.selectedOptions[0]?.text || '';

function paint(el) { const b = el._pk; if (!b) return; const t = text(el); b.firstChild.textContent = t || (kind(el) === 'list' ? el.selectedOptions[0]?.text || 'Elegir' : 'Añadir'); b.classList.toggle('none', !t); b.setAttribute('aria-label', `${label(el)}: ${t || 'sin poner'}`); }
function dress(el) {
  if (el._pk || el.multiple) return; const b = el._pk = document.createElement('button'); b.type = 'button'; b.className = `pkb k-${kind(el)}`; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = `<span></span>${ico(kind(el) === 'date' ? 'cal' : kind(el) === 'time' ? 'timer' : 'next')}`;
  el.classList.add('pkn'); el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); el.after(b); b.onclick = e => { e.preventDefault(); e.stopPropagation(); toggle(el); };
  const d = Object.getOwnPropertyDescriptor(proto[el.tagName], 'value'); Object.defineProperty(el, 'value', { configurable: true, get: () => d.get.call(el), set: v => { d.set.call(el, v); paint(el); } });
  for (const ev of ['input', 'change']) el.addEventListener(ev, () => paint(el)); el.addEventListener('click', e => { e.preventDefault(); toggle(el); }); el.addEventListener('focus', () => b.focus()); paint(el);
}
const dressAll = r => { if (r.matches?.(SEL)) dress(r); r.querySelectorAll?.(SEL).forEach(dress); };

/* ---------- El panel que se abre debajo ---------- */
let P = null;
const shut = () => { if (!P) return; P.box.remove(); P.el._pk?.setAttribute('aria-expanded', 'false'); P = null; };
function toggle(el) {
  if (P?.el === el) return shut(); shut(); if (document.activeElement?.matches('input,textarea')) document.activeElement.blur();
  const host = el.closest('.field') || el.closest('.srow,.row,.kmeta') || el.parentElement, box = document.createElement('div'); box.className = `pkp p-${kind(el)}`; P = { el, box, at: el.value };
  if (kind(el) === 'date') { const near = $$('input[type=date]', el.closest('form,.sheet') || document).map(x => x.value).find(Boolean); P.m = ym(el.value || near || today()); }
  host.matches('.field') ? host.append(box) : host.after(box); el._pk.setAttribute('aria-expanded', 'true'); draw(); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
const set = (v, keep) => { const { el } = P; navigator.vibrate?.(8); el.value = v; if (!keep) shut(); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
const nav = (t, a, b) => h`<header><button type="button" data-p="go|${a}" aria-label="Anterior">${ico('back')}</button><button type="button" class="pt" data-p="yr">${t}</button><button type="button" data-p="go|${b}" aria-label="Siguiente">${ico('next')}</button></header>`;
function draw() {
  const { el, box, m, yr } = P, v = el.value, k = kind(el), off = k === 'date' && (d => el.min && d < el.min || el.max && d > el.max), none = v && !el.required && k !== 'list' && el.dataset.set == null && el.dataset.bell == null;
  if (k === 'date' && yr) box.innerHTML = String(h`${nav(m.slice(0, 4), -12, 12)}<div class="pmo">${MONTHS.map((n, i) => h`<button type="button" data-p="mo|${m.slice(0, 4)}-${pad(i + 1)}" class="${v && ym(v) === `${m.slice(0, 4)}-${pad(i + 1)}` && 'on'}">${cap(n.slice(0, 3))}</button>`)}</div>`);
  else if (k === 'date') box.innerHTML = String(h`${nav(`${cap(MONTHS[+m.slice(5) - 1])} ${m.slice(0, 4)}`, -1, 1)}<div class="pcal">${DAY1.map(d => h`<em>${d}</em>`)}${grid(m).map(d => d ? h`<button type="button" data-p="set|${d}" class="${d === v && 'on'} ${d === today() && 'now'}" ${off(d) && 'disabled'} aria-label="${longDate(d)}" aria-pressed="${d === v}">${+d.slice(8)}</button>` : h`<i></i>`)}</div>${none && h`<button type="button" class="pno" data-p="set|">Quitar fecha</button>`}`);
  else if (k === 'time') { const [H, M] = v ? v.split(':') : ['', '']; box.innerHTML = String(h`<small>Hora</small><div class="phr">${Array.from({ length: 24 }, (_, i) => pad((i + 6) % 24)).map(x => h`<button type="button" data-p="hh|${x}" class="${x === H && 'on'}" aria-pressed="${x === H}">${+x}</button>`)}</div><small>Minutos</small><div class="phr">${Array.from({ length: 12 }, (_, i) => pad(i * 5)).map(x => h`<button type="button" data-p="mm|${x}" class="${x === M && 'on'}" aria-pressed="${x === M}">${x}</button>`)}</div>${none && h`<button type="button" class="pno" data-p="set|">Quitar hora</button>`}`); }
  else { const O = [...el.options], cat = O.filter(o => CAT_ICO[o.text]).length > 3; box.classList.toggle('cat', cat); box.innerHTML = String(h`${O.map((o, i) => h`<button type="button" data-p="opt|${i}" class="${o.selected && 'on'}" aria-pressed="${o.selected}">${cat && h`<span class="ric s" style="--tc:${o.value ? hue(o.text) : '#6b7280'}">${ico(CAT_ICO[o.text] || (o.value ? 'star' : 'x'))}</span>`}<b>${o.text}</b>${!cat && o.selected && ico('check')}</button>`)}`); }
}
document.addEventListener('click', e => {
  if (!P) return; if (!P.el.isConnected) return shut(); const b = e.target.closest('[data-p]'); if (!b) { if (!e.target.closest('.pkp')) shut(); return; } e.preventDefault(); e.stopPropagation(); const [a, x] = b.dataset.p.split('|');
  if (a === 'go') { P.m = ym(addMonths(P.m + '-01', +x)); draw(); } else if (a === 'yr') { P.yr = !P.yr; draw(); } else if (a === 'mo') { P.m = x; P.yr = false; draw(); } else if (a === 'set') set(x);
  else if (a === 'opt') set(P.el.options[+x].value); else if (a === 'hh') { set(`${x}:${P.el.value ? P.el.value.slice(3) : '00'}`, true); if (P) draw(); } else if (a === 'mm') set(`${P.el.value ? P.el.value.slice(0, 2) : '12'}:${x}`);
}, true);
document.addEventListener('sheetclosed', shut);
/** Viste lo que haya y lo que vaya apareciendo. */
export function dressUp() { dressAll(document); new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1) dressAll(n); }).observe(document.body, { childList: true, subtree: true }); }
