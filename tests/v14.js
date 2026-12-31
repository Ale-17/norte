// Revisión semanal, sugerencias, lo que se cuenta a la IA y lo compartido. Datos ficticios.
import * as X from '../app/js/hints.js';
import * as W from '../app/js/share.js';
import { allowed } from '../app/js/ai.js';
import { looks } from '../app/js/notebook.js';
import { readAds } from '../app/js/homes.js';
import { parse } from '../app/js/parse.js';
import * as S from '../app/js/store.js';
import * as VW from '../app/js/views-week.js';

const R = '2027-02-17', at = Date.parse('2027-01-05T12:00:00Z'), now = { date: R, time: '10:00', min: 600 }, st = { ...S.DEFAULTS };
export function run(eq, DB) {
  const ev = { id: 'e', title: 'Reunión', date: R, time: '10:40', type: 'evento', area: 'vida' }, t = { id: 't', title: 'Corta', status: 'todo', dur: 25, due: R, createdAt: at }, ids = (D, ...a) => X.suggest(DB(D), now, st, ...a).map(x => x.id);
  eq('sugerencias: vacío no inventa', ids({}), []); eq('sugerencias: tarea que cabe en el hueco, con su motivo', X.suggest(DB({ events: [ev], tasks: [t] }), now, st)[0]?.why, '25 min, antes de Reunión');
  eq('sugerencias: no repite lo de «Ahora» ni propone lo que no cabe', [ids({ events: [ev], tasks: [t] }, 'todo', 't-t'), ids({ events: [ev], tasks: [{ ...t, dur: 60 }] }), ids({ events: [ev], tasks: [{ ...t, dur: null }] })], [[], [], []]);
  eq('sugerencias: pospuesta no sale y luego vuelve', ['2027-02-18', '2027-02-16'].map(until => ids({ events: [ev], tasks: [t], meta: [{ id: 'notices', list: [{ id: 'h-gap-t', until }] }] }).length), [0, 1]);
  const s = { id: 's', title: 'Piernas', date: R, kind: 'fuerza' }; eq('sugerencias: descanso solo con un dato de hoy', [ids({ sessions: [s] }), ids({ sessions: [s], daily: [{ id: R, date: R, sleep: 5 }] }), ids({ sessions: [s], daily: [{ id: '2027-02-16', sleep: 5 }] })], [[], ['h-easy-' + R], []]);
  const cert = { id: 'c', title: 'Examen A', status: 'curso', exam: '2027-02-27', study: [{ d: '2027-02-10', min: 30 }] }; eq('sugerencias: examen cerca sin estudio reciente', [X.suggest(DB({ certs: [cert] }), now, st)[0]?.why, ids({ certs: [{ ...cert, study: [{ d: '2027-02-16', min: 30 }] }] }), ids({ certs: [cert] }, 'personal')], ['Examen en 10 días · sin estudiar 7 días', [], []]);
  const pr = { id: 'p', title: 'P', status: 'bloqueado', blocked: 'Falta una respuesta', createdAt: at, area: 'proyectos' }; eq('decisiones: bloqueado y espera vencida', X.decide(DB({ projects: [pr], tasks: [{ ...t, wait: 'Taller', since: '2027-02-10', review: R }] }), R).map(x => x.go), ['pedidos', 'proyecto-p']);
  const close = (d, C) => ({ id: d, date: d, v: 2, f: {}, w: {}, rest: 'adapt', C, T: 100, S: 80, closed: 1 }), D = DB({ scores: [close('2027-02-15', 80), close('2027-02-16', 60)], accounts: [{ id: 'a', title: 'CUENTA', balance: 9999 }] }), w = X.weekly(D, st, '2027-02-15', now);
  eq('semana: media de lo cerrado y sin conclusión con datos insuficientes', [w.now.ok, w.now.c, w.vs, w.b, JSON.stringify(w).includes('9999')], [2, 70, null, '2027-02-21', false]);

  const full = (n, C) => Array.from({ length: 7 }, (_, i) => close(`2027-02-${String(n + i).padStart(2, '0')}`, C)), two = full(8, 70); eq('semana: compara a partir de tres días cerrados', [2, 3].map(n => X.weekly(DB({ scores: [...two, ...full(15, 80).slice(0, n)] }), st, '2027-02-15', { ...now, date: n === 2 ? R : '2027-02-18' }).vs?.c ?? null), [null, 10]);
  const E2 = ['2027-02-16', '2027-02-19', '2027-02-24', '2027-03-05'].map((date, i) => ({ id: 'z' + i, title: 'Z' + i, date, type: 'evento', area: 'vida' })); eq('semana: viene lo que queda de esta y la siguiente', [X.weekly(DB({ events: E2 }), st, '2027-02-15', now).next.map(x => x.title), X.weekly(DB({ events: E2 }), st, '2027-02-08', now).next.map(x => x.title)], [['Z1', 'Z2'], ['Z1', 'Z2']]);

  const M = DB({ tasks: [{ ...t, title: 'TAREA' }], projects: [{ id: 'q', title: 'CLIENTE', status: 'activo', conf: true, createdAt: at }], memory: [{ id: 'm1', text: 'GUSTO' }, { id: 'm2', text: 'LESION', area: 'cuerpo' }, { id: 'm3', text: 'AHORRO', area: 'dinero' }], tx: [{ id: 'x', type: 'gasto', amount: 12, cat: 'CAFE', date: R }], meals: [{ id: 'k', title: 'LENTEJAS', date: R, type: 'comida' }], accounts: [{ id: 'a', title: 'CUENTA' }], gcal: [{ id: 'g', title: 'GOOGLE', date: R }], mail: [{ id: 'i', subject: 'CORREO' }], trips: [{ id: 'v', title: 'VIAJE', from: '2027-03-01' }], certs: [], wishes: [] });
  const has = p => ['TAREA', 'CLIENTE', 'GUSTO', 'LESION', 'AHORRO', 'CAFE', 'LENTEJAS', 'CUENTA', 'GOOGLE', 'CORREO', 'VIAJE'].filter(k => W.write(p, M, { ...st, aiCal: true, aiMail: true, aiFin: true, aiHealth: true }, now, '', allowed).includes(k));
  eq('IA: solo sale lo marcado', [has([]), has(['tareas']), has(['agenda']), has(['sobremi']), has(['sobremi', 'comida']), has(['gastos', 'sobremi'])], [[], ['TAREA'], ['VIAJE'].filter(() => false), ['GUSTO'], ['GUSTO', 'LESION', 'LENTEJAS'], ['GUSTO', 'AHORRO', 'CAFE']]);
  eq('IA: con todo marcado siguen fuera patrimonio, cliente, Google y correo', has(Object.keys(W.CATS)).filter(k => ['CLIENTE', 'CUENTA', 'GOOGLE', 'CORREO'].includes(k)), []);

  const g = x => X.guess(x, looks, y => readAds(y)); eq('compartido: reconoce qué es y si duda no decide', [g('Sentadilla 4x8 80kg\nPress banca 4x10 60kg'), g('Tu pedido AB-123456 llega mañana https://envios.example/x1'), g('Piso con luz 250.000 € 80 m² https://www.idealista.com/inmueble/1/'), g('Llamar al fisio')], ['rutina', 'pedido', 'vivienda', '']);
  eq('compartido: datos del pedido sin inventar', [X.readOrder('Zapatillas azules\nPedido nº AB-123456\nTotal 59,90 €\nhttps://envios.example/x1.', l => parse(l, R).due), X.readOrder('Tu paquete', () => '')], [{ title: 'Zapatillas azules', url: 'https://envios.example/x1', num: 'AB-123456', amount: 59.9, eta: '' }, { title: 'Tu paquete', url: '', num: '', amount: null, eta: '' }]);
  eq('accesos: elegidos, desconocidos fuera y vuelta a los de siempre', [VW.quickOf({ quick: ['nota', 'nada', 'foco'] }), VW.quickOf({ quick: null }), VW.quickOf({ quick: ['nada'] }), VW.quickOf({ quick: ['nota', 'foco', 'tarea', 'evento'] }).length, VW.quickOf({ quick5: true, quick: ['nota', 'foco', 'tarea', 'evento'] }).length], [['nota', 'foco'], VW.QDEF, VW.QDEF, 5, 4]);
}
