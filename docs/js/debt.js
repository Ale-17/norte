// Deuda de sueño: lo que falta por dormir de las últimas siete noches. La luna se va llenando según se salda.
import { h, ico, Safe, addDays, longDate, shortDate, relDate, cap, plural, today } from './util.js';
import { act, $$, sheet, lineChart, tag } from './ui.js';
import { db, sec } from './core.js';

const N = 7, DOW = ['D', 'L', 'M', 'X', 'J', 'V', 'S'], FULL = 10;
/** Horas en texto: «4 h 20 min», «35 min». */
export const hm = v => { const m = Math.round(Math.abs(v) * 60), H = Math.floor(m / 60), r = m % 60; return [H && `${H} h`, (r || !H) && `${r} min`].filter(Boolean).join(' '); };
/** Lo que pide el cuerpo sin contar la deuda. WHOOP la mete dentro de `need`, así que sumarla otra vez la contaría dos veces. */
function needs(daily) { const V = daily.map(d => d.base).filter(v => v > 0).sort((a, b) => a - b), mid = V.length ? V[V.length >> 1] : 8; return { mid, of: d => d?.base > 0 ? d.base : mid }; }
/** Noches hasta `d`. Dormir de más salda deuda, pero no se ahorra. Una noche sin dato no suma ni resta. */
function run(M, R, d) {
  let t = 0; const L = Array.from({ length: N }, (_, i) => { const id = addDays(d, i + 1 - N), x = M.get(id), on = x?.sleep > 0, need = R.of(x), gap = on ? need - x.sleep : null; if (on) t = Math.max(0, t + gap); return { d: id, sleep: on ? x.sleep : null, need: on ? need : null, gap, t }; });
  return { L, t, n: L.filter(x => x.sleep != null).length };
}
/** Noches que tarda en saldarse durmiendo una hora de más. Las noches viejas van saliendo de la cuenta. */
function payoff(L) { let G = L.map(x => x.gap || 0), n = 0; while (n < N && G.reduce((t, g) => Math.max(0, t + g), 0) >= 1 / 12) { G = [...G.slice(1), -1]; n++; } return n; }
/** Deuda a día de hoy o, si aún no hay noche de hoy, de ayer. Con menos de tres noches no se calcula. */
export function debtOf(daily, ref) {
  const M = new Map(daily.map(d => [d.id, d])), R = needs(daily.filter(d => d.id <= ref)), at = [ref, addDays(ref, -1)].find(d => M.get(d)?.sleep > 0); if (!at) return null;
  const X = run(M, R, at); if (X.n < 3) return null; const Y = run(M, R, addDays(at, -1)), debt = X.t < 1 / 12 ? 0 : X.t, extra = Math.min(1, debt);
  const past = Array.from({ length: 28 }, (_, i) => addDays(at, i - 27)).map(d => ({ x: d, r: run(M, R, d) })).filter(p => p.r.n >= 3 && M.get(p.x)?.sleep > 0).map(p => ({ x: p.x, y: p.r.t }));
  return { at, debt, L: X.L, n: X.n, diff: Y.n >= 3 ? X.t - Y.t : null, tonight: R.mid + extra, nights: payoff(X.L), past, lvl: debt < 1.5 ? 0 : debt < 4 ? 1 : debt < 8 ? 2 : 3 };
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
  return h`<button class="dbt" data-a="debt" aria-label="Deuda de sueño: ${x.debt ? hm(x.debt) : 'ninguna'}">${sky(x.debt)}<small>${ico('moon')}Deuda de sueño</small><strong>${x.debt ? big(x.debt) : 'Sin deuda'}</strong><span>${WORD[x.lvl]}${move(x)}${tag('est')}</span></button>`;
}

/* ---------- Ficha ---------- */
const say = x => x.sleep == null ? h`<b>${cap(relDate(x.d))}</b><span>Sin dato</span>` : h`<b>${cap(relDate(x.d))}</b><span>${hm(x.sleep)} de ${hm(x.need)}</span><em>${Math.abs(x.gap) < 1 / 120 ? 'Justo' : `${x.gap > 0 ? '−' : '+'}${hm(x.gap)}`}</em>`;
let cur = null;
act.debt = () => {
  const x = debtOf(db().daily, today()); if (!x) return; cur = x; const top = Math.max(...x.L.map(n => Math.max(n.sleep || 0, n.need || 0)), 8), pc = v => (v / top * 100).toFixed(1);
  sheet('Deuda de sueño', h`<div class="dbt open">${sky(x.debt)}<strong>${x.debt ? big(x.debt) : 'Sin deuda'}</strong><span>${WORD[x.lvl]}${move(x)}</span></div>
    <div class="stats dbs"><div><small>Esta noche</small><b>${hm(x.tonight)}</b></div><div><small>Saldada en</small><b>${x.nights ? plural(x.nights, 'noche', 'noches') : 'Al día'}</b></div></div>
    ${sec('Siete noches', h`<div class="ngt"><div class="ngl"><span class="a">Dormido</span><span class="b">Te faltó</span></div><div class="ngb" role="group" aria-label="Sueño de las últimas siete noches">${x.L.map((n, i) => h`<button data-a="debtn" data-x="${i}" aria-pressed="${i === N - 1}" aria-label="${longDate(n.d)}: ${n.sleep == null ? 'sin dato' : `${hm(n.sleep)} de ${hm(n.need)}`}"><span>${n.sleep != null && h`${n.gap > .02 && h`<i class="b" style="height:${pc(n.gap)}%"></i>`}<i class="a" style="height:${pc(n.sleep)}%"></i>`}</span><small>${DOW[new Date(n.d + 'T12:00').getDay()]}</small></button>`)}</div><p class="ngs" role="status">${say(x.L.at(-1))}</p></div>`, tag('est'))}
    ${x.past.length >= 8 && sec('Cuatro semanas', lineChart({ pts: x.past, fmt: v => `${Math.max(0, Math.round(v))} h`, fx: shortDate, label: 'Deuda de sueño de las últimas cuatro semanas' }))}`, { sec: 'whoop' });
};
act.debtn = (i, b) => { $$('[data-a=debtn]', b.parentNode).forEach(e => e.setAttribute('aria-pressed', e === b)); b.closest('.ngt').querySelector('.ngs').innerHTML = String(say(cur.L[+i])); };
