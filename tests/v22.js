// IA del servidor propio y su tope. Datos inventados.
import * as AI from '../app/js/myai.js';
import worker from '../servidor/worker.js';
import { env, KEY } from './whoop-sim.js';

export async function run(eq) {
  eq('ia: texto sin marcas', AI.plainText('## Título\n**Uno** y `dos`\n* tres\n\n\n\n- cuatro'), 'Título\nUno y dos\n– tres\n\n– cuatro');

  const con = console.error, log = []; console.error = (...a) => log.push(a.join(' ')); const seen = [];
  const call = async (run, texto = 'secreto de prueba', h = {}, method = 'POST') => { const r = await worker.fetch({ url: 'https://norte.example/pregunta', method, headers: new Headers({ origin: 'https://ale-17.github.io', authorization: 'Bearer ' + KEY, ...h }), text: async () => JSON.stringify({ texto }) }, { DB: env.DB, NORTE_CLAVE: KEY, ...(run ? { AI: { run: async (m, o) => { seen.push(o); return run(); } } } : {}) }); return [r.status, await r.json().catch(() => null)]; };
  try {
    eq('ia: solo Norte y con su clave', [(await call(() => 0, 'hola', { origin: 'https://malo.example' }))[0], (await call(() => 0, 'hola', { authorization: 'Bearer no' }))[0], (await call(() => 0, 'hola', {}, 'GET'))[0], seen.length], [403, 401, 405, 0]);
    eq('ia: sin IA, corto o largo', [await call(null), (await call(() => 0, 'a'))[0], (await call(() => 0, 'a'.repeat(12001)))[0], seen.length], [[503, { error: 'sin_ia' }], 400, 400, 0]);
    eq('ia: responde y el texto va aparte', [await call(() => ({ response: ' Descansa. ' })), seen[0].messages.map(m => m.role), seen[0].messages[0].content.includes('secreto')], [[200, { respuesta: 'Descansa.' }], ['system', 'user'], false]);
    seen.length = 0; eq('ia: vacía, rota o sin cuota, sin reintentos', [(await call(() => ({ response: '' })))[0], (await call(() => { throw new Error('secreto de prueba'); }))[0], await call(() => { throw new Error('4006: daily free allocation'); }), seen.length], [502, 502, [429, { error: 'limite_ia' }], 3]);
    eq('ia: el registro no lleva el texto', log.some(x => /secreto/.test(x)), false);
  } finally { console.error = con; }
}
