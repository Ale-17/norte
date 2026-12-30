// Puntos de partida de una sección vacía. Tocar uno abre el formulario medio relleno: nada se crea hasta guardar.
import { h, ico } from './util.js';
import { sec } from './core.js';
import { tile } from './brand.js';

const run = { type: 'cumple', repeat: 'yearly', area: 'vida', date: '' };
/** sección: [entidad, [icono, nombre, valores, color]…]. El color es el de otra sección (data-f); «=marca» pone su logotipo. */
export const STARTS = {
  metas: ['goal', ['run', 'Correr 10 km', { area: 'cuerpo', mode: 'num', target: 10, unit: 'km' }, 'entrenos'], ['book', 'Leer 12 libros', { area: 'crecer', mode: 'num', start: 0, current: 0, target: 12, unit: 'libros' }, 'pedidos'], ['money', 'Ahorrar', { area: 'dinero', mode: 'num', unit: '€' }, 'gastos'], ['plane', 'Gran viaje', { area: 'vida' }, 'viaje'], ['news', 'Un idioma', { area: 'crecer', title: 'Aprender un idioma' }, 'personas'], ['work', 'Certificado', { area: 'trabajo', title: 'Sacarme un certificado' }, 'carrera']],
  proyectos: ['project', ['laptop', 'Web o app', { area: 'proyectos' }, 'agenda'], ['home', 'Casa', { area: 'proyectos' }, 'casa'], ['cam', 'Contenido', { area: 'proyectos' }, 'personas'], ['book', 'Aprender', { area: 'proyectos' }, 'pedidos'], ['ticket', 'Evento', { area: 'proyectos' }, 'ias'], ['work', 'Trabajo', { area: 'trabajo' }, 'carrera']],
  viaje: ['trip', ['car', 'Escapada', {}, 'agenda'], ['sun', 'Vacaciones', {}, 'comida'], ['run', 'Competición', { kind: 'competicion' }, 'entrenos'], ['music', 'Concierto', { kind: 'evento' }, 'ias'], ['heart', 'Boda', { kind: 'evento' }, 'personas'], ['home', 'De visita', {}, 'planes']],
  personas: ['event', ['heart', 'Madre', { ...run, title: 'Cumple de mi madre' }, 'personas'], ['star', 'Padre', { ...run, title: 'Cumple de mi padre' }, 'agenda'], ['gift', 'Pareja', { ...run, title: 'Cumple de mi pareja' }, 'entrenos'], ['home', 'Familia', { ...run, title: 'Cumple de ' }, 'casa'], ['cake', 'Amistades', { ...run, title: 'Cumple de ' }, 'comida'], ['cal', 'Aniversario', { ...run, type: 'fecha' }, 'planes']],
  pedidos: ['order', ...[['amazon', 'Amazon'], ['zara', 'Zara'], ['decathlon', 'Decathlon'], ['ikea', 'IKEA'], ['aliexpress', 'AliExpress'], ['vinted', 'Vinted']].map(([k, n]) => ['=' + k, n, { title: '', shop: n }])],
  tareas: ['task', ['heart', 'Pedir cita', {}, 'personas'], ['phone', 'Llamar', { title: 'Llamar a ' }, 'planes'], ['cart', 'Comprar', { title: 'Comprar ' }, 'comida'], ['money', 'Pagar', { title: 'Pagar ' }, 'gastos'], ['box', 'Recoger', { title: 'Recoger ' }, 'pedidos'], ['news', 'Papeleo', {}, 'agenda']],
  carrera: ['cert', ['star', 'Certificado', {}, 'comida'], ['book', 'Curso', {}, 'pedidos'], ['edit', 'Examen', {}, 'entrenos'], ['news', 'Idioma', {}, 'personas'], ['work', 'Entrevista', {}, 'carrera'], ['mic', 'Charla', {}, 'viaje']]
};
/** Los valores que se abren: el nombre del ejemplo sirve de título salvo que diga otro. */
export const preset = (n, v, more = {}) => ({ ...more, title: n, ...v });
const cell = (i, n, f, a, x) => h`<button data-a="${a}" data-x="${x}" data-f="${f}">${i[0] === '=' ? tile(i.slice(1)) : h`<span class="ric">${ico(i)}</span>`}<b>${n}</b></button>`;
export const starts = (k, more, title = 'Empieza por') => { const [kind, ...L] = STARTS[k]; return sec(title, h`<div class="stg">${L.map(([i, n, v, f]) => cell(i, n, f || k, 'add', `${kind}|${JSON.stringify(preset(n, v, more))}`))}</div>`); };
/** Rejilla que solo enseña, sin botones. */
export const shows = (title, L) => sec(title, h`<div class="stg">${L.map(([i, n, f]) => h`<div data-f="${f}"><span class="ric">${ico(i)}</span><b>${n}</b></div>`)}</div>`);
