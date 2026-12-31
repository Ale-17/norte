// Servidor propio de WHOOP y su lectura en Norte, contra un WHOOP simulado.
import { hit, tick, rpc, form, login, reset, sample, rows, w, env, KEY, HOST } from './whoop-sim.js';
import { tidy, overlay, real } from '../app/js/wlive.js';
import { allowed, context } from '../app/js/ai.js';

const V = '2026-07-28', meta = { _meta: { 'io.modelcontextprotocol/protocolVersion': V, 'io.modelcontextprotocol/clientCapabilities': {} } };
const mod = (m, p = {}, h = {}) => rpc(m, { ...p, ...meta }, { headers: { 'mcp-protocol-version': V, 'mcp-method': m, ...h } });
const body = r => r.json(), read = async (dias, e) => (await body(await rpc('tools/call', { name: 'leer_whoop', arguments: dias ? { dias } : {} }, e ? { e } : {}))).result, code = r => r.isError ? r.content[0].text.split(':')[0] : 'sin error';
const day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), tok = () => w.calls.filter(c => c[1].endsWith('/token')).length;

export async function run(eq) {
  const log = [], con = console.error; console.error = (...a) => log.push(a.join(' '));
  try {
    reset();
    // Acceso
    eq('servidor: sin clave no hay nada', [(await hit('/mcp', { method: 'POST' })).status, (await hit('/mcp', { method: 'POST', headers: { authorization: 'Bearer otra' } })).status, (await hit('/mcp')).status], [401, 401, 401]);
    eq('servidor: otra web no puede usarlo', [(await rpc('ping', null, { headers: { origin: 'https://malo.example' } })).status, (await rpc('ping', null, { headers: { origin: 'https://claude.ai' } })).status], [403, 200]);
    eq('servidor: sin configurar no arranca', [(await hit('/mcp', {}, {})).status, (await hit('/', {}, { ...env, NORTE_CLAVE: 'corta' })).status], [503, 503]);
    eq('servidor: rutas desconocidas', [(await hit('/x')).status, (await hit('/vuelta', { method: 'POST' })).status], [404, 404]);
    // Permiso
    const p = await hit('/conectar'), html = await p.text(); eq('permiso: página cerrada y sin secretos', [p.status, /default-src 'none'.*frame-ancestors 'none'/.test(p.sent['content-security-policy']), p.sent['cache-control'], html.includes(KEY) || html.includes(env.WHOOP_SECRETO)], [200, true, 'no-store', false]);
    eq('permiso: clave mala u otra web', [(await form({ clave: 'x' })).status, (await form({ clave: KEY }, { origin: 'https://malo.example' })).status, rows.size], [403, 403, 0]);
    const g = await form({ clave: KEY, que: 'conectar' }), u = new URL(g.sent.refresh.slice(6)), Q = u.searchParams, jar = g.sent['set-cookie'].split(';')[0];
    eq('permiso: petición a WHOOP', [u.origin + u.pathname, Q.get('response_type'), Q.get('redirect_uri'), Q.get('state').length, Q.get('scope').split(' ').length, u.href.includes(env.WHOOP_SECRETO)], ['https://api.prod.whoop.com/oauth/oauth2/auth', 'code', HOST + '/vuelta', 8, 5, false]);
    eq('permiso: cookie protegida', /^__Host-norte=[0-9a-f]{48}; Path=\/; Max-Age=600; Secure; HttpOnly; SameSite=Lax$/.test(g.sent['set-cookie']), true);
    eq('permiso: sin la cookie no vale, y el enlace se gasta', [(await hit('/vuelta?code=codigo-bueno&state=' + Q.get('state'))).status, (await hit('/vuelta?code=codigo-bueno&state=' + Q.get('state'), { headers: { cookie: jar } })).status, rows.has('tokens')], [400, 400, false]);
    const ot = await form({ clave: KEY, que: 'conectar' }); eq('permiso: la cookie de otro intento no vale', [(await hit('/vuelta?code=codigo-bueno&state=' + new URL(ot.sent.refresh.slice(6)).searchParams.get('state'), { headers: { cookie: jar } })).status, rows.has('tokens')], [400, false]);
    const old = await form({ clave: KEY, que: 'conectar' }), st = new URL(old.sent.refresh.slice(6)).searchParams.get('state'); rows.get('state:' + st).t = Date.now() - 1; eq('permiso: enlace caducado', (await hit('/vuelta?code=codigo-bueno&state=' + st, { headers: { cookie: old.sent['set-cookie'].split(';')[0] } })).status, 400);
    const no = await form({ clave: KEY, que: 'conectar' }), s2 = new URL(no.sent.refresh.slice(6)).searchParams.get('state'); eq('permiso: rechazado en WHOOP', [(await hit('/vuelta?error=access_denied&state=' + s2, { headers: { cookie: no.sent['set-cookie'].split(';')[0] } })).status, rows.has('tokens')], [400, false]);
    eq('lectura: sin conectar lo dice', code(await read()), 'sin_conectar');
    eq('permiso: concedido', [(await login()).status, rows.has('tokens')], [200, true]); eq('credenciales: cifradas en la base', /acc\d|ref\d/.test(JSON.stringify([...rows])), false);
    // Protocolo
    const ini = await body(await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'x', version: '1' } })); eq('mcp: saludo clásico', [ini.result.protocolVersion, 'tools' in ini.result.capabilities, ini.result.serverInfo.name], ['2025-06-18', true, 'norte-whoop']);
    eq('mcp: versión rara recibe una conocida', (await body(await rpc('initialize', { protocolVersion: '1999-01-01' }))).result.protocolVersion, '2025-11-25');
    const n = await rpc('notifications/initialized', null, { id: null }); eq('mcp: avisos y GET', [n.status, await n.text(), (await hit('/mcp', { headers: { authorization: 'Bearer ' + KEY } })).status], [202, '', 405]);
    const tl = (await body(await rpc('tools/list'))).result.tools; eq('mcp: solo herramientas de lectura', tl.map(t => [t.name, t.annotations.readOnlyHint]), [['leer_whoop', true], ['estado', true]]);
    const solo = { NORTE_CLAVE: KEY }, est = async e => (await body(await rpc('tools/call', { name: 'estado', arguments: {} }, { e }))).result.structuredContent; eq('prueba: con solo la clave ya responde', [(await est(solo)).whoop, (await est(solo)).falta, code(await read(5, solo)), (await body(await rpc('initialize', { protocolVersion: '2025-11-25' }, { e: solo }))).result.serverInfo.name], ['sin_configurar', ['WHOOP_ID', 'WHOOP_SECRETO', 'DB'], 'sin_conectar', 'norte-whoop']);
    eq('prueba: sin la clave correcta no, y la página avisa', [(await hit('/mcp', { method: 'POST', headers: { authorization: 'Bearer x' } }, solo)).status, (await hit('/conectar', {}, solo)).status], [401, 503]); eq('estado: conectado', (await est(env)).whoop, 'conectado');
    const d = (await body(await mod('server/discover'))).result; eq('mcp nuevo: presentación', [d.resultType, d.supportedVersions, d._meta['io.modelcontextprotocol/serverInfo'].name], ['complete', [V], 'norte-whoop']);
    const bad = await rpc('tools/list', { _meta: { 'io.modelcontextprotocol/protocolVersion': '2030-01-01' } }), hm = await mod('tools/list', {}, { 'mcp-method': 'otra' }), un = await mod('nada'); eq('mcp nuevo: errores', [bad.status, (await body(bad)).error.code, hm.status, (await body(hm)).error.code, un.status, (await body(un)).error.code], [400, -32022, 400, -32020, 404, -32601]);
    eq('mcp: herramienta o días no válidos', [(await body(await rpc('tools/call', { name: 'borrar' }))).error.code, code(await read(31)), code((await body(await rpc('tools/call', { name: 'leer_whoop', arguments: { dias: '5' } }))).result)], [-32602, 'dias', 'dias']);
    eq('mcp: basura', [(await hit('/mcp', { method: 'POST', headers: { authorization: 'Bearer ' + KEY }, body: '{' })).status, (await hit('/mcp', { method: 'POST', headers: { authorization: 'Bearer ' + KEY }, body: '[]' })).status], [400, 400]);
    // Lectura
    w.data = sample(30); let r = await read(); const x = r.structuredContent;
    eq('lectura: un día completo', x.days.find(q => q.date === day(1)), { date: day(1), recovery: 54, rhr: 53, hrv: 71, strain: 9.7, sleep: 7.2, sleepPerf: 81, deep: 1.5, rem: 1.7, need: 8, nBase: 8, nDebt: .5, nLoad: .25, nNap: -.75, eff: 90.3, cons: 70 });
    eq('lectura: 14 días por defecto y mismo texto', [x.days.length, x.partial, JSON.stringify(x) === r.content[0].text], [14, false, true]);
    eq('lectura: entreno', x.workouts.find(q => q.id === 'ent-1'), { id: 'ent-1', sport: 'running', date: day(1), time: '19:00', min: 45, km: 8.04, strain: 11.3, kcal: 500, hrAvg: 148, hrMax: 176, zones: [1, 5, 10, 15, 12.5, 1.5] });
    const P = sample(4); P.cycle[1].step_count = 9240; P.cycle[2].score = { ...P.cycle[2].score, step_count: 7100 }; P.cycle[3].step_count = null; w.data = P; const pq = (await read()).structuredContent.days, on = n => pq.find(q => q.date === day(n))?.steps; eq('lectura: pasos del ciclo, sin inventar los que faltan', [on(1), on(2), on(3)], [9240, 7100, undefined]); w.data = sample(30);
    w.calls.length = 0; eq('lectura: pasa de página', [(await read(30)).structuredContent.days.length, w.calls.filter(c => c[2]).length], [30, 3]);
    w.data.workout = Array.from({ length: 200 }, (_, i) => ({ ...sample(2).workout[0], id: 'e' + i })); eq('lectura: avisa si hay demasiado', (await read()).structuredContent.partial, true);
    // Huecos: nunca se inventan
    const S = sample(3); S.recovery[0] = { cycle_id: 9000, sleep_id: 'sue-0', score_state: 'PENDING_SCORE' }; S.sleep[0] = { ...S.sleep[0], score_state: 'UNSCORABLE', score: undefined }; S.sleep.push({ ...S.sleep[1], id: 'siesta', nap: true, start: day(1) + 'T14:00:00Z', end: day(1) + 'T23:30:00Z' }); S.recovery.splice(1, 1); S.workout[0] = { ...S.workout[0], score_state: 'PENDING_SCORE', score: undefined }; w.data = S;
    const y = (await read()).structuredContent; eq('huecos: sin puntuar no hay cifras', y.days.find(q => q.date === day(0)), { date: day(0), strain: 8 }); eq('huecos: la siesta no cuenta como noche', [y.days.length, y.days.find(q => q.date === day(1)).sleep], [3, 7.2]); eq('huecos: entreno sin puntuar', y.workouts[0], { id: 'ent-1', sport: 'running', date: day(1), time: '19:00', min: 45 });
    const T = sample(1), a = T.sleep[0]; Object.assign(a, { start: day(3) + 'T20:00:00Z', end: day(2) + 'T03:30:00Z', timezone_offset: '-05:00' }); Object.assign(T.cycle[0], { start: a.start, timezone_offset: '-05:00' }); w.data = T; eq('huso: el día es el de donde dormiste', (await read()).structuredContent.days.map(q => q.date), [day(3)]);
    w.data = { recovery: [], cycle: [], sleep: [], workout: [] }; eq('cuenta vacía', [(await read()).structuredContent.days, (await read()).isError], [[], false]);
    // Credenciales
    w.data = sample(2); w.ttl = 30; await login(); w.ttl = 3600; w.calls.length = 0; const many = await Promise.all([1, 2, 3, 4, 5].map(() => read())); eq('renovación: cinco lecturas a la vez renuevan una vez', [many.every(q => !q.isError), tok(), rows.has('lock')], [true, 1, false]);
    w.access = 'cambiada'; w.calls.length = 0; eq('renovación: si WHOOP rechaza la credencial, se renueva y repite', [code(await read()), tok()], ['sin error', 1]);
    rows.set('lock', { v: 'muerto', t: Date.now() - 1 }); w.access = 'otra'; eq('renovación: un bloqueo abandonado no la detiene', code(await read()), 'sin error');
    w.access = 'z'; w.fail = q => q.pathname.endsWith('/token') && 503; eq('renovación: WHOOP caído no borra el permiso', code(await read()), 'whoop'); w.fail = null; eq('renovación: se recupera sola', code(await read()), 'sin error');
    w.fail = q => q.pathname.endsWith('/cycle') && 429; eq('límite de consultas', code(await read()), 'limite'); w.fail = () => 'red'; eq('sin red', code(await read()), 'whoop'); w.fail = null;
    eq('secreto cambiado: pide reconectar', code(await read(5, { ...env, WHOOP_SECRETO: 'nuevo' })), 'reconectar');
    w.access = 'z'; w.refresh = 'z'; const b1 = code(await read()); w.calls.length = 0; eq('permiso retirado en WHOOP: pide reconectar y no insiste', [b1, code(await read()), w.calls.length], ['reconectar', 'reconectar', 0]);
    // Se mantiene solo
    await login(); w.calls.length = 0; await tick(); eq('solo: con el pase recién hecho no lo cambia', tok(), 0);
    w.ttl = 600; await login(); w.ttl = 3600; const was = w.refresh; w.calls.length = 0; await tick(6e4 * 7); eq('solo: mira cada cinco minutos', tok(), 0); await tick(6e4 * 10); await tick(6e4 * 15); eq('solo: renueva antes de que caduque, sin abrir Norte y una vez', [tok(), w.refresh !== was, code(await read())], [1, true, 'sin error']);
    const shaky = async () => { w.ttl = 30; await login(); w.ttl = 3600; w.fail = q => q.pathname.endsWith('/token') && 400; }, later = async () => { const n = Date.now; Date.now = () => n() + 3 * 6e4; return () => { Date.now = n; }; };
    await shaky(); const c1 = code(await read()), n1 = tok(), c2 = code(await read()), n2 = tok(); w.fail = null; const back1 = await later(); try { eq('solo: un rechazo sin motivo no pierde el permiso', [c1, c2, n2 - n1, code(await read())], ['whoop', 'whoop', 0, 'sin error']); } finally { back1(); }
    await shaky(); const real0 = Date.now; let out = []; try { for (let i = 0; i < 4; i++) { Date.now = () => real0() + i * 3 * 6e4; out.push(code(await read())); } } finally { Date.now = real0; w.fail = null; } eq('solo: al tercero sí lo pide', out, ['whoop', 'whoop', 'reconectar', 'reconectar']);
    const kept = [], NEAR = { origin: 'https://ale-17.github.io', authorization: 'Bearer ' + KEY }; w.ttl = 30; await login(); w.ttl = 3600; const got = await hit('/datos', { headers: NEAR }, env, { waitUntil: p => kept.push(p) }); eq('solo: la renovación sigue aunque se cierre Norte', [got.status, kept.length], [200, 1]);
    // Permiso con un toque
    const ask = h => hit('/permiso', { method: 'POST', headers: h }), one = (await body(await ask(NEAR))).url, path = one.slice(HOST.length); eq('toque: sin clave o desde otra web no hay enlace', [(await ask({ ...NEAR, authorization: 'Bearer x' })).status, (await ask({ ...NEAR, origin: 'https://malo.example' })).status], [401, 403]);
    const p1 = await hit(path), to = new URL(p1.sent.refresh.slice(6)), jr1 = p1.sent['set-cookie'].split(';')[0]; w.codes.add('codigo-bueno'); const done = await hit(`/vuelta?code=codigo-bueno&state=${to.searchParams.get('state')}`, { headers: { cookie: jr1 } }), txt = await done.text();
    eq('toque: el enlace lleva a WHOOP y vuelve a Norte', [to.hostname, done.status, txt.includes('https://ale-17.github.io/norte/?app'), code(await read())], ['api.prod.whoop.com', 200, true, 'sin error']); eq('toque: solo vale una vez', [(await hit(path)).sent.refresh, /name="clave"/.test(await (await hit(path)).text())], [undefined, true]);
    const old1 = (await body(await ask(NEAR))).url.slice(HOST.length); for (const [k, r] of rows) if (k.startsWith('pase:')) r.t = Date.now() - 1; eq('toque: caduca', (await hit(old1)).sent.refresh, undefined);
    // Desconectar
    await login(); eq('desconectar: necesita la clave', [(await form({ clave: 'x', que: 'desconectar' })).status, rows.has('tokens')], [403, true]);
    const off = await form({ clave: KEY, que: 'desconectar' }); eq('desconectar: retira el permiso y borra', [off.status, w.revoked, rows.has('tokens'), code(await read())], [200, true, false, 'sin_conectar']);
    await login(); w.fail = q => q.pathname.endsWith('/user/access') && 500; eq('desconectar: si WHOOP no confirma, lo dice', [/no ha confirmado/.test(await (await form({ clave: KEY, que: 'desconectar' })).text()), rows.has('tokens')], [true, false]); w.fail = null;
    // Qué queda guardado y registrado
    await login(); w.data = sample(14); await read(); eq('base: solo credenciales, nunca datos de salud', [...rows.keys()].filter(k => !k.startsWith('state:')), ['tokens']);
    eq('registro: sin claves, credenciales ni datos', log.some(l => new RegExp(`${KEY}|${env.WHOOP_SECRETO}|acc\\d|ref\\d|recovery|strain`).test(l)), false);
  } finally { console.error = con; }

  // Norte
  const R = '2026-12-28', L = tidy({ days: [{ date: R, recovery: 70, sleep: 7.5, strain: '9', x: 1 }, { date: 'mal' }, { date: '2026-12-27', rhr: 50 }], workouts: [{ id: 'a', date: R, time: '19:10', sport: 'functional_fitness', kcal: 500, strain: 11 }, { id: 'b', date: R, time: '08:00', sport: '<img>' }, null] });
  eq('norte: solo entran campos esperados', [L.days, L.workouts.map(q => [q.id, q.title, q.kind, q.kcal])], [[{ date: R, recovery: 70, sleep: 7.5 }, { date: '2026-12-27', rhr: 50 }], [['wla', 'Funcional', 'hibrido', 500], ['wlb', '<img>', 'otro', null]]]); eq('norte: respuesta rara', [tidy(null), tidy({}), tidy({ days: 1, workouts: [] })], [null, null, null]);
  const day0 = { id: R, date: R, sleep: 6, weight: 80, recovery: 40, wh: ['recovery'] }, wk = { id: 'w', date: R, startedAt: '19:00', state: 'done', kcal: 450, title: 'Metcon', ex: [] }, before = JSON.stringify([day0, wk]), O = overlay([day0], [wk], L), e = O.daily.find(q => q.id === R);
  eq('norte: lo apuntado a mano manda', [e.sleep, e.recovery, e.weight], [6, 70, 80]); eq('norte: no duplica el entreno ya apuntado', [O.workouts.length, O.workouts[0].title, O.workouts[0].kcal, O.workouts[0].strain], [2, 'Metcon', 450, 11]); eq('norte: no toca lo guardado', JSON.stringify([day0, wk]), before);
  eq('norte: se puede deshacer entero', [real(O.daily), real(O.workouts)], [[day0], [wk]]);
  const COLS = (await import('../app/js/store.js')).COLS, D = { ...Object.fromEntries(COLS.map(c => [c, []])), ...O, gcal: [], mail: [] }, s = { lens: 'todo', aiFin: true, aiHealth: true, stale: 10 }, A = allowed(D, s);
  eq('norte: el asistente no recibe WHOOP en directo ni con salud permitida', [A.daily.length, A.daily[0].recovery, A.workouts.map(q => q.id), /"?70|wla|wlb/.test(JSON.stringify([A.daily, A.workouts]))], [1, 40, ['w'], false]);
}
