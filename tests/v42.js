// Versión 3: escenas de cada sitio, dibujos en vivo, selector propio y cabeceras con lo siguiente que toca.
import { addDays } from '../app/js/util.js';
import { placeOf, placePic, SCENES } from '../app/js/places.js';
import * as C from '../app/js/cover.js';
import * as Q from '../app/js/score.js';
import * as K from '../app/js/picker.js';

export async function run(eq) {
  const P = (...a) => placeOf(...a);
  eq('escenas: cada destino tiene la suya', [P('Fin de semana en París'), P('Escapada', 'Lisboa'), P('Viaje', 'Nueva York'), P('Ver auroras en Islandia'), P('Grecia'), P('Tokio'), P('Marrakech')], ['paris', 'lisboa', 'nuevayork', 'norte', 'grecia', 'japon', 'desierto']);
  eq('escenas: manda el sitio sobre el nombre', P('Boda de unos amigos', 'Sevilla'), 'sevilla');
  eq('escenas: el tipo decide si no se reconoce nada', [P('Media de otoño', '', 'competicion'), P('Algo', '', 'evento'), P('Algo', '', 'destino'), P('Casa Uno', '', 'restaurante'), P('Algo')], ['carrera', 'concierto', 'ciudad', 'mesa', 'playa']);
  eq('escenas: una carrera es una carrera aunque sea en otra ciudad', P('Maratón de otoño', 'Valencia', 'competicion'), 'carrera');
  eq('escenas: todas se dibujan enteras', SCENES.filter(k => { const s = String(placePic(k)); return /undefined|NaN|\[object/.test(s) || new DOMParser().parseFromString(s, 'text/html').querySelectorAll('path,rect,circle').length < 8; }), []);
  eq('escenas: una desconocida no rompe', /<svg/.test(String(placePic('nada'))), true);
  eq('restaurantes: el plato sale del nombre', ['Trattoria Uno', 'Sushi Dos', 'Asador Tres', 'Casa Cuatro'].map(C.cookOf), ['pizza', 'sushi', 'chuleton', '']);
  eq('pedidos: el dibujo solo si se reconoce', [C.known('Zapatillas de correr'), C.known('xyz')], [true, false]);
  eq('formularios: el dibujo sigue a lo escrito', [!!C.live('trip', { title: 'Roma', kind: 'viaje' }).scene, C.live('trip', { title: '', kind: 'viaje' }).scene, !!C.live('order', { title: 'Libro' }).pic, C.live('task', { title: 'Algo' })], [true, undefined, true, {}]);
  eq('escenas: el texto escrito no entra como código', /<img/.test(String(C.cover({ title: '<img src=x>', kind: 'viaje' }))), false);
  const now = { date: '2027-02-17', min: 600 }, db = { workouts: [], sessions: [], daily: [], scores: [], meals: [] };
  eq('nota: un día sin registros no pinta nada', (x => [x.c.est, x.t.est, x.s.est, x.total])(Q.score(db, {}, '2027-02-10', now)), [null, null, null, null]);
  eq('selector: febrero de 2027 empieza en lunes', K.grid('2027-02')[0], '2027-02-01');
  const css = await (await fetch('../app/css/app.css')).text(); eq('versión 3: los campos de fecha tienen selector propio', /\.pkb/.test(css) && /\.pkp/.test(css), true);
}
export async function run2(eq) {
  const K = await import('../app/js/pack.js'), P = await import('../app/js/path.js'), T = (dest, o = {}) => K.packFor({ title: 'Viaje', dest, kind: 'viaje', from: '2027-04-02', to: '2027-04-05', ...o });
  eq('maleta: los números salen de las noches', [T('Roma').find(x => /Camisetas/.test(x)), T('Roma', { to: '2027-04-30' }).find(x => /Camisetas/.test(x)), T('Roma', { to: '2027-04-02' }).some(x => /Camisetas/.test(x))], ['Camisetas × 4', 'Camisetas × 8', false]);
  eq('maleta: el sitio manda', [T('Mallorca').includes('Bañador'), T('Islandia').includes('Guantes'), T('Roma').includes('Bañador'), T('Tokio').includes('Pasaporte'), T('Londres').includes('Adaptador de enchufe'), T('Madrid').includes('DNI')], [true, true, false, true, true, true]);
  eq('maleta: competir lleva lo suyo y no repite', (L => [L.includes('Geles'), new Set(L).size === L.length])(T('Valencia', { kind: 'competicion' })), [true, true]);
  eq('maleta: lo que ya está en documentos no se repite', T('Madrid', { docs: [{ t: 'DNI' }] }).includes('DNI'), false);
  eq('maleta: cada cosa en su grupo', ['DNI', 'Camisetas × 4', 'Neceser', 'Cargador del móvil', 'Dron', 'Crema solar'].map(K.bagOf), ['papeles', 'ropa', 'aseo', 'aparatos', 'otros', 'aseo']);
  eq('maleta: los índices apuntan a la lista guardada', K.bags([{ t: 'Neceser' }, { t: 'DNI', d: true }]).map(b => [b.k, b.items[0].i, !!b.items[0].d]), [['papeles', 1, true], ['aseo', 0, false]]);
  const g = (h, o = {}) => P.forecast({ mode: 'num', start: 82, target: 80, history: h, ...o }, '2027-02-01');
  eq('proyectos: cada uno su paisaje', ['Reformar la cocina', 'App de prueba', 'Curso de inglés', 'Algo'].map(title => P.projLand({ title })).concat(P.projLand({ title: 'Algo', area: 'trabajo' })), ['casa', 'agenda', 'pedidos', 'proyectos', 'carrera']);
  eq('meta: el ritmo da una fecha', g([{ d: '2027-01-01', v: 82 }, { d: '2027-01-31', v: 81 }], { due: '2027-03-31' }), { on: '2027-03-02', week: -1 / 30 * 7, slack: 29 });
  eq('meta: sin datos bastantes o alejándose, sin fecha', [g([{ d: '2027-01-31', v: 81 }]), g([{ d: '2027-01-29', v: 82 }, { d: '2027-01-31', v: 81 }]), g([{ d: '2027-01-01', v: 81 }, { d: '2027-01-31', v: 82 }]), g([{ d: '2027-01-01', v: 82 }, { d: '2027-01-31', v: 80 }])], [null, null, null, null]);
}
export async function run3(eq) {
  const U = await import('../app/js/util.js'), P = await import('../app/js/path.js'), r = '2026-12-31', G = [{ id: 'a', due: '2027-12-31', status: 'activo', level: 'anual' }, { id: 'b', due: '2026-12-31', status: 'activo', level: 'anual' }];
  eq('fechas: cerca de fin de año no hace falta el año', ['2027-01-15', '2027-12-31', '2026-01-02', '2026-12-31'].map(d => U.shortDate(d, r)), ['15 ene', '31 dic 2027', '2 ene', '31 dic']);
  eq('fechas: en enero, diciembre pasado sin año y el de hace dos con él', ['2026-12-20', '2025-12-20'].map(d => U.shortDate(d, '2027-01-03')), ['20 dic', '20 dic 2025']);
  eq('metas: en diciembre manda el año que viene si ya hay algo', [P.goalYear(G, r), P.goalYear(G, '2026-11-30'), P.goalYear([G[1]], r), P.goalYear([], r)], ['2027', '2026', '2026', '2027']);
}
export async function run4(eq) {
  const F = await import('../app/js/food.js'), P = await import('../app/js/plate.js'), R = '2027-02-16', now = { date: '2027-02-17', min: 600 }, night = { id: R, sleep: 7, need: 8.5, eff: 88, cons: 65 };
  const eat = t => F.splitDay(t).map((m, i) => ({ id: 'm' + i, date: R, type: m.type, title: m.title, tags: m.tags, items: m.items, ...F.total(m.items) })), w = (n, o) => ({ id: 'w' + n, date: addDays(R, -n), state: 'done', title: 'Fuerza', min: 60, ...o });
  const go = (t, W, o = {}) => Q.score({ workouts: W, sessions: [], scores: [], daily: [night], meals: eat(t), ...o }, {}, R, now), TRIP = 'Desayuno: tostada con tomate y cafe con leche. Comida: hamburguesa con salsa de bacon y cheddar. Cena: hamburguesa con patatas fritas y salsa barbacoa', FINE = 'Desayuno: yogur con avena y platano. Comida: pollo a la plancha con arroz y brocoli. Cena: salmon con ensalada', W3 = [w(1), w(2), w(4)];
  const bad = go(TRIP, W3), good = go(FINE, [w(0), ...W3]); eq('nota: dos hamburguesas sin entrenar no se parecen a un buen día', [bad.total < 45, bad.c.est < 25, bad.t.est, good.total > 85, good.total - bad.total > 45], [true, true, 35, true, true]);
  eq('nota: haber entrenado otros días no tapa el de hoy', go(FINE, W3).total < 75, true);
  const { effort } = await import('../app/js/effort.js'), ev = (o, all) => effort({ id: 'z', date: R, state: 'done', ...o }, all), set = (n, reps, kg = null, of = n) => Array.from({ length: of }, (_, i) => ({ kg, reps, d: i < n }));
  const up = [15, 30, 45, 60].map(min => ev({ title: 'Fuerza', kind: 'fuerza', min }).v); eq('entreno: a más tiempo, más nota', up.every((v, i) => !i || v > up[i - 1] + 5), true);
  eq('entreno: una hora de paseo no es una hora de dominadas', [ev({ title: 'Paseo', min: 60 }).v < 30, ev({ title: 'Dominadas', min: 60 }).v > 90, ev({ title: 'Paseo', min: 180 }).v < 40], [true, true, true]);
  eq('entreno: los ejercicios cuentan', ev({ kind: 'fuerza', min: 60, ex: [{ name: 'Dominadas', sets: set(16, 8) }] }).v > ev({ kind: 'fuerza', min: 60, ex: [{ name: 'Curl', sets: set(16, 12, 8) }] }).v + 10, true);
  eq('entreno: pocas series en una hora se notan', ev({ kind: 'fuerza', min: 60, ex: [{ name: 'Dominadas', sets: set(4, 8) }] }).v < 60, true); eq('entreno: dejar series sin hacer baja la calidad', ev({ kind: 'fuerza', ex: [{ name: 'Remo', sets: set(4, 8, 40, 8) }] }).t2 < ev({ kind: 'fuerza', ex: [{ name: 'Remo', sets: set(4, 8, 40) }] }).t2, true);
  eq('entreno: el esfuerzo cambia la calidad y sin datos no se inventa', [ev({ title: 'Fuerza', kind: 'fuerza', min: 45, rpe: 9 }).t2 > ev({ title: 'Fuerza', kind: 'fuerza', min: 45, rpe: 4 }).t2 + 15, ev({ title: 'Carrera', min: 45, strain: 13 }).t2 > ev({ title: 'Carrera', min: 45, strain: 6 }).t2 + 15, ev({ title: 'x', kind: 'otro' }).v], [true, true, null]);
  eq('entreno: el pulso bajo no castiga las pesas', ev({ title: 'Pesas', kind: 'fuerza', min: 60, strain: 5 }).v, ev({ title: 'Pesas', kind: 'fuerza', min: 60 }).v);
  const old = { id: 'o', date: '2027-02-09', state: 'done', ex: [{ name: 'Press banca', sets: set(3, 8, 50) }] }, pr = kg => ev({ kind: 'fuerza', ex: [{ name: 'Press banca', sets: set(3, 8, kg) }] }, [old]).go; eq('entreno: compara con la última vez', [55, 50, 40].map(pr), [1, 0, -1]);
  const sweet = ['', '. Snack: una galleta', '. Snack: helado', '. Snack: cerveza'].map(x => go(FINE + x, [w(0)]).total); eq('comida: cualquier capricho resta', [sweet[1] < sweet[0] - 1, sweet[2] < sweet[1], sweet[3] < sweet[0] - 2, sweet[2] > 70], [true, true, true, true]);
  eq('entreno: dos sesiones cortas suman', go(FINE, [w(0, { min: 30 }), w(0, { id: 'b', min: 30 })]).t.est > go(FINE, [w(0, { min: 30 })]).t.est, true);
  eq('descanso previsto: la nota sale de comida y sueño', (x => [x.t.off, x.wt, Math.abs(x.total - (x.c.est * 40 + x.s.est * 20) / 60) < .01])(go(TRIP, W3, { sessions: [{ id: 'd', date: R, kind: 'descanso' }] })), [true, 60, true]);
  eq('nota cerrada con las reglas de antes: no cambia', go(TRIP, W3, { scores: [{ id: R, closed: 1, v: 2, f: {}, C: 80, T: 70, S: 90 }] }).total, 78);
  const v = t => P.meal(eat('Comida: ' + t)[0]).v; eq('plato: lo sano por encima de lo que no lo es', [v('pollo a la plancha con arroz y brocoli') > 85, v('lentejas con ensalada') > 85, v('hamburguesa con patatas fritas') < 30, v('pizza') < 35, v('hamburguesa casera con ensalada') > v('hamburguesa con patatas fritas') + 20], [true, true, true, true, true]);
  eq('plato: la lechuga de la hamburguesa no es verdura', P.meal({ type: 'cena', items: [{ n: 'hamburguesa', kcal: 550, g: 220, p: 33, c: 40, f: 29, tags: ['proteina', 'ultra'] }, { n: 'lechuga', kcal: 3, g: 20, tags: ['verdura'] }] }).veg, false);
  eq('comida: la pantalla y la nota usan la misma medida', [F.mealQ(eat('Cena: hamburguesa con patatas fritas')[0]).q, F.mealQ(eat('Cena: salmon con ensalada')[0]).q], [1, 5]);
}
