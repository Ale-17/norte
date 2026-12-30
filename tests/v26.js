// Puntos de partida: todo lo que rellenan existe en su formulario.
import { STARTS, preset } from '../app/js/starts.js';
import { ENT } from '../app/js/schema.js';
import { LOGOS } from '../app/js/logos.js';
import { ico } from '../app/js/util.js';

export function run(eq) {
  const bad = [], empty = String(ico('')).length;
  for (const [k, [kind, ...L]] of Object.entries(STARTS)) for (const [i, n, v] of L) {
    const F = new Map(ENT[kind].fields.map(f => [f[0], f])), p = preset(n, v);
    for (const [key, val] of Object.entries(p)) { const f = F.get(key), o = f?.[3]?.opts; if (!f || (o && val && !(val in o))) bad.push(`${k}/${n}: ${key}`); }
    if (i[0] === '=' ? !LOGOS[i.slice(1)] : String(ico(i)).length <= empty + 3) bad.push(`${k}/${n}: icono`);
  }
  eq('empezar: campos, opciones e iconos que existen', bad, []);
  eq('empezar: seis por sección', Object.values(STARTS).map(l => l.length - 1).every(n => n === 6), true);
  eq('empezar: el nombre sirve de título salvo que diga otro', [preset('Curso', {}).title, preset('Zara', { title: '', shop: 'Zara' }).title, preset('Curso', {}, { status: 'curso' }).status], ['Curso', '', 'curso']);
}
