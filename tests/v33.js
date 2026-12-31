// Mis días: llegar a la pantalla y ver cada día.
import { places, dayAsk } from '../app/js/find.js';
import { asks, streak, usual, score, seal } from '../app/js/score.js';
import { findSubs, charges, subMonth } from '../app/js/money.js';
import { parse } from '../app/js/parse.js';

export async function run(eq) {
  const pl = s => places(s).map(p => p[0]);
  eq('buscador: se llega a Mis días con varias palabras', ['puntuación de los días', 'ver la nota del día', 'mis días', 'puntuacion', 'score'].map(s => pl(s)[0]), Array(5).fill('dia'));
  eq('buscador: el resumen ofrece los días y las revisiones', pl('resumen'), ['dia', 'revisiones']);
  eq('buscador: con una errata y sin confundir una búsqueda', [pl('suscripcoines')[0], pl('gasolina'), pl('pizza con ensalada'), pl(''), pl('de')], ['suscripciones', [], [], [], []]);
  eq('buscador: la nota de un día concreto', ['nota de ayer', '¿cómo fue el martes?', 'miércoles', 'cómo ha ido hoy', 'cena de ayer', 'dentista el martes', 'nota de enero'].map(x => dayAsk(x, '2027-02-17')), ['2027-02-16', '2027-02-16', '2027-02-10', '2027-02-17', '', '', '']);
  const now = { date: '2027-02-17', min: 1300 }, db = o => ({ meals: [], workouts: [], sessions: [], daily: [], scores: [], ...o }), W = { id: 'w', date: '2027-02-17', state: 'done', title: 'Fuerza', ex: [{ sets: [{ d: true }, { d: true }] }] }, ids = (D, rec) => asks(score(D, {}, '2027-02-17', now, rec)).map(q => q.id);
  eq('nota: solo se pregunta lo que falta', [ids(db()), ids(db({ workouts: [W] }), { f: { c1: 75, c2: 75, c3: 75, c4: 75, c5: 75, s1: 75, s2: 75 }, w: {} }), ids(db({ sessions: [{ id: 'd', date: '2027-02-17', kind: 'descanso' }] }), { f: { c1: 75, c2: 75, c3: 75, c4: 75, c5: 75 }, w: {} })], [['c1', 'c5', 'c2', 'c4', 'c3', 'rest', 's1', 's2', 's3', 's4'], ['s3', 's4'], ['s1', 's2', 's3', 's4']]);
  const half = score(db(), {}, '2027-02-17', now, { f: { c1: 75 }, w: {} }); eq('nota: a medias se guarda pendiente, sin ceros', (x => [x.closed, x.C, x.N, x.f.c1])(seal(half, { f: { c1: 75 } }, 5)), [0, null, undefined, 75]);
  const sc = (id, N, closed = 1) => ({ id, N, closed }); eq('nota: días seguidos, con hoy por cerrar', [streak([sc('2027-02-16', 80), sc('2027-02-15', 80), sc('2027-02-13', 80)], '2027-02-17'), streak([sc('2027-02-17', 80, 0), sc('2027-02-16', 80)], '2027-02-17'), streak([], '2027-02-17')], [2, 1, 0]);
  eq('nota: la media pide cinco días y no cuenta el propio', [usual([10, 11, 12, 13].map(n => sc(`2027-02-${n}`, 80)), '2027-02-17'), usual([10, 11, 12, 13, 14, 17].map(n => sc(`2027-02-${n}`, n === 17 ? 0 : 80)), '2027-02-17')], [null, 80]);
  const p = s => (r => [r.kind, r.every, r.amount, r.title])(parse(s, '2027-02-17')); eq('subs: frases con trimestre y semestre', ['Gimnasio 90 € al trimestre', 'Revista 24 € trimestral', 'Seguro 120 € cada 6 meses', 'Netflix 9,99 al mes', 'Dominio 12 € al año'].map(p), [['sub', 'quarterly', 90, 'Gimnasio'], ['sub', 'quarterly', 24, 'Revista'], ['sub', 'semiannual', 120, 'Seguro'], ['sub', 'monthly', 9.99, 'Netflix'], ['sub', 'yearly', 12, 'Dominio']]);
  const g = (date, i) => ({ id: 'q' + i, type: 'gasto', title: 'Revista ejemplo', amount: 24, date }); eq('subs: detecta un cobro trimestral', findSubs(['2026-08-31', '2026-11-30', '2027-02-10'].slice(0, 2).map(g), [], '2027-02-17').map(x => [x.every, x.next]), [['quarterly', '2027-02-28']]);
  const Q3 = { id: 's', title: 'Revista', amount: 24, every: 'quarterly', next: '2027-02-28', anchor: 28 }; eq('subs: la trimestral cuenta entera en su mes', [charges([Q3], '2027-01-01', '2027-12-31').map(x => x.date), ['2027-02', '2027-03', '2027-05'].map(m => subMonth({ subs: [Q3], tx: [] }, m).reduce((a, x) => a + x.amount, 0))], [['2027-02-28', '2027-05-28', '2027-08-28', '2027-11-28'], [24, 0, 24]]);
  const css = await (await fetch('../app/css/app.css')).text(), js = await (await fetch('../app/js/views-balance.js')).text();
  eq('estilos: el botón del repaso no mueve el texto de la nota', [/^\.stx\{position:absolute/m.test(css), /class="stx"/.test(js)], [true, false]);
}
