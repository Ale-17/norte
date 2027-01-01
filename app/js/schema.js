// Modelo de datos. Cada entidad define su colección y sus campos; los formularios,
// la validación de la IA y la búsqueda se generan a partir de aquí.
// Campo: [clave, etiqueta, tipo, opciones]. adv: queda bajo «Más detalles».

import { MTAG, MTYPE } from './food.js';
export const AREAS = { trabajo: 'Trabajo', cuerpo: 'Deporte y salud', dinero: 'Dinero', proyectos: 'Proyectos', vida: 'Vida personal', crecer: 'Aprendizaje' };
export const LEVELS = { anual: 'Anual', trimestral: 'Trimestral', mensual: 'Mensual', semanal: 'Semanal' };
export const STATUS = { todo: 'Pendiente', doing: 'En progreso', blocked: 'Bloqueada', done: 'Completada' };
export const PRIO = { 0: 'Normal', 1: 'Media', 2: 'Alta', 3: 'Crítica' };
export const REPEAT = { '': 'No se repite', daily: 'Cada día', weekdays: 'Días laborables', weekly: 'Cada semana', biweekly: 'Cada 2 semanas', monthly: 'Cada mes', yearly: 'Cada año' };
export const EVERY = { weekly: 'Semanal', monthly: 'Mensual', quarterly: 'Trimestral', semiannual: 'Semestral', yearly: 'Anual' };
export const PSTATUS = { idea: 'Idea', activo: 'Activo', pausado: 'En pausa', bloqueado: 'Bloqueado', terminado: 'Terminado' };
export const GSTATUS = { activo: 'Activo', pausado: 'En pausa', conseguido: 'Conseguido', descartado: 'Descartado' };
export const EVTYPE = { evento: 'Evento', cita: 'Cita', trabajo: 'Trabajo', competicion: 'Competición', plan: 'Plan con gente', cumple: 'Cumpleaños', fecha: 'Fecha importante' };
export const CATS = ['Vivienda', 'Supermercado', 'Restaurantes', 'Transporte', 'Deporte', 'Salud', 'Suministros', 'Suscripciones', 'Ocio', 'Viajes', 'Ropa', 'Regalos', 'Tecnología', 'Formación', 'Impuestos', 'Otros'];
export const INCATS = ['Nómina', 'Variable', 'Venta', 'Devolución', 'Intereses', 'Otros ingresos'];
export const ACCK = { cuenta: 'Cuenta bancaria', efectivo: 'Efectivo', fondo: 'Fondos', acciones: 'Acciones y ETF', cripto: 'Criptomonedas', pension: 'Pensiones', inmueble: 'Inmueble', otro: 'Otro activo', deuda: 'Deuda' };
export const HSTATUS = { vista: 'Vista', contactada: 'Contactada', visitada: 'Visitada', ofertada: 'Con oferta', comprada: 'Comprada', descartada: 'Descartada' };
export const LEGAL = { pendiente: 'Sin verificar', pedida: 'Nota simple pedida', acreditada: 'Acreditada', problema: 'Incompatible' };
export const HUSE = { '': 'Sin comprobar', vivienda: 'Vivienda', local: 'Local u oficina' };
export const ORDERS = { pedido: 'Pedido', camino: 'En camino', recibido: 'Recibido', devuelto: 'Devuelto', cancelado: 'Cancelado' };
export const ZONES = { '': 'La misma que en casa', 'Atlantic/Canary': 'Canarias', 'Europe/London': 'Reino Unido y Portugal', 'Europe/Madrid': 'España, Francia, Italia', 'Europe/Athens': 'Grecia y Finlandia', 'Europe/Istanbul': 'Turquía', 'Africa/Casablanca': 'Marruecos', 'Africa/Cairo': 'Egipto', 'Atlantic/Reykjavik': 'Islandia', 'America/New_York': 'Nueva York', 'America/Chicago': 'Chicago', 'America/Los_Angeles': 'Los Ángeles', 'America/Mexico_City': 'México', 'America/Bogota': 'Colombia y Perú', 'America/Santiago': 'Chile', 'America/Argentina/Buenos_Aires': 'Argentina', 'America/Sao_Paulo': 'Brasil', 'Asia/Dubai': 'Emiratos', 'Asia/Kolkata': 'India', 'Asia/Bangkok': 'Tailandia y Vietnam', 'Asia/Singapore': 'Singapur y Bali', 'Asia/Tokyo': 'Japón y Corea', 'Australia/Sydney': 'Sídney', 'Pacific/Auckland': 'Nueva Zelanda' };
export const WISHK = { destino: 'Destino', restaurante: 'Restaurante', experiencia: 'Experiencia' };
export const GIFTS = { idea: 'Idea', pedido: 'Pedido', recibido: 'Recibido', entregado: 'Entregado' };
export const CERTS = { pendiente: 'Pendiente', curso: 'En preparación', obtenida: 'Obtenida' };
export const MEMK = { hecho: 'Dato personal', preferencia: 'Preferencia', objetivo: 'Objetivo', decision: 'Decisión', desconocido: 'Por confirmar' };
export const SKIND = { fuerza: 'Fuerza', carrera: 'Carrera', hibrido: 'Híbrido', core: 'Core y movilidad', descanso: 'Descanso' };
export const WKIND = { fuerza: 'Fuerza', carrera: 'Carrera', hibrido: 'Híbrido', core: 'Core y movilidad', otro: 'Otro' };
export const PLACE = { casa: 'Casa', gimnasio: 'Gimnasio', exterior: 'Exterior' };
export const AUTO = {
  patrimonio: ['Patrimonio neto', '€'], liquidez: ['Dinero disponible', '€'], ahorro: ['Ahorro registrado este año', '€'],
  aportado: ['Aportado a inversión este año', '€'], entrenosMes: ['Entrenos este mes', 'entrenos'], entrenosAno: ['Entrenos este año', 'entrenos'],
  peso: ['Peso corporal', 'kg'], logros: ['Logros profesionales este año', 'logros'], certs: ['Certificaciones obtenidas', 'cert.'],
  estudio: ['Horas de estudio este año', 'h'], planes: ['Planes vividos este año', 'planes'], libros: ['Libros leídos este año', 'libros'], pelis: ['Películas vistas este año', 'pelis'], series: ['Series terminadas este año', 'series']
};

const adv = { adv: 1 };
export const ENT = {
  task: { col: 'tasks', one: 'tarea', art: 'la', icon: 'check', fields: [
    ['title', 'Qué hay que hacer', 'text', { req: 1, big: 1 }],
    ['due', 'Fecha', 'date'], ['time', 'Hora', 'time'], ['prio', 'Prioridad', 'seg', { opts: PRIO, num: 1 }],
    ['area', 'Área', 'chips', { opts: AREAS }],
    ['project', 'Proyecto', 'ref', { col: 'projects' }], ['goal', 'Meta', 'ref', { col: 'goals' }],
    ['checklist', 'Pasos', 'list'],
    ['status', 'Estado', 'seg', { opts: STATUS, ...adv }], ['blocked', 'Qué la bloquea', 'text', adv], ['wait', 'Espero respuesta de', 'text', adv], ['review', 'Volver a mirarlo', 'date', adv],
    ['dur', 'Duración (min)', 'num', adv], ['repeat', 'Repetición', 'select', { opts: REPEAT, ...adv }],
    ['trip', 'Viaje o evento', 'ref', { col: 'trips', ...adv }], ['notes', 'Notas', 'area', adv],
    ['conf', 'Confidencial: no se comparte con la IA', 'check', adv]] },
  event: { col: 'events', one: 'evento', art: 'el', icon: 'cal', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1, ph: 'Qué es' }], ['date', 'Fecha', 'date', { req: 1 }], ['time', 'Hora', 'time'], ['endTime', 'Hasta', 'time'],
    ['type', 'Tipo', 'chips', { opts: EVTYPE }], ['born', 'Año en que nació', 'num', { when: ['type', 'cumple'], ph: '1990' }], ['place', 'Lugar', 'text'],
    ['endDate', 'Termina el día', 'date', adv], ['repeat', 'Repetición', 'select', { opts: REPEAT, ...adv }], ['area', 'Área', 'chips', { opts: AREAS, ...adv }],
    ['trip', 'Viaje o evento', 'ref', { col: 'trips', ...adv }], ['important', 'Importante: avisar con antelación', 'check', adv],
    ['notes', 'Notas', 'area', adv], ['conf', 'Confidencial: no se comparte con la IA', 'check', adv]] },
  goal: { col: 'goals', one: 'meta', art: 'la', icon: 'target', fields: [
    ['title', 'Qué quieres conseguir', 'text', { req: 1, big: 1 }], ['level', 'Plazo', 'seg', { opts: LEVELS, req: 1 }], ['area', 'Área', 'chips', { opts: AREAS }],
    ['due', 'Fecha objetivo', 'date'],
    ['mode', 'Cómo se mide', 'chips', { opts: { hitos: 'Por hitos', num: 'Con un número', tareas: 'Por tareas asociadas', auto: 'Con datos de la app' } }],
    ['auto', 'Dato de la app', 'select', { opts: { '': 'Elige un dato', ...Object.fromEntries(Object.entries(AUTO).filter(([k]) => !['patrimonio', 'liquidez', 'aportado'].includes(k)).map(([k, v]) => [k, v[0]])) }, when: ['mode', 'auto'] }],
    ['start', 'Valor inicial', 'num', { when: ['mode', 'num', 'auto'] }], ['current', 'Valor actual', 'num', { when: ['mode', 'num'] }],
    ['target', 'Valor objetivo', 'num', { when: ['mode', 'num', 'auto'] }], ['unit', 'Unidad', 'text', { when: ['mode', 'num'], ph: 'kg, €, horas…' }],
    ['milestones', 'Hitos', 'list'],
    ['why', 'Por qué te importa', 'area', adv], ['parent', 'Contribuye a', 'ref', { col: 'goals', ...adv }], ['status', 'Estado', 'seg', { opts: GSTATUS, ...adv }], ['notes', 'Notas', 'area', adv]] },
  project: { col: 'projects', one: 'proyecto', art: 'el', icon: 'folder', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1, ph: 'Qué quieres montar' }], ['next', 'Próximo paso', 'text'], ['due', 'Fecha objetivo', 'date'], ['status', 'Estado', 'chips', { opts: PSTATUS }],
    ['area', 'Ámbito', 'seg', { opts: { proyectos: 'Personal', trabajo: 'Trabajo' } }],
    ['prio', 'Prioridad', 'seg', { opts: PRIO, num: 1 }], ['desc', 'Descripción', 'area', adv],
    ['aim', 'Objetivo del proyecto', 'area', adv], ['budget', 'Presupuesto (€)', 'money', adv], ['goal', 'Meta asociada', 'ref', { col: 'goals', ...adv }],
    ['blocked', 'Bloqueos', 'text', adv], ['deps', 'Dependencias', 'text', adv], ['notes', 'Notas', 'area', adv],
    ['remind', 'Avisar aunque esté en pausa', 'check', adv], ['conf', 'Confidencial: no se comparte con la IA', 'check', adv]] },
  routine: { col: 'routines', one: 'rutina', art: 'la', icon: 'gym', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1 }], ['place', 'Dónde', 'seg', { opts: PLACE }], ['ex', 'Ejercicios', 'exlist'], ['notes', 'Notas', 'area', adv]] },
  session: { col: 'sessions', one: 'sesión', art: 'la', icon: 'gym', fields: [
    ['title', 'Sesión', 'text', { req: 1, big: 1 }], ['date', 'Día', 'date', { req: 1 }], ['kind', 'Tipo', 'chips', { opts: SKIND }],
    ['routine', 'Rutina', 'ref', { col: 'routines' }], ['note', 'Indicaciones', 'area']] },
  meal: { col: 'meals', one: 'comida', art: 'la', icon: 'food', fields: [
    ['title', 'Qué has comido', 'text', { req: 1, big: 1 }], ['type', 'Momento', 'seg', { opts: MTYPE }], ['date', 'Día', 'date', { req: 1 }], ['time', 'Hora', 'time'],
    ['kcal', 'Calorías (kcal)', 'num'], ['prot', 'Proteína (g)', 'num'], ['carb', 'Hidratos (g)', 'num'], ['fat', 'Grasa (g)', 'num'], ['tags', 'Qué llevaba', 'multi', { opts: MTAG }], ['note', 'Notas', 'area', adv]] },
  workout: { col: 'workouts', one: 'entreno', art: 'el', icon: 'gym', fields: [
    ['title', 'Qué has hecho', 'text', { req: 1, big: 1 }], ['kind', 'Tipo', 'chips', { opts: WKIND }], ['date', 'Día', 'date', { req: 1 }], ['min', 'Duración (min)', 'num'], ['km', 'Distancia (km)', 'num', { when: ['kind', 'carrera', 'hibrido', 'otro'] }],
    ['rpe', 'Esfuerzo percibido, de 1 a 10', 'num'], ['startedAt', 'Hora', 'time', adv], ['place', 'Dónde', 'seg', { opts: PLACE, ...adv }], ['notes', 'Sensaciones', 'area', adv]] },
  daily: { col: 'daily', one: 'registro', art: 'el', icon: 'heart', fields: [
    ['date', 'Día', 'date', { req: 1 }], ['energy', 'Energía', 'scale'], ['mood', 'Ánimo', 'scale'], ['sleep', 'Sueño (horas)', 'num'], ['weight', 'Peso (kg)', 'num'],
    ['recovery', 'Recuperación WHOOP (%)', 'num', adv], ['hrv', 'VFC (ms)', 'num', adv], ['rhr', 'Pulso en reposo', 'num', adv], ['strain', 'Esfuerzo WHOOP', 'num', adv], ['steps', 'Pasos', 'num', adv], ['sleepPerf', 'Rendimiento del sueño (%)', 'num', adv],
    ['waist', 'Cintura (cm)', 'num', adv], ['chest', 'Pecho (cm)', 'num', adv], ['arm', 'Brazo (cm)', 'num', adv], ['note', 'Sensaciones', 'area', adv]] },
  tx: { col: 'tx', one: 'movimiento', art: 'el', icon: 'money', fields: [
    ['amount', 'Importe (€)', 'money', { req: 1, big: 1 }], 
    ['title', 'Concepto', 'text'], ['cat', 'Categoría', 'cat'], ['date', 'Fecha', 'date', { req: 1 }],
    ['fund', 'Del fondo', 'check', adv], ['fixed', 'Fijo', 'check', adv], ['extra', 'Extraordinario', 'check', adv],
    ['trip', 'Viaje o evento', 'ref', { col: 'trips', ...adv }], ['project', 'Proyecto', 'ref', { col: 'projects', ...adv }]] },
  account: { col: 'accounts', one: 'cuenta', art: 'la', icon: 'money', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1 }], ['kind', 'Tipo', 'chips', { opts: ACCK }], ['value', 'Valor hoy (€)', 'money', { virtual: 1 }],
    ['liquid', 'Cuenta como dinero disponible', 'check'], ['notes', 'Notas', 'area', adv]] },
  sub: { col: 'subs', one: 'suscripción', art: 'la', icon: 'loop', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1, ph: 'Netflix, gimnasio…' }], ['amount', 'Importe (€)', 'money', { req: 1 }],
    ['every', 'Cada cuánto', 'chips', { opts: EVERY }], ['next', 'Próximo cobro', 'date'],
    ['warn', 'Avísame antes', 'seg', { opts: { 0: 'No', 1: '1 día', 3: '3 días', 7: '7 días' }, num: 1 }], ['auto', 'Anotar cada cobro en Gastos', 'check'],
    ['cat', 'Categoría', 'cat'], ['cancelBy', 'Cancelar antes de', 'date', adv], ['url', 'Enlace de gestión', 'url', adv], ['off', 'Dada de baja', 'check', adv]] },
  home: { col: 'homes', one: 'vivienda', art: 'la', icon: 'home', fields: [
    ['title', 'Referencia', 'text', { req: 1, big: 1, ph: 'Piso en la calle…' }], ['city', 'Ciudad', 'text'],
    ['zone', 'Zona', 'text'], ['price', 'Precio pedido (€)', 'money'], ['m2', 'Superficie (m²)', 'num'], ['url', 'Enlace al anuncio', 'url'],
    ['use', 'Qué es', 'chips', { opts: HUSE }], ['legal', 'Uso residencial', 'chips', { opts: LEGAL }], ['proof', 'En qué te basas', 'text', { ph: 'Nota simple, cédula…', when: ['legal', 'acreditada', 'problema'] }], ['status', 'Estado', 'chips', { opts: HSTATUS }],
    ['offer', 'Mi oferta (€)', 'money', adv], ['rent', 'Alquiler mensual estimado (€)', 'money', adv], ['reform', 'Reforma estimada (€)', 'money', adv],
    ['community', 'Comunidad al mes (€)', 'money', adv], ['ibi', 'IBI al año (€)', 'money', adv], ['rooms', 'Habitaciones', 'num', adv],
    ['nego', 'Margen de negociación', 'text', adv], ['notes', 'Notas', 'area', adv]] },
  trip: { col: 'trips', one: 'viaje o evento', art: 'el', icon: 'plane', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1, ph: 'A dónde vamos' }], ['kind', 'Tipo', 'seg', { opts: { viaje: 'Viaje', competicion: 'Competición', evento: 'Evento' } }], ['dest', 'Destino o lugar', 'text'],
    ['from', 'Empieza', 'date'], ['to', 'Termina', 'date'], ['budget', 'Presupuesto (€)', 'money'], ['tz', 'Hora local de allí', 'select', { opts: ZONES, ...adv }], ['notes', 'Notas', 'area', adv]] },
  wish: { col: 'wishes', one: 'plan pendiente', art: 'el', icon: 'star', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1, ph: 'Un sitio, una cena…' }], ['kind', 'Tipo', 'seg', { opts: WISHK }], ['place', 'Dónde', 'text'], ['url', 'Enlace', 'url'], ['notes', 'Notas', 'area'],
    ['done', 'Ya lo he hecho', 'check', adv], ['doneAt', 'Cuándo', 'date', adv]] },
  media: { col: 'media', one: 'título', art: 'el', icon: 'tv', fields: [
    ['title', 'Título', 'text', { req: 1, big: 1, ph: 'Título' }], ['kind', 'Tipo', 'seg', { opts: { serie: 'Serie', peli: 'Película', libro: 'Libro' } }], ['state', 'Estado', 'chips', { opts: { ahora: 'En marcha', quiero: 'Pendiente', hecho: 'Terminado', dejado: 'Lo dejé' } }],
    ['season', 'Temporada', 'num', { when: ['kind', 'serie'] }], ['ep', 'Último capítulo visto', 'num', { when: ['kind', 'serie'] }], ['eps', 'Capítulos de la temporada', 'num', { when: ['kind', 'serie'] }], ['seasons', 'Temporadas en total', 'num', { when: ['kind', 'serie'] }],
    ['page', 'Página', 'num', { when: ['kind', 'libro'] }], ['pages', 'Páginas en total', 'num', { when: ['kind', 'libro'] }], ['where', 'Dónde', 'text', { ph: 'Netflix, Kindle…' }],
    ['by', 'Autoría o dirección', 'text', adv], ['year', 'Año', 'num', adv], ['doneAt', 'Terminado el', 'date', adv], ['notes', 'Notas', 'area', adv]] },
  gift: { col: 'gifts', one: 'regalo', art: 'el', icon: 'gift', fields: [
    ['title', 'Regalo', 'text', { req: 1, big: 1, ph: 'Qué le regalas' }], ['who', 'Para quién', 'text'], ['date', 'Para cuándo', 'date'], ['status', 'Estado', 'seg', { opts: GIFTS }],
    ['budget', 'Presupuesto (€)', 'money'], ['cost', 'Coste real (€)', 'money'], ['eta', 'Entrega prevista', 'date'], ['url', 'Enlace', 'url', adv], ['notes', 'Notas', 'area', adv]] },
  order: { col: 'orders', one: 'pedido', art: 'el', icon: 'box', fields: [
    ['title', 'Qué has pedido', 'text', { req: 1, big: 1 }], ['shop', 'Tienda', 'text'], ['amount', 'Importe (€)', 'money'], ['date', 'Pedido el', 'date'],
    ['eta', 'Entrega prevista', 'date'], ['status', 'Estado', 'chips', { opts: ORDERS }], ['need', 'Me hace falta para', 'date', adv], ['gift', 'Es un regalo', 'ref', { col: 'gifts', ...adv }],
    ['url', 'Enlace de seguimiento', 'url', adv], ['num', 'Número de pedido', 'text', adv], ['back', 'Devolver antes de', 'date', adv], ['trip', 'Viaje o evento', 'ref', { col: 'trips', ...adv }], ['project', 'Proyecto', 'ref', { col: 'projects', ...adv }], ['notes', 'Notas', 'area', adv]] },
  cert: { col: 'certs', one: 'preparación', art: 'la', icon: 'work', fields: [
    ['title', 'Nombre', 'text', { req: 1, big: 1, ph: 'Qué preparas' }], ['field', 'Área', 'pick', { from: 'fields' }], ['issuer', 'Entidad', 'text'], ['status', 'Estado', 'seg', { opts: CERTS }], ['exam', 'Fecha de examen', 'date'], ['next', 'Siguiente paso', 'text'], ['topics', 'Temario', 'list'],
    ['got', 'Obtenida el', 'date', { when: ['status', 'obtenida'] }], ['expires', 'Caduca el', 'date', { when: ['status', 'obtenida'] }], ['url', 'Enlace', 'url', adv], ['notes', 'Notas', 'area', adv]] },
  win: { col: 'wins', one: 'logro', art: 'el', icon: 'star', fields: [
    ['title', 'Qué has conseguido', 'text', { req: 1, big: 1 }], ['impact', 'Impacto o resultado', 'area', { ph: 'Qué cambió, con cifras si las tienes' }], ['date', 'Fecha', 'date', { req: 1 }],
    ['field', 'Área', 'pick', { from: 'fields' }], ['skills', 'Competencias', 'text', { ph: 'Arquitectura, liderazgo…' }], ['conf', 'Confidencial: ni se exporta ni va a la IA', 'check']] },
  memory: { col: 'memory', one: 'recuerdo', art: 'el', icon: 'brain', fields: [
    ['text', 'Lo que debo recordar', 'area', { req: 1 }], ['kind', 'Tipo', 'chips', { opts: MEMK }], ['area', 'Área', 'chips', { opts: AREAS, ...adv }]] }
};
export const byCol = Object.fromEntries(Object.entries(ENT).map(([k, e]) => [e.col, k]));

/** Limpia datos externos (IA o importación) dejando solo campos y valores válidos. */
export function sanitize(kind, raw, readNum, isDate) {
  const o = {};
  for (const [k, , type, x = {}] of ENT[kind].fields) {
    const v = raw?.[k];
    if (v == null || v === '') continue;
    if (type === 'date') { if (isDate(String(v))) o[k] = String(v); }
    else if (type === 'time') { if (/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) o[k] = v; }
    else if (['num', 'money', 'scale'].includes(type) || x.num) { const n = readNum(v), ok = x.opts ? Object.hasOwn(x.opts, String(n)) : type === 'scale' ? [1, 2, 3, 4, 5].includes(n) : n >= 0 || x.virtual; if (n != null && ok) o[k] = n; }
    else if (type === 'multi') { if (Array.isArray(v)) o[k] = v.filter(t => Object.hasOwn(x.opts, String(t))); }
    else if (x.opts) { if (Object.hasOwn(x.opts, String(v))) o[k] = String(v); }
    else if (type === 'check') o[k] = v === true;
    else if (type === 'list') { if (Array.isArray(v)) o[k] = v.slice(0, 40).map(i => ({ t: String(i?.t ?? i).slice(0, 300), d: !!i?.d })); }
    else if (type === 'exlist') { if (Array.isArray(v)) o[k] = v.slice(0, 30).filter(i => i?.name).map(i => ({ name: String(i.name).slice(0, 80), sets: readNum(i.sets) || 3, reps: String(i.reps ?? '').slice(0, 20), kg: readNum(i.kg), rest: readNum(i.rest) || 90 })); }
    else if (type === 'url') { if (/^https:\/\//i.test(v)) o[k] = String(v).slice(0, 500); }
    else o[k] = String(v).slice(0, 2000);
  }
  return o;
}
