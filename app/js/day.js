// El día propuesto: qué toca ahora, cómo encaja el resto y qué conviene cuidar. Reglas puras, sin IA y sin conexión.
// Cada propuesta lleva su motivo. Nada de lo que sale de aquí cambia datos.
import { asleep } from './path.js';
import { addDays, diffDays, dow, toMin, toTime, num, sum, plural, relDate, joinY, cap, plain, weekStart } from './util.js';
import * as L from './logic.js';
import * as F from './food.js';

const M = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena' };
export const isWorkday = (st, d) => !!(st.workFrom && st.workTo) && (st.workDays || [0, 1, 2, 3, 4]).includes(dow(d));
const span = (a, b) => ({ a, b });

/* ================= Plan del día ================= */
/** Une lo que ya tiene hora con una propuesta de hueco para lo que no la tiene. `proposed` marca lo que es solo sugerencia. */
export function plan(db, now, st, lens = 'todo') {
  const ref = now.date, P = lens !== 'trabajo', out = [], end = Math.max(toMin(st.dayEnd), toMin(st.dayStart) + 60);
  for (const x of L.agenda(db, ref, ref, lens)) if (x.time && x.type !== 'task') out.push({ k: 'event', m: toMin(x.time), e: toMin(x.endTime), title: x.title, sub: x.place, x: x.type + '|' + x.id, area: x.area });
  for (const t of db.tasks) if (t.due === ref && t.time && t.status !== 'done' && L.inLens(lens)(t) && !asleep(t, db)) out.push({ k: 'task', m: toMin(t.time), e: t.dur ? toMin(t.time) + t.dur : null, title: t.title, t });
  if (P) {
    for (const w of db.workouts) if (w.date === ref && w.state === 'done') out.push({ k: 'trained', m: toMin(w.startedAt), title: w.title, sub: [w.km && `${num(w.km)} km`, w.min && `${w.min} min`].filter(Boolean).join(' · '), id: w.id });
    const D = F.day(db.meals || [], ref); for (const m of D.list) out.push({ k: 'meal', m: toMin(m.time), title: m.title, sub: [F.MTYPE[m.type], m.kcal != null && `${num(m.kcal, 0)} kcal`].filter(Boolean).join(' · '), id: m.id });
    for (const [t, n] of Object.entries(M)) if (st.mealAt?.[t] && !D.list.some(m => m.type === t)) out.push({ k: 'slot', m: toMin(st.mealAt[t]), title: n, type: t, missed: toMin(st.mealAt[t]) < now.min - 180 });
  }
  const work = isWorkday(st, ref) && !db.trips.some(t => t.from <= ref && (t.to || t.from) >= ref && t.from) ? span(toMin(st.workFrom), toMin(st.workTo)) : null;
  const busy = out.filter(x => x.m != null && ['event', 'task'].includes(x.k)).map(x => span(x.m, Math.max(x.e || 0, x.m + (x.e ? 0 : 60)))).concat(out.filter(x => x.k === 'slot').map(x => span(x.m, x.m + 40)));
  const later = [], put = (len, ok) => {
    for (let m = Math.max(toMin(st.dayStart), Math.ceil((now.min + 5) / 15) * 15); m + len <= end; m += 15) { const hit = busy.find(b => m < b.b && m + len > b.a); if (hit) { m = Math.ceil(hit.b / 15) * 15 - 15; continue; } if (!ok(m, m + len)) continue; busy.push(span(m, m + len)); return m; } return null;
  };
  // Entreno previsto: a la hora habitual del usuario; si no la ha dicho, en el primer hueco fuera de la jornada.
  if (P) for (const s of db.sessions.filter(s => s.date === ref && !s.done && s.kind !== 'descanso')) {
    const at = st.trainAt ? toMin(st.trainAt) : null, free = at != null && at >= now.min - 30 && !busy.some(b => at < b.b && at + 60 > b.a); let m = null;
    if (free) { m = at; busy.push(span(at, at + 60)); } else m = put(60, (a, b) => !work || b <= work.a || a >= work.b);
    m == null ? later.push({ k: 'train', title: s.title, id: s.id }) : out.push({ k: 'train', m, title: s.title, id: s.id, proposed: true });
  }
  const top = L.topThree(db, ref, lens);
  for (const r of top.items) if (r.t.status !== 'done' && !(r.t.time && r.t.due === ref)) {
    const len = Math.min(r.t.dur || 30, 240), W = L.isWork(r.t), m = put(len, (a, b) => !work || (W ? a >= work.a && b <= work.b : b <= work.a || a >= work.b));
    const o = { k: 'task', title: r.t.title, t: r.t, why: r.why, top: true, dur: r.t.dur || null }; m == null ? later.push(o) : out.push({ ...o, m, e: r.t.dur ? m + r.t.dur : null, proposed: true });
  }
  if (work) out.push({ k: 'work', m: work.a, e: work.b, title: 'Jornada', sub: `hasta las ${st.workTo}` });
  const at = x => x.m ?? (['trained', 'meal'].includes(x.k) ? -1 : 1e4);           // lo hecho sin hora va delante, nunca a las 00:00
  out.sort((a, b) => at(a) - at(b) || (a.k === 'work' ? -1 : 1));
  return { items: out, later, fixed: top.fixed, work };
}

/* ================= Qué toca ahora ================= */
/** Lista ordenada de candidatos para «Ahora». El primero es la recomendación; el resto, alternativas. */
export function next(db, now, st, lens = 'todo') {
  const ref = now.date, P = lens !== 'trabajo', out = [], add = (s, o) => out.push({ s, ...o }), pl = plan(db, now, st, lens), at = pl.items.filter(x => x.m != null);
  const live = db.workouts.find(w => w.state === 'live'); if (live && P) add(100, { id: 'live', icon: 'gym', title: live.title, why: `Desde las ${live.startedAt}`, act: ['Seguir', 'go', 'entreno-' + live.id] });
  const ev = at.filter(x => x.k === 'event'), cur = ev.find(x => x.m <= now.min && x.e > now.min), nx = ev.find(x => x.m > now.min), gap = nx ? nx.m - now.min : null;
  if (cur) add(72, { id: 'cur', icon: 'cal', title: cur.title, why: `Hasta las ${toTime(cur.e)}`, act: ['Ver detalle', 'open', cur.x] });
  if (nx && gap <= 60) add(gap <= 20 ? 95 : 78, { id: 'ev', icon: 'cal', title: nx.title, why: [gap <= 1 ? 'Ya' : `En ${gap} min`, nx.sub].filter(Boolean).join(' · '), act: ['Ver detalle', 'open', nx.x] });
  if (P) {
    const slot = at.find(x => x.k === 'slot' && now.min >= x.m - 10 && now.min <= x.m + 150);
    if (slot) add(now.min <= x0(slot) + 60 ? 74 : 66, { id: 'meal-' + slot.type, icon: 'food', title: slot.title, why: '', act: ['Anotar', 'meal', slot.type] });
    const ses = db.sessions.find(s => s.date === ref && !s.done && s.kind !== 'descanso'), day = db.daily.find(d => d.id === ref), R = L.readiness(day, streak(db, ref)), t = at.find(x => x.k === 'train');
    if (ses && !live) { const near = t ? Math.abs(t.m - now.min) : 999, inWork = pl.work && now.min >= pl.work.a && now.min < pl.work.b; if (!inWork && !(gap != null && gap < 45)) add(R?.easy ? 38 : near <= 45 ? 82 : now.min > 1290 ? 20 : 55, { id: 'ses', icon: ses.kind === 'carrera' ? 'run' : 'gym', title: ses.title, why: R?.easy ? R.text : t && st.trainAt ? toTime(t.m) : '', act: ['Empezar', 'startses', ses.id] }); }
  }
  const inWork = pl.work && now.min >= pl.work.a && now.min < pl.work.b, room = r => (gap == null || (r.t.dur || 15) <= gap) && (!pl.work || L.isWork(r.t) === !!inWork || r.t.due === ref || r.t.due < ref && r.t.due);
  L.rankTasks(db, ref, lens).filter(room).slice(0, 5).forEach((r, i) => add(Math.min(70, 44 + r.s / 4) - i * 3 - (now.min > 1320 ? 25 : 0), { id: 't-' + r.t.id, icon: 'check', title: r.t.title, why: cap(r.why.join(' · ')), act: ['Empezar', 'focostartgo', r.t.id], alt: ['Hecho', 'done', r.t.id] }));
  const rv = L.dueReview(db, now, st), any = db.tasks.length || db.events.length || db.goals.length || (db.gcal || []).length;
  if (rv && any) { const N = { dia: ['Empieza el día', '', 58], noche: ['Cierra el día', '', 64], semana: ['Revisa la semana', '', 60], mes: ['Revisa el mes', '', 52] }[rv.type]; add(N[2], { id: 'rv', icon: rv.type === 'noche' ? 'moon' : 'sun', title: N[0], why: N[1], act: ['Abrir', 'go', `revision-${rv.type}-${rv.key}`] }); }
  if (!st.setup) add(any ? 57 : 80, { id: 'setup', icon: 'sun', title: 'Pon Norte a tu gusto', why: '', act: ['Empezar', 'inicio', ''], alt: ['Saltar', 'inifin', ''] });
  if (!out.length) add(1, { id: 'free', icon: 'sun', title: 'Nada pendiente ahora', why: '', act: ['Apuntar algo', 'capture', ''] });
  return out.sort((a, b) => b.s - a.s);
}
const x0 = s => s.m, streak = (db, ref) => [0, 1, 2, 3, 4, 5, 6].filter(i => db.workouts.some(w => w.state === 'done' && w.date === addDays(ref, -i - 1))).length;

/* ================= Entrenamiento ================= */
const MUSCLE = [['Piernas', /sentadilla|zancada|prensa|peso muerto|hip thrust|gemelo|femoral|cuadriceps|bulgara|gluteo|pierna|step|trineo|wall ball/], ['Espalda', /remo|dominada|jalon|pull ?over|pull ?up|lumbar|face pull|chin/], ['Pecho', /press (de )?(banca|inclinado|declinado|con mancuernas|pecho|plano)|flexion|apertura|fondos|push ?up|pecho|cruce/], ['Hombro', /hombro|militar|elevacion(es)? lateral|pajaro|arnold|shoulder/], ['Brazo', /curl|biceps|triceps|frances|martillo/], ['Core', /plancha|abdominal|crunch|core|elevacion(es)? de piernas|rueda|hollow|toes|russian|dead bug/]];
export const muscle = n => { const p = plain(n); if (/elevacion(es)? de piernas/.test(p)) return 'Core'; return MUSCLE.find(([, r]) => r.test(p))?.[0] || ''; };
/** Series hechas por grupo. Lo que no se reconoce se cuenta aparte. */
export function muscles(W) { const o = Object.fromEntries(MUSCLE.map(([k]) => [k, 0])); let other = 0; for (const w of W) for (const e of w.ex || []) { const n = (e.sets || []).filter(s => s.d).length, k = muscle(e.name); k ? o[k] += n : other += n; } return { by: Object.entries(o), other }; }
/** Carga interna: minutos por esfuerzo percibido. Solo con entrenos que tengan los dos datos. */
export const load = W => sum(W.filter(w => w.min && w.rpe), w => w.min * w.rpe);
export function loads(db, ref, n = 8) { return Array.from({ length: n }, (_, i) => { const a = addDays(weekStart(ref), -7 * (n - 1 - i)), W = db.workouts.filter(w => w.state === 'done' && w.date >= a && w.date <= addDays(a, 6)); return { a, n: W.length, min: sum(W, w => w.min), load: load(W) }; }); }
/** Propuesta de progresión doble: primero repeticiones, después peso. */
export function progress(target, last) {
  const S = last?.sets?.filter(s => s.reps > 0); if (!S?.length || /\d\s*(m|km|s|seg|min)\b/i.test(target || '')) return ''; const r = String(target || '').match(/(\d+)\s*-\s*(\d+)\s*$/) || String(target || '').match(/()(\d+)\s*$/), lo = Math.min(...S.map(s => s.reps));
  if (!r) return `Objetivo: ${lo} en todas`; const hi = +r[2];
  return S.every(s => s.reps >= hi) ? S[0].kg ? 'Objetivo: más peso' : 'Objetivo: una repetición más' : `Objetivo: ${Math.min(hi, lo + 1)} en todas`;
}

export { diffDays, relDate, plural };
