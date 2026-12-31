// Repaso del plan: superseries, enlace con WHOOP, motivo del descanso. Datos ficticios.
import * as N from '../app/js/notebook.js';
import { overlay } from '../app/js/wlive.js';
import * as Q from '../app/js/score.js';
import * as S from '../app/js/store.js';

const R = '2027-02-17';
export function run(eq, DB) {
  const f = t => N.read(t).ex.map(e => [e.name, e.n, e.reps, e.kg, e.each, e.g || '']);
  eq('cuaderno: superserie con vueltas en la cabecera', f('Superserie x3\nCurl martillo 12 reps 12,5 kg por mano\nPress hombro 10 reps\n\nPlancha 3x45 s'), [['Curl martillo', 3, '12', 12.5, true, 'Superserie x3'], ['Press hombro', 3, '10', null, false, 'Superserie x3'], ['Plancha', 3, '45 s', null, false, '']]);
  eq('cuaderno: circuito por rondas', f('Circuito 4 rondas\n10 burpees\n30 s plancha\n12 kettlebell swing 16 kg'), [['Burpees', 4, '10', null, false, 'Circuito 4 rondas'], ['Plancha', 4, '30 s', null, false, 'Circuito 4 rondas'], ['Kettlebell swing', 4, '12', 16, false, 'Circuito 4 rondas']]);
  eq('cuaderno: A1 y A2 van juntos', f('A1. Curl 3x12\nA2. Remo 3x10 40 kg\nB1. Fondos 3x8').map(x => [x[0], x[5]]), [['Curl', 'Superserie A'], ['Remo', 'Superserie A'], ['Fondos', 'Superserie B']]);
  const u = N.read('Circuito\n10 burpees\n20 sentadillas'); eq('cuaderno: sin vueltas no se inventan', [u.ex, u.left], [[], ['10 burpees', '20 sentadillas']]);
  eq('WHOOP: el texto conserva la superserie', N.forWhoop({ kind: 'fuerza', ex: [{ name: 'Curl', g: 'Superserie A', sets: [{ d: true, reps: 12, kg: 10 }] }, { name: 'Remo', g: 'Superserie A', sets: [{ d: true, reps: 10, kg: 20 }] }] }).split('\n').slice(1, 4), ['Superserie A:', 'Curl: 1 serie de 12 repeticiones, 10 kg.', 'Remo: 1 serie de 10 repeticiones, 20 kg.']);

  const m = (id, o = {}) => ({ id, date: R, startedAt: '', state: 'done', kind: 'fuerza', title: id, ex: [], ...o }), w = (id, t, o = {}) => ({ id, date: R, startedAt: t, kind: 'fuerza', title: 'W', strain: 9, ...o }), link = (W, L) => { const x = overlay([], W, { days: [], workouts: L }).workouts; return [x.map(y => `${y.id}:${y.wid || ''}`), x.length]; };
  eq('WHOOP: sin hora y sin duda se enlaza', link([m('a')], [w('w1', '10:00')]), [['a:w1'], 1]); eq('WHOOP: con duda no se enlaza solo', link([m('a')], [w('w1', '10:00'), w('w2', '19:00')]), [['a:', 'w1:', 'w2:'], 3]);
  eq('WHOOP: manda lo elegido', link([m('a', { wl: 'w2' })], [w('w1', '10:00'), w('w2', '19:00')]), [['a:w2', 'w1:'], 2]); eq('WHOOP: separado no se vuelve a enlazar', link([m('a', { wl: 'no', startedAt: '10:00' })], [w('w1', '10:00')]), [['a:', 'w1:'], 2]);
  eq('WHOOP: gana la hora más cercana', link([m('a', { startedAt: '18:10' }), m('b', { startedAt: '18:55' })], [w('w1', '19:00'), w('w2', '18:05')]), [['a:w2', 'b:w1'], 2]);

  const D = DB({ sessions: [{ id: 's', title: 'P', date: R, kind: 'fuerza' }] }), now = { date: R, time: '22:00', min: 1320 }, rec = { id: R, f: {}, w: {}, rest: 'adapt', why: 'Cansancio' }, X = Q.score(D, S.DEFAULTS, R, now, rec);
  eq('descanso: el motivo se guarda y no puntúa', [Q.seal(X, rec, 1).why, X.t.v, Q.score(D, S.DEFAULTS, R, now, { ...rec, why: '' }).t.v, 'why' in Q.seal(X, { ...rec, rest: '' }, 1)], ['Cansancio', null, null, false]);
}
