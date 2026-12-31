// Lo que vale un entreno, de 0 a 100: cuánto se ha hecho (`t1`) y qué calidad ha tenido (`t2`). Puro. Siempre es una ESTIMACIÓN.
import { plain, sum, plural, addDays } from './util.js';

export const line = (x, P) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, u] = P[i - 1], [b, v] = P[i]; return u + (v - u) * (x - a) / (b - a); } return P[P.length - 1][1]; };
const clamp = v => Math.max(0, Math.min(100, v)), r4 = v => Math.round(v * 1e4) / 1e4, pick = (L, s) => L.find(([r]) => r.test(s))?.[1] ?? null;
/** Lo que exige cada actividad por sí misma. Manda la primera línea que encaje. */
const SPORT = [
  [/\b(estira\w*|movilidad|stretch\w*|meditat\w*|meditacion|respiracion|billar|bolos|dardos)\b/, 14], [/\bpaseo en (bici|kayak|barca)\b/, 42], [/\b(camin\w+|pase(o|ar|ando)s?|andar|andando|walk\w*)\b/, 18], [/\bgolf\b/, 26], [/\byoga\b/, 34], [/\bpilates\b/, 46], [/\b(senderismo|hiking|trekking|monte|montana)\b/, 54],
  [/\b(hiit|hyrox|crossfit|wods?|metcon|tabata|obstaculos|intervalos|fartlek)\b/, 90], [/\b(funcional|circuito|bootcamp)\b/, 82], [/\b(boxeo|kickboxing|mma|judo|karate|lucha|muay thai|jiu)\b/, 84], [/\b(carrera|correr|running|run|trote|rodaje|tirada|tempo)\b/, 76], [/\b(natacion|nadar|swim\w*|triatlon)\b/, 77], [/\b(escalada|boulder|rocodromo)\b/, 78],
  [/\b(futbol|baloncesto|basket|balonmano|rugby|hockey|soccer|squash|voley\w*)\b/, 74], [/\b(bici\w*|ciclismo|spinning|spin|cycling|mtb)\b/, 71], [/\b(padel|tenis|badminton|tennis)\b/, 66], [/\b(esqui|snow\w*|surf\w*|patin\w*|eliptica)\b/, 60], [/\b(baile|zumba|danza|bailar)\b/, 56]
];
const MOVE = [
  [/estira|movilidad|foam|calentamiento|respiracion/, 15], [/(dominada|pull ?up|chin ?up|fondos|dips?\b).*(asistid|goma|negativ|maquina)|asistid.*(dominada|fondos)/, 82], [/muscle ?up|dominada|pull ?up|chin ?up/, 97], [/frances|patada|press pallof/, 66],
  [/peso muerto|rumano|sentadilla|squat|clean|snatch|arrancada|cargada|thruster|burpee|trineo|sled|zancada|lunge|bulgara|fondos|\bdips?\b|banca|militar|overhead|press (de )?hombro|press inclinado|push press/, 92],
  [/wall ?ball|farmer|granjero|remo|rowing|ski ?erg|hip thrust|prensa|flexion|push ?up|press|swing|kettlebell|jalon|box jump|step/, 83], [/plancha|abdominal|crunch|core|hollow|oblicuo|rueda|russian/, 62], [/curl|extension|elevacion|apertura|cruce|pajaro|face ?pull|gemelo|talon|triceps|biceps|abduc|aduc|encogimiento|lumbar/, 66],
  [/\b(fuerza|pesas|gimnasio|gym|musculacion|full ?body|torso|piernas?|espalda|pecho|empujes?|tiron|push|pull|calistenia|weightlifting|powerlifting)\b/, 78]
];
const KIND = { fuerza: 78, carrera: 76, hibrido: 84, core: 55 }, did = e => (e.sets || []).filter(s => s.d), RUNS = /\b(carrera|correr|running|run|trote|rodaje|bici\w*|ciclismo|cycling|natacion|nadar|remo)\b/, PACE = /\b(carrera|correr|running|run|trote|rodaje|tirada|tempo)\b/;
const best = S => Math.max(0, ...S.map(s => (s.kg > 0 ? s.kg * (1 + (s.reps || 0) / 30) : s.reps || 0)));
/** Mejor, peor o igual que la última vez, mirando los ejercicios que se repiten. */
function trend(w, all) {
  let up = 0, down = 0; for (const e of w.ex || []) {
    const S = did(e), k = plain(e.name); if (!S.length) continue; let last = null;
    for (const o of all) if (o !== w && o.id !== w.id && o.state === 'done' && o.date < w.date && (!last || o.date > last.date)) { const x = (o.ex || []).find(y => plain(y.name) === k && did(y).length); if (x) last = { date: o.date, S: did(x) }; }
    if (!last || S.some(s => s.kg > 0) !== last.S.some(s => s.kg > 0)) continue; const a = best(S), b = best(last.S); if (!a || !b) continue; if (a > b * 1.005 || a >= b * .995 && S.length > last.S.length) up++; else if (a < b * .93) down++;
  }
  return up > down ? 1 : down > up ? -1 : 0;
}
/** Los dos juntos. Tira más el que va peor: una hora de paseo no se salva por larga ni cinco minutos por duros. */
export const join = (a, b) => r4((a + b) / 4 + Math.min(a, b) / 2);
export function effort(w, all = []) {
  const name = plain(`${w.title || ''} ${w.sport || ''}`), ex = (w.ex || []).map(e => ({ n: did(e).length, v: pick(MOVE, plain(e.name)) ?? 74 })).filter(e => e.n), sets = sum(ex, e => e.n), of = sum(w.ex || [], e => (e.sets || []).length);
  const base = sets ? sum(ex, e => e.n * e.v) / sets : pick(SPORT, name) ?? pick(MOVE, name) ?? KIND[w.kind] ?? null, lift = sets > 0 || pick(SPORT, name) == null && (w.kind === 'fuerza' || pick(MOVE, name) != null), soft = !sets && base != null && base < 40, b = base ?? 58;
  const min = w.min > 0 ? w.min : w.km > 0 ? w.km * (soft ? 12 : 6) : null, peak = Math.max(0, ...all.map(x => x.hrMax || 0), w.hrMax || 0);

  // Cuánto: el tiempo, corregido por lo que exige la actividad; con series apuntadas mandan ellas. Una hora sentado en el banco no es una hora.
  const byMin = min == null ? null : line(min * (.25 + .0096 * b), [[0, 0], [10, 8], [20, 20], [30, 34], [45, 54], [60, 72], [75, 86], [90, 95], [105, 100]]), bySet = sets ? line(sum(ex, e => e.n * e.v) / 85, [[0, 0], [4, 14], [8, 32], [12, 52], [16, 71], [20, 86], [24, 95], [28, 100]]) : null, strain = w.strain > 0 ? line(w.strain, [[0, 0], [4, 10], [6, 24], [8, 40], [10, 56], [12, 73], [14, 90], [16, 100]]) : null;
  let much = bySet != null ? byMin != null ? bySet * .65 + Math.min(byMin, bySet + 25) * .35 : bySet : byMin;
  if (strain != null) much = much == null ? strain : lift ? Math.max(much, (much + strain) / 2) : (much + strain) / 2;   // el pulso se queda corto con las pesas

  // Calidad: la actividad y lo que dicen el esfuerzo, el pulso, el ritmo y WHOOP. En fuerza el pulso solo puede sumar.
  const E = [], see = (v, k, onlyUp) => { if (!onlyUp || v > b) E.push([v, k]); };
  if (w.rpe > 0) see(line(w.rpe, [[1, 5], [3, 22], [5, 45], [6, 60], [7, 77], [8, 91], [9, 100]]), 2);
  if (w.strain > 0 && min >= 8) see(line(w.strain / line(min, [[8, 5.5], [20, 8.5], [30, 10.5], [45, 12.5], [60, 14], [90, 16], [120, 17.5]]), [[.2, 5], [.35, 20], [.5, 42], [.65, 62], [.8, 82], [1, 100]]), 3, lift);
  if (w.hrAvg > 0 && peak >= 150) see(line(w.hrAvg / peak, [[.45, 5], [.55, 25], [.65, 48], [.75, 72], [.85, 92], [.92, 100]]), 2, lift);
  if (w.km > 0 && w.min > 0 && !soft && (w.kind === 'carrera' || PACE.test(name))) see(line(w.min / w.km, [[3.8, 100], [4.5, 86], [5.2, 68], [6, 50], [7.5, 30], [10, 12]]), 2);
  const go = trend(w, all), left = sets && of > sets ? of - sets : 0; let fine = base == null && !E.length ? null : (b * 3 + sum(E, x => x[0] * x[1])) / (3 + sum(E, x => x[1]));
  // Sin una sola prueba de cómo fue, no se regala la máxima. Y un rodaje suave entre días duros está bien hecho: así entrenan los mejores.
  if (fine != null && !E.length && !sets) fine = Math.min(fine, 72 + (b - 72) * .3);
  if (fine != null && w.date && fine < 72 && RUNS.test(name) && all.filter(x => x !== w && x.state === 'done' && x.date < w.date && x.date >= addDays(w.date, -6) && (x.rpe >= 7 || x.strain >= 13)).length >= 2 && min >= 40) fine = 72;
  if (fine != null) fine = clamp(Math.min(fine * (1 - .3 * left / (of || 1)) + (go > 0 ? 6 : go < 0 ? -5 : 0), soft ? 60 : 100));

  const v = { t1: much == null ? null : r4(clamp(much)), t2: fine == null ? null : r4(fine) };
  return { ...v, v: v.t1 == null && v.t2 == null ? null : join(v.t1 ?? 50, v.t2 ?? 55), sets, left, go, soft };
}
/** Palabra para la calidad. */
export const tone = v => v >= 88 ? 'Muy exigente' : v >= 72 ? 'Exigente' : v >= 52 ? 'Intensidad media' : v >= 30 ? 'Suave' : 'Muy suave';
/** Por qué vale lo que vale. */
export const reasons = (e, fine = e.t2) => [...(fine == null ? [] : [{ ok: fine >= 72 ? 1 : fine >= 52 ? 0 : -1, text: tone(fine) }]), ...(e.sets ? [{ ok: e.sets >= 14 ? 1 : e.sets >= 8 ? 0 : -1, text: plural(e.sets, 'serie', 'series') }] : []), ...(e.go ? [{ ok: e.go, text: e.go > 0 ? 'Mejor que la última vez' : 'Menos que la última vez' }] : []), ...(e.left ? [{ ok: -1, text: `${plural(e.left, 'serie', 'series')} sin hacer` }] : [])];
