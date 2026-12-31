// WHOOP y base de datos D1 simulados, con datos ficticios, para ejecutar el servidor en el navegador.
// Ninguna petición sale a internet: todo lo que va a api.prod.whoop.com se responde aquí.
import worker from '../servidor/worker.js';

export const HOST = 'https://norte.example', KEY = 'clave-ficticia-solo-para-pruebas-0001';
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- D1 ---------- */
export const rows = new Map();
const DB = { prepare: sql => { let a = []; const run = async () => {
  await wait(1); const cur = rows.get(a[0]);
  if (/LIKE 'copia:%'/.test(sql)) { const L = [...rows].filter(([k]) => k.startsWith('copia:')); if (/^DELETE/.test(sql)) { L.forEach(([k]) => rows.delete(k)); return null; } return { results: L.sort((x, y) => x[0] < y[0] ? 1 : -1).map(([k, r]) => ({ k, t: r.t, n: r.v.length })) }; }
  if (/^CREATE/.test(sql)) return null; if (/^SELECT/.test(sql)) return cur ? { ...cur } : null;
  if (/'lock'/.test(sql) && /^INSERT/.test(sql)) { const l = rows.get('lock'); if (l && !(l.t < a[2])) return null; rows.set('lock', { v: a[0], t: a[1] }); return { v: a[0] }; }
  if (/'lock'/.test(sql)) { if (rows.get('lock')?.v === a[0]) rows.delete('lock'); return null; }
  if (/LIKE 'state:%'/.test(sql)) { for (const [k, r] of rows) if (/^(state|pase):/.test(k) && r.t < a[0]) rows.delete(k); return null; }
  if (/DO NOTHING/.test(sql)) { if (!cur) rows.set(a[0], { v: a[1], t: a[2] }); return null; } if (/^UPDATE/.test(sql)) { if (cur?.v !== a[3]) return null; rows.set(a[0], { v: a[1], t: a[2] }); return { k: a[0] }; } if (/AND v = \?2/.test(sql)) { if (cur?.v === a[1]) rows.delete(a[0]); return null; }
  if (/^INSERT/.test(sql)) { rows.set(a[0], { v: a[1], t: a[2] }); return null; }
  if (/^DELETE/.test(sql)) { rows.delete(a[0]); return cur || null; } throw new Error('SQL no previsto: ' + sql);
}; const s = { bind: (...x) => { a = x; return s; }, first: run, run, all: run }; return s; } };
export const env = { DB, NORTE_CLAVE: KEY, WHOOP_ID: 'id-ficticio', WHOOP_SECRETO: 'secreto-ficticio', ESPERA: 2 };

/* ---------- WHOOP ---------- */
export const w = { n: 0, access: '', refresh: '', ttl: 3600, codes: new Set(['codigo-bueno']), calls: [], fail: null, data: { recovery: [], cycle: [], sleep: [], workout: [] }, revoked: false };
const res = (o, status = 200) => new Real(o === null ? null : JSON.stringify(o), { status });
const issue = () => { w.n++; w.access = 'acc' + w.n; w.refresh = 'ref' + w.n; return res({ access_token: w.access, refresh_token: w.refresh, expires_in: w.ttl, scope: 'offline', token_type: 'bearer' }); };
async function whoop(url, o) {
  const u = new URL(url); w.calls.push([o.method || 'GET', u.pathname.replace('/developer/v2', ''), u.searchParams.get('nextToken') || '']); await wait(3);
  const f = w.fail?.(u, o); if (f === 'red') throw new TypeError('sin red'); if (f) return res({}, f);
  if (u.pathname === '/oauth/oauth2/token') {
    const b = new URLSearchParams(o.body); if (b.get('client_id') !== env.WHOOP_ID || b.get('client_secret') !== env.WHOOP_SECRETO) return res({}, 401);
    if (b.get('grant_type') === 'authorization_code') return w.codes.delete(b.get('code')) && b.get('redirect_uri') === HOST + '/vuelta' ? issue() : res({}, 400);
    return b.get('grant_type') === 'refresh_token' && b.get('refresh_token') === w.refresh && w.refresh ? issue() : res({ error: 'invalid_grant' }, 400);     // rota: la anterior deja de valer
  }
  if (o.headers?.authorization !== 'Bearer ' + w.access) return res({}, 401);
  if (u.pathname.endsWith('/user/access') && o.method === 'DELETE') { w.revoked = true; w.access = w.refresh = ''; return res(null, 204); }
  const L = w.data[u.pathname.split('/').pop()]; if (!L || +u.searchParams.get('limit') > 25) return res({}, 400);
  const at = +(u.searchParams.get('nextToken') || 0), S = L.filter(r => !r.start || r.start >= u.searchParams.get('start')).filter(r => !r.start || !u.searchParams.get('end') || r.start < u.searchParams.get('end'));
  return res({ records: S.slice(at, at + 25), next_token: at + 25 < S.length ? String(at + 25) : '' });
}
export const push = { calls: [], status: 201 };
const Real = Response, net = globalThis.fetch.bind(globalThis);
globalThis.fetch = (u, o = {}) => String(u?.url || u).startsWith('https://api.prod.whoop.com/') ? whoop(String(u), o) : String(u).startsWith('https://fcm.googleapis.com/') ? (push.calls.push(o), Promise.resolve(res(null, push.status === 201 ? 201 : push.status))) : net(u, o);
// El navegador oculta set-cookie en las respuestas; se conserva aparte para poder comprobarlo.
globalThis.Response = class extends Real { constructor(b, i) { super(b, i); this.sent = i?.headers || {}; } };

/* ---------- Peticiones ---------- */
export const hit = (path, { method = 'GET', headers = {}, body = '' } = {}, e = env, ctx) => worker.fetch({ url: HOST + path, method, headers: new Headers(headers), text: async () => body }, e, ctx);
export const tick = at => worker.scheduled(at ? { scheduledTime: at } : { scheduledTime: 6e4 }, env);
export const rpc = (method, params, { headers = {}, id = 1, e = env } = {}) => hit('/mcp', { method: 'POST', headers: { authorization: 'Bearer ' + KEY, 'content-type': 'application/json', ...headers }, body: JSON.stringify({ jsonrpc: '2.0', ...(id === null ? {} : { id }), method, ...(params ? { params } : {}) }) }, e);
export const form = (o, headers = {}) => hit('/conectar', { method: 'POST', headers, body: new URLSearchParams(o).toString() });
export async function login() {
  const r = await form({ clave: KEY, que: 'conectar' }), to = new URL(r.sent.refresh.slice(6)), jar = r.sent['set-cookie'].split(';')[0]; w.codes.add('codigo-bueno');
  return hit(`/vuelta?code=codigo-bueno&state=${to.searchParams.get('state')}`, { headers: { cookie: jar } });
}
export const reset = () => { rows.clear(); Object.assign(w, { access: '', refresh: '', ttl: 3600, fail: null, revoked: false, data: { recovery: [], cycle: [], sleep: [], workout: [] } }); w.calls.length = 0; };

/* ---------- Datos ficticios ---------- */
const iso = ms => new Date(ms).toISOString(), H = 36e5;
/** n días terminados hoy. El sueño acaba a las 07:00 UTC. */
export function sample(n = 14, now = Date.now()) {
  const D = { recovery: [], cycle: [], sleep: [], workout: [] }, t0 = Date.parse(iso(now).slice(0, 10) + 'T07:00:00Z'), off = '+01:00';
  for (let i = 0; i < n; i++) {
    const wake = t0 - i * 24 * H, bed = wake - 8 * H, id = 9000 - i, sid = 'sue-' + i, k = i % 5;
    D.cycle.push({ id, start: iso(bed), ...(i ? { end: iso(bed + 24 * H) } : {}), timezone_offset: off, score_state: 'SCORED', score: { strain: 8 + k * 1.7, kilojoule: 9000, average_heart_rate: 65, max_heart_rate: 160 } });
    D.sleep.push({ id: sid, cycle_id: id, start: iso(bed), end: iso(wake), timezone_offset: off, nap: false, score_state: 'SCORED', score: { stage_summary: { total_light_sleep_time_milli: 4 * H, total_slow_wave_sleep_time_milli: 1.5 * H, total_rem_sleep_time_milli: 1.5 * H + k * 6e5 }, sleep_performance_percentage: 80 + k, sleep_efficiency_percentage: 90.25, sleep_consistency_percentage: 70, sleep_needed: { baseline_milli: 8 * H, need_from_sleep_debt_milli: .5 * H, need_from_recent_strain_milli: .25 * H, need_from_recent_nap_milli: -.75 * H } } });
    D.recovery.push({ cycle_id: id, sleep_id: sid, score_state: 'SCORED', score: { user_calibrating: false, recovery_score: 45 + k * 9, resting_heart_rate: 52 + k, hrv_rmssd_milli: 70.4 + k } });
    if (i % 3 === 1) D.workout.push({ id: 'ent-' + i, start: iso(wake + 11 * H), end: iso(wake + 11.75 * H), timezone_offset: off, sport_name: i % 2 ? 'running' : 'functional_fitness', score_state: 'SCORED', score: { strain: 11.3, average_heart_rate: 148, max_heart_rate: 176, kilojoule: 2092, zone_durations: { zone_zero_milli: 60000, zone_one_milli: 300000, zone_two_milli: 600000, zone_three_milli: 900000, zone_four_milli: 750000, zone_five_milli: 90000 }, ...(i % 2 ? { distance_meter: 8040 } : {}) } });
  }
  return D;
}

/* ---------- Conector simulado para la app ---------- */
let first = true;
export const link = { fail: '', calls: [] };
export async function connector(tool, input) {
  link.calls.push([tool, input]); if (link.fail) throw { code: link.fail, message: '' };
  if (first) { first = false; reset(); w.data = sample(30); await login(); }
  const r = (await (await rpc('tools/call', { name: tool, arguments: input })).json()).result;
  if (r.isError) throw { code: 'tool_error', message: r.content[0].text }; return { payload: r.structuredContent };
}
