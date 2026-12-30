// Fachadas dibujadas.
import { look, facade } from '../app/js/facade.js';

export function run(eq) {
  const l = (title, o = {}) => look({ title, ...o });
  eq('fachada: la planta sale del anuncio', [l('Tercero exterior').floor, l('Piso 4º con luz').floor, l('Piso', { ad: 'Está en la planta 2, con ascensor' }).floor, l('Piso', { ad: '5ª planta' }).floor], [3, 4, 2, 5]);
  eq('fachada: sin decirlo no se inventa', (x => [x.floor, x.attic, x.low, x.bal, x.ter, x.patio, x.kind])(l('Piso reformado', { ad: 'Edificio con 3 plantas y 2 dormitorios' })), [null, false, false, false, false, false, 'piso']);
  eq('fachada: ático, bajo, casa y local', [l('Ático pequeño').attic, l('Bajo con patio').low, l('Bajo con patio').patio, l('Chalet adosado').kind, l('Piso', { use: 'local' }).kind, l('Piso con balcón').bal], [true, true, true, 'casa', 'local', true]);
  eq('fachada: el dormitorio principal no es la primera planta', l('Piso', { ad: 'primer pago, segundo baño' }).floor, null);
  const s = String(facade({ id: 'a', title: '<b>Piso</b> 3º' })); eq('fachada: dibujo válido y sin texto', [/undefined|NaN|<b>/.test(s), !!new DOMParser().parseFromString(s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml').querySelector('parsererror')], [false, false]);
}
