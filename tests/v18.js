// Avisos del móvil: qué se avisa y el servidor que despierta al teléfono. Datos ficticios.
import * as RM from '../app/js/remind.js';
import { schedule, merge, ms } from '../app/js/bell.js';
import { stamp } from '../app/js/util.js';
import * as S from '../app/js/store.js';
import { hit, tick, push, rows, reset, KEY } from './whoop-sim.js';

const D = '2027-02-17', D2 = '2027-02-18', at = t => ({ date: D, ms: ms(D, t) }), st = (b = {}, s = {}) => ({ ...S.DEFAULTS, bell: b, ...s });
export async function run(eq, DB) {
  const base = { tasks: [{ id: 't1', title: 'Llamar', due: D, status: 'todo', createdAt: 1 }, { id: 't2', title: 'Secreta', due: D, time: '12:00', status: 'todo', project: 'p', createdAt: 1 }], projects: [{ id: 'p', title: 'Reservado', status: 'activo', conf: true, next: 'x', updatedAt: ms(D, '08:00') }], events: [{ id: 'e', title: 'Dentista', date: D, time: '10:00', place: 'Clínica' }, { id: 'n', title: 'Madrugón', date: D2, time: '06:00' }], subs: [{ id: 's', title: 'Cuota', amount: 99, next: D, warn: 3, every: 'monthly' }], gcal: [{ title: 'De Google', date: D, time: '11:00', type: 'gcal' }] };
  const db = DB(base), L = schedule(db, st({}), at('07:00')), id = l => l.map(x => x.id.split('-')[0] + ' ' + stamp(x.at).time);
  eq('avisos: resumen y antes de cada cita', id(L.filter(x => x.at < ms(D2, '00:00'))), ['dia 08:30', 'event 09:30', 'task 11:30']);
  eq('avisos: el resumen', [L[0].title, L[0].body], ['Hoy, 1 cosa en agenda y 2 tareas', 'Llamar\n10:00 Dentista\n12:00 Algo confidencial']);
  eq('avisos: ni dinero, ni Google, ni lo confidencial', /Cuota|99|Google|Secreta|Reservado/.test(JSON.stringify(L)), false);
  eq('avisos: en silencio solo lo importante', [L.some(x => x.title === 'Madrugón'), schedule(DB({ events: [{ ...base.events[1], important: true }] }), st({}), at('07:00')).some(x => x.title === 'Madrugón')], [false, true]);
  eq('avisos: sin detalles', /Dentista|Clínica|Llamar/.test(JSON.stringify(schedule(db, st({ hide: true }), at('07:00')))), false);
  eq('avisos: nada que decir, nada que avisar', schedule(DB({}), st({}), at('07:00')), []); eq('avisos: lo pasado no vuelve', id(schedule(db, st({ day: false }), at('10:30')).filter(x => x.at < ms(D2, '00:00'))), ['task 11:30']);
  eq('avisos: cerrar el día, salvo si ya está', id(schedule(DB({ scores: [{ id: D, closed: 1 }] }), st({ day: false, ev: false, night: true }), at('07:00'))).length, 13);

  const late = DB({ orders: [{ id: 'o', title: 'Paquete', status: 'camino', eta: '2027-02-10' }] }); eq('avisos: lo mismo de ayer no se repite', schedule(late, st({}), at('07:00')).map(x => x.id), ['dia-' + D]);
  eq('avisos: lo que está saliendo no se pierde', merge([{ id: 'a', at: 990 }, { id: 'b', at: 2000 }, { id: 'c', at: 1000 - 6e5 }], [{ id: 'd', at: 3000 }], 1000).map(x => x.id), ['a', 'd']);
  eq('avisos: hora de Madrid en invierno, en verano y con la hora local del viaje', [ms('2027-02-17', '10:00'), ms('2027-07-17', '10:00'), schedule(DB({ trips: [{ id: 'v', title: 'V', from: D, to: D, tz: 'Europe/Lisbon', bookings: [{ t: 'Vuelo', date: D, time: '15:00' }] }] }), st({ day: false }), at('07:00'))[0].at], [Date.parse('2027-02-17T09:00Z'), Date.parse('2027-07-17T08:00Z'), Date.parse('2027-02-17T14:30Z')]);
  const RD = o => DB({ meals: [{ id: 'm', date: D, time: '09:00', type: 'desayuno', items: [] }], tx: [{ id: 'g', date: '2027-02-15', type: 'gasto', amount: 1 }, { id: 'c', date: D, type: 'gasto', amount: 1, sub: 's' }], workouts: [{ id: 'w', date: '2027-02-14', state: 'done' }], ...o }), nw = t => ({ date: D, min: +t.slice(0, 2) * 60 + +t.slice(3) }), lt = (db, t, s = {}) => RM.late(db, st({}, s), nw(t)).map(x => x.k + ' ' + x.text), ev = (db, s = {}) => RM.plan(db, st({}, s), D, 1).map(x => `${x.time} ${x.go}`);
  eq('recordar: solo lo que pasa del plazo', [lt(RD(), '13:59'), lt(RD(), '14:00')], [['gastos Hace 2 días', 'entreno Hace 3 días'], ['comida Hace 5 h', 'gastos Hace 2 días', 'entreno Hace 3 días']]);
  eq('recordar: comida a las 5 y 10 h, y lo demás junto', ev(RD()), ['14:00 apunta-comida', '19:00 apunta-comida', '20:30 hoy']);
  eq('recordar: con la cena puesta no pregunta por la comida', ev(RD({ meals: [{ id: 'm', date: D, time: '21:00', type: 'cena', items: [] }] })), ['20:30 hoy']);
  eq('recordar: nada que apuntar vuelve a contar', [lt(RD(), '15:00', { remOff: { comida: D + 'T14:30', gastos: D + 'T14:30' } }), ev(RD(), { remOff: { comida: D + 'T14:30', gastos: D + 'T14:30' } })], [['entreno Hace 3 días'], ['19:30 apunta-comida', '20:30 apunta-entreno']]);
  eq('recordar: un día de descanso no pregunta por el entreno', [lt(RD({ sessions: [{ id: 's', date: D, kind: 'descanso' }] }), '10:00'), lt(RD(), '10:00', { dayMode: { d: D, k: 'descanso' } })], [['gastos Hace 2 días'], ['gastos Hace 2 días']]);
  eq('recordar: apagado, sin usar o con WHOOP, callado', [ev(RD(), { rem: { comida: 0, gastos: 0, entreno: 0 } }), RM.plan(DB({}), st({}), D, 14), RM.kinds(st({}, { wlive: { on: true } })).includes('sueno')], [[], [], false]);
  eq('recordar: de noche no, sin detalles si se pide', [ev(RD({ meals: [{ id: 'm', date: D, time: '18:00', type: 'snack', items: [] }] })), [...new Set(schedule(RD(), st({ day: false, hide: true }), at('07:00')).map(x => x.title + x.body))]], [['20:30 hoy'], ['Toca apuntar']]);
  const con = console.error; console.error = () => {}; reset(); push.calls.length = 0; push.status = 201; const N = 'https://ale-17.github.io', H = { origin: N, authorization: 'Bearer ' + KEY }, go = (method, body, headers = H) => hit('/avisos', { method, headers, body: body ? JSON.stringify(body) : '' }), U = 'https://fcm.googleapis.com/fcm/send/ficticio', now = Date.now();
  try {
    eq('avisos: puerta cerrada', [(await go('GET', null, { origin: N })).status, (await go('GET', null, { ...H, origin: 'https://malo.example' })).status, (await go('OPTIONS', null, { origin: N })).status], [401, 403, 204]);
    const k = (await (await go('GET')).json()).clave; eq('avisos: clave pública estable', [k.length, (await (await go('GET')).json()).clave === k], [87, true]);
    eq('avisos: solo servicios de aviso y horas válidas', [(await go('PUT', { url: 'https://malo.example/x', horas: [] })).status, (await go('PUT', { url: 'https://fcm.googleapis.com.malo.example/', horas: [] })).status, (await go('PUT', { url: U, horas: ['x'] })).status, (await go('PUT', { url: U, horas: [now + 99 * 864e5] })).status], [400, 400, 400, 400]);
    await go('PUT', { url: U, horas: [now + 36e5, now - 1000] }); eq('avisos: guardado cifrado', JSON.stringify([...rows.values()]).includes('ficticio'), false);
    await tick(); await tick(); const c = push.calls[0], [h, p, s] = /t=([^,]+)/.exec(c.headers.authorization)[1].split('.'), un = x => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/')), q => q.charCodeAt(0)), key = await crypto.subtle.importKey('raw', un(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    eq('avisos: uno por hora, vacío y firmado', [push.calls.length, c.body, JSON.parse(atob(p)).aud, await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, un(s), new TextEncoder().encode(`${h}.${p}`))], [1, undefined, 'https://fcm.googleapis.com', true]);
    eq('avisos: espera a la siguiente', rows.get('avisos').t, now + 36e5);
    await go('PUT', { url: U, horas: [Date.now() - 1000] }); push.status = 503; await tick(); eq('avisos: si falla, reintenta luego', [push.calls.length, rows.get('avisos').t > Date.now() + 6e4], [2, true]);
    rows.get('avisos').t = 0; push.status = 201; await tick(); await tick(); eq('avisos: y no lo repite', push.calls.length, 3);
    eq('avisos: probar', [(await go('POST')).status, push.calls.length], [200, 4]); push.status = 410; eq('avisos: permiso retirado, se borra', [(await go('POST')).status, rows.has('avisos')], [409, false]);
    push.status = 201; await go('PUT', { url: U, horas: [Date.now() + 6e4] }); await go('DELETE'); eq('avisos: desactivar lo borra', rows.has('avisos'), false);
  } finally { console.error = con; push.status = 201; reset(); }
}
