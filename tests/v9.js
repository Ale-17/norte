// Objetivo de comida, ideas, alimentos nuevos y gasto real de las suscripciones en cada mes. Datos ficticios.
import * as F from '../app/js/food.js';
import * as M from '../app/js/money.js';
import { analyse } from '../app/js/balance.js';

export function run(eq) {
  const me = { bSex: 'h', bKg: 80, bCm: 180, bYear: 1990 }, D = { meals: [], workouts: [], daily: [], sessions: [] }, at = st => analyse(D, st, '2027-01-10', { date: '2027-01-10', min: 600 }).target, base = at({ ...me, bAim: 'mantener' });
  eq('objetivo: ganar sube, perder baja y rendir mantiene', [at({ ...me, bAim: 'ganar' }) > base, at({ ...me, bAim: 'definir' }) < base, at({ ...me, bAim: 'rendir' }) === base], [true, true, true]);
  eq('objetivo: las cifras a mano mandan solo si se fijan', [at({ ...me, bAim: 'ganar', kcalGoal: 3000, gFix: true }), at({ ...me, bAim: 'mantener', kcalGoal: 3000 }) === base], [3000, true]);
  eq('objetivo: el reparto suma las calorías', Object.keys(F.AIMS).every(a => { const m = F.macros(2500, 145, 80, a); return Math.abs(m.prot * 4 + m.carb * 4 + m.fat * 9 - 2500) <= 25 && m.fat >= 60; }), true); eq('objetivo: sin cifras no hay reparto', F.macros(null, 145, 80, 'ganar'), null);
  const all = Object.values(F.MENU).flat().map(t => [t, F.estimate(t)]); eq('ideas: todo se reconoce', all.filter(([, e]) => e.unknown.length || !e.items.length).map(x => x[0]), []);
  const I = F.ideas('cena', { kcal: 700, prot: 50 }, 'ganar'); eq('ideas: tres, sin pasarse de lo que queda', [I.length, I.every(x => x.kcal <= 805)], [3, true]); eq('ideas: no repite lo de hoy', F.ideas('cena', { kcal: 700, prot: 50 }, 'ganar', [I[0].text]).some(x => x.text === I[0].text), false); eq('ideas: nada si ya está cubierto', F.ideas('cena', { kcal: 90, prot: 0 }, 'ganar'), []);
  eq('alimentos: nuevos y los de siempre', ['conejo', 'lenguado', 'edamame', '30 g de pistachos', 'albóndigas en salsa', 'huevos revueltos', 'café con leche condensada', 'tinto de verano'].map(t => F.estimate(t).items[0]?.kcal > 0 && !F.estimate(t).unknown.length), Array(8).fill(true)); eq('alimentos: con tilde', F.estimate('melocotón').items[0].n, 'melocotón');
  const sub = o => ({ id: o.title, amount: 10, every: 'monthly', cat: 'Suscripciones', ...o }), S = { subs: [sub({ title: 'A', next: '2027-01-05', anchor: 5 }), sub({ title: 'B', amount: 120, every: 'yearly', next: '2027-03-20', anchor: 20 }), sub({ title: 'C', off: true, next: '2027-01-06' }), sub({ title: 'D' })], tx: [{ id: 't', type: 'gasto', amount: 9, sub: 'A', title: 'A', date: '2026-12-05' }, { id: 'u', type: 'gasto', amount: 50, title: 'Otro', date: '2026-12-06' }] }, tot = m => M.subMonth(S, m).reduce((a, x) => a + x.amount, 0);
  eq('suscripciones: la anual cuenta entera en su mes', ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2028-03'].map(tot), [9, 10, 10, 130, 10, 130]);
  eq('suscripciones: lo pagado y lo que falta', [M.subMonth(S, '2026-12').map(x => x.done), M.subMonth(S, '2027-01').map(x => x.done)], [[true], [false]]);
}
