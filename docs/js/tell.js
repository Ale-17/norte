// Contar el día de una vez: parte lo escrito en cosas sueltas y dice qué es cada una. Funciona sin conexión y sin IA.
import { addDays, plain, cap, readNum } from './util.js';
import { parse, guessCat } from './parse.js';
import { estimate } from './food.js';

/** Sin acentos y con la misma longitud, para poder cortar el original por el mismo sitio. */
const flat = s => [...s].map(c => { const p = plain(c); return p.length === c.length ? p : c; }).join('');
const N1 = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, cien: 100 };
const WHEN = '(?:hoy|ayer|anteayer|antes de ayer|anoche|esta (?:manana|tarde|noche)|por la (?:manana|tarde|noche)|al mediodia|a mediodia|luego|despues|tambien|ademas|y|pues|bueno|creo que)';
const LEAD = new RegExp(`^(?:${WHEN}(?:[\\s,]+|$))+`);
const DAYW = '(?:manana|pasado manana|(?:el |este )?(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|el dia \\d{1,2}|la semana que viene)';
const ATE = '(?:me )?(?:he )?(?:desayunado|comido|almorzado|cenado|merendado|picado|tomado|bebido)\\b|(?:desayune|comi|almorce|cene|merende|pique|(?:me )?tome|bebi)\\b', PAID = '(?:me )?(?:he )?(?:gastado|pagado)\\b|(?:me )?(?:gaste|pague)\\b|me (?:ha|han) costado\\b|(?:ha|han) costado\\b|he comprado\\b|(?:me )?compre\\b|me he comprado\\b', MOVED = '(?:he )?(?:corrido|nadado|caminado|andado|pedaleado|entrenado)\\b|(?:corri|nade|camine|anduve|pedalee|entrene)\\b|(?:he ido|fui) al? (?:gimnasio|gym|piscina|crossfit|yoga|pilates|correr|nadar|entrenar)\\b|(?:he hecho|hice) (?=[^,.]*\\b(?:gimnasio|gym|pesas|fuerza|yoga|pilates|bici|spinning|natacion|crossfit|core|abdominales|cinta|eliptica|remo|cardio|padel|tenis|futbol)\\b)', SLEPT = '(?:he )?dormido\\b|dormi\\b|(?:he pesado|me he pesado|peso)\\b', DO = '(?:tengo que|tendria que|hay que|habria que|debo|recordar|recuerdame|que no se me olvide|no olvidar|acordarme de)\\b';
// Verbos que abren una cosa nueva aunque no haya ni coma, como pasa al dictar.
const HARD = new RegExp(`(?<=\\s)(?:(?:y|e|luego|despues|tambien|ademas|hoy|ayer|anoche|esta manana|esta tarde|esta noche|por la noche|por la tarde|por la manana|al mediodia)\\s+)*(?:${DAYW}\\s+)?(?:(?:me )?he (?:desayunado|comido|almorzado|cenado|merendado|picado|tomado|bebido|gastado|pagado|comprado|corrido|nadado|caminado|andado|pedaleado|entrenado|dormido|pesado|ido|hecho|quedado)\\b|(?:desayune|comi|almorce|cene|merende|gaste|pague|corri|nade|camine|anduve|entrene|dormi)\\b|me (?:ha|han) costado\\b|${DO})`, 'g');
const SOFT = /\s*[,;]\s+|\s+(?:y|e)\s+(?:(?:luego|despues|tambien|ademas)\s+)?|\s+(?:luego|despues|ademas)\s+/g;
const ONLY = new RegExp(`^(?:(?:${WHEN}|me|${DAYW}|,)\\s*)+$`), DATED = new RegExp(`\\b(?:${DAYW}|hoy|\\d{1,2} de [a-z]+|a las? \\d)`), MEET = /^(?:la |una? |el )?(?:reunion|cita|cena|comida|vuelo|concierto|boda|medico|dentista|fisio|quedada|evento|partido|entrevista|desayuno|cumple|cumpleanos|examen|visita|cine|teatro)\b/;
const TODO = /^(?:comprar|llamar|pagar|enviar|mandar|pedir|reservar|mirar|buscar|revisar|preparar|renovar|recoger|devolver|cambiar|arreglar|limpiar|escribir|responder|contestar|hacer|terminar|acabar|sacar|llevar|poner|cancelar|confirmar|organizar|estudiar|leer|ir|quedar|ver|apuntar|felicitar)\b/;
const PUT = /^\d+(?:[.,]\d{1,2})?\s+en\s+(?!punto|total|uno|una hora|casa\b)[a-z]{3}/, MONEY = /^\d+(?:[.,]\d{1,2})?\s*(?:€|euros?\b|eur\b)/, SPENT = /^\d+(?:[.,]\d{1,2})?\s+(?:en|del?)\s+[a-z]/, PRICED = /^(?!\d)[^\d]{2,40}\s\d+(?:[.,]\d{1,2})?\s*(?:€|euros?)?$/;
const SPORT = [[/\b(correr|carrera|cinta|rodaje)\b/, 'Carrera', 'carrera'], [/\b(core|abdominales)\b/, 'Core', 'core'], [/\b(gimnasio|gym|pesas|fuerza)\b/, 'Gimnasio', 'fuerza'], [/\bcrossfit\b/, 'CrossFit', 'hibrido'], [/\b(piscina|natacion|nadar)\b/, 'Natación', 'otro'], [/\byoga\b/, 'Yoga', 'otro'], [/\bpilates\b/, 'Pilates', 'otro'], [/\b(bici|spinning)\b/, 'Bici', 'otro'], [/\bpadel\b/, 'Pádel', 'otro'], [/\btenis\b/, 'Tenis', 'otro'], [/\bfutbol\b/, 'Fútbol', 'otro'], [/\b(eliptica|remo|cardio)\b/, 'Cardio', 'otro'], [/\bcaminata\b/, 'Caminata', 'otro']];
const LEADB = /^.*?(?=bizum)/i, test = (re, s) => new RegExp(`^(?:${re})`).test(s);

/** Qué abre un trozo: comida, gasto, entreno, cuerpo o algo por hacer. Vacío si solo continúa lo anterior. */
function opens(f, prev) {
  const s = f.replace(LEAD, ''); if (!s) return '';
  if (test(ATE, s)) return 'comida'; if (test(PAID, s) || MONEY.test(s) || PUT.test(s)) return 'gasto'; if (test(MOVED, s)) return 'entreno'; if (test(SLEPT, s)) return 'cuerpo'; if (test(DO, s) || TODO.test(s)) return 'hacer';
  const m = s.match(new RegExp(`^${DAYW}\\s+(.*)`)); if (m && /[a-z]{3,}/.test(m[1].replace(new RegExp(DAYW, 'g'), ''))) return 'hacer';
  if (/^(?:una? |media |\d+ ?)(?:horas?|h|min|minutos)\b.*\b(?:de|en) /.test(s) && sport(s)) return 'entreno';
  if (prev === 'comida') return /^(?:(?:al |a )mediodia|por la noche|para (?:cenar|comer|merendar|desayunar)|de (?:cena|comida|merienda|postre no))\b/.test(f.replace(/^(?:y|luego|despues)\s+/, '')) ? 'comida' : '';
  if (prev === 'gasto') return SPENT.test(s) || PRICED.test(s) ? 'gasto' : ''; if (prev === 'cuerpo' || prev === 'entreno') return /^(?:media|cuarto|\d+ ?(?:min|minutos|m|km|kilos?|kg)?)$/.test(s) ? '' : 'suelto';
  return /\b(?:€|euros)$|€$/.test(s) && PRICED.test(s) ? 'gasto' : '';
}
function sport(f) { return SPORT.find(([r]) => r.test(f)); }

/** Parte una línea. Lo que no abre nada nuevo se queda con lo anterior: «pollo con arroz y ensalada» es una comida. */
function cut(line) {
  const f = flat(line), at = new Map([[0, 0]]); for (const m of f.matchAll(HARD)) { const b = f.slice([...at.keys()].at(-1), m.index).trim(); if (b && !ONLY.test(b) && !(/\b(?:que|no|ni|de|si|donde|cuando|lo|me)$/.test(b))) at.set(m.index, m.index); }
  const B = [...at.keys()].sort((a, b) => a - b), out = []; let prev = '';
  const add = (t, sep, hard) => { const s = t.trim().replace(/^[,;\s]+|[,;\s]+$/g, ''); if (!s) return; const last = out.at(-1), k = opens(flat(s), prev) || (last && MEET.test(flat(s)) && DATED.test(flat(s)) && DATED.test(flat(last)) ? 'cita' : ''); if (!last) { out.push(s); prev = k || (PRICED.test(flat(s)) && guessCat(s) ? 'gasto' : ''); } else if (hard || k) { out.push(s); prev = k || prev; } else out[out.length - 1] = last + sep + s; };
  B.forEach((b, i) => { const seg = line.slice(b, B[i + 1]), g = f.slice(b, B[i + 1]); let p = 0, sep = '', hard = true; for (const m of g.matchAll(SOFT)) { add(seg.slice(p, m.index), sep, hard); hard = false; sep = m[0]; p = m.index + m[0].length; } add(seg.slice(p), sep, hard); });
  return out;
}

/** Deja la frase como la entiende `parse`. */
function read(text, ref, ctx) {
  let s = text.replace(/\s+/g, ' ').trim(), f = flat(s); const lead = f.match(LEAD)?.[0] || '', back = /anteayer|antes de ayer/.test(f) ? -2 : /\bayer\b/.test(f) ? -1 : /\banoche\b/.test(f) ? -1 : null, night = /\b(anoche|por la noche|esta noche)\b/.test(lead);
  const drop = n => { s = s.slice(n).trim(); f = flat(s); }, day = () => back != null ? addDays(ref, back) : /\b(hoy|esta (?:manana|tarde|noche))\b/.test(f + lead) ? '' : ctx.back;
  const mk = o => ({ kind: 'task', title: cap(s), due: '', time: '', endTime: '', dur: null, prio: 0, area: '', repeat: '', amount: null, sure: true, ...o }), core = f.slice(lead.length), past = test(`${ATE}|${PAID}|${MOVED}|${SLEPT}`, core);
  if (past) { drop(lead.length); s = s.replace(/\b(?:anteayer|antes de ayer|ayer|anoche|hoy)\b,?/i, ' ').replace(/\s+/g, ' ').trim(); f = flat(s); const d = day() || ''; if (back != null || !d) ctx.back = d;
    if (test(ATE, f)) {
      const v = f.match(new RegExp(`^(?:${ATE})`))[0], drank = /tom|beb/.test(v), pay = f.match(/\s(?:por|a|,)?\s*(\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?\b)/); let meal = /desayun/.test(v) ? 'desayuno' : /cen/.test(v) ? 'cena' : /merend|pica|pique/.test(v) ? 'snack' : drank ? '' : 'comida'; drop(v.length);
      const L = [mk({ kind: 'comida', due: d, meal })]; let t = s; if (pay) t = (s.slice(0, f.indexOf(pay[0])) + ' ' + s.slice(f.indexOf(pay[0]) + pay[0].length)).trim();
      t = t.replace(/^\s*[:,]\s*/, '').replace(/^(?:para|de)\s+(desayunar|desayuno|comer|comida|almorzar|cenar|cena|merendar|merienda)\s+/i, (_, w) => { meal = /desay/i.test(w) ? 'desayuno' : /cen/i.test(w) ? 'cena' : /mer/i.test(w) ? 'snack' : 'comida'; return ''; }); L[0].title = cap(t) || { desayuno: 'Desayuno', cena: 'Cena', snack: 'Merienda' }[meal] || 'Comida'; L[0].meal = meal; if (night && !meal) L[0].meal = 'cena';
      if (drank && !estimate(t).items.length) return [mk({ title: cap(text), sure: false })]; if (pay) L.push(mk({ kind: 'gasto', title: L[0].title, due: d, amount: readNum(pay[1]), cat: 'Restaurantes' })); return L;
    }
    if (test(PAID, f)) {
      const v = f.match(new RegExp(`^(?:${PAID})`))[0], bought = /compr/.test(v), cost = /costado/.test(v); drop(v.length); const m = f.match(/(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?\b|eur\b)/) || (bought ? f.match(/\b(?:por|a)\s+(\d+(?:[.,]\d{1,2})?)$/) : f.match(/(?:^|\s)(\d+(?:[.,]\d{1,2})?)(?=\s|$)(?!\s*(?:km|min|h|kg)\b)/));
      if (!m) return [mk({ kind: 'gasto', title: cap(s.replace(/^(?:de|en|del|por)\s+/i, '')), due: d, cat: guessCat(s), sure: false })];
      let t = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim().replace(/^(?:de|del|en|por|una?s?|unos)\s+/i, '').replace(/^(?:el|la|los|las)\s+/i, '').replace(/\s+(?:por|a|en|de)$/i, ''); const who = cost && !t ? ctx.last : ''; if (!t) t = who || 'Gasto';
      ctx.last = t; return [mk({ kind: 'gasto', title: cap(t), due: d, amount: readNum(m[1]), cat: guessCat(t) || (/^(?:comida|cena|desayuno)$/.test(ctx.kind) ? 'Restaurantes' : '') })];
    }
    const wd = s.replace(/\bmedia hora\b/i, '30 min').replace(/\b(\p{L}+)(?=\s+(?:horas?|h|min|minutos|km|kil[oó]metros)\b)/giu, w => N1[plain(w)] ?? w).replace(/\bkil[oó]metros?\b/gi, 'km'), wf = flat(wd);
    if (test(SLEPT, f)) { const x = parse(wd.replace(/\s+(?:kilos?|kg)$/i, ' kg').replace(/^(?:me he pesado|he pesado)\s*:?\s*(?:y )?/i, 'peso ').replace(/^dormido\b/i, 'dormí').replace(/(?<=\d ?(?:h|horas?)(?: y (?:media|\d+))?)\s+(?:bien|mal|regular|fatal|del tir[oó]n|solo)$/i, '').replace(/\b(?:solo|unas|casi|como)\s+/gi, ''), ref); return [x.kind === 'cuerpo' ? { ...x, due: /anoche/.test(lead) ? '' : d } : mk({ title: cap(text), sure: false })]; }
    return [...moved(wd, wf, d, mk)];
  }
  if (/^(?:he hecho (?:un )?|hice (?:un )?)?bizum\b/.test(core) && /\d/.test(core)) { const n = core.match(/(\d+(?:[.,]\d{1,2})?)\s*(?:€|euros?)?/); return [mk({ kind: 'gasto', title: cap(s.replace(LEADB, '').replace(n[0].trim(), '').replace(/\s+(?:de|por)?\s*$/, '').replace(/\s+/g, ' ')), due: day() || '', amount: readNum(n[1]) })]; }
  const p = sport(f), dn = p && durOf(f), when = new RegExp(`\\b(?:${DAYW}|cada|proxim|semana)`).test(f);
  if (p && dn && !when && !TODO.test(f) && !/\b\d{1,2}:\d{2}\b/.test(f)) return moved(s, f, day(), mk);
  if ((ctx.kind === 'gasto' || PUT.test(core)) && !when && !TODO.test(core) && (SPENT.test(core) || MONEY.test(core) || PRICED.test(core))) { drop(lead.length); return read('gasté ' + s, ref, ctx); }
  if (ctx.kind === 'comida' && opens(f, 'comida') === 'comida') { const c = /noche|cena/.test(f) ? 'cené ' : /merend|merienda/.test(f) ? 'merendé ' : /desay/.test(f) ? 'desayuné ' : 'comí '; return read(c + s.replace(new RegExp(`^(?:y\\s+)?(?:luego\\s+|despu[eé]s\\s+)?(?:al?\\s+mediod[ií]a|por la noche|para \\p{L}+|de \\p{L}+)[\\s,]*`, 'iu'), ''), ref, ctx); }
  const q = s.replace(/^(?:y|luego|despu[eé]s|tambi[eé]n|adem[aá]s|pues|bueno)[\s,]+/i, '').replace(new RegExp(`\\b(?:tengo que|tendr[ií]a que|hay que|habr[ií]a que|debo|recu[eé]rdame|recordar|que no se me olvide|no olvidar|acordarme de)\\s+`, 'i'), '').replace(/\bcen(?:o|amos)\b/i, 'cena').replace(/\bcomemos\b/i, 'comida').replace(/\bdesayunamos\b/i, 'desayuno'), r = parse(q, ref);
  if (r.kind === 'task' && ctx.due && !r.due && !r.repeat && TODO.test(flat(q))) { r.due = ctx.due; r.sure = true; }
  if (r.kind === 'task' && !r.sure && /^\d|^(?:un|una|dos|tres|media|medio)\b/.test(f)) { const e = estimate(q); if (e.items.length && !e.unknown.length) return [{ ...r, kind: 'comida', meal: '', sure: true }]; }
  if (['gasto', 'comida', 'entreno'].includes(r.kind) && !r.due && ctx.back) r.due = ctx.back;
  if (r.kind === 'task' && !r.sure && (new RegExp(`^(?:${WHEN}\\s+)*${DO}`).test(f) || (ctx.kind && TODO.test(flat(q))))) r.sure = true;
  if (!r.sure) r.title = cap(q); else if (r.kind === 'gasto') r.title = cap(r.title.replace(/^(?:de|del|en)\s+/i, '')); return [r];
}
const durOf = f => { let m = 0; const hh = f.match(/(\d+(?:[.,]\d+)?|\buna?|\bdos|\btres)\s*(?:h|horas?)\b(\s+y\s+media)?(?:\s*y?\s*(\d{1,2})\b)?/), mi = f.match(/(\d+)\s*(?:min|minutos)\b/); if (/\bmedia hora\b/.test(f)) return 30; if (hh) m = Math.round((N1[hh[1]] ?? readNum(hh[1])) * 60) + (hh[2] ? 30 : hh[3] && !mi ? +hh[3] : 0); return m + (mi ? +mi[1] : 0) || null; };
function moved(s, f, due, mk) {
  const km = f.match(/(\d+(?:[.,]\d+)?)\s*(?:km|kilometros?)\b/), v = f.match(/^(?:he )?(corr|nad|camin|and|pedal)/)?.[1], p = v ? { corr: ['', 'Carrera', 'carrera'], nad: ['', 'Natación', 'otro'], camin: ['', 'Caminata', 'otro'], and: ['', 'Caminata', 'otro'], pedal: ['', 'Bici', 'otro'] }[v] : sport(f) || ['', 'Entreno', 'otro'];
  return [mk({ kind: 'entreno', title: p[1], wkind: p[2], due, km: km ? readNum(km[1]) : null, min: durOf(f) })];
}

/** Todo lo que hay en un texto: `[{ t, r }]`, con el trozo original y lo que se ha entendido. */
export function tell(text, ref) {
  const out = [];
  for (const line of String(text).normalize('NFC').split(/\n+|(?<=[^\d\s]|\d{3,})\.\s+|(?<=\d)\.\s+(?=\p{Lu})/u)) {
    const l = line.replace(/\s+/g, ' ').trim().replace(/\.$/, ''), from = out.length; if (!l) continue; const ctx = { kind: '', back: '', due: '', last: '' };
    for (const t of cut(l)) { if (LEAD.test(flat(t) + ' ') && !flat(t).replace(LEAD, '').trim() || new RegExp(`^(?:${WHEN}|que|creo que|[\\s,])+$`).test(flat(t))) continue; for (const r of read(t, ref, ctx)) { out.push({ t, r }); ctx.kind = r.kind; if (r.kind !== 'gasto') ctx.last = r.kind === 'comida' ? r.title : ''; ctx.due = r.kind === 'task' && r.due > ref ? r.due : ''; } }
    if (out.length > from + 1 && !out.slice(from).some(p => p.r.sure)) out.splice(from, out.length, { t: l, r: { ...parse(l, ref), sure: false } });   // un pensamiento suelto no se trocea
  }
  return out;
}
