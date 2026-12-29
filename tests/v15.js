// Tipo de día, listas, revisión elegida y puesta a punto. Datos ficticios.
import * as MD from '../app/js/modes.js';
import * as D2 from '../app/js/day.js';
import * as L from '../app/js/logic.js';
import * as S from '../app/js/store.js';

const R = '2027-02-17', now = { date: R, time: '08:00', min: 480 }, st = { ...S.DEFAULTS, workFrom: '09:00', workTo: '17:00', setup: true };
export function run(eq, DB) {
  const trip = { id: 'v', title: 'V', from: R, to: R }, D = DB({ sessions: [{ id: 's', title: 'Fuerza', date: R, kind: 'fuerza' }, { id: 'o', title: 'Otra', date: '2027-02-18', kind: 'fuerza' }], trips: [trip] }), m = (k, d = R) => ({ ...st, dayMode: { d, k } });
  eq('modo: vale solo ese día y el viaje entra solo', [MD.modeOf(D, st, R), MD.modeOf(D, m('descanso'), R), MD.modeOf(D, m('descanso', '2027-02-16'), R), MD.modeOf(D, { ...st, tripOn: 'v' }, R), MD.modeOf(D, { ...m('normal'), tripOn: 'v' }, R), MD.modeOf(D, m('nada'), R)], ['normal', 'descanso', 'normal', 'viaje', 'normal', 'normal']);
  const N = DB({ sessions: D.sessions }), k = (md, d = now) => { const x = MD.shape(N, st, md, d.date); return D2.plan(x.D, d, x.s).items.concat(D2.plan(x.D, d, x.s).later).map(i => i.k).filter(i => ['work', 'train'].includes(i)).sort(); };
  eq('modo: jornada y entreno según el día', ['normal', 'trabajo', 'viaje', 'descanso'].map(x => k(x)), [['train', 'work'], ['train', 'work'], ['train'], []]); eq('modo: trabajar en sábado', [k('normal', { ...now, date: '2027-02-20' }), k('trabajo', { ...now, date: '2027-02-20' })], [[], ['work']]);
  const x = MD.shape(N, st, 'descanso', R); eq('modo: conserva lo esencial y no toca datos', [['ahora', 'pulso', 'atajos', 'plan', 'atencion'].every(b => x.blocks.includes(b)), x.blocks.includes('correo'), x.D.sessions.length, N.sessions.length, st.workDays.length], [true, false, 1, 2, 5]);
  eq('modo: lo cambiado manda y lo demás sigue igual', [MD.shape(N, { ...st, modes: { descanso: { hide: ['dinero'], train: true } } }, 'descanso', R)].map(y => [y.blocks.includes('dinero'), y.blocks.includes('correo'), y.D.sessions.length, y.s.workDays.includes(2)]), [[false, true, 2, false]]);
  const r = { ...st, rut: { dia: ['Agua', 'Estirar'], noche: ['Leer'], viaje: ['Pasaporte'] } }, ids = (s, md, min) => MD.lists(s, md, { ...now, min }).map(l => l.id);
  eq('listas: cada una a su hora', [ids(r, 'normal', 480), ids(r, 'normal', 800), ids(r, 'normal', 1300), ids(r, 'viaje', 800), ids(st, 'viaje', 480)], [['dia'], [], ['noche'], ['viaje'], []]);
  const a = { ...r, rutd: MD.tick(r, R, 'dia:0') }, b = { ...a, rutd: MD.tick(a, R, 'dia:1') }; eq('listas: se marcan, terminan y mañana vuelven', [MD.lists(a, 'normal', now)[0].items.map(i => i.d), ids(b, 'normal', 480), MD.lists(b, 'normal', { ...now, date: '2027-02-18' })[0].items.some(i => i.d), MD.tick(a, R, 'dia:0').k], [[true, false], [], false, []]);
  eq('listas: texto limpio', MD.lines('- Agua\n\n• Agua\n  Leer '), ['Agua', 'Leer']);
  const H = DB({ tasks: [{ id: 't', title: 'T', status: 'done', doneAt: '2027-02-10', createdAt: Date.parse('2027-01-02') }], reviews: [{ id: 'dia-2027-02-15' }] }), due = (revDay, date, min) => L.dueReview(H, { date, min }, { ...st, revDay })?.type; eq('revisión: el día elegido', [due('dom', '2027-02-14', 1000), due('lun', '2027-02-14', 1000), due('lun', '2027-02-15', 700), due('no', '2027-02-15', 700)], ['semana', undefined, 'semana', undefined]);
  eq('puesta a punto: se ofrece una vez y se puede saltar', [D2.next(DB({}), now, S.DEFAULTS).find(y => y.id === 'setup')?.alt?.[1], D2.next(DB({}), now, { ...S.DEFAULTS, setup: true }).some(y => y.id === 'setup')], ['inifin', false]);
}
