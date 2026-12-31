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
