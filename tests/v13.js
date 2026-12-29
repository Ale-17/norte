// Carrera, metas del año, proyectos y viajes. Datos ficticios.
import * as P from '../app/js/path.js';
import * as L from '../app/js/logic.js';
import * as S from '../app/js/store.js';
import * as D2 from '../app/js/day.js';
import { winsMd } from '../app/js/io.js';

const R = '2027-02-17', at = Date.parse('2027-01-05T12:00:00Z');
export function run(eq, DB) {
  const c = { topics: [{ t: 'A', d: true, at: '2027-02-14', n: 0 }, { t: 'B', d: true, at: '2027-02-12', n: 1 }, { t: 'C', d: true, at: '2027-01-01', n: 3 }, { t: 'D', d: false }], study: [{ d: '2027-02-15', min: 45 }, { d: '2027-02-01', min: 60 }, { d: '2026-12-01', min: 30 }], exam: '2027-02-20' }, p = P.prep(c, R);
  eq('carrera: temario, repasos y estudio', [p.done, p.of, p.again.map(x => x.t.t), p.days, p.week, p.total, p.next], [3, 4, ['A'], 3, 45, 135, 'D']); eq('carrera: sin temario no hay porcentaje', [P.prep({}, R).p, P.prep({}, R).next], [null, '']); eq('carrera: minutos del año', P.studyMin([c], '2027'), 105);
  const g = (id, o = {}) => ({ id, title: id, status: 'activo', level: 'anual', createdAt: at, ...o }), G = [g('a', { due: '2027-12-31' }), g('b', { due: '2027-03-31', parent: 'a', level: 'trimestral' }), g('c', { parent: 'b', level: 'mensual' }), g('d', { due: '2028-06-01' }), g('e', { due: '2026-12-31' }), g('f', { status: 'descartado' }), g('h', { due: '2026-05-01', status: 'conseguido' })], T = y => P.yearTree(G, y, R).map(t => t.g.id + ':' + t.kids.map(k => k.id).join(''));
  eq('metas: cada año con lo suyo, sin repetir', [T('2027'), T('2028'), T('2026')], [['a:bc', 'e:'], ['d:'], ['e:', 'h:']]); eq('metas: un ciclo no esconde nada', P.yearTree([g('x', { parent: 'y' }), g('y', { parent: 'x' })], '2027', R).flatMap(t => [t.g, ...t.kids]).length, 2);
  const db = DB({ projects: [{ id: 'p', title: 'P', status: 'pausado', createdAt: at }], tasks: [{ id: 't', title: 'Dormida', project: 'p', prio: 3, status: 'todo', due: '2027-02-10', time: '', createdAt: at }, { id: 'u', title: 'Viva', status: 'todo', due: R, createdAt: at }] }), on = DB({ ...db, projects: [{ ...db.projects[0], remind: true }] });
  eq('proyectos: en pausa no avisa, salvo que se pida', [L.rankTasks(db, R).map(r => r.t.id), L.rankTasks(on, R).length, L.replan(db, R).length, db.tasks.length], [['u'], 2, 0, 2]); eq('proyectos: tope', P.wip([{ status: 'activo' }, { status: 'activo' }, { status: 'pausado' }], 1), { n: 2, max: 1, over: 1, full: true });
  const t = { id: 'v', title: 'Viaje', from: '2027-02-16', to: '2027-02-20', bookings: [{ t: 'Cena', date: '2027-02-17', time: '21:00' }, { t: 'Idea', date: '2027-02-17', time: '20:00', idea: true }, { t: 'Vuelo', date: '2027-02-16', time: '08:00' }] }, V = DB({ trips: [t] });
  eq('viaje: el siguiente ignora ideas y lo pasado', [P.nextStop(t, { date: R, min: 600 })?.t, P.nextStop(t, { date: R, min: 1300 })], ['Cena', null]); eq('viaje: una idea no llega a la agenda', L.agenda(V, R, R).filter(x => x.time).map(x => x.title), ['Cena']); eq('viaje: el modo termina solo', [P.travel(V, { tripOn: 'v' }, R)?.id, P.travel(V, { tripOn: 'v' }, '2027-02-21'), P.travel(V, { tripOn: '' }, R)], ['v', null, null]);
  eq('viaje: calma lo que no urge', P.calm([{ sev: 1, group: 'proyectos' }, { sev: 3, group: 'dinero' }, { sev: 1, group: 'personal' }], t).length, 2); eq('viaje: hora de casa', [P.zoneGap('Asia/Tokyo', 'Europe/Madrid', '2027-02-17'), P.homeTime('06:30', 480), P.zoneGap('Zona/Falsa', 'Europe/Madrid', R)], [480, '22:30 del día antes', 0]);
  eq('logros: lo confidencial no sale', /Secreto/.test(winsMd([{ title: 'Uno', date: R }, { title: 'Secreto', date: R, conf: true }])), false);
}
