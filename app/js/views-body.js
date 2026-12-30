// El mapa del cuerpo: qué has trabajado, cuánto y qué llevas tiempo sin tocar.
import { h, ico, today, addDays, diffDays, plural, num, cap, relDate } from './util.js';
import { body, figure, missing, PARTS } from './body.js';
import { act, sheet, row } from './ui.js';
import { db, sec } from './core.js';
import { rerender } from './views-main.js';

const joinS = a => a.filter(Boolean).join(' · ');
let days = 7, sel = '', last = null;
act.mdays = n => { days = +n; rerender(); };
const line = x => x.d ? joinS([plural(x.d, 'serie', 'series'), x.s > 0 && `${num(x.s, 0)} de apoyo`]) : x.s ? `${num(x.s, 0)} de apoyo` : x.run ? joinS([plural(x.run, 'carrera', 'carreras'), x.km > 0 && `${num(x.km)} km`]) : x.last ? `Última vez, ${relDate(x.last)}` : 'Sin registrar';
const info = B => { const L = Object.values(B.by), x = B.by[sel] || [...L].sort((a, b) => b.v - a.v)[0]; return h`<button class="mbi" data-a="mex" data-x="${x.k}"><i class="l${x.lv}"></i><span><b>${PARTS[x.k]}</b><small>${line(x)}</small></span>${ico('next')}</button>`; };
/** Tarjeta con las dos figuras. `o.fix` = [desde, hasta] sin botones de periodo. */
export function bodyCard(W, o = {}) {
  const ref = today(), [a, b] = o.fix || [addDays(ref, 1 - days), ref], B = body(W, a, b); last = { W, a, b }; const some = Object.values(B.by).some(x => x.lv); if (!some && (o.fix || !Object.values(B.by).some(x => x.last))) return '';
  const M = o.fix ? [] : missing(B, a).slice(0, 3);
  return sec(o.title || 'Tu cuerpo', h`<div class="mbody" data-f="entrenos"><div class="mbf ${!sel && 'lit'}">${figure(B, B.by[sel]?.k)}</div><div class="mbl" aria-hidden="true"><span>Menos</span>${[0, 1, 2, 3].map(i => h`<i class="l${i}"></i>`)}<span>Más</span></div>${some && info(B)}${M.length > 0 && h`<div class="mbm"><small>Te falta</small>${M.map(x => h`<button data-a="mex" data-x="${x.k}">${PARTS[x.k]}<em>${diffDays(x.last, ref)} días</em></button>`)}</div>`}${B.bare > 0 && h`<p>${plural(B.bare, 'entreno de fuerza', 'entrenos de fuerza')} sin ejercicios apuntados</p>`}</div>`,
    !o.fix && h`<span class="mbt" role="radiogroup" aria-label="Periodo">${[[7, '7 días'], [28, '4 semanas']].map(([n, t]) => h`<button data-a="mdays" data-x="${n}" role="radio" aria-checked="${days === n}">${t}</button>`)}</span>`);
}
act.mus = k => { if (sel === k) return act.mex(k); sel = k; navigator.vibrate?.(8); rerender(); };
act.mex = k => {
  const { W, a, b } = last || { W: db().workouts, a: addDays(today(), -6), b: today() }, x = body(W, a, b).by[k]; sel = k;
  const e = b > today() ? today() : b, K = Array.from({ length: 8 }, (_, i) => addDays(e, -7 * (7 - i))).map(d => ({ d, n: body(db().workouts, addDays(d, -6), d).by[k].d })), mx = Math.max(...K.map(w => w.n), 1);
  sheet(PARTS[k], h`<div class="mxh"><b>${x.d}</b><div><strong>${x.d === 1 ? 'serie' : 'series'}</strong><small>${joinS([x.s > 0 && `${num(x.s, 0)} de apoyo`, x.run && plural(x.run, 'carrera', 'carreras'), x.last && cap(relDate(x.last))]) || 'Sin registrar'}</small></div></div>${K.some(w => w.n) && h`<div class="mxb" role="img" aria-label="Series por semana, ocho semanas: ${K.map(w => w.n).join(', ')}">${K.map((w, i) => h`<span class="${i === 7 && 'now'}"><b>${w.n || ''}</b><i style="height:${w.n ? Math.max(6, w.n / mx * 88).toFixed(0) : 3}px" class="${!w.n && 'nil'}"></i><small>${w.d === today() ? 'Hoy' : `${+w.d.slice(8)}/${+w.d.slice(5, 7)}`}</small></span>`)}</div>`}${x.ex.length > 0 && h`<div class="rows">${x.ex.map(([n, s]) => row({ col: 1, a: 'exo', x: n, icon: 'gym', title: cap(n), right: h`<strong>${plural(s, 'serie', 'series')}</strong>` }))}</div>`}`, { sec: 'entrenos' });
};
