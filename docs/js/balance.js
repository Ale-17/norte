// Mi día: pone en la misma balanza lo comido y lo gastado. Reglas puras, sin IA y sin conexión.
// El gasto es siempre una ESTIMACIÓN: reposo (Mifflin-St Jeor) × 1,4 para un día sin entrenar (banda baja de FAO/OMS/ONU)
// más el ejercicio. El ejercicio se suma aparte para no contarlo dos veces. Si faltan datos, no se calcula nada.
import { addDays, sum, num, plural, plain } from './util.js';
import * as F from './food.js';
import * as L from './logic.js';

/** Proteína de referencia: la que eligió el usuario o de 1,6 a 2 g por kilo, según su objetivo, si ha dado su peso. */
export const protRef = (st, kg) => st.protGoal || (kg > 0 ? Math.round(kg * (F.AIMS[st.bAim]?.p || 1.6) / 5) * 5 : null);
export const DAYF = 1.4, MARGIN = .15;
const r10 = v => Math.round(v / 10) * 10;

/** Peso más reciente hasta ese día y gasto en reposo, si el usuario ha dado los datos. */
export function body(db, st, d) {
  const w = db.daily.filter(x => x.weight > 0 && x.id <= d).sort((a, b) => a.id < b.id ? 1 : -1)[0], kg = w?.weight ?? st.bKg ?? null, age = st.bYear > 1920 ? +d.slice(0, 4) - st.bYear : 0;
  return { kg, rest: F.resting({ sex: st.bSex, kg, cm: st.bCm, age }) };
}
/** MET aproximados (Compendium of Physical Activities 2024, valores medios de cada familia). */
const MET = { fuerza: 4, carrera: 9.5, hibrido: 7.5, core: 2.5 };
const NAMES = [[/caminata|andar|paseo|senderismo|walk/, 3.8], [/bici|ciclismo|spinning|cycl/, 7], [/natacion|nadar|swim/, 6], [/yoga|movilidad|estiramiento|pilates/, 2.5], [/carrera|correr|rodaje|running/, 9.5]];
const kindOf = w => MET[w.kind] || NAMES.find(([r]) => r.test(plain(w.title)))?.[1] || (w.ex?.some(e => (e.sets || []).some(s => s.d)) ? MET.fuerza : null);
/** Calorías de un entreno por encima del reposo. `src`: dato registrado, estimación o desconocido. */
export function burn(w, kg, rest) {
  if (w.kcal > 0) return { kcal: Math.max(0, r10(w.kcal - (rest && w.min ? rest / 1440 * w.min : 0))), src: 'dato' };
  if (!(kg > 0)) return { kcal: null, src: null };
  const met = kindOf(w), run = met === 9.5; if (run && w.km > 0) return { kcal: r10(w.km * kg), src: 'est' };
  return met && w.min > 0 ? { kcal: r10((met - 1) * kg * w.min / 60), src: 'est' } : { kcal: null, src: null };
}

const TXT = {
  vacio: ['Sin datos todavía', ''], solo: ['Comidas sin anotar', ''], faltan: ['Faltan comidas por contar', ''], marcha: ['', ''], cubierto: ['Energía del día cubierta', ''], falta: ['Te falta energía', ''],
  poco: ['Poca comida para lo que has hecho', ''], algo: ['Un poco corto', ''], bien: ['Equilibrado', ''], pasado: ['Un poco por encima', ''], mucho: ['Por encima', '']
};
/** Análisis de un día. `now` = {date, min}. Todo lo que devuelve sale de datos registrados o lleva la marca de estimación. */
export function analyse(db, st, d, now) {
  const T = F.day(db.meals || [], d), W = db.workouts.filter(w => w.state === 'done' && w.date === d), isToday = d === now.date, B = body(db, st, d), X = W.map(w => ({ w, ...burn(w, B.kg, B.rest) })), min = sum(W, w => w.min);
  const base = B.rest ? r10(B.rest * DAYF) : null, ex = X.some(x => x.kcal != null) ? sum(X, x => x.kcal) : W.length ? null : 0, need = base ? base + (ex || 0) : null;
  const target = st.gFix && st.kcalGoal ? st.kcalGoal : need ? r10(Math.max(B.rest, need * (F.AIMS[st.bAim]?.k || 1))) : st.kcalGoal || null, src = need ? 'cuerpo' : target ? 'ref' : null;
  const known = T.list.filter(m => m.kcal != null).length, closed = !isToday || T.list.some(m => m.type === 'cena') || (now.min >= 1350 && T.n >= 3), diff = target && T.kcal != null ? T.kcal - target : null, rel = diff == null ? null : diff / target;
  const hard = W.some(w => w.rpe >= 8 || w.strain >= 14 || w.min >= 75), day = db.daily.find(x => x.id === d), ses = db.sessions.find(s => s.date === d && !s.done && s.kind !== 'descanso');
  let state;
  if (!T.n) state = W.length ? 'solo' : 'vacio';
  else if (closed && (known < T.n || known < 2)) state = 'faltan';
  else if (rel == null) state = 'sinref';
  else if (!closed) state = rel >= 0 ? 'cubierto' : W.length && now.min >= 1020 && T.kcal < target * .5 ? 'falta' : 'marcha';
  else state = rel < -.25 ? 'poco' : rel < -.1 ? 'algo' : rel <= .1 ? 'bien' : rel <= .25 ? 'pasado' : 'mucho';
  const left = diff == null ? null : Math.max(0, r10(-diff)), sport = W.length ? min ? `${num(min, 0)} min de ejercicio` : plural(W.length, 'entreno', 'entrenos') : 'sin ejercicio anotado';
  const title = state === 'marcha' ? `Quedan unas ${num(left, 0)} kcal` : state === 'sinref' ? T.q == null ? plural(T.n, 'comida anotada', 'comidas anotadas') : T.q >= 3.5 ? 'Buena comida' : T.q >= 2.5 ? 'Comida correcta' : 'Comida mejorable' : state === 'vacio' && !isToday ? 'Día sin datos' : state === 'poco' && !W.length ? 'Poca comida' : TXT[state][0];
  const line = !T.n && !W.length ? '' : T.kcal != null ? `${num(T.kcal, 0)} kcal comidas, ${sport}` : `${T.n ? plural(T.n, 'comida', 'comidas') + ', ' : ''}${sport}`;

  /* Lo que se ve en los datos del día */
  const facts = [], fact = (icon, name, value, ok) => facts.push({ icon, name, value, ok });
  if (T.prot != null) fact('food', 'Proteína', `${num(T.prot, 0)} g${st.protGoal ? ` de ${num(st.protGoal, 0)}` : ''}`, st.protGoal ? T.prot >= st.protGoal * .9 ? 'si' : closed ? 'no' : '' : '');
  if (T.n) { fact('heart', 'Verdura o fruta', T.veg ? `${T.veg} de ${T.n} comidas` : 'Ninguna', T.veg >= 2 ? 'si' : T.n >= 2 && !T.veg ? 'no' : ''); fact('cart', 'Ultraprocesados', T.ultra ? `${T.ultra} de ${T.n} comidas` : 'Ninguno', !T.ultra && T.n >= 2 ? 'si' : T.ultra >= 2 ? 'no' : ''); }
  fact('gym', 'Ejercicio', W.length ? min ? `${num(min, 0)} min` : plural(W.length, 'entreno', 'entrenos') : ses ? 'Pendiente' : 'Ninguno', W.length ? 'si' : '');
  if (day?.sleep != null) fact('moon', 'Sueño', `${num(day.sleep)} h`, day.sleep >= 7 ? 'si' : day.sleep < 6 ? 'no' : '');
  if (day?.recovery != null) fact('bolt', 'Recuperación', `${num(day.recovery, 0)} %`, day.recovery >= 67 ? 'si' : day.recovery < 34 ? 'no' : '');

  /* Qué hacer con ello: tres como mucho, nunca restringir ni compensar */
  const acts = [], add = (s, icon, text, why, act) => acts.push({ s, icon, text, why, act }), pl = st.protGoal && T.prot != null ? Math.max(0, st.protGoal - T.prot) : 0, R = L.readiness(day, 0);
  if (!T.n) add(90, 'food', isToday ? 'Anota lo que has comido' : 'Anota lo que comiste', W.length ? `Hay ${sport}` : '', ['Anotar', 'meal', '']);
  else if (state === 'faltan') add(88, 'food', known < T.n ? 'Pon las calorías que faltan' : 'Completa las comidas', known < T.n ? `${plural(T.n - known, 'comida sin contar', 'comidas sin contar')}` : `Solo hay ${plural(T.n, 'comida', 'comidas')}`, ['Anotar', 'meal', '']);
  if (!src && T.n) add(60, 'target', 'Completa tus datos', 'Para comparar lo comido con lo gastado', ['Completar', 'foodgoal', '']);
  if (isToday && !closed && T.n && left >= 250) { const c = W.length > 0; add(state === 'falta' ? 95 : 78, 'food', c && pl >= 20 ? 'Recupera con proteína e hidratos' : pl >= 20 ? 'Prioriza la proteína' : c ? 'Come bien después de entrenar' : 'Te queda margen para comer', `Quedan unas ${num(left, 0)} kcal${pl >= 10 ? ` y ${num(pl, 0)} g de proteína` : ''}`, ['Anotar', 'meal', '']); }
  if (closed && ['poco', 'algo'].includes(state)) add(state === 'poco' ? 92 : 70, 'food', isToday ? 'Mañana come algo más' : 'Come algo más', `${isToday ? 'Faltan' : 'Faltaron'} unas ${num(left, 0)} kcal${hard ? ' tras un entreno duro' : ''}`, null);
  if (closed && state === 'mucho') add(50, 'sun', 'Mañana, un día normal', 'Un día suelto no hay que compensarlo', null);
  if (isToday && !closed && T.n >= 2 && !T.veg) add(66, 'heart', 'Añade verdura o fruta', `No hay en ${T.n} comidas`, ['Anotar', 'meal', '']);
  if (isToday && R?.easy && !W.length) add(80, 'heart', ses ? 'Baja el ritmo o mueve el entreno' : 'Hoy, recuperar', [day.recovery != null && `Recuperación al ${num(day.recovery, 0)} %`, day.sleep != null && `${num(day.sleep)} h de sueño`].filter(Boolean).join(', ') || R.text, ses ? ['Mover', 'sesmove', ses.id] : null);
  else if (isToday && ses && now.min < 1290) add(64, ses.kind === 'carrera' ? 'run' : 'gym', ses.title, 'Previsto para hoy', ['Empezar', 'startses', ses.id]);
  if (hard && day?.recovery != null && day.recovery < 34) add(74, 'moon', 'Mañana, suave', `Entreno duro con la recuperación al ${num(day.recovery, 0)} %`, null);
  return { d, isToday, food: T, works: X, min, ...B, base, ex, need, target, src, diff, left, closed, state, title, line, facts, acts: acts.sort((a, b) => b.s - a.s).slice(0, 3), est: X.some(x => x.src === 'est'), blind: X.filter(x => x.kcal == null).length };
}
/** Siete días. `low` avisa si se repite comer bastante menos de lo gastado: es un aviso de cuidado, no un diagnóstico. */
export function week(db, st, ref, now, n = 7) {
  const D = Array.from({ length: n }, (_, i) => analyse(db, st, addDays(ref, i - n + 1), now)), ok = D.filter(x => x.closed && x.need && ['poco', 'algo', 'bien', 'pasado', 'mucho'].includes(x.state));
  return { days: D, ok: ok.length, eat: ok.length ? sum(ok, x => x.food.kcal) / ok.length : null, use: ok.length ? sum(ok, x => x.need) / ok.length : null, min: sum(D, x => x.min), low: ok.length >= 4 && ok.filter(x => x.food.kcal < x.need * .7).length >= 3 };
}
