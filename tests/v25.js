// Logotipos: a qué marca corresponde cada nombre y qué se pinta cuando no hay marca.
import { CATS } from '../app/js/schema.js';
import { ico } from '../app/js/util.js';
import * as B from '../app/js/brand.js';
import { LOGOS } from '../app/js/logos.js';
import { SERVICES, hue } from '../app/js/money.js';

export function run(eq) {
  const b = l => l.map(B.brand);
  eq('logo: por el nombre, con o sin más palabras', b(['Netflix', 'Disney+', 'Compra Mercadona', 'AMAZON PRIME', 'Amazon', 'Uber Eats', 'Uber', 'Domino\'s', 'Mc Donald', 'YouTube Premium']), ['netflix', 'disney', 'mercadona', 'prime', 'amazon', 'ubereats', 'uber', 'dominos', '', 'youtube']);
  eq('logo: una palabra corriente no es una marca', b(['Zumo de orange', 'Fecha max', 'Cena steam punk', 'Parking', 'Mudanza', '', null]), ['', '', '', '', '', '', '']);
  eq('correo: manda el dominio', [B.sender('info@mail.netflix.com'), B.sender('x@amazon.co.uk'), B.sender('netflix@ejemplo.test'), B.sender('ana@ejemplo.test'), B.sender('')], ['netflix', 'amazon', '', '', '']);
  eq('sin marca: icono de lo que es', [B.kindIco('Gimnasio'), B.kindIco('Móvil'), B.kindIco('Seguro del coche'), B.kindIco('Alquiler'), B.kindIco('Algo', 'Ocio'), B.kindIco('Algo', 'Suscripciones')], ['gym', 'phone', 'shield', 'home', 'ticket', 'loop']);
  const none = ['Periódico', 'Gimnasio', 'Alquiler', 'Hipoteca', 'Comunidad', 'Luz', 'Agua', 'Gas', 'Móvil', 'Internet', 'Seguro', 'Garaje', 'IBI'];
  eq('suscripciones: cada servicio con marca tiene la suya', SERVICES.map(x => x[0]).filter(n => !B.brand(n)), none);
  eq('suscripciones: ninguna acaba en una letra', SERVICES.filter(([n]) => !/<img|<path/.test(String(B.logo(n)))).length, 0);
  eq('logotipos: dibujos sin enlaces, imágenes ni código', Object.entries(LOGOS).filter(([, [bg, z, al, s]]) => !/^#[0-9a-f]{3,6}$/.test(bg) || !(z > 30 && z <= 100) || !al || !/^<svg[\s\S]*<\/svg>$/.test(s) || /<script|<image|<foreignObject|\son\w+=|href=['"](?!#)/i.test(s)).map(x => x[0]), []);
  eq('nombre con código: no se cuela', /<b>/.test(String(B.logo('<b>x'))), false);
  eq('categorías: cada una con su color', new Set(CATS.map(hue)).size, CATS.length);
  const L = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  eq('categorías: el dibujo blanco se distingue', CATS.filter(c => 1.05 / (L(hue(c)) + .05) < 3), []);
  eq('iconos: solo se rellenan los cerrados', ['home', 'gym', 'loop', 'heart'].map(n => / du /.test(String(ico(n)))), [true, false, false, true]);
}
