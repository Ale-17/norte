// Lo que rodea a la pantalla: la barra que aparece arriba al bajar, el color de la barra del sistema y la pestaña que se desliza.
import { h, Safe, ico } from './util.js';
import { $, $$ } from './ui.js';

const bar = document.createElement('div'); bar.id = 'bar'; bar.inert = true; document.body.insertBefore(bar, $('#nav'));
let top = null, edge = 0, base = '', wash = '', up = false;
const send = c => { if (c && window.claude?.tint) window.claude.tint(c); };
/** El color de la barra del sistema es siempre el de lo que tiene justo debajo; con una hoja abierta se apaga con el resto. */
const dim = c => { const m = /^#([\da-f]{6})$/i.exec(c), v = m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number); return v.length < 3 ? c : `rgb(${v.map((x, i) => Math.round(x * .4 + [8, 11, 14][i] * .6)).join(',')})`; };
function tone() { const c = up ? wash : base; send(document.body.classList.contains('lock') && c ? dim(c) : c); }
function watch() { const on = !!top && scrollY > edge; if (on === up) return; up = on; bar.classList.toggle('on', on); bar.inert = !on; tone(); }
/** Tras pintar una pantalla: `c` es el color de arriba del todo. */
export function dress(c) {
  base = c; wash = getComputedStyle(document.body).backgroundColor; top = $('#view .top'); const t = top && $('h1', top), name = !top ? '' : t?.textContent || (document.body.dataset.v === 'hoy' ? 'Hoy' : '');
  if (!name) top = null; else {
    const B = $$('button.ib,a.ib', top), back = B.find(b => b.dataset.a === 'back'), lead = document.body.dataset.v === 'hoy' ? B.filter(b => !b.closest('.top')?.firstElementChild?.isSameNode(b)) : B.filter(b => b !== back);
    const s = String(h`<div>${back && new Safe(back.outerHTML)}<b>${name}</b>${lead.map(b => new Safe(b.outerHTML.replace(/ id="[^"]*"/, '')))}</div>`); if (bar.dataset.k !== s) { bar.innerHTML = s; bar.dataset.k = s; }
    edge = Math.max(24, top.offsetHeight - 8);
  }
  up = !top || scrollY <= edge; watch(); tone();
}
addEventListener('scroll', watch, { passive: true });
new MutationObserver(tone).observe(document.body, { attributes: true, attributeFilter: ['class'] });
bar.addEventListener('click', e => { if (!e.target.closest('button,a')) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
/** La barra de pestañas se pinta una vez; después solo se desliza la marca. */
export function dock(T, tab) {
  const n = $('#nav'); if (!$('.dk', n)) n.innerHTML = String(h`<div class="dk"><i class="dki"></i>${T.map(t => h`<a href="#${t[0]}" data-k="${t[0]}">${ico(t[2])}${t[1]}</a>`)}</div><button class="cap" data-a="capture" aria-label="Apuntar">${ico('plus')}</button>`);
  const i = T.findIndex(t => t[0] === tab), d = $('.dk', n), m = $('.dki', d); $$('a', d).forEach((a, k) => k === i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (i < 0) return m.classList.remove('on'); if (!m.classList.contains('on')) { m.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { m.style.transition = ''; })); } m.style.setProperty('--i', i); m.classList.add('on');
}
