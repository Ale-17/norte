// Cuaderno de entrenos: entiende una rutina escrita o pegada y la vuelve a escribir para WHOOP. Reglas puras, sin IA ni conexión.
// El texto original no se toca. Lo que no se reconoce se devuelve aparte y nunca se inventan cifras.
import { num, plural, plain, cap, shortDate } from './util.js';

const HEAD = /^(?:super\s?series?|bi\s?series?|tri\s?series?|supersets?|circuitos?)(?![\wáéíóú])/i;
const N = '(\\d+(?:[.,]\\d+)?)', n = s => parseFloat(String(s).replace(',', '.')), UN = { s: 's', seg: 's', segs: 's', segundos: 's', '"': 's', min: 'min', mins: 'min', minutos: 'min', m: 'm', metros: 'm', km: 'km' };
const RNG = '(\\d+(?:\\s*(?:-|–|a|/)\\s*\\d+(?![.,]?\\d|\\s*(?:kg|kilo)))?)', TAIL = '\\s*(segundos|segs?|s|"|minutos|mins?|metros|km|m)?(?![\\wáéíóú])';
const SETS = [new RegExp(`(\\d+)\\s*[x×]\\s*${RNG}${TAIL}`, 'i'), new RegExp(`(\\d+)\\s*(?:series?|sets?|rondas?|vueltas?)\\s*(?:de|x|×|:)?\\s*${RNG}${TAIL}`, 'i')];
const EACH = /\(?\s*(?:por|cada|en cada|a cada)\s+(?:mano|brazo|lado|mancuerna)\s*\)?|\bc\/(?:u|mano)\b|\bcada uno\b/i, KG = new RegExp(`(?:(?<![\\wáéíóúñ])(?:[x×@]|con|a|de)\\s*)?${N}\\s*(?:kg|kilos?)(?![\\wáéíóú])`, 'i');
const clean = s => s.replace(/[*_#`>]+/g, ' ').replace(/^[\s\-•·–—▪◦✅🔹👉]+/u, '').replace(/^\d{1,2}[.)]\s+/, '').replace(/\s+/g, ' ').trim();
const name = s => cap(s.replace(/\b(?:repeticiones|repes|reps|rep|series?|sets?)\b/gi, ' ').replace(/\b(?:con|de|x|a|por)\s*$/i, '').replace(/[():,;.·|\-–—\s]+$/g, '').replace(/^[():,;.·|\-–—\s]+/g, '').replace(/^(?:de|con|x)\s+/i, '').replace(/\s*[:,;]\s*(?=[,;:]|$)/g, '').replace(/\s+/g, ' ').trim());

/** `ex`: ejercicios con series; `left`: líneas sin entender; `doubt` marca un peso o unas repeticiones que faltan. */
export function read(text) {
  const out = { title: '', min: null, rpe: null, rest: null, ex: [], left: [] }; let wait = '', first = true, grp = null;
  for (const raw of String(text || '').split('\n')) {
    let l = clean(raw), g = ''; if (!l) { if (grp?.i > 1) grp = null; continue; } let m, rest = null;
    if ((m = /^([A-F])[1-9]\s*[.):\-–]?\s+(?=\S)/.exec(l))) { g = `Superserie ${m[1]}`; l = l.slice(m[0].length); } let s = l;
    // Cabecera de superserie o circuito: sus vueltas valen para las líneas que solo dicen repeticiones o tiempo.
    if (!/\d\s*[x×]\s*\d/.test(l) && (HEAD.test(l) || /^\d+\s*(?:rondas?|vueltas?)(?:\s+de)?\s*:?$/i.test(l))) { if (wait) out.left.push(wait); wait = ''; m = /(\d+)\s*(?:x|×|rondas?|vueltas?|series?|sets?)|[x×]\s*(\d+)/i.exec(l); grp = { t: cap(l.replace(/[:.]\s*$/, '')).slice(0, 50), n: m ? +(m[1] || m[2]) : null, i: 0 }; if (first) { out.title = grp.t; first = false; } continue; }
    if ((m = /\brpe\b\D{0,12}(\d{1,2}(?:[.,]\d)?)(?:\s*\/\s*10)?/i.exec(s))) { if (n(m[1]) <= 10) out.rpe = n(m[1]); s = s.replace(m[0], ' ').trim(); if (!/\d/.test(s) && s.length < 14) { first = false; continue; } }
    if ((m = /\(?\s*(?:descans[oa]r?|desc\.?|rest|pausa)\s*:?\s*(?:de\s+)?(\d+)(?:\s*(?:-|–|a)\s*\d+)?\s*(segundos|segs?|s|"|minutos|mins?|')?(?:\s*(?:entre|por)\s+(?:series?|rondas?|ejercicios?))?\s*\)?/i.exec(s))) { rest = +m[1] * (/^(min|')/i.test(m[2] || '') || (!m[2] && +m[1] < 10) ? 60 : 1); s = s.replace(m[0], ' ').trim(); if (!/[\wáéíóú]{3}/.test(s)) { if (out.ex.length && !out.rest) out.rest = rest; else out.rest ??= rest; first = false; continue; } }
    if ((m = /^(?:duraci[oó]n\s*:?\s*)?(\d{1,3})\s*(?:min|minutos)\.?$/i.exec(s))) { out.min = +m[1]; first = false; continue; }
    // Trabajo y pausa: 10 rondas 40/20
    if ((m = /(\d+)\s*(?:x|×|rondas?|vueltas?)?\s*(?:de|:)?\s*(\d+)\s*(?:s|seg|")?\s*\/\s*(\d+)\s*(?:s|seg|")/i.exec(s) || /(\d+)\s*(?:x|×|rondas?(?:\s*de)?)\s*(\d+)\s*\/\s*(\d+)(?!\s*kg)/i.exec(s))) { out.ex.push({ name: name(s.replace(m[0], ' ')) || wait || 'Intervalos', n: +m[1], reps: `${m[2]} s`, kg: null, each: false, rest: +m[3], doubt: false }); wait = ''; first = false; continue; }
    const each = EACH.test(s); let body = s.replace(EACH, ' '), kg = null, S = null;
    const bad = /(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(?:kg|kilos?)/i.exec(body), triple = /(\d+)\s*[x×]\s*(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)/i.exec(body);
    if (triple) { S = { n: +triple[1], reps: triple[2] }; kg = n(triple[3]); body = body.replace(triple[0], ' ').replace(/^\s*(?:kg|kilos?)|\s(?:kg|kilos?)(?![\wáéíóú])/i, ' '); }
    else if (bad) { S = { n: +bad[1], reps: '' }; kg = n(bad[2]); body = body.replace(bad[0], ' '); }
    if (!S) for (const r of SETS) if ((m = r.exec(body))) { const u = UN[(m[3] || '').toLowerCase()]; S = { n: +m[1], reps: m[2].replace(/\s*(?:-|–|a|\/)\s*/, '-') + (u ? ' ' + u : '') }; body = body.replace(m[0], ' '); break; }
    if (kg == null && (m = KG.exec(body))) { kg = n(m[1]); body = body.replace(m[0], ' '); }
    if (!S && grp?.n && (m = /(\d+(?:\s*[-–]\s*\d+)?)\s*(segundos|segs?|s|"|minutos|mins?|metros|km|m)?(?![\wáéíóú])/i.exec(body))) { const u = UN[(m[2] || '').toLowerCase()]; S = { n: grp.n, reps: m[1].replace(/\s*[-–]\s*/, '-') + (u ? ' ' + u : '') }; body = body.replace(m[0], ' '); }
    if (grp && S) { grp.i++; g ||= grp.t; }
    if (S && S.n > 0 && S.n <= 60) { const nm = name(body) || wait; if (nm) { out.ex.push({ name: nm.slice(0, 80), n: S.n, reps: S.reps, kg, each, rest, doubt: !S.reps, ...(g ? { g } : {}) }); wait = ''; first = false; continue; } }
    if ((m = new RegExp(`${N}\\s*(km|metros|m|min|minutos)(?![\\wáéíóú])`, 'i').exec(body)) && /correr|carrera|rodaje|trote|bici|remo|nadar|andar|caminar|eliptica|cinta|assault|skierg|empuje|trineo|farmer|sled/.test(plain(body))) { out.ex.push({ name: name(body.replace(m[0], ' ')) || cap(body), n: 1, reps: `${num(n(m[1]))} ${UN[m[2].toLowerCase()]}`, kg, each, rest, doubt: false }); wait = ''; first = false; continue; }
    if (wait) out.left.push(wait); wait = cap(l.replace(/[:.]\s*$/, '')); if (first) { out.title = wait.slice(0, 80); first = false; }
  }
  if (wait) out.left.push(wait); out.left = out.left.filter(x => x !== out.title); return out;
}
/** Se guarda como texto de rutina solo si hay al menos dos ejercicios claros. */
export const looks = text => read(text).ex.length > 1;
export const toRoutine = r => r.ex.map(e => ({ name: e.name, sets: e.n, reps: e.reps, kg: e.kg, rest: e.rest || r.rest || 90, each: e.each, ...(e.g ? { g: e.g } : {}) }));

const KIND = { fuerza: 'Sesión de fuerza', carrera: 'Carrera', hibrido: 'Sesión híbrida', core: 'Sesión de core' };
const unit = (t, k) => { const m = /(s|min|m|km)$/.exec(String(t || '').trim()); return m ? `${k} ${m[1]}` : plural(k, 'repetición', 'repeticiones'); };
/** Texto para pegar en WHOOP. Solo series hechas: ni notas, ni peso corporal, ni salud. */
export function forWhoop(w) {
  const L = [[KIND[w.kind] || (w.ex?.length ? KIND.fuerza : w.title), w.min && `${num(w.min, 0)} min`, w.date && shortDate(w.date)].filter(Boolean).join(' · ')];
  let g = ''; for (const e of w.ex || []) {
    const S = (e.sets || []).filter(s => s.d); if (!S.length) continue; const k = s => s.kg > 0 ? `${num(s.kg, 2)} kg${e.each ? ' por mano' : ''}` : '', r = s => s.reps ? unit(e.u, s.reps) : '', same = S.every(s => s.kg === S[0].kg && s.reps === S[0].reps);
    if ((e.g || '') !== g) { g = e.g || ''; if (g) L.push(`${g}:`); }
    L.push(`${e.name}: ${same ? [plural(S.length, 'serie', 'series') + (r(S[0]) && ` de ${r(S[0])}`), k(S[0])].filter(Boolean).join(', ') : S.map(s => [r(s), k(s)].filter(Boolean).join(' con ') || 'hecha').join('; ')}.`);
  }
  if (w.km) L.push(`Distancia: ${num(w.km, 2)} km.`); const R = [...new Set((w.ex || []).filter(e => e.sets?.some(s => s.d)).map(e => e.rest).filter(Boolean))]; if (R.length === 1) L.push(`Descanso: ${R[0]} s entre series.`); if (w.rpe) L.push(`RPE percibido: ${w.rpe}/10.`);
  return L.join('\n') + '\n\nRegistra estas series con sus pesos y repeticiones. Si falta algún dato, pregúntame.';
}
