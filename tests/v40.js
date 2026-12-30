// Comida: sugerencias al escribir, «lo mismo que ayer» e ideas variadas. Datos ficticios.
import * as F from '../app/js/food.js';
export function run(eq) {
  const c = t => F.complete(t).map(x => x.n), D = '2026-12-30', it = { n: 'paella', g: 300, kcal: 465, p: 20, c: 50, f: 10 }, M = [{ date: '2026-12-29', type: 'cena', items: [it] }, { date: '2026-12-28', type: 'cena', items: [{ ...it, n: 'pizza' }] }];
  eq('sugerir: lo corriente primero', [c('lente')[0], c('esp')[0], c('pan')[0], c('caf')[0], c('una hambur')[0]], ['lentejas', 'espaguetis', 'pan integral', 'café', 'hamburguesa']);
  eq('sugerir: conserva lo ya escrito', F.complete('2 huevos y lentejas con ch')[0], { n: 'lentejas con chorizo', text: '2 huevos y lentejas con chorizo' });
  eq('sugerir: nada con poco texto o al acabar palabra', [c(''), c('y'), c('ca'), c('pan '), c('pan,'), c('99')], [[], [], [], [], [], []]);
  eq('sugerir: no ofrece lo que ya está escrito', c('lentejas').includes('lentejas'), false);
  const r = (t, d = D) => F.splitDay(t).map(m => F.again(m, M, d)).map(m => [m.type, m.items.map(i => i.n), m.unknown]);
  eq('repetir: lo mismo que ayer', [r('cena: lo mismo que ayer y una pera'), r('Cena: lo de ayer'), r('cena: igual que anteayer')], [[['cena', ['pera', 'paella'], []]], [['cena', ['paella'], []]], [['cena', ['pizza'], []]]]);
  eq('repetir: sin nada ese día, queda por contar', r('comida: lo mismo que ayer'), [['comida', [], ['lo mismo que ayer']]]);
  eq('repetir: ayer a secas no copia', r('cena: ayer paella')[0][1], ['paella']);
  const P = [0, 1, 2].map(p => F.ideas('cena', { kcal: 900, prot: 60 }, 'ganar', [], 4, p).map(x => x.text)); eq('ideas: tandas distintas y sin repetir', [P.flat().length, new Set(P.flat()).size, P.every(L => new Set(L.map(t => t.replace(/^[\d\s]*(?:g de )?/, '').split(/[ ,]/)[0])).size === L.length)], [12, 12, true]);
  eq('ideas: al acabar vuelve a empezar', F.ideas('cena', { kcal: 900, prot: 60 }, 'ganar', [], 4, 400).length > 0, true);
  const t0 = performance.now(); for (let i = 0; i < 20; i++) c('Desayuno: cafe con leche. Comida: lentejas con ch'); eq('sugerir: rápido', (performance.now() - t0) / 20 < 40, true);
}
