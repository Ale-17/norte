// La tabla de alimentos a lo ancho, los límites a la IA y la corrección con la etiqueta.
import * as F from '../app/js/food.js';
import { foods } from '../app/js/dish.js';
export function run(eq) {
  const one = t => F.estimate(t).items[0], names = t => F.estimate(t).items.map(i => i.n), per = t => Math.round(one(t).kcal / one(t).g * 100);
  const L = 'cachopo,rabo de toro,carrilleras,lechazo,hornazo,lacón,codillo,escalope,milanesa,marmitako,navajas,berberechos,mejillones en escabeche,sashimi,maki,naan,focaccia,quiche,oreo,digestive,corn flakes,brie,camembert,emmental,babybel,quesitos,cuajada,caqui,chirimoya,tabulé,vinagreta,heura,kinder bueno,ferrero rocher,huesito,magnum,cornete,cookie,coulant,torrija,panettone,kikos,mojito,sidra,carajillo,tequila,ron cola,shawarma,calzone,mcnuggets,chili con carne,pollo teriyaki,pollo tikka masala,encurtidos,granizado'.split(',');
  eq('comida: reconoce los platos habituales', L.filter(t => F.estimate(t).unknown.length || F.estimate(t).items.length !== 1), []); eq('comida: y todos tienen dibujo', L.filter(t => !foods(t, 1).length), []);
  eq('comida: una clara es cerveza salvo con huevo', [names('una clara'), names('2 huevos y una clara'), names('3 claras')], [['clara de cerveza'], ['huevos', 'clara'], ['claras']]);
  eq('comida: el pastel de carne no es un dulce', [one('pastel de carne').tags, one('pastel').tags], [['proteina'], ['azucar']]);
  eq('comida: cantidades con sentido', ['chicle', 'sacarina', 'porción de pizza', 'patatas fritas de bolsa'].map(t => one(t).g), [2, 1, 110, 40]);
  eq('comida: el plato entero antes que su primer ingrediente', [names('arroz con pollo'), names('macarrones con carne y queso').length, per('tarta de manzana') < per('tarta de chocolate')], [['arroz con pollo'], 2, true]);
  const day = (n, kcal, p, c, f, g = 100) => F.readDay({ comidas: [{ momento: 'comida', tags: [], items: [{ n, ud: 1, ug: g, g, kcal, p, c, f }] }] })[0]?.items[0];
  eq('IA: si se aleja de la base, manda la base', [day('Lentejas estofadas de la abuela', 420, 20, 50, 15).kcal, day('Lentejas estofadas de la abuela', 140, 8, 16, 5).kcal], [115, 140]);
  eq('IA: lo que no conoce lo deja como está', [day('Xilofonada', 420, 20, 50, 15).kcal, day('Yogur con nueces', 200, 8, 8, 15).kcal], [420, 200]);
  eq('IA: se marca solo lo que no sale de la tabla', ['lentejas estofadas', 'salsa de bacon', 'salsa', 'salsa de mango', 'xilofonada'].map(F.known), [true, true, true, false, false]);
  eq('IA: «congeladas» o «casero» no cambian el alimento', [day('Salmón fresco', 100, 10, 0, 6).kcal, day('Hummus casero', 100, 3, 8, 6).kcal], [205, 240]);
}
