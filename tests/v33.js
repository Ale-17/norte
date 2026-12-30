// Mis días: llegar a la pantalla y ver cada día.
import { places, dayAsk } from '../app/js/find.js';

export async function run(eq) {
  const g = s => places(s).map(p => p[0]);
  eq('buscador: se llega a Mis días con varias palabras', ['puntuación de los días', 'ver la nota del día', 'mis días', 'puntuacion', 'score'].map(s => g(s)[0]), Array(5).fill('dia'));
  eq('buscador: el resumen ofrece los días y las revisiones', g('resumen'), ['dia', 'revisiones']);
  eq('buscador: con una errata y sin confundir una búsqueda', [g('suscripcoines')[0], g('gasolina'), g('pizza con ensalada'), g(''), g('de')], ['suscripciones', [], [], [], []]);
  eq('buscador: la nota de un día concreto', ['nota de ayer', '¿cómo fue el martes?', 'miércoles', 'cómo ha ido hoy', 'cena de ayer', 'dentista el martes', 'nota de enero'].map(x => dayAsk(x, '2027-02-17')), ['2027-02-16', '2027-02-16', '2027-02-10', '2027-02-17', '', '', '']);
  const css = await (await fetch('../app/css/app.css')).text(), js = await (await fetch('../app/js/views-balance.js')).text();
  eq('estilos: el botón del repaso no mueve el texto de la nota', [/^\.stx\{position:absolute/m.test(css), /class="stx"/.test(js)], [true, false]);
}
