// Captura en lenguaje natural (español). Función pura, funciona sin conexión y sin IA.
import { addDays, addMonths, dow, monthEnd, weekStart, isDate, plain, readNum, cap, MONTHS, DAYS } from './util.js';

const AREA_WORDS = {
  trabajo: 'cliente propuesta preventa sprint estimacion reunion oferta demo release despliegue comite jira arquitectura daily equipo',
  cuerpo: 'entreno entrenar gimnasio gym correr carrera hyrox spartan dominadas flexiones pesas medico dentista fisio analitica dormir whoop',
  dinero: 'banco factura pagar pago renta hacienda hipoteca inversion fondo broker seguro recibo transferencia impuesto nomina notaria',
  proyectos: 'app prototipo mvp landing repositorio dominio automatizacion negocio lanzar',
  crecer: 'curso certificacion estudiar examen libro leer ingles aprender formacion tutorial',
  vida: 'cumple cumpleanos regalo familia mama papa hermano hermana amigos cena restaurante viaje vuelo hotel casa comprar llamar'
};
const MON = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene|feb|mar|abr|may|jun|jul|ago|sept?|oct|nov|dic';
const EVENT = /\b(reunion|cita|cena|comida|vuelo|concierto|boda|medico|dentista|fisio|quedada|quedo|quedar|evento|partido|entrevista|desayuno|cumple|cumpleanos|examen|visita|competicion|carrera)\b/;
const NUMW = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
const CATW = [['Supermercado', 'mercadona|super|supermercado|carrefour|lidl|compra semanal|aldi'], ['Restaurantes', 'cena|comida|restaurante|bar|cafe|cerveza|canas|desayuno|glovo'],
  ['Transporte', 'taxi|uber|cabify|metro|tren|renfe|gasolina|parking|bus|abono'], ['Deporte', 'gimnasio|gym|hyrox|spartan|dorsal|zapatillas|proteina|creatina'],
  ['Viajes', 'vuelo|hotel|airbnb|viaje'], ['Salud', 'farmacia|medico|dentista|fisio'], ['Vivienda', 'alquiler|hipoteca|comunidad'], ['Suministros', 'luz|agua|gas|internet|movil'],
  ['Ocio', 'cine|concierto|entrada|juego'], ['Ropa', 'ropa|camiseta|pantalon|zara'], ['Regalos', 'regalo'], ['Formación', 'curso|libro|examen'], ['Suscripciones', 'netflix|spotify|suscripcion|whoop|claude']];

export const guessArea = s => {
  const w = plain(s).split(/[^a-z0-9]+/); let best = '', n = 0;
  for (const [a, k] of Object.entries(AREA_WORDS)) { const set = k.split(' '), c = w.filter(x => set.includes(x)).length; if (c > n) { n = c; best = a; } }
  return best;
};
export const guessCat = s => { const p = plain(s); return CATW.find(([, r]) => new RegExp(`\\b(${r})\\b`).test(p))?.[0] || ''; };

const BACK = /\b(anteayer|antes de ayer|ayer|anoche)\b/, ORDER = /^(comprar|llamar|pagar|enviar|mandar|pedir|reservar|mirar|buscar|revisar|preparar|renovar|recoger|devolver|cambiar|arreglar|limpiar|escribir|responder|contestar|hacer|terminar|acabar|sacar|llevar|poner|cancelar|confirmar|organizar)\b/;
export function parse(text, ref) {
  // «Ayer» solo cambia la fecha de lo ya hecho: un gasto, una comida o un entreno.
  const m = plain(String(text)).match(BACK);
  if (m) { const r = read(String(text).normalize('NFC').replace(/\b(anteayer|antes de ayer|ayer|anoche)\b,?/i, ' ').replace(/\s+/g, ' ').trim(), ref); if (['gasto', 'comida', 'entreno'].includes(r.kind) && !r.due) return { ...r, due: addDays(ref, /ante/.test(m[1]) ? -2 : -1) }; }
  return read(text, ref);
}
function read(text, ref) {
  // Se trabaja sobre una copia sin acentos de la misma longitud para poder recortar el original.
  let src = String(text).trim().replace(/\s+/g, ' ').normalize('NFC');
  const flat = s => [...s].map(c => { const p = plain(c); return p.length === c.length ? p : c; }).join('');
  const r = { kind: 'task', title: src, due: '', time: '', endTime: '', dur: null, prio: 0, area: '', repeat: '', amount: null };
  const take = (re, f) => {
    const m = flat(src).match(re); if (!m) return false;
    if (f(m) === false) return false;
    src = (src.slice(0, m.index) + ' ' + src.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); return true;
  };

  const ate = take(/^(?:he )?(?:desayunado|comido|almorzado|cenado|merendado|picado)\s*:?\s+|^(?:desayune|comi|almorce|cene|merende|pique)\s*:?\s+(?!con\b)|^(?:desayuno|comida|almuerzo|cena|merienda|snack)\s*:\s*/, m => { r.meal = /desayun/.test(m[0]) ? 'desayuno' : /cen/.test(m[0]) ? 'cena' : /merend|merienda|snack|picado|pique/.test(m[0]) ? 'snack' : 'comida'; });
  if (ate) { r.title = cap(src); r.kind = 'comida'; r.sure = true; return r; }
  const w = flat(src).match(/^(?:he )?(corrido|corri|nadado|nade|caminado|camine|anduve|pedaleado|pedalee|entrenado|entrene|rodaje(?: de)?)\b/);
  if (w) { const km = flat(src).match(/(\d+(?:[.,]\d+)?)\s*km\b/), mi = flat(src).match(/(\d+)\s*(?:min|minutos)\b/), ho = flat(src).match(/(\d+(?:[.,]\d+)?)\s*(?:h|horas?)\b/); if ((km || mi || ho) && !/\b(manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo|proxim|cada)/.test(flat(src))) return { ...r, kind: 'entreno', sure: true, title: /corri|rodaje/.test(w[1]) ? 'Carrera' : /nad/.test(w[1]) ? 'Natación' : /camin|anduve/.test(w[1]) ? 'Caminata' : /pedal/.test(w[1]) ? 'Bici' : 'Entreno', wkind: /corri|rodaje/.test(w[1]) ? 'carrera' : 'otro', km: km ? readNum(km[1]) : null, min: (ho ? Math.round(readNum(ho[1]) * 60) : 0) + (mi ? +mi[1] : 0) || null }; }
  const kg = flat(src).match(/^(?:hoy )?(?:peso|he pesado|me peso)\s*:?\s*(\d{2,3}(?:[.,]\d{1,2})?)\s*(?:kg|kilos?)?$/), zz = flat(src).match(/^(?:hoy )?(?:he dormido|dormi|sueno)\s*:?\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:h|horas?)(?:\s*(?:y )?(media|\d{1,2})(?:\s*(?:min|minutos))?)?$/);
  if (kg) { const v = readNum(kg[1]); if (v >= 30 && v <= 250) return { ...r, kind: 'cuerpo', sure: true, title: 'Peso', log: { weight: v } }; }
  if (zz) { const v = Math.round((readNum(zz[1]) + (zz[2] === 'media' ? .5 : (+zz[2] || 0) / 60)) * 100) / 100; if (v > 0 && v <= 16) return { ...r, kind: 'cuerpo', sure: true, title: 'Sueño', log: { sleep: v } }; }
  let wd = false;
  const idea = take(/^(idea|nota)\s*[:\-]?\s+/, () => { });
  take(/(?:\bpor\s+)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(€|euros?\b|eur\b)/, m => { r.amount = readNum(m[1]); });
  // Importe sin €: «gasté 12,50 en…», «25 cena» o «metro 2,40», nunca si es algo por hacer.
  let bareOK = false; const F = flat(src), todo = ORDER.test(F), bare = v => { const n = readNum(v); if (!(n > 0 && n < 5000)) return false; r.amount = n; bareOK = true; };
  const plan = !todo && /(?:\bal (?:mes|trimestre|semestre|ano)|\/ ?(?:mes|trimestre|semestre|ano)|\b(?:mensual|trimestral|semestral|anual)(?:es)?|\bcada (?:tres|3|seis|6) meses)$/.exec(F);
  if (r.amount == null && !todo) {
    if (/^(?:me )?(?:he )?(?:gaste|gastado|pague|pagado)\b/.test(F) || plan) take(/\b(\d+(?:[.,]\d{1,2})?)\b(?!\s*(?:km|min|h|de)\b)/, m => bare(m[1]));
    else if (guessCat(F)) take(new RegExp(`^(\\d+(?:[.,]\\d{1,2})?)\\s+(?!(?:de|del|a|y|km|min|minutos|h|horas?|dias?|semanas?|mes|meses|personas?|${MON})\\b)`), m => bare(m[1])) || take(/\s(\d+[.,]\d{1,2})$/, m => bare(m[1]));
  }
  if (plan && r.amount != null) { take(/\s*(?:al (?:mes|trimestre|semestre|ano)|\/ ?(?:mes|trimestre|semestre|ano)|(?:mensual|trimestral|semestral|anual)(?:es)?|cada (?:tres|3|seis|6) meses)$/, () => {}); return { ...r, kind: 'sub', sure: true, every: /trimes|tres|3/.test(plan[0]) ? 'quarterly' : /semes|seis|6/.test(plan[0]) ? 'semiannual' : /an(?:o|ual)/.test(plan[0]) ? 'yearly' : 'monthly', title: cap(src), cat: guessCat(text) }; }

  // Repetición
  take(/\b(todos los dias|cada dia|a diario|diariamente)\b/, () => { r.repeat = 'daily'; r.due = ref; }) ||
  take(/\b(de lunes a viernes|dias laborables|cada dia laborable)\b/, () => { r.repeat = 'weekdays'; r.due = dow(ref) > 4 ? addDays(ref, 7 - dow(ref)) : ref; }) ||
  take(/\b(?:cada|todos los)\s+(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\b/, m => { r.repeat = 'weekly'; r.due = nextDow(ref, m[1], true); }) ||
  take(/\b(cada semana|semanalmente)\b/, () => { r.repeat = 'weekly'; }) ||
  take(/\b(cada mes|mensualmente|todos los meses)\b/, () => { r.repeat = 'monthly'; }) ||
  take(/\b(cada ano|anualmente|todos los anos)\b/, () => { r.repeat = 'yearly'; });

  // Hora (antes que la fecha, para que «mañana a las 9 de la mañana» funcione)
  const T = (hh, mm, pm) => { let x = +hh; if (pm && x < 12) x += 12; if (x > 23 || +mm > 59) return ''; return `${String(x).padStart(2, '0')}:${String(mm || 0).padStart(2, '0')}`; };
  take(/\bde\s+(\d{1,2})(?:[:.](\d{2}))?\s*(?:h\b)?\s*a\s+(\d{1,2})(?:[:.](\d{2}))?\s*(?:h\b)?(?!\s*de\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|sept|octubre|nov|dic))/, m => { const a = T(m[1], m[2]), b = T(m[3], m[4]); if (!a || !b) return false; r.time = a; r.endTime = b; }) ||
  take(/\ba las?\s+(\d{1,2})(?:[:.](\d{2})|\s+y\s+(media|cuarto))?(?:\s*h\b)?(\s+de la (?:tarde|noche|manana)|\s*pm\b|\s*am\b)?/, m => {
    r.time = T(m[1], m[2] || (m[3] === 'media' ? 30 : m[3] ? 15 : 0), /tarde|noche|pm/.test(m[4] || '')); if (!r.time) return false; }) ||
  take(/\b([01]?\d|2[0-3]):([0-5]\d)\s*(?:h\b)?/, m => { r.time = T(m[1], m[2]); });

  // Se cena a las 9 de la noche, y nadie come ni va al médico de madrugada.
  const hr = +r.time.slice(0, 2); if (r.time && !r.endTime && hr && !/\b(am|madrugada|de la manana|por la manana)\b/.test(F) && (/\b(cena|cenar|copas)\b/.test(F) ? hr >= 7 && hr <= 11 : /\b(comida|comer|medico|dentista|fisio|reunion|cita|cafe|cine|quedada|quedar|merienda)\b/.test(F) || /\besta tarde\b/.test(F) ? hr <= 7 : false)) r.time = `${hr + 12}${r.time.slice(2)}`;

  // Duración
  take(/\b(?:durante\s+)?(\d+(?:[.,]5)?)\s*(horas?|h)\b/, m => { r.dur = readNum(m[1]) * 60; });
  take(/\b(?:durante\s+)?(\d+)\s*(minutos?|mins?)\b/, m => { r.dur = (r.dur || 0) + +m[1]; });

  // Fecha
  if (!r.due || r.repeat === 'daily') {
    const mon = MONTHS.map(plain).map(x => x.slice(0, 3)).join('|');
    const mk = (d, m, y) => {
      let yy = y ? (String(y).length === 2 ? 2000 + +y : +y) : +ref.slice(0, 4);
      const f = yr => `${yr}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (!y && isDate(f(yy)) && f(yy) < ref) yy++;
      return isDate(f(yy)) ? f(yy) : '';
    };
    const set = v => { if (!v) return false; r.due = v; };
    take(/\b(?:para |antes de |el )?pasado manana\b/, () => set(addDays(ref, 2))) ||
    take(/\b(?:para )?manana\b(?: por la (?:manana|tarde|noche))?/, () => set(addDays(ref, 1))) ||
    take(/\b(?:para )?(?:hoy|esta (?:tarde|noche|manana))\b/, () => set(ref)) ||
    take(/\b(?:para |antes del? )?(?:el )?(?:dia )?(\d{1,2})[\/](\d{1,2})(?:[\/](\d{2,4}))?\b/, m => set(mk(m[1], m[2], m[3]))) ||
    take(new RegExp(`\\b(?:para |antes del? )?(?:el )?(?:dia )?(\\d{1,2}) de (${mon})[a-z]*(?: del? (\\d{4}))?\\b`), m => set(mk(m[1], mon.split('|').indexOf(m[2]) + 1, m[3]))) ||
    take(new RegExp(`\\b(?:para )?(?:el )?(?:dia )?(\\d{1,2}) (${MON})(?: (\\d{4}))?\\b`), m => set(mk(m[1], mon.split('|').indexOf(m[2].slice(0, 3)) + 1, m[3]))) ||
    take(/\b(?:en|dentro de) (\d+|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) (dias?|semanas?|mes(?:es)?)\b/, m => {
      const n = +m[1] || NUMW[m[1]]; return set(m[2][0] === 'd' ? addDays(ref, n) : m[2][0] === 's' ? addDays(ref, 7 * n) : addMonths(ref, n)); }) ||
    take(/\b(?:para )?(?:la )?(?:semana que viene|proxima semana)\b/, () => set(addDays(weekStart(ref), 7))) ||
    take(/\b(?:para |a )?(?:el )?(?:mes que viene|proximo mes)\b/, () => set(addMonths(ref.slice(0, 7) + '-01', 1))) ||
    take(/\b(?:a |para )?(?:el )?fin(?:al)? de mes\b/, () => set(monthEnd(ref))) ||
    take(/\b(?:este |el )?(?:finde|fin de semana)\b/, () => set(nextDow(ref, 'sabado', true))) ||
    take(/\b(?:para |antes del? )?(?:el |este |proximo |el proximo )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?: que viene| proximo)?\b/, m => { wd = !/viene|proximo/.test(m[0]); return set(nextDow(ref, m[1])); });
  }

  // Prioridad
  take(/(?:^|\s)!{2,3}(?=\s|$)|\burgente\b|\bcritico\b/, () => { r.prio = 3; }) || take(/(?:^|\s)!(?=\s|$)|\bimportante\b/, () => { r.prio = 2; });

  const f = plain(text), t = src.replace(/^[\s,.:;\-]+|[\s,.:;\-]+$/g, '').replace(/\s+(el|la|a|de|para|por|en)$/i, '');
  r.title = cap(t || String(text).trim());
  r.area = guessArea(text);
  if (idea) r.kind = 'idea';
  else if (r.amount != null && (bareOK || /^(gasto|gaste|gastado|he gastado|pagado|he pagado|pague|compra|comprado|cobrado|he cobrado|ingreso|nomina|aport)/.test(f) || (!r.due && !r.time && !/\b(pagar|comprar|presupuesto|mirar|buscar|reservar)\b/.test(f)))) {
    r.kind = /\b(aportacion|aportado|aporte|invertido)\b/.test(f) ? 'aporte' : /\b(cobrado|ingreso|nomina)\b/.test(f) ? 'ingreso' : 'gasto';
    r.title = cap(r.title.replace(/^(?:me )?(gasto|gast[eé]|gastado|he gastado|pagado|pagu[eé]|he pagado|cobrado|he cobrado|ingreso)\s*(de|en|del|por)?\s*/i, '')) || cap(r.kind);
    r.cat = guessCat(text);
  } else if (EVENT.test(f) && r.due && (r.time || /\b(cumple|cumpleanos|boda|vuelo|competicion)\b/.test(f)) && !/^(preparar|comprar|reservar|pedir|llamar|confirmar|enviar|organizar|revisar)\b/.test(f)) {
    r.kind = 'event'; r.type = /cumple/.test(f) ? 'cumple' : /competicion/.test(f) ? 'competicion' : /reunion|entrevista/.test(f) ? 'trabajo' : /medico|dentista|fisio|cita/.test(f) ? 'cita' : /cena|comida|quedada|quedo|desayuno/.test(f) ? 'plan' : 'evento';
    if (r.type === 'cumple') r.repeat = 'yearly';
  }
  if (r.kind === 'gasto' && wd && r.due > ref) r.due = addDays(r.due, -7);
  // Sin ninguna señal clara, va a la bandeja y se decide después.
  r.sure = r.kind !== 'task' || !!(r.due || r.time || r.prio || r.repeat);
  return r;
}
function nextDow(ref, name, allowToday) {
  const i = DAYS.map(plain).indexOf(name.replace(/^(sabado|domingo)s$/, '$1'));
  let n = (i - dow(ref) + 7) % 7; if (!n && !allowToday) n = 7;
  return addDays(ref, n);
}
