// Pruebas de la segunda versión: comida, plan del día, correo y otras IA. Las ejecuta tests/index.html.
import * as F from '../app/js/food.js';
import * as Y from '../app/js/day.js';
import * as Mx from '../app/js/mail.js';
import * as Sc from '../app/js/scene.js';
import * as VA from '../app/js/views-ai.js';
import * as VF from '../app/js/views-food.js';
import { DEFAULTS } from '../app/js/store.js';
import { allowed } from '../app/js/ai.js';
import { parse } from '../app/js/parse.js';

export function run(eq, near, DB, gi) {
  const R = '2026-12-28' /* lunes */, ms = d => Date.parse(d + 'T10:00:00Z');

  const s1 = Sc.sunTimes('2026-12-28'), s2 = Sc.sunTimes('2026-06-21');
  near('sol: amanecer de invierno (08:37)', s1.rise, 517, 6); near('sol: ocaso de invierno (17:57)', s1.set, 1077, 6);
  near('sol: amanecer de verano (06:44)', s2.rise, 404, 6); near('sol: ocaso de verano (21:48)', s2.set, 1308, 6);

  const e1 = F.estimate('2 huevos, 80 g de avena y un plátano');
  eq('comida: cantidades', e1.items.map(i => [i.n, i.g]), [['huevos', 120], ['avena', 80], ['plátano', 120]]); eq('comida: suma', F.total(e1.items).kcal, 180 + 300 + 110);
  eq('comida: lo desconocido se devuelve aparte', [F.estimate('arroz con xilofón').items.length, F.estimate('arroz con xilofón').unknown], [1, ['xilofon']]);
  eq('comida: nombre compuesto antes que simple', F.estimate('café con leche').items.map(i => i.n), ['café con leche']); eq('comida: decimales', F.estimate('1,5 kg de patatas').items[0].g, 1500);
  eq('comida: no confunde trozos de palabra', F.estimate('panorama').items.length, 0); eq('comida: vacío', F.estimate('').items.length, 0);
  eq('calidad: completa', F.quality(['verdura', 'proteina', 'integral', 'grasa'], 'comida').q, 5); eq('calidad: resta ultraprocesado y alcohol', F.quality(['ultra', 'alcohol'], 'cena').q, 1); eq('calidad: sin señales no se inventa', F.quality([], 'cena'), null);

  const ml = (d, t, k, x = {}) => ({ id: d + t, date: d, time: t, type: 'comida', title: 'a', kcal: k, prot: 20, carb: 10, fat: 5, tags: ['proteina'], updatedAt: 1, ...x });
  const MW = [ml('2026-12-27', '09:00', 500), ml('2026-12-27', '14:00', 700), ml('2026-12-26', '14:00', 900), ml(R, '09:00', 400), ml(R, '14:00', null, { prot: null })];
  eq('semana: media solo con días completos y sin contar hoy', [F.week(MW, R).full, F.week(MW, R).kcal], [1, 1200]); eq('día: total parcial avisado', [F.day(MW, R).kcal, F.day(MW, R).partial], [400, true]); eq('día sin datos no es cero', F.day([], R).kcal, null);
  const gd = F.guide({ sex: 'h', kg: 80, cm: 185, age: 40, act: 'media', aim: 'definir' }); eq('referencia: recorte suave y sobre el reposo', gd.kcal >= gd.keep * .88 && gd.kcal >= gd.rest, true); eq('referencia: sin datos no hay cifra', F.guide({ sex: 'h', kg: 80, act: 'media' }), null);

  const S7 = { ...DEFAULTS, workFrom: '09:00', workTo: '18:00', trainAt: '19:30', mealAt: { comida: '14:30' }, dayStart: '07:00', dayEnd: '23:00' };
  const D7 = DB({ tasks: [{ id: 'p', title: 'Personal', status: 'todo', prio: 2, area: 'vida', dur: 30, createdAt: ms(R) }, { id: 'w', title: 'Curro', status: 'todo', prio: 3, area: 'trabajo', dur: 60, createdAt: ms(R) }], sessions: [{ id: 's', title: 'Fuerza', date: R, kind: 'fuerza' }], events: [{ id: 'e', title: 'Cita', date: R, time: '10:00', endTime: '11:00', type: 'evento', createdAt: ms(R) }] });
  const P7 = Y.plan(D7, { date: R, time: '09:30', min: 570 }, S7), at = t => P7.items.find(x => x.title === t) || {};
  eq('plan: trabajo dentro de la jornada y sin pisar la cita', [at('Curro').m >= 660 && at('Curro').m + 60 <= 1080, at('Curro').proposed], [true, true]); eq('plan: lo personal fuera de la jornada', at('Personal').m >= 1080 || at('Personal').m < 540, true); eq('plan: entreno a su hora', at('Fuerza').m, 1170);
  const L = P7.items.filter(x => ['event', 'task'].includes(x.k)).map(x => ({ m: x.m, e: x.e || x.m })).sort((a, b) => a.m - b.m); eq('plan: sin solapes', L.every((x, i) => !i || L[i - 1].e <= x.m), true);
  eq('plan: de noche no fuerza huecos', Y.plan(D7, { date: R, time: '22:50', min: 1370 }, S7).later.length > 0, true);
  eq('ahora: avisa de lo inminente', Y.next(D7, { date: R, time: '09:45', min: 585 }, S7)[0].id, 'ev'); eq('ahora: pregunta por la comida a su hora', Y.next({ ...D7, tasks: [] }, { date: R, time: '14:40', min: 880 }, { ...S7, setup: true })[0].id, 'meal-comida'); eq('ahora: sin datos no falla', Y.next(DB({}), { date: R, time: '12:00', min: 720 }, { ...DEFAULTS, setup: true }).length > 0, true);

  eq('músculos', ['Remo con mancuerna', 'Sentadilla búlgara', 'Elevación de piernas', 'Curl', 'Invento'].map(Y.muscle), ['Espalda', 'Piernas', 'Core', 'Brazo', '']);
  eq('progresión: sube repeticiones', /9 en todas/.test(Y.progress('3 × 8-12', { sets: [{ kg: 10, reps: 8 }, { kg: 10, reps: 10 }] })), true); eq('progresión: por tiempo no opina', Y.progress('3 × 45 s', { sets: [{ reps: 45 }] }), ''); eq('carga', Y.load([{ min: 40, rpe: 5 }, { min: 30 }]), 200);
  eq('captura: comida', (x => [x.kind, x.meal, x.title])(parse('he cenado tortilla francesa y ensalada', R)), ['comida', 'cena', 'Tortilla francesa y ensalada']); eq('captura: carrera', (x => [x.kind, x.km, x.min])(parse('he corrido 8 km en 45 min', R)), ['entreno', 8, 45]); eq('captura: comida con alguien sigue siendo evento', parse('comida con Ana el viernes a las 14:00', R).kind, 'event');

  const mt = (o, t = {}) => Mx.normalise({ id: 'h', messages: [{ sender: 'ana@example.com', subject: 'Hola', snippet: '', date: '2026-12-28T10:00:00Z', labelIds: ['INBOX'], ...o }], ...t });
  eq('correo: clasifica', ['Tu factura vence mañana', 'Tu factura de enero', '¿Te viene bien?', 'Tu pedido está en camino'].map(subject => mt({ subject }).kind), ['plazo', 'pago', 'responder', 'envio']); eq('correo: enlaces peligrosos fuera', !mt({}, { viewUrl: 'javascript:alert(1)' }).url, true); eq('correo: hilo roto', Mx.normalise({ id: 'x' }), null);
  eq('correo: sugerencias validadas', [...VA.readSug([{ i: 0, kind: 'task', title: 'Pagar', due: '2026-02-31' }, { i: 5, kind: 'task', title: 'No' }, { i: 0, kind: 'borrar', title: 'No' }], [{ id: 'a' }])], [['a', { kind: 'task', title: 'Pagar', due: '', time: '', why: '' }]]);

  const D8 = DB({ mail: [{ ...mt({ subject: 'SECRETO' }), area: 'vida' }], gcal: [gi({ title: 'SECRETO' })], meals: [ml(R, '09:00', 400, { title: 'LENTEJAS' })], workouts: [{ id: 'w', title: 'PIERNAS', date: R, state: 'done', ex: [] }] }), S8 = { ...DEFAULTS, lens: 'todo' };
  eq('privacidad: correo, calendario y salud cerrados', Object.values(allowed(D8, S8)).flat().length, 0); eq('privacidad: se abren por separado', [allowed(D8, { ...S8, aiMail: true }).mail.length, allowed(D8, { ...S8, aiCal: true }).gcal.length, allowed(D8, { ...S8, aiHealth: true }).meals.length], [1, 1, 1]);
  eq('otras IA: nunca llevan correo ni calendario', ['dia', 'comida', 'entreno'].some(k => /SECRETO/.test(VA.pack(k, D8, { ...S8, aiMail: true, aiCal: true }, { date: R, time: '10:00', min: 600 }, ''))), false); eq('otras IA: comida y entrenos solo en su pregunta', ['dia', 'comida', 'entreno', 'viaje'].map(k => VA.pack(k, D8, S8, { date: R, time: '10:00', min: 600 }, '')).map(t => [/LENTEJAS/.test(t), /PIERNAS/.test(t)].join()), ['false,false', 'true,false', 'false,true', 'false,false']);
  eq('foto: respuesta absurda descartada', [VF.readEstimate({ items: [{ n: 'x', g: -1, kcal: 5 }] }).ok, VF.readEstimate(null).ok, VF.readEstimate({ comida: false, items: [{ n: 'x', g: 1, kcal: 5 }] }).ok], [false, false, false]);
}
