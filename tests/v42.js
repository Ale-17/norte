// Versión 3: escenas de cada sitio, dibujos en vivo, selector propio y cabeceras con lo siguiente que toca.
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
