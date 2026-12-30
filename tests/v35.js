// Comida: piezas, plurales, editar lo guardado y respuesta del servidor. Datos ficticios.
import * as F from '../app/js/food.js';
import worker from '../servidor/worker.js';
import { env, KEY } from './whoop-sim.js';

export async function run(eq) {
  const e = t => F.estimate(t).items.map(i => [i.n, i.g]), one = t => F.estimate(t).items[0];
  eq('piezas: plural y singular valen igual', ['dos empanadas de carne', 'una empanada de carne', '4 gominolas', '6 gambas', '10 almendras', '2 mandarinas'].map(t => one(t)?.g), [200, 100, 20, 72, 13, 160]);
  eq('piezas: conserva relleno y tildes', e('Dos empanadas de cochinita pibil y un batido de proteína de chocolate'), [['empanadas de cochinita pibil', 180], ['batido de proteína de chocolate', 30]]);
  eq('piezas: manda lo que se nombra primero', ['tarta de manzana', 'bocadillo de jamón', 'yogur de fresa', 'ensalada de tomate'].map(t => one(t).kcal === one(t.split(' ')[0]).kcal || one(t).n === t), [true, true, true, true]);
  eq('piezas: porciones, medias y tamaños', ['2 porciones de pizza', 'media pizza', 'un plato de lentejas', 'una docena de croquetas', '5 piezas de sushi', 'un vaso de leche', 'un poco de pan'].map(t => one(t).g), [220, 150, 300, 420, 140, 200, 25]);
  eq('piezas: huevos sin número son dos', one('huevos fritos').g, 120); eq('piezas: nada es nada', F.estimate('nada').unknown, []);
  const it = one('dos empanadas de carne'), three = F.portion(it, 3); eq('piezas: sumar una', [three.ud, three.g, three.kcal], [3, 300, 840]); const w = F.weigh(it, 260); eq('piezas: cambiar los gramos cambia lo que pesa cada una', [w.ud, w.ug, F.portion(w, 3).g], [2, 130, 390]);
  eq('piezas: calorías a mano', F.portion({ n: 'x', g: null, ud: 1, kcal: 120, p: 0, c: 0, f: 0 }, 2).kcal, 240);
  eq('buscar: por el principio y por parecido', [F.search('empanada').length > 2, F.search('gomi')[0].n, F.search('x').length, F.search('zzzz').length], [true, 'gominola', 0, 0]);
  const L = F.splitDay('Desayuno: 2 huevos y café con leche. Cena: 180 g de salmón y xilofonada'), again = F.splitDay(F.dayText(L)); eq('recalcular: el texto del día da lo mismo', again.map(m => [m.type, F.total(m.items).kcal, m.unknown.length]), L.map(m => [m.type, F.total(m.items).kcal, m.unknown.length]));
  eq('nombre de la comida', F.nameOf([{ n: 'huevos', ud: 2 }, { n: 'pan', ud: 1 }, { n: 'zumo' }]), '2 huevos, pan y zumo'); eq('nombre con plural', ['pechuga de pollo', 'batido', 'melón', 'pan', 'huevos'].map(n => F.nameOf([{ n, ud: 2 }])), ['2 pechugas de pollo', '2 batidos', '2 melones', '2 panes', '2 huevos']);

  eq('gramos pegados y al final', ['50g de queso', '1kg de patatas', 'sushi 12 piezas', 'pollo 200 g'].map(t => one(t).g), [50, 1000, 336, 200]);
  eq('plural sin número y tortilla por huevos', ['galletas maría', 'huevos rotos', 'tortilla de 3 huevos'].map(t => one(t).g), [40, 280, 186]);
  eq('encima del pan va menos', [e('tostada con pimiento y jamón').map(x => x[1]), e('ensalada de tomate, tomate').map(x => x[1])], [[45, 50, 40], [200, 120]]);
  eq('frito y empanado suman', [one('filete empanado').kcal > one('filete').kcal + 100, one('patatas fritas').kcal, one('merluza frita').kcal > one('merluza').kcal], [true, 377, true]);
  const ia = { comidas: [{ momento: 'comida', tags: [], items: [{ n: 'Empanada de carne', ud: 1, ug: 300, g: 300, kcal: 1200, p: 30, c: 90, f: 75, dicho: true }, { n: 'Salmón', ud: 1, ug: 150, g: 150, kcal: 300, p: 30, c: 0, f: 20 }] }] }, R = F.refine(F.readDay(ia), F.splitDay('Comida: dos empanadas de carne, 200 g de salmón y 4 gominolas'));
  eq('IA: respeta lo escrito y no se deja nada', R[0].items.map(i => [i.n, i.g, i.kcal]), [['empanada de carne', 200, 560], ['salmón', 200, 411], ['gominolas', 20, 67]]);
  eq('IA: lo que acompaña no se duplica', F.refine(F.readDay({ comidas: [{ momento: 'comida', tags: [], items: [{ n: 'Macarrones boloñesa', ud: 1, ug: 300, g: 300, kcal: 450, p: 20, c: 60, f: 14 }] }] }), F.splitDay('Comida: macarrones con carne y queso'))[0].items.length, 1);
  F.remember([{ updatedAt: 1, items: [{ n: 'empanada de carne', g: 130, ud: 1, ug: 130, kcal: 400, p: 13, c: 35, f: 20, fix: true }, { n: 'xilofonada', g: null, ud: 2, kcal: 300, p: 10, c: 40, f: 8, fix: true }, { n: 'arroz', g: 500, kcal: 1, p: 0, c: 0, f: 0 }] }]);
  eq('memoria: usa lo corregido, no lo demás', [e('3 empanadas de carne'), one('una xilofonada').kcal, one('arroz').g], [[['empanadas de carne', 390]], 150, 180]); F.remember([]); eq('memoria: si se borra, vuelve la tabla', [one('empanada de carne').g, F.estimate('xilofonada').unknown.length], [100, 1]);

  const O = 'https://ale-17.github.io', con = console.error; console.error = () => {};
  const call = async run => { const r = await worker.fetch({ url: 'https://norte.example/comida', method: 'POST', headers: new Headers({ origin: O, authorization: 'Bearer ' + KEY }), text: async () => JSON.stringify({ texto: 'dos empanadas' }) }, { DB: env.DB, NORTE_CLAVE: KEY, AI: { run } }); return [r.status, await r.json()]; };
  const good = { comidas: [{ momento: 'comida', tags: ['proteina'], items: [{ n: 'Empanada de carne', ud: 2, gu: 90, k: 280, p: 11, c: 27, f: 14, dicho: true }] }], sin: ['xilofonada'] }, txt = JSON.stringify(good);
  try {
    const [s, o] = await call(() => ({ response: good })); eq('servidor: las cuentas las hace el código', [s, o.comidas[0].items[0].g, o.comidas[0].items[0].kcal, o.sin], [200, 180, 504, ['xilofonada']]);
    const d = F.readDay(o); eq('servidor: Norte conserva piezas y lo no reconocido', [d[0].items[0].ud, d[0].items[0].ug, d[0].items[0].n, d.at(-1).unknown], [2, 90, 'empanada de carne', ['xilofonada']]);
    const seen = [], r = await call((m, q) => { seen.push([m, !!q.response_format]); if (seen.length === 1) throw new Error('JSON Mode couldn\'t be met'); return seen.length === 2 ? { response: 'No puedo' } : { choices: [{ message: { content: 'Aquí va:\n```json\n' + txt + '\n```' } }] }; });
    eq('servidor: si falla el modo JSON prueba como texto y con otro modelo', [r[0], seen.map(x => x[1]), new Set(seen.map(x => x[0])).size], [200, [true, false, false], 2]);
    eq('servidor: respuesta por partes', (await call(() => ({ output: [{ type: 'reasoning', content: [{ text: '{' }] }, { type: 'message', content: [{ text: txt }] }] })))[0], 200);
    eq('servidor: sin alimentos válidos es un fallo', (await call(() => ({ response: { comidas: [{ momento: 'cena', tags: [], items: [{ n: 'x', ud: 1 }] }] } })))[0], 502);
  } finally { console.error = con; }
}
