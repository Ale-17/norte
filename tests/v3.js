// Pruebas de la 2.0: Gastos, Suscripciones y WHOOP. Todos los datos son ficticios.
import * as L from '../app/js/logic.js';
import * as M from '../app/js/money.js';
import * as W from '../app/js/whoop.js';
import { mergeDay } from '../app/js/views-sport.js';

const R = '2026-12-28', enc = new TextEncoder();
/** Crea un ZIP real en memoria, con o sin compresión. */
export async function zip(files, how = 8) {
  const parts = [], dir = []; let at = 0;
  for (const [name, text] of files) {
    const nm = enc.encode(name), raw = enc.encode(text), body = how ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()) : raw;
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(8, how, true); h.setUint32(18, body.length, true); h.setUint32(22, raw.length, true); h.setUint16(26, nm.length, true);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(10, how, true); c.setUint32(20, body.length, true); c.setUint32(24, raw.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, at, true);
    parts.push(h.buffer, nm, body); dir.push(c.buffer, nm); at += 30 + nm.length + body.length;
  }
  const size = dir.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...parts, ...dir, e.buffer]);
}
export const CYC = 'Cycle start time,Cycle end time,Cycle timezone,Recovery score %,Resting heart rate (bpm),Heart rate variability (ms),Skin temp (celsius),Blood oxygen %,Day Strain,Energy burned (cal),Max HR (bpm),Average HR (bpm),Sleep onset,Wake onset,Sleep performance %,Respiratory rate (rpm),Asleep duration (min),In bed duration (min),Light sleep duration (min),Deep (SWS) duration (min),REM duration (min)\n2026-12-26 23:40:00,2026-12-27 23:10:00,UTC+01:00,67,52,88,33,96,12.4,2500,170,70,2026-12-26 23:40:00,2026-12-27 07:20:00,85,15,432,460,240,90,102\n2026-12-27 23:50:00,,UTC+01:00,31,58,41,33,95,,,,,2026-12-27 23:50:00,2026-12-28 06:10:00,61,15,336,380,200,60,76\n';
export const WOR = 'Cycle start time,Cycle end time,Cycle timezone,Workout start time,Workout end time,Duration (min),Activity name,Activity Strain,Energy burned (cal),Max HR (bpm),Average HR (bpm),HR Zone 1 %,HR Zone 2 %,HR Zone 3 %,HR Zone 4 %,HR Zone 5 %,GPS enabled,Distance (meters)\n2026-12-26 23:40:00,2026-12-27 23:10:00,UTC+01:00,2026-12-27 18:05:00,2026-12-27 18:50:00,45,Running,11.2,520,178,152,5,20,40,30,5,true,8040\n2026-12-26 23:40:00,2026-12-27 23:10:00,UTC+01:00,2026-12-27 09:00:00,2026-12-27 09:40:00,40,Functional Fitness,8.1,300,160,130,5,20,40,30,5,false,\n';

export async function run(eq) {
  // Suscripciones
  const sub = (o = {}) => ({ id: 's', title: 'Prueba', amount: 10, every: 'monthly', next: '2027-01-31', anchor: 31, ...o });
  eq('subs: fin de mes no deriva', [L.nextCharge(sub(), '2027-01-31'), L.nextCharge(sub({ next: '2027-02-28' }), '2027-02-28')], ['2027-02-28', '2027-03-31']);
  eq('subs: semestral y semanal', [L.nextCharge(sub({ every: 'semiannual' }), '2027-01-31'), L.nextCharge(sub({ every: 'weekly' }), '2027-01-31')], ['2027-07-31', '2027-02-07']);
  eq('subs: cobros previstos, sin las de baja', M.charges([sub({ next: '2027-01-05', anchor: 5 }), sub({ off: true, next: '2027-01-06' }), sub({ title: 'B', every: 'yearly', next: '2027-01-20', anchor: 20 })], R, '2027-02-28').map(x => x.date), ['2027-01-05', '2027-01-20', '2027-02-05']);
  eq('subs: la previsión respeta el día 31', M.charges([sub({ next: '2027-02-28' })], '2027-02-01', '2027-04-30').map(x => x.date), ['2027-02-28', '2027-03-31', '2027-04-30']);
  const tx = (date, title, amount, o = {}) => ({ date, title, amount, type: 'gasto', cat: 'Ocio', ...o }), rep = ['2026-10-23', '2026-11-23', '2026-12-23'].map(d => tx(d, 'RECIBO REVISTA EJEMPLO', 14.99));
  eq('subs: detecta un cobro mensual', M.findSubs(rep, [], R).map(x => [x.every, x.amount, x.next, x.n]), [['monthly', 14.99, '2027-01-23', 3]]);
  eq('subs: no propone lo ya apuntado, lo irregular ni lo abandonado', [M.findSubs(rep, [{ title: 'Revista Ejemplo' }], R), M.findSubs([tx('2026-12-01', 'Bar', 10), tx('2026-12-09', 'Bar', 10)], [], R), M.findSubs([tx('2026-05-01', 'Vieja', 5), tx('2026-06-01', 'Vieja', 5)], [], R)].map(x => x.length), [0, 0, 0]);
  const m = (subject, snippet = '', name = 'Tienda', ms = 1) => ({ id: subject, subject, snippet, name, ms, date: R });
  eq('correo: importe y renovación', (({ amount, next, end }) => ({ amount, next, end }))(M.readReceipt(m('Tu suscripción a Revista Ejemplo', 'Se renovará el 15 ene 2027 por 4,99 €.'))), { amount: 4.99, next: '2027-01-15', end: false });
  eq('correo: sin importe queda vacío', M.readReceipt(m('Tu suscripción sigue activa')).amount, null);
  eq('correo: lo que no es suscripción se ignora', M.readReceipt(m('Tu pedido ha llegado', '12,00 €')), null);
  eq('correo: cancelada no se propone', M.mailSubs([m('Tu suscripción a Cosa ha sido cancelada', '', 'Cosa', 2), m('Tu suscripción a Cosa se renovará', '', 'Cosa', 1)], []).length, 0);
  // Gastos
  eq('límite: lo que queda por día contando hoy', M.leftover(500, 900, R), { left: 400, days: 4, day: 100 });
  eq('límite: sin límite no inventa, y pasado no da negativo', [M.leftover(500, null, R), M.leftover(950, 900, R).day], [null, 0]);
  eq('gasto diario del mes', M.spendDays([tx('2026-12-02', 'a', 5), tx('2026-12-02', 'b', 7), tx('2026-11-02', 'c', 9), { ...tx('2026-12-02', 'd', 99), type: 'ingreso' }], '2026-12').reduce((a, x, i) => x ? [...a, [i + 1, x]] : a, []), [[2, 12]]);
  eq('atajos: solo lo que se repite y no es suscripción', M.habits([tx('2026-12-01', 'Café', 2), tx('2026-12-02', 'café', 3), tx('2026-12-02', 'Uno', 3), tx('2026-12-01', 'S', 2, { sub: 'x' }), tx('2026-12-02', 'S', 2, { sub: 'x' })]).map(x => [x.title, x.amount]), [['café', 3]]);
  // WHOOP
  for (const how of [8, 0]) {
    const x = await W.readExport([await zip([['mis datos/physiological_cycles.csv', CYC], ['mis datos/workouts.csv', WOR], ['mis datos/leeme.txt', 'nada']], how)]);
    eq(`whoop: ZIP ${how ? 'comprimido' : 'sin comprimir'}`, [x.days.map(d => [d.date, d.recovery, d.sleep, d.sleepPerf, d.deep]), x.workouts.map(w => [w.date, w.startedAt, w.title, w.kind, w.min, w.km])], [[['2026-12-27', 67, 7.2, 85, 1.5], ['2026-12-28', 31, 5.6, 61, 1]], [['2026-12-27', '18:05', 'Carrera', 'carrera', 45, 8.04], ['2026-12-27', '09:00', 'Funcional', 'hibrido', 40, null]]]);
  }
  const w1 = W.parseWorkouts(WOR), w2 = W.parseWorkouts(WOR); eq('whoop: repetir la importación no duplica', w1.map(w => w.id), w2.map(w => w.id));
  let e = ''; try { await W.readExport([new Blob(['a,b\n1,2'])]); } catch (x) { e = x.message.slice(0, 20); } eq('whoop: archivo ajeno', e, 'Aquí no hay datos de');
  e = ''; try { const z = await zip([['a.csv', CYC]]); await W.readExport([z.slice(0, z.size - 30)]); } catch (x) { e = x.message; } eq('whoop: ZIP cortado', e, 'El ZIP está incompleto o dañado.');
  const mine = { id: 'm', state: 'done', date: '2026-12-27', startedAt: '18:00', kind: 'carrera' };
  eq('whoop: se une al entreno ya apuntado', [W.match(w1[0], [mine])?.id, W.match(w1[1], [mine])], ['m', null]);
  const day = mergeDay({ date: '2026-12-27', sleep: 8, weight: 80 }, { date: '2026-12-27', sleep: 7.2, recovery: 67 }); eq('whoop: no pisa lo escrito a mano', [day.sleep, day.recovery, day.wh], [undefined, 67, ['recovery']]);
  eq('whoop: sí actualiza lo que él trajo', mergeDay({ recovery: 67, wh: ['recovery'] }, { date: R, recovery: 70 }).recovery, 70);
  eq('whoop: zonas', [null, 33, 34, 66, 67].map(W.zone), ['', 'baja', 'media', 'media', 'alta']);
}
