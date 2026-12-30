// El plato dibujado.
import { foods, foodPic, DRAW } from '../app/js/dish.js';
import { MENU } from '../app/js/food.js';

export function run(eq) {
  eq('plato: tres alimentos en su orden', foods('2 huevos, tostada integral y café con leche'), ['huevo', 'tostada', 'cafe con leche']);
  eq('plato: la palabra más larga manda', [foods('Leche de almendras'), foods('Tortilla de patatas'), foods('Zumo de naranja'), foods('Tarta de queso')], [['leche'], ['tortilla'], ['zumo'], ['tarta']]);
  eq('plato: los aliños van al final', foods('Aceite de oliva, tomate, pan y salmón'), ['tomate', 'pan', 'salmon']);
  eq('plato: palabras parecidas no cuentan', foods('Panel de tecnología con ajos y colegas'), []);
  eq('plato: sin reconocer salen los cubiertos', [String(foodPic('Cosa rara')).includes('class="pk"'), String(foodPic('')).includes('class="pk"'), String(foodPic('Pizza')).includes('class="pk"')], [true, true, false]);
  eq('plato: no copia el texto en el dibujo', String(foodPic('<img src=x> arroz')).includes('<img'), false);
  eq('plato: todos los dibujos son válidos', Object.entries(DRAW).filter(([, f]) => /undefined|NaN/.test(f()) || new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${f()}</svg>`, 'image/svg+xml').querySelector('parsererror')).map(x => x[0]), []);
  eq('plato: todas las ideas tienen dibujo', Object.values(MENU).flat().map(x => Array.isArray(x) ? x[0] : x.text || x).filter(t => typeof t === 'string' && !foods(t).length), []);
}
