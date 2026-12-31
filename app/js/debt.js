// Deuda de sueño de WHOOP. La luna se va llenando según se salda.
import { h, ico, Safe, addDays, longDate, shortDate, relDate, cap, today } from './util.js';
import { act, $$, sheet, lineChart } from './ui.js';
import { db, sec } from './core.js';

const N = 7, DOW = ['D', 'L', 'M', 'X', 'J', 'V', 'S'], FULL = 2.5;
/** Horas en texto: «4 h 20 min», «35 min». */
export const hm = v => { const m = Math.round(Math.abs(v) * 60), H = Math.floor(m / 60), r = m % 60; return [H && `${H} h`, (r || !H) && `${r} min`].filter(Boolean).join(' '); };
/** Lo que dice WHOOP de la última noche puntuada, de hoy, de ayer o de anteayer. Aquí no se calcula ninguna deuda. */
export function debtOf(daily, ref) {
  const M = new Map(daily.map(d => [d.id, d])), has = d => M.get(d)?.nDebt != null, at = [0, -1, -2].map(n => addDays(ref, n)).find(has); if (!at) return null;
  const x = M.get(at), debt = Math.max(0, x.nDebt), y = addDays(at, -1), L = Array.from({ length: N }, (_, i) => addDays(at, i + 1 - N)).map(d => { const n = M.get(d), on = n?.sleep > 0 && n.need > 0; return { d, sleep: on ? n.sleep : null, need: on ? n.need : null, gap: on ? n.need - n.sleep : null }; });
  return { at, x, debt, L, diff: has(y) ? debt - Math.max(0, M.get(y).nDebt) : null, past: Array.from({ length: 28 }, (_, i) => addDays(at, i - 27)).filter(has).map(d => ({ x: d, y: Math.max(0, M.get(d).nDebt) * 60 })), lvl: debt < .25 ? 0 : debt < .75 ? 1 : debt < 1.5 ? 2 : 3 };
}
export const WORD = ['Al día', 'Ligera', 'Alta', 'Muy alta'];

/* ---------- Dibujo ---------- */
/** Luna llena sin deuda y cada vez más fina con ella. Nunca desaparece del todo. */
function moon(debt) {
  const p = Math.max(.07, 1 - Math.min(1, debt / FULL)), r = 40, k = r * Math.abs(1 - 2 * p), lit = p >= .995 ? `<circle cx="60" cy="60" r="${r}"/>` : `<path d="M60 20A${r} ${r} 0 0 1 60 100A${k.toFixed(1)} ${r} 0 0 ${p < .5 ? 0 : 1} 60 20Z"/>`;
  return `<svg class="mon" viewBox="0 0 120 120" aria-hidden="true"><circle class="glo" cx="60" cy="60" r="${(46 + 12 * p).toFixed(1)}"/><circle class="glo" cx="60" cy="60" r="46"/><circle class="drk" cx="60" cy="60" r="${r}"/><g class="lit" transform="rotate(-18 60 60)">${lit}</g></svg>`;
}
const STARS = [[24, 30, 1.1], [92, 18, 1.5], [150, 40, 1], [196, 16, 1.2], [236, 62, 1], [342, 24, 1.3], [348, 92, 1], [178, 78, .9], [120, 66, 1.1], [222, 34, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const sky = debt => new Safe(`<svg class="nsk" viewBox="0 0 360 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g class="str">${STARS}</g><path class="h1" d="M0 124L52 98l34 18 48-36 46 40 44-22 52 30 44-26 40 22V160H0z"/><path class="h2" d="M0 142c50-14 92-12 142-3s100 10 146-2c28-7 50-8 72-5V160H0z"/></svg>${moon(debt)}`);
const move = x => x.diff == null || Math.abs(x.diff) < 1 / 12 ? '' : h`<em>${ico(x.diff > 0 ? 'up' : 'down')}${hm(x.diff)}</em>`;
const big = v => new Safe(hm(v).replace(/ (h|min)/g, '<i> $1</i>'));

export function debtCard(daily, ref) {
  const x = debtOf(daily, ref); if (!x) return '';
  return h`<button class="dbt" data-a="debt" aria-label="Deuda de sueño: ${x.debt ? hm(x.debt) : 'ninguna'}">${sky(x.debt)}<small>${ico('moon')}Deuda de sueño</small><strong>${x.debt ? big(x.debt) : 'Sin deuda'}</strong><span>${WORD[x.lvl]}${move(x)}</span></button>`;
}

/* ---------- Ficha ---------- */
const say = x => x.sleep == null ? h`<b>${cap(relDate(x.d))}</b><span>Sin dato</span>` : h`<b>${cap(relDate(x.d))}</b><span>${hm(x.sleep)} de ${hm(x.need)}</span><em>${Math.abs(x.gap) < 1 / 120 ? 'Justo' : `${x.gap > 0 ? '−' : '+'}${hm(x.gap)}`}</em>`;
let cur = null;
act.debt = () => {
  const x = debtOf(db().daily, today()); if (!x) return; cur = x; const n = x.x, top = Math.max(...x.L.map(v => Math.max(v.sleep || 0, v.need || 0)), 8), pc = v => (v / top * 100).toFixed(1), last = x.L.at(-1);
  const P = [['a', 'De base', n.nBase], ['c', 'Por el esfuerzo', n.nLoad], ['b', 'Por la deuda', n.nDebt]].filter(p => p[2] > 1 / 120), all = P.reduce((t, p) => t + p[2], 0);
  sheet('Deuda de sueño', h`<div class="dbt open">${sky(x.debt)}<strong>${x.debt ? big(x.debt) : 'Sin deuda'}</strong><span>${WORD[x.lvl]}${move(x)}</span></div>
    ${n.nBase > 0 && sec('Lo que necesitabas', h`<div class="ngt"><div class="ndb" aria-hidden="true">${P.map(([c, , v]) => h`<i class="${c}" style="flex:${(v / all).toFixed(3)}"></i>`)}</div><dl class="ndl">${P.map(([c, t, v]) => h`<div><dt><i class="${c}"></i>${t}</dt><dd>${hm(v)}</dd></div>`)}${n.nNap < -1 / 120 && h`<div><dt><i class="z"></i>Siestas</dt><dd>−${hm(n.nNap)}</dd></div>`}${n.need > 0 && h`<div class="tt"><dt>Total</dt><dd>${hm(n.need)}</dd></div>`}${n.sleep > 0 && h`<div class="tt"><dt>Dormiste</dt><dd>${hm(n.sleep)}</dd></div>`}</dl></div>`, h`<b>${cap(relDate(x.at))}</b>`)}
    ${x.L.filter(v => v.sleep != null).length > 1 && sec('Siete noches', h`<div class="ngt"><div class="ngl"><span class="a">Dormido</span><span class="b">Te faltó</span></div><div class="ngb" role="group" aria-label="Sueño de las últimas siete noches">${x.L.map((v, i) => h`<button data-a="debtn" data-x="${i}" aria-pressed="${i === N - 1}" aria-label="${longDate(v.d)}: ${v.sleep == null ? 'sin dato' : `${hm(v.sleep)} de ${hm(v.need)}`}"><span>${v.sleep != null && h`${v.gap > .02 && h`<i class="b" style="height:${pc(v.gap)}%"></i>`}<i class="a" style="height:${pc(v.sleep)}%"></i>`}</span><small>${DOW[new Date(v.d + 'T12:00').getDay()]}</small></button>`)}</div><p class="ngs" role="status">${say(last)}</p></div>`)}
    ${x.past.length >= 5 && sec('Tu deuda, noche a noche', lineChart({ pts: x.past, fmt: v => hm(Math.max(0, Math.round(v)) / 60), fx: shortDate, label: 'Deuda de sueño de las últimas cuatro semanas' }))}`, { sec: 'whoop' });
};
act.debtn = (i, b) => { $$('[data-a=debtn]', b.parentNode).forEach(e => e.setAttribute('aria-pressed', e === b)); b.closest('.ngt').querySelector('.ngs').innerHTML = String(say(cur.L[+i])); };
