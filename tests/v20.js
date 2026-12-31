// La comida del día en un mensaje: reparto sin IA, comprobación de lo que devuelve la IA y puerta del servidor. Datos ficticios.
import * as F from '../app/js/food.js';
import worker from '../servidor/worker.js';
import { env, KEY } from './whoop-sim.js';

export async function run(eq) {
  const sp = t => F.splitDay(t).map(m => [m.type, m.items.map(i => i.n)]);
  eq('día: el momento delante', sp('Desayuno: café con leche y 2 huevos. Comida: lentejas y manzana. Cena: tortilla francesa'), [['desayuno', ['café con leche', 'huevos']], ['comida', ['lentejas', 'manzana']], ['cena', ['tortilla francesa']]]);
  eq('día: el momento detrás o en medio', sp('Yogur griego, lentejas a mediodía y para cenar salmón').map(x => x[0]), ['desayuno', 'comida', 'cena']);
  eq('día: merienda y cantidades con coma', F.splitDay('He merendado 1,5 plátanos').map(m => [m.type, m.items[0]?.g > 150]), [['snack', true]]);
  eq('día: lo desconocido no se inventa', F.splitDay('cena: xilofonada').map(m => [m.items.length, m.unknown.length]), [[0, 1]]);
  eq('día: cuántas comidas menciona', ['desayuno pan y de cena pollo', 'pollo con arroz', 'comprar comida', 'he desayunado, comido y cenado'].map(F.moments), [2, 0, 1, 3]);
  const it = o => ({ n: 'Arroz', g: 200, kcal: 260, p: 5, c: 56, f: 1, ...o }), meal = o => ({ momento: 'comida', titulo: 'Arroz', tags: ['proteina', 'proteina', 'rara'], items: [it()], ...o });
  eq('día: respuesta de la IA', F.readDay({ comidas: [meal()] }).map(m => [m.type, m.tags, m.items[0].kcal]), [['comida', ['proteina'], 260]]);
  eq('día: calorías que no cuadran', F.readDay({ comidas: [meal({ items: [it({ kcal: 900 })] }), meal({ tags: ['alcohol'], items: [it({ n: 'Vino', g: 150, kcal: 125, p: 0, c: 4, f: 0 })] })] }).map(m => m.items[0].kcal), [260, 125]);
  eq('día: cifras imposibles y basura fuera', [F.readDay({ comidas: [meal({ items: [it({ g: 10 }), it({ kcal: -4 }), it({ n: '' }), it({ p: 'x' }), null] })] }), F.readDay(null), F.readDay({ comidas: 'no' })], [[], [], []]);
  eq('día: momento desconocido', F.readDay({ comidas: [meal({ momento: '__proto__' })] })[0].type, 'snack');
  const q = F.dayQuality([{ type: 'comida', tags: ['verdura', 'proteina', 'integral'] }, { type: 'cena', tags: ['ultra'] }]); eq('día: calidad media, con lo que falta', [q.q, q.miss, q.bad], [2, [], ['ultra']]); eq('día: sin señales no hay calidad', F.dayQuality([{ type: 'cena', tags: [] }]), null);

  const con = console.error, log = []; console.error = (...a) => log.push(a.join(' ')); const O = 'https://ale-17.github.io', seen = [];
  const call = async (AI, body = JSON.stringify({ texto: 'cena: tortilla secreta' }), h = {}, method = 'POST') => { const r = await worker.fetch({ url: 'https://norte.example/comida', method, headers: new Headers({ origin: O, authorization: 'Bearer ' + KEY, ...h }), text: async () => body }, { DB: env.DB, NORTE_CLAVE: KEY, AI }); return [r.status, method === 'OPTIONS' ? null : await r.json()]; };
  const ai = f => ({ run: async (m, o) => { seen.push(o); return f(seen.length); } }), good = { comidas: [{ momento: 'comida', tags: ['proteina'], items: [{ n: 'Arroz', ud: 1, gu: 200, k: 130, p: 2.5, c: 28, f: .5 }] }] };
  try {
    eq('día: la IA solo atiende a Norte con su clave', [(await call(ai(() => 0), '{}', { origin: 'https://malo.example' }))[0], (await call(ai(() => 0), '{}', { authorization: 'Bearer no' }))[0], (await call(ai(() => 0), '', {}, 'GET'))[0], seen.length], [403, 401, 405, 0]);
    eq('día: sin IA o con datos malos', [await call(undefined), (await call(ai(() => 0), '{'))[0], (await call(ai(() => 0), JSON.stringify({ texto: 'a'.repeat(2001) })))[0], seen.length], [[503, { error: 'sin_ia' }], 400, 400, 0]);
    eq('día: respuesta en objeto o en texto', [(await call(ai(() => ({ response: good }))))[1].comidas.length, (await call(ai(() => ({ response: JSON.stringify(good) }))))[1].comidas.length], [1, 1]);
    eq('día: el mensaje va aparte de las instrucciones', [seen[0].messages.map(m => m.role), seen[0].messages[1].content, seen[0].messages[0].content.includes('secreta')], [['system', 'user'], 'cena: tortilla secreta', false]);
    seen.length = 0; eq('día: un segundo intento', [(await call(ai(n => { if (n < 2) throw new Error('JSON Mode couldn\'t be met'); return { response: good }; })))[0], seen.length], [200, 2]);
    eq('día: fallo y límite', [await call(ai(() => { throw new Error('roto con tortilla secreta'); })), await call(ai(() => { throw new Error('4006: you have used up your daily free allocation of 10,000 neurons'); }))], [[502, { error: 'ia' }], [429, { error: 'limite_ia' }]]);
    eq('día: el registro no lleva el mensaje', log.some(x => /secreta/.test(x)), false);
  } finally { console.error = con; }
}
