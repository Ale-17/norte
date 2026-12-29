// Importar un histórico: formato, clasificación, enlaces, repetición, avisos y deshacer. Todo inventado.
import * as X from '../app/js/history.js';
import * as H from '../app/js/homes.js';
import { risk } from '../app/js/orders.js';
import { score } from '../app/js/score.js';

export function run(eq, DB) {
  const REF = '2031-05-20', r = (key, collection, data, o = {}) => ({ key: 'hist-' + key, collection, policy: 'preview_insert', evidence_level: 'declarado', data, source: 'Prueba', ...o }), file = (records, o = {}) => JSON.stringify({ format: X.FORMAT, generated_on: REF, records, ...o });
  const err = f => { try { f(); return ''; } catch (e) { return e instanceof SyntaxError ? 'json' : e.message; } }, cls = (R, D = {}, m = null) => X.classify(R, c => D[c] || [], m, REF), one = (R, D) => { const x = cls([R], D)[0]; return [x.state, x.on, x.lock]; };
  const mk = R => { let n = 0; return X.build(R, () => 'id' + ++n, 1000); };
  eq('histórico: archivo correcto', X.open(file([r('a', 'notes', { text: 'x' })], { not_recovered: ['Falta A', 3] })).missing, ['Falta A']);
  eq('histórico: roto, ajeno, vacío o copia', [err(() => X.open('{')), err(() => X.open('{"format":"otro","records":[]}')), err(() => X.open(file([]))), err(() => X.open('{"app":"norte"}')), err(() => X.open('null'))].map(x => x.slice(0, 26)), ['json', 'El archivo no es un históri', 'El histórico está vacío.', 'Es una copia de Norte. Usa', 'El archivo no es un históri'].map(x => x.slice(0, 26)));
  eq('histórico: el patrimonio no entra', /patrimonio/.test(err(() => X.open('{"format":"norte-private-finance-historical-v1","records":[1]}'))), true);
  eq('histórico: lo claro entra marcado y lo dudoso no', [one(r('a', 'goals', { title: 'Aprender esgrima', level: 'anual' })), one(r('b', 'goals', { title: 'Aprender esgrima', level: 'anual' }, { policy: 'review_only' }))], [['nuevo', true, false], ['revisar', false, false]]);
  eq('histórico: colecciones que no se importan', ['accounts', 'subs', 'tasks', 'vault', 'meta', 'scores', 'sessions', '__proto__', 'constructor'].map(c => one(r('a', c, { title: 'x', amount: 3 }))[0]), Array(9).fill('no'));
  eq('histórico: incompleto o repetido', cls([null, r('a', 'notes', { text: 'x' }), r('a', 'notes', { text: 'y' }), { ...r('b', 'notes', {}), data: [] }]).map(x => x.state), ['no', 'nuevo', 'no', 'no']);
  const w = cls([r('w', 'workouts', { title: 'Remo', kind: 'otro', state: 'done' }, { policy: 'review_only' })])[0];
  eq('histórico: sin fecha no se pone la de hoy', [w.state, w.lock, w.doc.date, w.why[0]], ['revisar', true, undefined, 'Falta: día']);
  eq('histórico: el día lo pone la persona', (d => [d.lock, d.on, d.doc.date])(X.setDay(w, '2031-05-02')), [false, false, '2031-05-02']); eq('histórico: día imposible', X.setDay(w, '2031-02-31').lock, true);
  eq('histórico: valores que no encajan', (x => [x.state, x.on, x.doc.kcal, x.why])(cls([r('m', 'meals', { title: 'Gazpacho', type: 'brunch', date: '2031-05-01', kcal: 'muchas' })])[0]), ['revisar', false, undefined, ['Sin leer: Momento, Calorías (kcal)']]);
  eq('histórico: lo desconocido no es cero', Object.keys(cls([r('m', 'meals', { title: 'Gazpacho', type: 'comida', date: '2031-05-01' })])[0].doc).sort(), ['date', 'tags', 'title', 'type']);
  eq('histórico: datos privados', [one(r('n', 'notes', { text: 'PIN: 0000' })), one(r('n', 'notes', { text: 'Se protege con PIN o huella' })), one(r('n', 'notes', { text: '4111 1111 1111 1111' }))].map(x => x[0]), ['revisar', 'nuevo', 'revisar']);

  const P = { title: 'Taller de cometas', status: 'activo' }, D = { projects: [{ id: 'p1', title: 'taller de Cometas', status: 'activo', next: 'Comprar tela' }], meals: [{ id: 'm1', date: '2031-05-01', type: 'cena', title: 'Sopa' }], daily: [{ id: '2031-05-02', date: '2031-05-02', weight: 70 }], tx: [{ id: 't1', amount: 12.5, date: '2031-05-03', title: 'Papelería' }] };
  eq('histórico: ya existe', one(r('p', 'projects', P), D), ['existe', false, true]); eq('histórico: mismo nombre con otro dato', one(r('p', 'projects', { ...P, status: 'terminado' }), D), ['conflicto', false, false]);
  eq('histórico: día con datos', one(r('d', 'daily', { date: '2031-05-02', note: 'Cansancio' }), D), ['conflicto', false, true]); eq('histórico: misma cena con otro plato', one(r('m', 'meals', { title: 'Tortilla', type: 'cena', date: '2031-05-01' }), D)[0], 'conflicto');
  eq('histórico: gasto que ya está en el banco', one(r('t', 'tx', { title: 'Tienda', amount: 12.5, date: '2031-05-04', type: 'gasto' }), D)[0], 'conflicto'); eq('histórico: ingresos fuera', one(r('t', 'tx', { title: 'x', amount: 1, date: '2031-05-04', type: 'ingreso' }))[0], 'no');
  eq('histórico: nombres parecidos', [X.alike('Curso de vela', 'Curso de vela avanzado'), X.alike('Monitor Kayak Mar', 'Monitor Mar Buceo'), X.alike('', 'x')], [true, false, false]);

  const G = r('g', 'gifts', { title: 'Cometa roja', who: 'Alma', status: 'recibido' }), O = r('o', 'orders', { title: 'Cometa roja', shop: 'Vientos', status: 'recibido', amount: 20, gift: 'hist-g' });
  const a = mk(cls([O, G])); eq('histórico: primero lo enlazado, con su identificador', [a.list.map(x => x[0]), a.list[1][2].gift === a.list[0][1], a.list[1][2].imp.k, a.list[1][2].date], [['gifts', 'orders'], true, 'hist-o', undefined]);
  const off = cls([O, G]); off[1].on = false; const b = mk(off); eq('histórico: sin el destino no queda enlace', [b.list.length, b.list[0][2].gift, b.cut.length, X.loose(off[0], off)], [1, undefined, 1, ['Cometa roja']]);
  const bad = cls([r('o', 'orders', { title: 'Hilo', gift: 'hist-p' }), r('p', 'projects', P)]); eq('histórico: enlace a otro tipo', [mk(bad).list.find(x => x[0] === 'orders')[2].gift], [undefined]);
  const st = Object.fromEntries(a.list.map(([c, id, d]) => [c, [{ ...d, id, updatedAt: 9 }]])), meta = { lots: [a.lot] };
  eq('histórico: repetir el archivo no duplica', cls([O, G], st, meta).map(x => [x.state, x.on]), [['existe', false], ['existe', false]]); eq('histórico: y con el nombre cambiado tampoco', cls([G], { gifts: [{ ...st.gifts[0], title: 'Otro nombre' }] }, meta)[0].state, 'existe');
  eq('histórico: lo borrado no vuelve solo', cls([O, G], {}, meta).map(x => [x.state, x.on]), [['revisar', false], ['revisar', false]]);
  const get = (c, id) => (st[c] || []).find(x => x.id === id), all = c => st[c] || []; eq('histórico: deshacer el lote', (u => [u.out.length, u.keep.length, u.refs.length])(X.unmake(a.lot, get, all)), [2, 0, 0]);
  st.orders[0].status = 'devuelto'; eq('histórico: lo cambiado se queda y pierde el enlace', (u => [u.out.map(x => x[0]), u.keep.map(x => x[0]), u.refs.map(x => x[2])])(X.unmake(a.lot, get, all)), [['gifts'], ['orders'], ['gift']]);

  const late = cls([r('o', 'orders', { title: 'Farol', status: 'camino', eta: '2031-05-01', need: '2031-05-10' }, { policy: 'review_only' })])[0].doc; eq('histórico: una compra antigua no avisa de retraso', [risk(late, REF), late.eta, /Entrega prevista.*2031/.test(late.notes)], [null, undefined, true]);
  const home = cls([r('h', 'homes', { title: 'Faro', status: 'vista', price: 90000 })])[0].doc; eq('histórico: vivienda sin comprobar', [H.seenOf({ ...home, imp: {}, updatedAt: Date.now() }), home.legal, H.verdict({ id: 'h', ...home, imp: {}, updatedAt: Date.now() }, [], {}, REF).miss.includes('Comprobar si sigue publicada')], ['', 'pendiente', true]);
  const day = { ...DB, workouts: [{ id: 'w', state: 'done', date: '2031-05-01', title: 'Remo', ex: [] }], meals: [{ id: 'm', date: '2031-05-01', type: 'cena', title: 'Sopa', tags: [] }], daily: [], scores: [], sessions: [] }; eq('histórico: sin datos completos no hay nota', (s => [s.ready, s.total])(score(day, {}, '2031-05-01', { date: REF })), [null, null]);
}
