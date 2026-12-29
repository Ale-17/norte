// Google con permiso duradero en el servidor, y comparación por días. Todo simulado y con datos ficticios.
import { hit, reset, rows, env, KEY, HOST } from './whoop-sim.js';
import { trend } from '../app/js/whoop.js';

const N = 'https://ale-17.github.io', bare = { DB: env.DB, NORTE_CLAVE: KEY, ESPERA: 2 }, ID = '123-ficticio.apps.googleusercontent.com', SECRET = 'secreto-de-google-ficticio', MAIL = 'https://www.googleapis.com/auth/gmail.readonly', CAL = 'https://www.googleapis.com/auth/calendar.readonly';
const g = { n: 0, ttl: 3600, scope: `${MAIL} ${CAL}`, dead: false, down: false, calls: [] };
const reply = (o, status = 200) => ({ ok: status < 400, status, json: async () => o });
async function google(url, o) {
  const b = new URLSearchParams(o.body); g.calls.push(url.split('/').pop() + ':' + (b.get('grant_type') || '')); if (g.down) throw new TypeError('sin red');
  if (url.endsWith('/revoke')) return reply({}); if (b.get('client_id') !== ID || b.get('client_secret') !== SECRET) return reply({ error: 'invalid_client' }, 401);
  const code = b.get('grant_type') === 'authorization_code'; if (code ? b.get('code') !== 'bueno' || b.get('redirect_uri') !== HOST + '/google/vuelta' : g.dead || b.get('refresh_token') !== 'duradero') return reply({ error: 'invalid_grant' }, 400);
  return reply({ access_token: 'pase' + ++g.n, expires_in: g.ttl, scope: g.scope, ...(code ? { refresh_token: 'duradero' } : {}) });
}
const post = o => hit('/google', { method: 'POST', body: new URLSearchParams(o).toString() }, bare), ask = (o = {}, q = '', method = 'GET') => hit('/google/pase' + q, { method, headers: { origin: N, authorization: 'Bearer ' + KEY, ...o } }, bare), err = async r => [r.status, (await r.json()).error];
async function login(o = {}, code = 'bueno', jar) {
  const r = await post({ clave: KEY, que: 'conectar', ...o }), u = new URL(r.sent.refresh.slice(6)); return [u, await hit(`/google/vuelta?${code ? 'code=' + code : 'error=access_denied'}&state=${u.searchParams.get('state')}`, { headers: { cookie: jar ?? r.sent['set-cookie'].split(';')[0] } }, bare)];
}
export async function run(eq) {
  const net = globalThis.fetch, con = console.error, log = []; console.error = (...a) => log.push(a.join(' ')); globalThis.fetch = (u, o = {}) => String(u).startsWith('https://oauth2.googleapis.com/') ? google(String(u), o) : net(u, o);
  try {
    reset(); eq('google: sin permiso', await err(await ask()), [409, 'sin_conectar']);
    eq('google: el pase solo sale con la clave y desde Norte', [await err(await ask({ origin: 'https://malo.example' })), await err(await ask({ authorization: 'Bearer otra' })), await err(await ask({}, '', 'POST'))], [[403, 'origen'], [401, 'clave'], [405, 'metodo']]);
    const first = await (await hit('/google?id=' + ID, {}, bare)).text(); eq('google: la página pide los datos y enseña la dirección', [first.includes(HOST + '/google/vuelta'), first.includes(ID), (await (await hit('/google?id=%3Cscript%3E', {}, bare)).text()).includes('script>')], [true, true, false]);
    eq('google: clave o datos malos', [(await post({ clave: 'x', id: ID, secreto: SECRET })).status, (await post({ clave: KEY, id: 'x', secreto: SECRET })).status, rows.has('gapp')], [403, 400, false]);
    const [u, back] = await login({ id: ID, secreto: SECRET }); eq('google: pide permiso duradero y solo de lectura', ['access_type', 'prompt', 'scope', 'redirect_uri'].map(k => u.searchParams.get(k)), ['offline', 'consent', `${MAIL} ${CAL}`, HOST + '/google/vuelta']); eq('google: conectado', back.status, 200);
    eq('google: nada legible en la base de datos', [SECRET, 'duradero', 'pase1'].some(x => JSON.stringify([...rows]).includes(x)), false);
    const a = await (await ask()).json(), b = await (await ask()).json(); eq('google: el pase se reutiliza y no lleva el permiso duradero', [a.t, b.t, Object.keys(a).sort()], ['pase1', 'pase1', ['scope', 't', 'until']]);
    eq('google: pase nuevo si se pide', (await (await ask({}, '?nuevo')).json()).t, 'pase2'); g.ttl = 60; await ask({}, '?nuevo'); g.ttl = 3600; eq('google: se renueva solo antes de caducar', [(await (await ask()).json()).t, (await (await ask()).json()).t], ['pase4', 'pase4']);
    g.down = true; eq('google: sin red no se pierde el permiso', await err(await ask({}, '?nuevo')), [502, 'google']); g.down = false; eq('google: y vuelve solo', (await ask({}, '?nuevo')).status, 200);
    g.dead = true; eq('google: permiso retirado', [await err(await ask({}, '?nuevo')), await err(await ask())], [[502, 'reconectar'], [502, 'reconectar']]); g.dead = false;
    eq('google: se reconecta solo con la clave', [(await login())[1].status, (await ask()).status], [200, 200]);
    eq('google: enlace de otro navegador, código malo y permiso negado', [(await login({}, 'bueno', ''))[1].status, (await login({}, 'malo'))[1].status, (await login({}, ''))[1].status], [400, 502, 400]);
    g.scope = 'openid'; eq('google: sin marcar permisos no conecta', (await login())[1].status, 400); g.scope = `${MAIL} ${CAL}`;
    g.calls.length = 0; eq('google: desconectar lo retira también en Google', [await (await ask({}, '', 'DELETE')).json(), g.calls, await err(await ask())], [{ retirado: true }, ['revoke:'], [409, 'sin_conectar']]);
    eq('google: secreto malo', (await login({ id: ID, secreto: 'otro-secreto-malo' }))[1].status, 502); eq('google: el registro no lleva credenciales', /pase\d|duradero|secreto|clave-ficticia/.test(log.join(' ')), false);
  } finally { globalThis.fetch = net; console.error = con; reset(); }
  const F = { daily: [{ date: '2026-12-01', sleep: 7 }, { date: '2026-12-03', sleep: 8 }], workouts: [{ date: '2026-12-02', state: 'done', min: 40 }, { date: '2026-12-03', state: 'done', min: 20 }, { date: '2026-12-03', state: 'plan', min: 90 }] }, P = ['2026-12-01', '2026-12-04'];
  eq('comparar: un punto por día y sin inventar huecos', trend(F, P, 'sleep'), [7, null, 8, null]); eq('comparar: entrenos y minutos se acumulan', [trend(F, P, 'n'), trend(F, P, 'min')], [[0, 1, 2, 2], [0, 40, 60, 60]]);
  eq('comparar: doce semanas, un punto por semana', [trend(F, ['2026-12-01', '2027-02-22'], 'sleep').length, trend(F, ['2026-12-01', '2027-02-22'], 'sleep')[0], trend(F, ['2026-12-01', '2027-02-22'], 'min')[11]], [12, 7.5, 60]); eq('comparar: sin datos no hay línea', trend({ daily: [], workouts: [] }, P, 'min'), [null, null, null, null]);
}
