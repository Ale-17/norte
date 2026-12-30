// El cuerpo y lo que trabaja cada ejercicio. Cuenta series hechas; lo que no reconoce lo aparta y no lo reparte.
import { Safe, plain, diffDays, sum } from './util.js';

export const PARTS = { pecho: 'Pecho', hombro: 'Hombros', trapecio: 'Trapecio', dorsal: 'Espalda', lumbar: 'Lumbares', biceps: 'Bíceps', triceps: 'Tríceps', antebrazo: 'Antebrazo', abdomen: 'Abdomen', oblicuos: 'Oblicuos', gluteo: 'Glúteos', cuadriceps: 'Cuádriceps', femoral: 'Femoral', aductor: 'Aductores', gemelo: 'Gemelos' };
/** Los que se echan en falta. El resto trabaja casi siempre de apoyo. */
export const MAIN = ['pecho', 'hombro', 'dorsal', 'biceps', 'triceps', 'abdomen', 'gluteo', 'cuadriceps', 'femoral', 'gemelo'];

/* [nombre del ejercicio, trabaja, ayuda]. Manda la primera línea que encaje. */
const EX = [
  [/elevacion(es)? de (piernas|rodillas)|toes to|hollow|crunch|abdominal|sit ?up|rueda|dead bug|v ?up|\bcore\b/, 'abdomen', 'oblicuos'], [/plancha lateral|russian|giros? ruso|oblicuo|woodchop|lenador|pallof/, 'oblicuos', 'abdomen'], [/plancha|mountain climber|escalador/, 'abdomen', 'oblicuos hombro'],
  [/burpee/, 'cuadriceps pecho', 'hombro triceps abdomen'], [/thruster|wall ?ball/, 'cuadriceps hombro', 'gluteo triceps'], [/farmer|paseo del granjero/, 'antebrazo trapecio', 'abdomen'], [/trineo|sled/, 'cuadriceps gluteo', 'gemelo femoral'], [/swing|kettlebell/, 'gluteo femoral', 'lumbar hombro'], [/cargada|clean|arrancada|snatch/, 'gluteo cuadriceps trapecio', 'hombro femoral'],
  [/ski ?erg/, 'dorsal', 'abdomen triceps'], [/peso muerto|rumano|buenos dias/, 'femoral gluteo', 'lumbar antebrazo trapecio'], [/hip thrust|puente|gluteo|patada trasera|abduc/, 'gluteo', 'femoral'], [/femoral|curl (de )?pierna|leg curl|isquio|nordic/, 'femoral', 'gluteo'], [/aduc|copenha/, 'aductor', ''], [/gemelo|talon|soleo|calf/, 'gemelo', ''], [/extension(es)? de (cuadriceps|pierna|rodilla)|leg extension/, 'cuadriceps', ''],
  [/sentadilla|squat|zancada|lunge|prensa|bulgara|step|hack|cuadriceps|pierna/, 'cuadriceps gluteo', 'femoral aductor'],
  [/face ?pull|pajaro|posterior/, 'hombro trapecio', 'dorsal'], [/encogimiento|shrug|remo al menton/, 'trapecio', 'hombro'], [/lumbar|hiperextension|superman/, 'lumbar', 'gluteo'], [/remo erg|ergometro|remo \d|rowing/, 'dorsal cuadriceps', 'femoral biceps'], [/remo|jalon|dominada|pull ?up|chin ?up|pull ?over|dorsal/, 'dorsal', 'biceps trapecio'],
  [/frances|triceps|press cerrado|patada/, 'triceps', ''], [/fondos|dips?\b/, 'triceps pecho', 'hombro'], [/martillo/, 'biceps antebrazo', ''], [/muneca|antebrazo|agarre|dead hang/, 'antebrazo', ''], [/curl|biceps/, 'biceps', 'antebrazo'],
  [/militar|press (de )?hombro|arnold|overhead|push press|shoulder press/, 'hombro', 'triceps'], [/elevacion(es)? (lateral|frontal)|hombro/, 'hombro', 'trapecio'], [/apertura|cruce|pec ?deck|contractora/, 'pecho', 'hombro'], [/press|flexion|push ?up|pecho|banca/, 'pecho', 'triceps hombro']
];
const memo = new Map();
/** { d: trabaja, s: ayuda } o null si no se reconoce. */
export function works(name) { const k = plain(name); if (memo.has(k)) return memo.get(k); const e = EX.find(([r]) => r.test(k)), o = e ? { d: e[1].split(' '), s: e[2] ? e[2].split(' ') : [] } : null; if (memo.size > 500) memo.clear(); memo.set(k, o); return o; }
const okSets = e => (e.sets || []).filter(s => s.d).length;
/** Por músculo: series directas, de apoyo, nivel de 0 a 3, último día y ejercicios. */
export function body(all, a, b) {
  const o = Object.fromEntries(Object.keys(PARTS).map(k => [k, { k, d: 0, s: 0, last: '', ex: new Map() }])), weeks = Math.max(1, (diffDays(a, b) + 1) / 7); let odd = 0, bare = 0;
  for (const w of all) {
    if (w.state !== 'done' || w.date > b) continue; const In = w.date >= a;
    for (const e of w.ex || []) { const n = okSets(e), m = n && works(e.name); if (!n) continue; if (!m) { if (In) odd += n; continue; } for (const k of m.d) { if (w.date > o[k].last) o[k].last = w.date; if (In) { o[k].d += n; o[k].ex.set(e.name, (o[k].ex.get(e.name) || 0) + n); } } if (In) for (const k of m.s) o[k].s += n; }
    if (In && !(w.ex || []).some(okSets) && ['fuerza', 'core'].includes(w.kind)) bare++;
    // Correr trabaja las piernas aunque no tenga series: deja el tono más suave.
    if (w.kind === 'carrera' && !(w.ex || []).some(okSets)) for (const k of ['cuadriceps', 'femoral', 'gemelo']) { if (w.date > o[k].last) o[k].last = w.date; if (In) { o[k].run = (o[k].run || 0) + 1; o[k].km = (o[k].km || 0) + (w.km || 0); } }
  }
  for (const x of Object.values(o)) { const v = (x.d + x.s / 2) / weeks; x.v = v; x.lv = v >= 10 ? 3 : v >= 5 ? 2 : v > 0 || x.run ? 1 : 0; x.ex = [...x.ex].sort((p, q) => q[1] - p[1]); }
  return { by: o, odd, bare, sets: sum(Object.values(o), x => x.d) };
}
/** Lo que lleva más tiempo sin trabajarse de forma directa. Solo lo que alguna vez se ha entrenado. */
export const missing = (B, a) => MAIN.map(k => B.by[k]).filter(x => x.last && x.last < a && !x.run).sort((x, y) => x.last < y.last ? -1 : 1);

/* ---------- Dibujo: media figura; la otra mitad es su reflejo ---------- */
const F = v => v.toFixed(1);
/** Contorno suave y cerrado que pasa por los puntos. */
const blob = (P, t = 6) => { const n = P.length, at = i => P[(i + n) % n]; let d = `M${F(P[0][0])} ${F(P[0][1])}`; for (let i = 0; i < n; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${F(b[0] + (c[0] - a[0]) / t)} ${F(b[1] + (c[1] - a[1]) / t)} ${F(c[0] - (e[0] - b[0]) / t)} ${F(c[1] - (e[1] - b[1]) / t)} ${F(c[0])} ${F(c[1])}`; } return d + 'Z'; };
const SKIN = [[-2, 58], [8, 58], [10, 70], [24, 77], [42, 80], [54, 90], [58, 108], [59, 126], [63, 144], [67, 164], [69, 186], [70, 202], [74, 216], [70, 232], [63, 226], [61, 206], [56, 186], [51, 166], [46, 146], [42, 122], [39, 138], [35, 156], [33, 172], [36, 190], [40, 210], [40, 234], [37, 260], [33, 284], [31, 302], [33, 320], [32, 338], [27, 360], [23, 380], [24, 390], [30, 399], [12, 402], [10, 388], [9, 362], [7, 336], [8, 312], [9, 298], [6, 270], [3, 240], [-2, 218]];
const DELT = [[38, 83], [48, 86], [55, 96], [57, 110], [51, 114], [46, 105], [39, 96], [33, 88]], ARM = [[47, 113], [53, 117], [57, 128], [59, 142], [54, 148], [49, 139], [46, 125]], FORE = [[54, 152], [60, 148], [64, 162], [66, 182], [66, 200], [62, 202], [58, 184], [53, 165]];
const FRONT = { trapecio: [[[8, 70], [13, 76], [30, 81], [18, 85], [9, 84]]], hombro: [DELT], pecho: [[[2, 91], [14, 88], [30, 90], [39, 98], [43, 109], [35, 118], [20, 121], [6, 118], [2, 112]]], biceps: [ARM], antebrazo: [FORE], abdomen: [[[2, 125], [13, 126], [14, 137], [2, 138]], [[2, 142], [14, 141], [14, 153], [2, 154]], [[2, 158], [14, 157], [14, 176], [8, 196], [2, 205]]], oblicuos: [[[18, 126], [33, 122], [37, 128], [34, 148], [30, 166], [32, 183], [23, 192], [18, 180], [18, 150]]], cuadriceps: [[[18, 220], [33, 205], [39, 222], [38, 250], [34, 276], [28, 291], [24, 270], [19, 244]], [[15, 240], [20, 260], [24, 284], [19, 297], [12, 292], [9, 274], [11, 256]]], aductor: [[[4, 214], [15, 210], [16, 226], [13, 246], [8, 260], [5, 240]]], gemelo: [[[25, 310], [30, 324], [28, 344], [23, 366], [20, 350], [21, 326]], [[10, 312], [15, 322], [15, 344], [12, 356], [9, 336]]] };
const BACK = { trapecio: [[[1, 62], [7, 64], [12, 77], [31, 82], [26, 92], [14, 104], [6, 126], [1, 142]]], hombro: [DELT], dorsal: [[[17, 107], [30, 98], [40, 108], [41, 123], [37, 142], [30, 158], [17, 167], [9, 147], [10, 127]]], triceps: [ARM], antebrazo: [FORE], lumbar: [[[1, 148], [6, 152], [14, 172], [22, 183], [12, 191], [1, 195]]], gluteo: [[[2, 200], [14, 196], [29, 191], [38, 206], [38, 222], [28, 232], [11, 233], [3, 227]]], femoral: [[[20, 239], [35, 235], [37, 252], [33, 276], [28, 296], [22, 282], [20, 260]], [[6, 241], [16, 239], [16, 262], [17, 282], [13, 297], [9, 282], [7, 262]]], gemelo: [[[20, 305], [28, 307], [32, 324], [30, 342], [23, 356], [19, 340], [19, 320]], [[9, 307], [16, 305], [16, 322], [15, 345], [11, 354], [8, 332]]] };
const side = (S, B, sel) => { const half = `<path class="sk" d="${blob(SKIN)}"/>${Object.entries(S).map(([k, L]) => `<g data-a="mus" data-x="${k}" class="m l${B.by[k].lv}${sel === k ? ' on' : ''}">${L.map(p => `<path d="${blob(p)}"/>`).join('')}</g>`).join('')}`; return `<ellipse class="sk" cx="0" cy="34" rx="17" ry="23"/><g>${half}</g><g transform="scale(-1 1)">${half}</g>`; };
export const figure = (B, sel = '') => new Safe(`<svg class="bodym" viewBox="0 4 340 404" role="img" aria-label="${Object.values(B.by).filter(x => x.lv).map(x => `${PARTS[x.k]}: ${x.d} series`).join(', ') || 'Sin músculos trabajados'}"><g transform="translate(84 0)">${side(FRONT, B, sel)}</g><g transform="translate(256 0)">${side(BACK, B, sel)}</g></svg>`);
