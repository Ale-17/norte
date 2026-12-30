// Salsas y complementos: ni kétchup para todo, ni el ingrediente en vez de la salsa.
import * as F from '../app/js/food.js';
import { foods, foodPic } from '../app/js/dish.js';
export function run(eq) {
  const per = t => { const i = F.estimate(t).items[0]; return i && Math.round(i.kcal / i.g * 100); }, near = (t, a, b) => per(t) >= a && per(t) <= b;
  eq('salsas: la de bacon es salsa, no bacon ni kétchup', [near('salsa de bacon', 400, 500), near('salsa bacon ahumado', 400, 500), F.estimate('salsa de bacon').items[0].g], [true, true, 20]);
  eq('salsas: la cheddar', ['salsa cheddar', 'salsa de cheddar', 'salsa de queso cheddar', 'salsa de queso'].map(t => near(t, 210, 350)), [true, true, true, true]);
  eq('salsas: «bacon y cheddar» es una sola', F.estimate('hamburguesa con salsa de bacon y cheddar').items.map(i => i.n), ['hamburguesa', 'salsa de bacon y cheddar']);
  eq('salsas: las de siempre siguen igual', ['salsa de tomate', 'salsa de soja', 'salsa barbacoa', 'carne en salsa'].map(per), [80, 60, 170, 125]);
  eq('salsas: cuentan como ultraprocesado, no como proteína', ['salsa de bacon', 'salsa cheddar'].map(t => F.estimate(t).items[0].tags), [['ultra'], ['ultra']]);
  const ai = (n, kcal = 24) => ({ n, ud: 1, ug: 20, g: 20, kcal, p: .2, c: 5, f: .4 }), day = L => F.readDay({ comidas: [{ momento: 'cena', tags: [], items: L }] });
  eq('IA: la tabla corrige las salsas y no toca las que no conoce', day([ai('Salsa de bacon'), ai('Salsa cheddar'), ai('Salsa de mango')])[0].items.map(i => i.kcal), [90, 55, 24]);
  eq('IA: dos salsas distintas no son la misma', F.refine(day([ai('Salsa de bacon')]), F.splitDay('Cena: 40 g de salsa cheddar, salsa de bacon')).flatMap(m => m.items.map(i => [i.n, i.g])), [['salsa de bacon', 20], ['salsa cheddar', 40]]);
  eq('una loncha o una cucharada', ['loncha de queso', '2 lonchas de queso', 'cucharada de mayonesa', 'rebanada de pan'].map(t => F.estimate(t).items[0].g), [20, 40, 12, 30]);
  eq('cebolla: caramelizada, crujiente y en aros', [per('cebolla'), per('cebolla caramelizada'), per('cebolla crujiente'), per('aros de cebolla')], [40, 140, 570, 330]);
  eq('salsas: cada una con su dibujo', ['salsa de bacon', 'salsa cheddar', 'salsa barbacoa', 'salsa burger', 'salsa roquefort', 'salsa de tomate', 'mayonesa', 'bacon'].map(t => foods(t, 1)[0]), ['salsa bacon', 'salsa queso', 'salsa marron', 'salsa burger', 'salsa azul', 'salsa roja', 'salsa', 'bacon']);
  eq('salsas: dibujos válidos', ['salsa de bacon', 'salsa cheddar', 'salsa burger', 'salsa roquefort', 'salsa barbacoa'].filter(t => /undefined|NaN/.test(String(foodPic(t, '', 1)))), []);
}
