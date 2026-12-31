// Los pasos en el inicio: un camino por la montaña que se va recorriendo hasta la bandera de los diez mil.
import { h, ico, Safe, num, addDays, sum } from './util.js';

export const GOAL = 10000;
/** Qué se enseña: hoy si ya hay pasos y, si no, ayer. Sin ninguno de los dos, nada. */
export function stepsOf(daily, ref) {
  const M = new Map(daily.map(d => [d.id, d.steps])), get = d => M.get(d) > 0 ? M.get(d) : null, t = get(ref), y = get(addDays(ref, -1)), n = t ?? y; if (n == null) return null;
  const L = Array.from({ length: 7 }, (_, i) => get(addDays(ref, -1 - i))).filter(v => v != null);
  return { n, day: t != null ? 'hoy' : 'ayer', p: Math.min(1, n / GOAL), mean: L.length >= 3 ? sum(L, v => v) / L.length : null };
}
const X0 = 14, X1 = 334, N = 72, Y = x => 92 - (x - X0) * .105 - 9 * Math.sin(x / 27) - 5 * Math.sin(x / 13 + 1), PTS = Array.from({ length: N + 1 }, (_, i) => { const x = X0 + (X1 - X0) * i / N; return [x, Y(x)]; });
const cum = PTS.reduce((A, p, i) => { A.push(i ? A[i - 1] + Math.hypot(p[0] - PTS[i - 1][0], p[1] - PTS[i - 1][1]) : 0); return A; }, []), D = PTS.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
/** Punto del camino a una fracción de su longitud. */
export function along(p) { const t = Math.max(0, Math.min(1, p)) * cum[N], i = Math.max(1, cum.findIndex(v => v >= t)), f = (t - cum[i - 1]) / (cum[i] - cum[i - 1]), [a, b] = [PTS[i - 1], PTS[i]]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
const trail = p => {
  const [x, y] = along(p), [fx, fy] = along(1), [sx, sy] = PTS[0], done = p >= 1;
  return new Safe(`<svg class="trl" viewBox="0 0 360 120" aria-hidden="true"><path class="far" d="M0 78L46 44l30 22 44-40 52 46 40-26 46 30 48-44 54 40V120H0z"/><path class="gnd" d="M0 ${(sy + 4).toFixed(1)}L${D.slice(1)}L360 ${(fy - 3).toFixed(1)}V120H0z"/><path class="way" d="${D}"/><path class="hot" pathLength="100" d="${D}" style="--p:${(p * 100).toFixed(1)}"/><g class="flg ${done ? 'on' : ''}" transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)})"><path class="pole" d="M0 0V-25"/><path class="cloth" d="M0-25l15 5-15 6z"/></g>${done ? '' : `<circle class="hal" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10"/>`}<circle class="me" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.500"/></svg>`);
};
export function stepsCard(daily, ref) {
  const x = stepsOf(daily, ref); if (!x) return '';
  return h`<button class="stpc ${x.p >= 1 && 'full'}" data-a="metric" data-x="steps" aria-label="${num(x.n, 0)} pasos ${x.day}, de ${num(GOAL, 0)}"><span class="stph"><small>${ico('run')}Pasos${x.day === 'ayer' && ' de ayer'}</small>${x.mean != null && h`<em>Media ${num(Math.round(x.mean / 10) * 10, 0)}</em>`}</span><strong>${num(x.n, 0)}</strong>${trail(x.p)}</button>`;
}
