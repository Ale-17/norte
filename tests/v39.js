// El lector de comida: erratas, cantidades escritas de cualquier forma, envases y la receta que da la IA.
import * as F from '../app/js/food.js';
import { TABLE } from '../app/js/foodtable.js';
import worker from '../servidor/worker.js';
export async function run(eq) {
  const g = t => F.estimate(t).items.map(i => [i.n, i.g]), n = t => F.estimate(t).items.map(i => i.n), one = t => F.estimate(t).items[0], none = t => F.estimate(t).unknown;
  eq('tabla: filas completas y posibles', TABLE.split('\n').filter(l => { const v = l.split('|'); if (v.length === 6) v.splice(1, 0, 4 * v[1] + 4 * v[2] + 9 * v[3]); const [w, k, p, c, f, r] = v; return v.length !== 7 || !w || [k, p, c, f, r].some(x => x === '' || !(+x >= 0)) || +p + +c + +f > 101 || +k > 905 || !(+r > 0) || !/^[a-z0-9&*, .]+$/.test(w); }), []);
  eq('erratas', ['hamburgesa', 'macarones', 'brocli', 'espagetis', 'cocretas', 'almondigas', 'platno', 'lentegas', 'garvanzos', 'uevos', 'cerbeza', 'yogurt'].map(t => n(t)[0]), ['hamburguesa', 'macarrones', 'brócoli', 'espaguetis', 'croquetas', 'albóndigas', 'plátano', 'lentejas', 'garbanzos', 'huevos', 'cerveza', 'yogur']);
  eq('erratas: no inventa comida', ['con mis hijos', 'una pizca de sal', 'por la tarde', 'en casa', 'un poco cansado', 'xilofonada'].map(t => F.estimate(t).items.reduce((a, i) => a + i.kcal, 0)), [0, 0, 0, 0, 0, 0]);
  eq('fracciones', ['3/4 de pizza', 'tres cuartos de pizza', 'un cuarto de pizza', 'media pizza', 'tostada y media', 'pizza (media)'].map(t => one(t).g), [225, 225, 75, 150, 68, 150]);
  eq('kilos y litros', ['medio kilo de fresas', 'cuarto de kilo de jamón york', 'kilo y medio de sandía', 'medio litro de leche', '1,5 litros de agua'].map(t => one(t).g), [500, 250, 1500, 500, 1500]);
  eq('envases', ['una botella de vino', 'media botella de vino', 'un tercio de cerveza', 'un quinto', '2 jarras de cerveza', 'lata de cerveza'].map(t => one(t).g), [750, 375, 330, 200, 1000, 330]);
  eq('gramos en cualquier sitio', ['pollo (150g)', '150 g. de arroz', 'arroz 100 gramos en crudo', 'un filete de ternera de 200g', '2x100g pollo', 'dos hamburguesas de 125 g cada una', 'huevos x3', 'una pieza de 90 g de pan', 'filete de 180 g'].concat(n('filete de 180 g')[0] === 'filete' ? [] : ['x']).map(t => one(t).g), [150, 150, 100, 200, 200, 250, 180, 90, 180]);
  eq('crudo pesa distinto que cocido', [one('100 g de arroz crudo').kcal, one('100 g de arroz').kcal, one('100 g de pasta en seco').kcal, one('100 g de pollo crudo').kcal < one('100 g de pollo').kcal, one('100 g de cebolla cruda').kcal], [355, 130, 356, true, 40]);
  eq('sin azúcar', [one('coca cola sin azúcar').kcal < 10, one('coca cola light').kcal < 10, one('mermelada sin azúcar').kcal < one('mermelada').kcal, one('coca cola sin azúcar').tags], [true, true, true, ['ultra']]);
  eq('el menú, plato a plato', [n('de primero lentejas, de segundo pollo y de postre flan'), n('Menú del día: lentejas, merluza y flan'), n('menú Big Mac').length], [['lentejas', 'pollo', 'flan'], ['lentejas', 'merluza', 'flan'], 3]);
  eq('grande y pequeño', [one('un plato grande de lentejas').g, one('un plato pequeño de lentejas').g, one('pizza familiar').g], [390, 210, 510]);
  eq('lo que ya lleva el plato no se cuenta dos veces', [g('sandwich de jamón y queso').length, g('poke de salmón con arroz, aguacate y edamame').slice(1).every(x => x[1] < 60), g('pollo con patatas').length, n('pollo con patatas fritas')], [1, true, 1, ['pollo', 'patatas fritas']]);
  eq('dónde y con quién no es comida', none('comí en un restaurante con mis hijos paella y una caña'), []);
  eq('a repartir: solo tu parte', [one('una pizza entre dos').g, one('2 pizzas entre 4').g, one('media botella de rioja').g, one('una botella de vino a medias').g], [150, 150, 375, 375]);
  eq('piezas grandes', [one('sandía').g < 400, one('media sandía').g, one('sushi unas 10 piezas').g, one('3 huevos revueltos').g, one('un trozo de melón').g < 400], [true, 1500, 280, 180, true]);
  eq('el menú no se suma a sus platos', [n('menú del día, primero ensalada mixta, segundo lomo con patatas, postre natillas').length, n('menú del día'), n('barbacoa: costillas, chorizo y pan').length], [3, ['menú del día'], 3]);
  eq('no comer no es un alimento', F.splitDay('Comida: paella. Cena: no he cenado').flatMap(m => [...m.items.map(i => i.n), ...m.unknown]), ['paella']);
  eq('churros con chocolate y tortilla de claras', [n('dos churros con chocolate'), n('tortilla de 3 claras y 1 huevo')], [['churros', 'chocolate caliente'], ['claras', 'huevo']]);
  const day = i => F.readDay({ comidas: [{ momento: 'comida', tags: [], items: [i] }] })[0]?.items[0], base = { n: 'Xilofonada de la casa', ud: 1, ug: 300, g: 300, kcal: 240, p: 10, c: 30, f: 9 };
  const w = day({ ...base, partes: [{ n: 'arroz blanco', g: 150 }, { n: 'pollo', g: 120 }, { n: 'aceite de oliva', g: 20 }] });
  eq('IA: un plato desconocido se calcula por sus ingredientes', [w.kcal, w.g, w.parts, day(base).kcal], [570, 300, true, 240]);
  eq('IA: sin ingredientes fiables no se tocan sus cifras', [day({ ...base, partes: [{ n: 'zzz', g: 200 }, { n: 'pollo', g: 100 }] }).kcal, day({ ...base, partes: 'x' }).kcal, day({ ...base, partes: [{ n: 'arroz', g: 10 }, { n: 'pollo', g: 10 }] }).kcal], [240, 240, 240]);
  const L = ['', '()', '@', '1/0 de x', '((media)', '99999 g de pan', 'x2', '·', '... con y', 'de de de', '1·5', '😀 pan', 'pan '.repeat(400)]; eq('lector: nada lo rompe', L.map(t => { try { F.estimate(t); F.splitDay(t); F.search(t); return 1; } catch { return t; } }), L.map(() => 1));
  const t0 = performance.now(); for (let i = 0; i < 20; i++) F.splitDay('Desayuno: cafe con leche y 2 tostadas con aceite. Comida: macarrones con tomate, filete con patatas y un yogur. Cena: 2 hamburguesas, salsa de bacon y xilofonada ' + i); eq('lector: rápido', (performance.now() - t0) / 20 < 60, true);
  const KEY = 'k'.repeat(40), DB = { prepare: () => { const o = { bind: () => o, run: async () => ({}), first: async () => null, all: async () => ({ results: [] }) }; return o; }, batch: async () => [] };
  const it = { n: 'Arroz especial', ud: 2, gu: 300, k: 100, p: 4, c: 14, f: 3, partes: [{ n: 'arroz', g: 200 }, { n: 'pollo', g: '90' }, { n: '', g: 5 }, { n: 'aceite', g: -1 }] };
  const r = await worker.fetch({ url: 'https://norte.example/comida', method: 'POST', headers: new Headers({ origin: 'https://ale-17.github.io', authorization: 'Bearer ' + KEY }), text: async () => JSON.stringify({ texto: 'arroz especial' }) }, { DB, NORTE_CLAVE: KEY, AI: { run: async () => ({ response: { comidas: [{ momento: 'comida', tags: [], items: [it] }] } }) } }), o = await r.json();
  eq('servidor: pasa los ingredientes limpios', [r.status, o.comidas?.[0].items[0].partes], [200, [{ n: 'arroz', g: 200 }, { n: 'pollo', g: 90 }]]);
}
