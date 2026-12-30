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
  const it = one('dos empanadas de carne'), three = F.portion(it, 3); eq('piezas: sumar una', [three.ud, three.g, three.kcal], [3, 300, 840]); eq('piezas: cambiar los gramos cambia las piezas', F.scale(it, 150).ud, 1.5);
  eq('piezas: calorías a mano', F.portion({ n: 'x', g: null, ud: 1, kcal: 120, p: 0, c: 0, f: 0 }, 2).kcal, 240);
  eq('buscar: por el principio y por parecido', [F.search('empanada').length > 2, F.search('gomi')[0].n, F.search('x').length, F.search('zzzz').length], [true, 'gominola', 0, 0]);
  const L = F.splitDay('Desayuno: 2 huevos y café con leche. Cena: 180 g de salmón y xilofonada'), again = F.splitDay(F.dayText(L)); eq('recalcular: el texto del día da lo mismo', again.map(m => [m.type, F.total(m.items).kcal, m.unknown.length]), L.map(m => [m.type, F.total(m.items).kcal, m.unknown.length]));
  eq('nombre de la comida', F.nameOf([{ n: 'huevos', ud: 2 }, { n: 'pan', ud: 1 }, { n: 'zumo' }]), '2 huevos, pan y zumo'); eq('nombre con plural', ['pechuga de pollo', 'batido', 'melón', 'pan', 'huevos'].map(n => F.nameOf([{ n, ud: 2 }])), ['2 pechugas de pollo', '2 batidos', '2 melones', '2 panes', '2 huevos']);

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
