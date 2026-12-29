// WHOOP directo: alta de la aplicación desde la página del servidor y lectura desde la app instalada. Todo simulado.
import { hit, rpc, form, reset, sample, rows, w, env, KEY, HOST } from './whoop-sim.js';
import { address, tidy } from '../app/js/wlive.js';

const N = 'https://ale-17.github.io', bare = { DB: env.DB, NORTE_CLAVE: KEY, ESPERA: 2 }, app = { id: env.WHOOP_ID, secreto: env.WHOOP_SECRETO };
const post = (o, e) => hit('/conectar', { method: 'POST', body: new URLSearchParams(o).toString() }, e);
const get = (o = {}, q = '?dias=30', e = bare) => hit('/datos' + q, { headers: { origin: N, authorization: 'Bearer ' + KEY, ...o } }, e), err = async r => [r.status, (await r.json()).error];

export async function run(eq) {
  const log = [], con = console.error; console.error = (...a) => log.push(a.join(' '));
  try {
    reset(); w.data = sample(30);
    eq('datos: solo desde Norte', [await err(await get({ origin: 'https://malo.example' })), await err(await hit('/datos', { headers: { authorization: 'Bearer ' + KEY } }, bare))], [[403, 'origen'], [403, 'origen']]);
    eq('datos: clave mala o ausente', [await err(await get({ authorization: 'Bearer otra' })), await err(await get({ authorization: '' }))], [[401, 'clave'], [401, 'clave']]);
    const pre = await hit('/datos', { method: 'OPTIONS', headers: { origin: N } }, bare); eq('datos: permiso previo del navegador', [pre.status, pre.sent['access-control-allow-origin'], pre.sent['access-control-allow-headers'], pre.sent['access-control-allow-methods']], [204, N, 'authorization', 'GET']);
    eq('datos: servidor a medias', [await err(await get({}, '', { NORTE_CLAVE: KEY })), await err(await get())], [[503, 'sin_montar'], [409, 'sin_conectar']]);
    eq('datos: días no válidos y otros métodos', [await err(await get({}, '?dias=31')), await err(await get({}, '?dias=x')), await err(await hit('/datos', { method: 'POST', headers: { origin: N } }, bare))], [[400, 'dias'], [400, 'dias'], [405, 'metodo']]);

    const html = await (await hit('/conectar', {}, bare)).text(); eq('alta: la página pide la aplicación y da la dirección de vuelta', [html.includes(HOST + '/vuelta'), html.includes('name="secreto"'), html.includes(KEY)], [true, true, false]);
    eq('alta: sin la clave no guarda nada', [(await post({ clave: 'x', que: 'conectar', ...app }, bare)).status, rows.has('app')], [403, false]);
    eq('alta: datos incompletos', [(await post({ clave: KEY, que: 'conectar' }, bare)).status, (await post({ clave: KEY, que: 'conectar', id: app.id, secreto: 'con espacio dentro' }, bare)).status, rows.has('app')], [400, 400, false]);
    const go = async o => { const r = await post({ clave: KEY, que: 'conectar', ...o }, bare), to = new URL(r.sent.refresh.slice(6)); w.codes.add('codigo-bueno'); return hit(`/vuelta?code=codigo-bueno&state=${to.searchParams.get('state')}`, { headers: { cookie: r.sent['set-cookie'].split(';')[0] } }, bare); };
    const bad = await go({ id: app.id, secreto: 'secreto-equivocado' }); eq('alta: secreto equivocado, vuelve a pedirlo', [bad.status, (await bad.text()).includes('name="secreto"'), rows.has('tokens')], [502, true, false]);
    eq('alta: se corrige y conecta', [(await go(app)).status, rows.has('tokens')], [200, true]);
    eq('alta: guardado cifrado', JSON.stringify([...rows]).includes(app.secreto) || JSON.stringify([...rows]).includes(app.id), false);
    const again = await (await hit('/conectar', {}, bare)).text(); eq('alta: después solo pide la clave, y se puede cambiar', [again.includes('name="secreto"'), (await (await hit('/conectar?app', {}, bare)).text()).includes('name="secreto"')], [false, true]);

    const r = await get(), d = await r.json(); eq('datos: treinta días', [r.status, r.sent['access-control-allow-origin'], r.sent['cache-control'], d.days.length, tidy(d).workouts.length > 0], [200, N, 'no-store', 30, true]);
    eq('datos: el conector usa la misma conexión', (await (await rpc('tools/call', { name: 'estado', arguments: {} }, { e: bare })).json()).result.structuredContent.whoop, 'conectado');
    w.fail = () => 429; eq('datos: límite de WHOOP', await err(await get()), [502, 'limite']); w.fail = null;
    eq('datos: con otra clave hay que repetir el alta', await err(await get({ authorization: 'Bearer ' + KEY + '-nueva' }, '', { ...bare, NORTE_CLAVE: KEY + '-nueva' })), [409, 'sin_conectar']);
    eq('datos: nada de salud guardado', [...rows.keys()].filter(k => !k.startsWith('state:')).sort(), ['app', 'tokens']);
    eq('datos: el registro no lleva claves', log.some(l => l.includes(KEY) || l.includes(app.secreto) || /acc\d|ref\d/.test(l)), false);
    await form({ clave: KEY, que: 'desconectar' }); eq('datos: tras desconectar no hay lectura', await err(await get()), [502, 'sin_conectar']);
  } finally { console.error = con; reset(); }
  eq('dirección: formas válidas', ['norte-whoop.ejemplo.workers.dev', ' https://Norte-whoop.ejemplo.workers.dev/conectar '].map(address), Array(2).fill('https://norte-whoop.ejemplo.workers.dev'));
  eq('dirección: nada fuera de Cloudflare', ['', 'http://a.b.workers.dev', 'https://workers.dev', 'https://a.b.workers.dev.malo.example', 'https://malo.example/a.b.workers.dev', 'https://a.b.workers.dev@malo.example', null].map(address), Array(7).fill(''));
}
