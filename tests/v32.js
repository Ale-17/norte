// Preguntar a los propios datos.
import { find, span, read, ideas, isAsk } from '../app/js/find.js';

const R = '2027-02-17';
export async function run(eq) {
  const g = (id, title, amount, date, cat = '') => ({ id, type: 'gasto', title, amount, date, cat }), w = (id, date, o) => ({ id, date, state: 'done', title: 'Rutina', kind: 'fuerza', min: 60, ...o });
  const D = { tx: [g('a', 'Gasolina', 40, '2027-02-03', 'Transporte'), g('b', 'Gasolina', 50, '2027-01-10', 'Transporte'), g('c', 'Gasolina', 30, '2026-12-20', 'Transporte'), g('d', 'Cena', 25, '2027-02-10', 'Restaurantes'), { id: 'n', type: 'ingreso', title: 'Gasolina devuelta', amount: 9, date: '2027-02-04' }],
    meals: [{ id: 'm1', title: 'Pizza', date: '2027-02-12' }, { id: 'm2', title: 'Pizza con ensalada', date: '2027-01-12' }],
    workouts: [w('w1', '2027-02-01', { ex: [{ name: 'Press banca', sets: [{ kg: 60, reps: 8, d: true }, { kg: 90, reps: 1, d: false }] }] }), w('w2', '2027-02-08', { ex: [{ name: 'Press banca', sets: [{ kg: 62.5, reps: 6, d: true }] }] }), w('w3', '2027-02-09', { title: 'Tirada', kind: 'carrera', km: 8, min: 48 }), w('w4', '2027-02-11', { state: 'live', kind: 'carrera', km: 99 })],
    events: [{ id: 'e1', title: 'Cumple de Ana', type: 'cumple', date: '2020-03-01', repeat: 'yearly' }, { id: 'e2', title: 'Dentista', date: '2027-01-02' }], goals: [{ id: 'g', title: 'Salir tres veces por semana' }],
    daily: [{ date: '2027-02-15', sleep: 7, weight: 80 }, { date: '2027-02-16', sleep: 8, weight: 79.5 }, { date: '2026-10-01', sleep: 2, weight: 90 }] };
  const A = (s, per) => find(s, D, R, per).A[0] || {}, pick = (o, ...k) => k.map(x => o[x]);
  eq('preguntar: cuánto en total, en un mes y el año pasado', [pick(A('¿Cuánto he gastado en gasolina?'), 'k', 'total', 'n'), pick(A('gasolina en enero'), 'total', 'n'), pick(A('gasolina 2026'), 'total', 'n'), pick(A('cuánto he gastado este mes'), 'total', 'n')], [['tx', 120, 3], [50, 1], [30, 1], [65, 2]]);
  eq('preguntar: los ingresos no cuentan como gasto', find('gasolina', D, R).groups.find(x => x.c === 'tx').l.map(x => x.id), ['a', 'b', 'c']);
  eq('preguntar: última vez', [read('última vez que comí pizza', R).when, pick(A('última vez que comí pizza'), 'k', 'last', 'n'), pick(A('hace cuánto no entreno'), 'k', 'last')], [true, ['meals', '2027-02-12', 2], ['gym', '2027-02-09']]);
  eq('preguntar: marca y kilómetros, solo con series hechas y entrenos acabados', [pick(A('mejor marca en press banca'), 'k', 'best', 'by', 'at'), pick(A('cuánto he corrido este año'), 'k', 'km', 'n')], [['ex', 62.5, 'kg', '2027-02-08'], ['gym', 8, 1]]);
  eq('preguntar: sueño y peso recientes', [pick(A('cuánto duermo'), 'v', 'n'), pick(A('mi peso'), 'v', 'diff', 'n')], [[7.5, 2], [79.5, -.5, 2]]);
  eq('preguntar: cuándo es', [pick(A('cuándo es el cumple de Ana'), 'k', 'title', 'date', 'days'), A('dentista').k], [['next', 'Cumple de Ana', '2027-03-01', 12], undefined]);
  eq('buscar: por el principio de la palabra', find('ana', D, R).groups.map(x => x.c), ['events']);
  eq('buscar: con una errata', [find('gasolna', D, R).fuzzy, A('gasolna').total, find('gasolina', D, R).fuzzy, find('xyzzy', D, R).groups.length], [true, 120, false, 0]);
  eq('preguntar: un tramo elegido a mano manda', [A('gasolina en enero', null).total, A('gasolina', { a: '2027-02-01', b: '2027-02-28', n: 'Este mes' }).total], [120, 40]);
  eq('preguntar: los meses se cuentan hasta hoy', (m => [m.length, m.at(-1).m, m.slice(-3).map(x => x.v)])(A('gasolina').months), [6, '2027-02', [30, 50, 40]]);
  eq('preguntar: tramos', ['el mes pasado', 'los últimos 7 días', 'en marzo', 'ayer', 'la semana pasada'].map(s => (p => [p.a, p.b])(span(s, R).p)), [['2027-01-01', '2027-01-31'], ['2027-02-11', '2027-02-17'], ['2026-03-01', '2026-03-31'], ['2027-02-16', '2027-02-16'], ['2027-02-08', '2027-02-14']]);
  eq('preguntar: ideas solo con datos propios', [ideas({}, R), ideas(D, R).map(x => x[1])], [[], ['Cuánto en Gasolina', 'Mejor marca en Press banca', 'Última vez Pizza', 'Transporte este mes', 'Cuánto he corrido este año']]);
  const css = await (await fetch('../app/css/app.css')).text(); eq('estilos: nada esconde las líneas de tendencia', /(?:^|[},])\.(?:tl|ta)(?::empty)?\{/m.test(css), false);
  eq('preguntar: qué es una pregunta', ['¿Cuánto llevo?', 'cuándo es la boda', 'cuadro nuevo', '30 en gasolina'].map(isAsk), [true, true, false, false]);
}
