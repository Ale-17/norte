// Reglas de negocio. Funciones puras: reciben datos y devuelven datos, sin tocar la interfaz.
import { risk, waiting } from './orders.js';
import { asleep, travel, calm, studyMin, prep } from './path.js';
import { flow as fundFlow, net } from './fund.js';
import { addDays, addMonths, diffDays, dow, weekStart, monthEnd, ym, toMin, stamp, sum, by, eur, num, relDate, inDays, plural, joinY, cap, shortDate } from './util.js';

/* ================= Repetición ================= */
export function step(rep, d) {
  switch (rep) {
    case 'daily': return addDays(d, 1);
    case 'weekdays': { let x = addDays(d, 1); while (dow(x) > 4) x = addDays(x, 1); return x; }
    case 'weekly': return addDays(d, 7);
    case 'biweekly': return addDays(d, 14);
    case 'monthly': return addMonths(d, 1);
    case 'quarterly': return addMonths(d, 3);
    case 'semiannual': return addMonths(d, 6);
    case 'yearly': return addMonths(d, 12);
  }
  return '';
}
/** Siguiente fecha futura, sin acumular repeticiones perdidas. */
export function nextDue(rep, due, ref) { let x = step(rep, due || ref), i = 0; while (x && x <= ref && i++ < 4000) x = step(rep, x); return x; }
/** Días en que ocurre un evento dentro de [a, b]. Se cuenta siempre desde el origen para no derivar en fin de mes. */
export function occurs(ev, a, b) {
  if (!ev.date) return [];
  if (ev.until && ev.until < b) b = ev.until;
  const len = ev.endDate && ev.endDate > ev.date ? diffDays(ev.date, ev.endDate) : 0, out = [];
  const add = d => { for (let i = 0; i <= len; i++) { const x = addDays(d, i); if (x >= a && x <= b && !ev.skip?.includes(d)) out.push(x); } };
  if (!ev.repeat) { add(ev.date); return out; }
  const months = { monthly: 1, quarterly: 3, semiannual: 6, yearly: 12 }[ev.repeat];
  let k = 0;
  if (months) { const [y, m] = ev.date.split('-').map(Number), [Y, M] = a.split('-').map(Number); k = Math.max(0, Math.floor(((Y - y) * 12 + M - m) / months) - 1); }
  let d = months ? addMonths(ev.date, k * months) : ev.date;
  if (!months) { const s = { weekly: 7, biweekly: 14 }[ev.repeat]; if (s && d < addDays(a, -len)) d = addDays(d, Math.floor(diffDays(d, addDays(a, -len)) / s) * s); else if (!s && d < a) { d = a; if (ev.repeat === 'weekdays') while (dow(d) > 4) d = addDays(d, 1); } }
  for (let i = 0; d <= b && i < 1500; i++) { add(d); d = months ? addMonths(ev.date, ++k * months) : step(ev.repeat, d); }
  return out;
}

/* ================= Ámbito personal / trabajo ================= */
export const isWork = x => x.area === 'trabajo' || x.type === 'trabajo';
export const inLens = lens => x => lens === 'todo' || (lens === 'trabajo') === isWork(x);

/* ================= Agenda ================= */
/** Reúne en una sola línea temporal todo lo que tiene fecha. */
export function agenda(db, a, b, lens = 'todo') {
  const L = inLens(lens), out = [], P = lens !== 'trabajo';
  const put = (date, o) => { if (date && date >= a && date <= b) out.push({ date, ...o }); };
  for (const e of db.events) if (L(e)) for (const d of occurs(e, a, b))
    out.push({ date: d, time: d === e.date || e.repeat ? e.time : '', endTime: e.endTime, title: e.title, type: 'event', sub: e.type, id: e.id, place: e.place, area: isWork(e) ? 'trabajo' : e.area || (e.type === 'competicion' ? 'cuerpo' : 'vida') });
  // Google Calendar: si el mismo evento ya está en Norte, se muestra solo el de Norte.
  for (const g of db.gcal || []) if (L(g) && !db.events.some(e => e.title === g.title && (e.time || '') === g.time && occurs(e, g.date, g.date).length)) put(g.date, g);
  for (const t of db.tasks) if (t.status !== 'done' && L(t)) put(t.due, { time: t.time, title: t.title, type: 'task', id: t.id, area: t.area, dur: t.dur });
  for (const g of db.goals) if (g.status === 'activo' && L(g)) put(g.due, { title: 'Meta: ' + g.title, type: 'goal', id: g.id, area: g.area });
  for (const p of db.projects) if (p.status === 'activo' && L(p)) put(p.due, { title: 'Fecha objetivo de ' + p.title, type: 'project', id: p.id, area: p.area });
  if (lens !== 'personal') for (const c of db.certs) { if (c.status !== 'obtenida') put(c.exam, { title: 'Examen ' + c.title, type: 'cert', id: c.id, area: 'trabajo' }); put(c.expires, { title: 'Caduca ' + c.title, type: 'cert', id: c.id, area: 'trabajo' }); }
  if (P) {
    for (const s of db.sessions) if (s.kind !== 'descanso') put(s.date, { title: s.title, type: 'session', id: s.id, area: 'cuerpo', done: s.done });
    for (const s of db.subs) if (!s.off) { put(s.next, { title: `Cobro de ${s.title}, ${eur(s.amount)}`, type: 'sub', id: s.id, area: 'dinero' }); put(s.cancelBy, { title: `Cancelar ${s.title}`, type: 'sub', id: s.id, area: 'dinero' }); }
    for (const g of db.gifts) if (g.status === 'pedido') put(g.eta, { title: `Llega ${g.title}`, type: 'gift', id: g.id, area: 'vida' });
    for (const t of db.trips) {
      if (t.from) for (let d = t.from < a ? a : t.from, e = t.to || t.from; d <= e && d <= b; d = addDays(d, 1)) out.push({ date: d, title: t.title, type: 'trip', id: t.id, area: 'vida', sub: d === t.from ? 'empieza' : '' });
      for (const k of t.bookings || []) if (!k.idea) put(k.date, { time: k.time, endTime: k.end || '', title: k.t, type: 'trip', id: t.id, area: 'vida', place: t.title });
    }
  }
  return out.sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : (x.time || '00') < (y.time || '00') ? -1 : (x.time || '00') > (y.time || '00') ? 1 : 0);
}

/* ================= Prioridades ================= */
/** Puntúa cada tarea y explica por qué. El motivo se muestra siempre al usuario. */
export function scoreTask(t, db, ref) {
  let s = (t.prio || 0) * 14; const why = [];
  if (t.due) {
    const d = diffDays(ref, t.due);
    if (d < 0) { s += 48 + Math.min(12, -d); why.push(`venció ${relDate(t.due, ref)}`); }
    else if (d === 0) { s += 46; why.push(t.time ? `hoy a las ${t.time}` : 'vence hoy'); }
    else if (d === 1) { s += 26; why.push('vence mañana'); }
    else if (d <= 7) { s += 14; why.push(`vence ${relDate(t.due, ref)}`); }
    else s -= 6;
  }
  if ((t.prio || 0) >= 2) why.push(t.prio === 3 ? 'prioridad crítica' : 'prioridad alta');
  if (t.status === 'doing') { s += 12; why.push('ya la has empezado'); }
  const g = t.goal && db.goals.find(x => x.id === t.goal && x.status === 'activo');
  if (g) { s += 10; const hl = goalHealth(g, db, ref); if (hl.state === 'descuidado') { s += 10; why.push(`reactiva «${g.title}»`); } else why.push(`avanza «${g.title}»`); }
  const p = t.project && db.projects.find(x => x.id === t.project);
  if (p?.status === 'activo') { s += 5 + (p.prio || 0) * 3; if (!g) why.push(`proyecto ${p.title}`); }
  if (p?.status === 'pausado') s -= 25;
  const age = diffDays(stamp(t.createdAt).date, ref);
  if (!t.due && age > 14) { s += 6; why.push(`pendiente desde hace ${age} días`); }
  return { t, s, why: why.slice(0, 2) };
}
export function rankTasks(db, ref, lens = 'todo') {
  return db.tasks.filter(t => t.status !== 'done' && t.status !== 'blocked' && inLens(lens)(t) && !asleep(t, db)).map(t => scoreTask(t, db, ref)).sort((a, b) => b.s - a.s || a.t.createdAt - b.t.createdAt);
}
/** Las tres del día: primero las fijadas por el usuario, después las propuestas. */
export function topThree(db, ref, lens = 'todo') {
  const day = db.daily.find(d => d.id === ref), ids = day?.top || [], fixed = ids.map(id => db.tasks.find(t => t.id === id)).filter(t => t && inLens(lens)(t));
  const rank = rankTasks(db, ref, lens);
  if (ids.length) return { fixed: true, items: fixed.map(t => rank.find(r => r.t.id === t.id) || { t, why: [] }) };
  return { fixed: false, items: rank.filter(r => !r.t.due || diffDays(ref, r.t.due) <= 7 || r.t.prio).slice(0, 3) };
}
/** Qué cabe en un hueco. Solo usa duraciones indicadas por el usuario; el resto se marca como desconocido. */
export const fits = (db, ref, min, lens) => rankTasks(db, ref, lens).filter(r => r.t.dur == null || r.t.dur <= min).sort((a, b) => (a.t.dur == null) - (b.t.dur == null) || b.s - a.s);

/** Reparte tareas atrasadas en los próximos días laborables con menos carga. Devuelve una propuesta. */
export function replan(db, ref, lens = 'todo', perDay = 3) {
  const late = rankTasks(db, ref, lens).filter(r => r.t.due && r.t.due < ref).map(r => r.t), load = {}, out = [];
  for (const t of db.tasks) if (t.status !== 'done' && t.due >= ref) load[t.due] = (load[t.due] || 0) + 1;
  for (const t of late) { let d = ref; for (let i = 0; i < 60 && ((load[d] || 0) >= perDay || (isWork(t) && dow(d) > 4)); i++) d = addDays(d, 1); load[d] = (load[d] || 0) + 1; out.push({ id: t.id, title: t.title, from: t.due, to: d }); }
  return out;
}

/* ================= Objetivos ================= */
export function autoValue(k, db, ref) {
  const y = ref.slice(0, 4), m = ym(ref);
  switch (k) {
    case 'patrimonio': return db.accounts.length ? netWorth(db, ref) : null;
    case 'liquidez': return db.accounts.some(a => a.liquid) ? liquid(db, ref) : null;
    case 'ahorro': { const r = flow(db, t => t.date.startsWith(y)); return r.n ? r.saved : null; }
    case 'aportado': return sum(db.tx.filter(t => t.type === 'aporte' && t.date.startsWith(y)), t => t.amount);
    case 'entrenosMes': return db.workouts.filter(w => w.state === 'done' && ym(w.date) === m).length;
    case 'entrenosAno': return db.workouts.filter(w => w.state === 'done' && w.date.startsWith(y)).length;
    case 'peso': return db.daily.filter(d => d.weight).sort(by(d => d.id, -1))[0]?.weight ?? null;
    case 'logros': return db.wins.filter(w => w.date?.startsWith(y)).length;
    case 'certs': return db.certs.filter(c => c.status === 'obtenida').length;
    case 'estudio': return +(studyMin(db.certs, y) / 60).toFixed(1);
    case 'libros': case 'pelis': case 'series': return (db.media || []).filter(x => x.kind === k.slice(0, -1) && x.state === 'hecho' && x.doneAt?.startsWith(y)).length;
    case 'planes': return db.wishes.filter(w => w.done && w.doneAt?.startsWith(y)).length;
  }
  return null;
}
export function goalProgress(g, db, ref) {
  const r = (a, b, c) => b == null || c == null || b === a ? null : Math.max(0, Math.min(1, (c - a) / (b - a)));
  if (g.mode === 'num') return { p: r(g.start ?? 0, g.target, g.current ?? g.start ?? 0), v: g.current ?? g.start ?? null, unit: g.unit || '' };
  if (g.mode === 'auto') { const v = autoValue(g.auto, db, ref); return { p: r(g.start ?? 0, g.target, v), v, auto: true }; }
  if (g.mode === 'tareas') { const t = db.tasks.filter(x => x.goal === g.id), d = t.filter(x => x.status === 'done').length; return { p: t.length ? d / t.length : null, done: d, of: t.length, what: 'tareas' }; }
  const m = g.milestones || [], d = m.filter(x => x.d).length;
  return { p: m.length ? d / m.length : null, done: d, of: m.length, what: 'hitos' };
}
const PACE = { anual: 30, trimestral: 14, mensual: 7, semanal: 3 };
export function goalHealth(g, db, ref) {
  if (g.status !== 'activo') return { state: g.status };
  const { p } = goalProgress(g, db, ref);
  if (p === 1) return { state: 'listo', idle: 0 };
  const dates = [stamp(g.createdAt).date, ...(g.history || []).map(x => x.d), ...db.tasks.filter(t => t.goal === g.id && t.doneAt).map(t => t.doneAt)];
  if (g.mode === 'auto' && /entrenos/.test(g.auto)) dates.push(...db.workouts.filter(w => w.state === 'done').map(w => w.date));
  const idle = Math.max(0, diffDays(dates.sort().at(-1), ref));
  if (g.due && g.due < ref) return { state: 'vencido', idle };
  if (idle > (PACE[g.level] || 14)) return { state: 'descuidado', idle };
  if (g.due && p != null) { const st = stamp(g.createdAt).date, tot = diffDays(st, g.due), el = diffDays(st, ref); if (tot > 6 && el / tot > .25 && p < el / tot - .2) return { state: 'retrasado', idle }; }
  return { state: 'bien', idle };
}
export const HEALTH = { bien: 'En marcha', descuidado: 'Descuidado', retrasado: 'Por detrás del ritmo', vencido: 'Fecha pasada', listo: 'Completado', pausado: 'En pausa', conseguido: 'Conseguido', descartado: 'Descartado' };

/* ================= Proyectos ================= */
export function projectHealth(p, db, ref, stale = 10) {
  const T = db.tasks.filter(t => t.project === p.id), open = T.filter(t => t.status !== 'done');
  const dates = [stamp(p.createdAt).date, ...(p.log || []).map(x => x.d), ...(p.decisions || []).map(x => x.d), ...T.filter(t => t.doneAt).map(t => t.doneAt)];
  const idle = Math.max(0, diffDays(dates.sort().at(-1), ref));
  const next = p.next || rankTasks({ ...db, tasks: open }, ref)[0]?.t.title || '';
  return { idle, open: open.length, done: T.length - open.length, next, stale: p.status === 'activo' && idle > stale, noNext: p.status === 'activo' && !next, spent: sum(p.costs || [], c => c.v) + sum(db.tx.filter(t => t.project === p.id && t.type === 'gasto'), t => t.amount) };
}

/* ================= Finanzas ================= */
export const accAt = (a, d) => { const x = (a.hist || []).filter(k => k.d <= d).sort(by(k => k.d)).at(-1); return x ? x.v : null; };
export const signed = a => a.kind === 'deuda' ? -1 : 1;
export const netWorth = (db, d) => sum(db.accounts, a => signed(a) * Math.abs(accAt(a, d) || 0) * (a.kind !== 'deuda' && accAt(a, d) < 0 ? -1 : 1));
export const liquid = (db, d) => sum(db.accounts.filter(a => a.liquid && a.kind !== 'deuda'), a => accAt(a, d) || 0);
export function flow(db, f) {
  const T = db.tx.filter(t => t.date && f(t)), g = T.filter(t => t.type === 'gasto');
  const inc = sum(T.filter(t => t.type === 'ingreso'), t => t.amount), exp = sum(g, t => t.amount);
  const cats = {}; for (const t of g) cats[t.cat || 'Sin categoría'] = (cats[t.cat || 'Sin categoría'] || 0) + t.amount;
  return { n: T.length, inc, exp, saved: inc - exp, put: sum(T.filter(t => t.type === 'aporte'), t => t.amount), fixed: sum(g.filter(t => t.fixed), t => t.amount), extra: sum(g.filter(t => t.extra), t => t.amount), cats: Object.entries(cats).sort((a, b) => b[1] - a[1]), hasInc: T.some(t => t.type === 'ingreso') };
}
/** Gastos obligados de la casa: no cuentan como gasto del día, se apartan del mes entero. */
export const HOUSE = ['Vivienda', 'Suministros', 'Impuestos'];
export const isFixed = t => !!(t.sub || t.fixed || HOUSE.includes(t.cat));
/** Lo trimestral, semestral y anual pesa cada mes su parte, no entero el mes del cobro. `real`: cobrado de golpe; `paid`: su parte, ya cobrada; `wait`: la parte que se aparta. */
export function spreadOf(db, m) {
  const o = { real: 0, paid: 0, wait: 0, ids: new Set() };
  for (const s of db.subs || []) {
    if (!['quarterly', 'semiannual', 'yearly'].includes(s.every) || !(s.amount > 0)) continue; const v = sum(db.tx.filter(t => t.sub === s.id && t.type === 'gasto' && ym(t.date || '') === m), t => t.amount);
    if (!v && (s.off || !s.next || (s.createdAt && ym(new Date(s.createdAt).toISOString()) > m))) continue;
    const k = subMonthly({ ...s, off: false, ...(v ? { amount: v } : {}) }); o.ids.add(s.id); o.real += v; o[v ? 'paid' : 'wait'] += k;
  }
  return o;
}
export const monthFlow = (db, m) => flow(db, t => ym(t.date) === m);
/** Presupuesto vigente en un mes. Cambiarlo no altera los meses pasados: cada cambio se guarda con el mes desde el que cuenta. */
export function budgetOf(st, m) {
  const H = st.budgetLog || [], b = H.find(x => x.only && x.m === m) || H.filter(x => !x.only && x.m <= m).sort(by(x => x.m)).at(-1) || (!H.length ? { total: st.mBudget, parts: st.budgets } : null);
  const parts = (b?.parts || []).filter(x => x.v > 0), total = b?.total || sum(parts, x => x.v); return total > 0 ? { total, parts, only: !!b.only } : null;
}
export const subMonthly = s => s.off ? 0 : s.every === 'weekly' ? s.amount * 52 / 12 : s.amount / ({ monthly: 1, quarterly: 3, semiannual: 6, yearly: 12 }[s.every] || 1);
/** Siguiente cobro. `anchor` conserva el día original: el 31 vuelve al 31 después de febrero. */
export function nextCharge(s, d) { const n = step(s.every || 'monthly', d); if (s.every === 'weekly' || !s.anchor) return n; const last = +monthEnd(n).slice(8); return `${ym(n)}-${String(Math.min(s.anchor, last)).padStart(2, '0')}`; }
export function worthSeries(db, ref, months = 12) {
  const out = [];
  for (let i = months - 1; i >= 0; i--) { const e = i ? monthEnd(addMonths(ref, -i)) : ref; if (db.accounts.some(a => accAt(a, e) != null)) out.push({ x: e, y: netWorth(db, e) }); }
  return out;
}
/** Proyección con los supuestos del usuario. Sin supuestos no hay proyección. */
export function project(v0, monthly, yearly, years) {
  const r = (1 + yearly / 100) ** (1 / 12) - 1, out = [{ m: 0, y: v0 }]; let v = v0;
  for (let i = 1; i <= years * 12; i++) { v = v * (1 + r) + monthly; out.push({ m: i, y: v }); }
  return out;
}
export function mortgage({ price, down, rate, years, tax = 0, costs = 0, reform = 0 }) {
  const loan = Math.max(0, price - down), n = years * 12, r = rate / 1200;
  const pay = !loan ? 0 : r ? loan * r / (1 - (1 + r) ** -n) : loan / n, taxes = price * tax / 100;
  return { loan, pay, total: pay * n, interest: pay * n - loan, taxes, cash: Math.min(down, price) + taxes + costs + reform, all: price + taxes + costs + reform, ltv: price ? loan / price : 0 };
}
export function homeYield(x, tax = 0, costs = 0) {
  if (!x.price || !x.rent) return null;
  const buy = x.offer || x.price, inv = buy * (1 + tax / 100) + costs + (x.reform || 0), net = x.rent * 12 - (x.community || 0) * 12 - (x.ibi || 0);
  return { gross: x.rent * 12 / buy, net: net / inv, full: x.community != null && x.ibi != null };
}

/* ================= Deporte ================= */
export const e1rm = s => s.kg > 0 && s.reps > 0 && s.reps <= 12 ? (s.reps === 1 ? s.kg : s.kg * (1 + s.reps / 30)) : null;   // Epley, solo orientativo
const doneSets = e => (e.sets || []).filter(s => s.d);
const key = n => String(n).trim().toLowerCase();
export const exNames = db => [...new Map([...db.workouts].sort(by(w => w.date, -1)).flatMap(w => w.ex || []).concat(db.routines.flatMap(r => r.ex || [])).map(e => [key(e.name), e.name])).values()];
export function exHistory(db, name, skip) {
  return db.workouts.filter(w => w.state === 'done' && w.id !== skip).sort(by(w => w.date + (w.startedAt || ''))).flatMap(w => (w.ex || []).filter(e => key(e.name) === key(name) && doneSets(e).length).map(e => {
    const S = doneSets(e); return { date: w.date, sets: S, kg: Math.max(...S.map(s => s.kg || 0)), reps: Math.max(...S.map(s => s.reps || 0)), rm: Math.max(0, ...S.map(s => e1rm(s) || 0)), vol: sum(S, s => (s.kg || 0) * (s.reps || 0)) };
  }));
}
export const lastTime = (db, name, skip) => exHistory(db, name, skip).at(-1) || null;
export function records(db) {
  return exNames(db).map(n => { const H = exHistory(db, n); if (!H.length) return null; const top = H.reduce((a, b) => b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a); return { name: n, n: H.length, kg: top.kg, reps: top.sets.filter(s => (s.kg || 0) === top.kg).reduce((m, s) => Math.max(m, s.reps || 0), 0), date: top.date, rm: Math.max(...H.map(x => x.rm)) }; }).filter(Boolean).sort((a, b) => b.n - a.n);
}
export function newRecords(db, w) {
  return (w.ex || []).filter(e => { const S = doneSets(e); if (!S.length) return false; const H = exHistory(db, e.name, w.id).filter(x => x.date <= w.date); if (!H.length) return false; const k = Math.max(...S.map(s => s.kg || 0)), best = Math.max(...H.map(x => x.kg)); return k > best || (k === best && Math.max(...S.filter(s => (s.kg || 0) === k).map(s => s.reps || 0)) > Math.max(...H.flatMap(x => x.sets).filter(s => (s.kg || 0) === k).map(s => s.reps || 0))); }).map(e => e.name);
}
export const volume = w => sum((w.ex || []).flatMap(doneSets), s => (s.kg || 0) * (s.reps || 0));
/** Aviso prudente a partir de lo que el usuario registra. No es un diagnóstico. */
export function readiness(d, last7 = 0) {
  if (!d) return null;
  const low = [];
  if (d.recovery != null && d.recovery < 34) low.push(`recuperación del ${num(d.recovery, 0)} %`);
  if (d.sleep != null && d.sleep < 6) low.push(`${num(d.sleep)} h de sueño`);
  if (d.energy != null && d.energy <= 2) low.push('energía baja');
  if (low.length) return { easy: true, text: cap(joinY(low)) };
  if (last7 >= 7) return { easy: true, text: 'Siete días seguidos entrenando' };
  return { easy: false };
}
const POOL = {
  hyrox: { base: [['Fuerza de tren inferior', 'fuerza'], ['Carrera suave continua', 'carrera'], ['Fuerza de torso', 'fuerza'], ['Técnica de estaciones', 'hibrido'], ['Intervalos de carrera', 'carrera'], ['Core y movilidad', 'core']],
    esp: [['Simulación parcial: carrera y estaciones', 'hibrido'], ['Fuerza-resistencia de piernas', 'fuerza'], ['Carrera a ritmo de umbral', 'carrera'], ['Fuerza de torso', 'fuerza'], ['Estaciones con fatiga', 'hibrido'], ['Core y movilidad', 'core']] },
  spartan: { base: [['Fuerza de tracción y agarre', 'fuerza'], ['Carrera suave continua', 'carrera'], ['Fuerza de tren inferior', 'fuerza'], ['Cuestas', 'carrera'], ['Fuerza de empuje', 'fuerza'], ['Core y movilidad', 'core']],
    esp: [['Carrera por terreno irregular', 'carrera'], ['Agarre y suspensiones', 'fuerza'], ['Circuito de obstáculos', 'hibrido'], ['Carrera larga', 'carrera'], ['Cargas y arrastres', 'hibrido'], ['Core y movilidad', 'core']] },
  otro: { base: [['Fuerza general A', 'fuerza'], ['Carrera suave continua', 'carrera'], ['Fuerza general B', 'fuerza'], ['Intervalos', 'carrera'], ['Trabajo híbrido', 'hibrido'], ['Core y movilidad', 'core']], esp: [['Trabajo específico de la prueba', 'hibrido'], ['Fuerza general A', 'fuerza'], ['Ritmo de competición', 'carrera'], ['Fuerza general B', 'fuerza'], ['Carrera suave', 'carrera'], ['Core y movilidad', 'core']] }
};
/** Calendario orientativo: base → específico → puesta a punto, con descarga cada 4 semanas y al menos un día libre. */
export function buildPlan({ from, race, kind, days, taken = [] }) {
  const out = [], pool = POOL[kind] || POOL.otro, D = [...new Set(days)].sort().slice(0, 6), total = diffDays(from, race);
  if (total < 7 || !D.length) return out;
  const weeks = Math.min(16, Math.ceil(total / 7)), begin = addDays(race, -weeks * 7 + 1) > from ? weekStart(addDays(race, -weeks * 7 + 1)) : weekStart(from);
  let ws = begin, w = 0;
  while (ws <= race) {
    const left = Math.floor(diffDays(ws, race) / 7), taper = left < 1 || (left < 2 && weeks > 6), spec = left < Math.ceil(weeks * .45), light = !taper && w % 4 === 3;
    const phase = taper ? 'Puesta a punto' : light ? 'Descarga' : spec ? 'Específico' : 'Base';
    const use = taper ? D.slice(0, Math.min(3, D.length)) : light ? D.slice(0, Math.max(2, D.length - 1)) : D, P = spec || taper ? pool.esp : pool.base;
    use.forEach((d, i) => { const date = addDays(ws, d); if (date < from || date >= addDays(race, -1) || taken.includes(date)) return; const [title, k] = P[i % P.length]; out.push({ date, title, kind: k, phase, note: taper ? 'Puesta a punto' : light ? 'Descarga' : '' }); });
    ws = addDays(ws, 7); w++;
  }
  return out;
}

/* ================= Avisos ================= */
export function notices(db, ref, st, lens = 'todo') {
  const out = [], P = lens !== 'trabajo', W = lens !== 'personal', L = inLens(lens);
  const add = (id, group, sev, text, go, extra = {}) => out.push({ id, group, sev, text, go, ...extra });
  if (P) {
    for (const s of db.subs) if (!s.off) {
      const n = s.next ? diffDays(ref, s.next) : null;
      if (n != null && n <= 0 && !s.auto) add(`sub-${s.id}-${s.next}`, 'dinero', 2, `${s.title}: ${eur(s.amount)}, ${relDate(s.next, ref)}`, 'suscripciones', { act: 'charge', arg: s.id, label: 'Anotar' });
      else if (n > 0 && s.warn && n <= s.warn) add(`pre-${s.id}-${s.next}`, 'dinero', 2, `${s.title} se cobra ${inDays(n)}: ${eur(s.amount)}`, 'suscripciones');
      if (s.cancelBy && diffDays(ref, s.cancelBy) >= 0 && diffDays(ref, s.cancelBy) <= 7) add(`can-${s.id}-${s.cancelBy}`, 'dinero', 3, `Cancelar ${s.title}: último día ${inDays(diffDays(ref, s.cancelBy))}`, 'suscripciones');
    }
    const X = fundFlow(db, st, ref), f = monthFlow(net(db, X), ym(ref)), B = budgetOf(st, ym(ref)), own = B && B.total - X.of(ym(ref)), sp = spreadOf(db, ym(ref)), exp = f.exp - sp.real + sp.paid, end = diffDays(ref, monthEnd(ref));
    if (B && exp > own) add(`bud-total-${ym(ref)}`, 'dinero', 3, `Presupuesto superado: ${eur(exp)} de ${eur(own)}`, 'gastos');
    for (const b of B?.parts || []) { const v = f.cats.find(c => c[0] === b.cat)?.[1] || 0; if (v > b.v) add(`bud-${b.cat}-${ym(ref)}`, 'dinero', 2, `${b.cat}: ${eur(v)} de ${eur(b.v)}`, 'gastos'); else if (v >= b.v * .85 && end >= 5 && !HOUSE.includes(b.cat)) add(`near-${b.cat}-${ym(ref)}`, 'dinero', 1, `${b.cat}: quedan ${eur(b.v - v)} para ${end} días`, 'gastos'); }
    for (const o of db.orders || []) { const r = risk(o, ref); if (r && r.sev > 1) add(`ord-${o.id}-${r.k}-${o.eta || ''}`, 'personal', r.sev, `${o.title}: ${r.text[0].toLowerCase()}${r.text.slice(1)}`, 'pedido-' + o.id); }
    for (const g of db.gifts) {
      if ((db.orders || []).some(o => o.gift === g.id)) continue;
      if (g.status === 'pedido' && g.eta && g.eta < ref) add(`eta-${g.id}`, 'personal', 2, `${g.title} debía llegar ${relDate(g.eta, ref)}`, 'personas');
      if (g.status === 'idea' && g.date && diffDays(ref, g.date) >= 0 && diffDays(ref, g.date) <= 14) add(`gif-${g.id}`, 'personal', 2, `Regalo${g.who ? ' de ' + g.who : ''} sin comprar, es ${relDate(g.date, ref).replace(/^(?=\d)/, 'el ')}`, 'personas');
    }
    for (const t of db.trips) if (t.from) {
      const d = diffDays(ref, t.from), pend = (t.docs || []).filter(x => !x.d).length, pack = (t.packing || []).filter(x => !x.d).length;
      if (d >= 0 && d <= 21 && pend) add(`doc-${t.id}`, 'personal', d < 8 ? 3 : 2, `${t.title} empieza ${inDays(d)} y falta${pend > 1 ? 'n' : ''} ${plural(pend, 'documento', 'documentos')}`, 'viaje-' + t.id);
      else if (d >= 0 && d <= 3 && pack) add(`pak-${t.id}`, 'personal', 1, `${t.title}: quedan ${plural(pack, 'cosa', 'cosas')} por preparar`, 'viaje-' + t.id);
    }
  }
  const wait = waiting(db.tasks.filter(L), ref).filter(x => x.due); if (wait.length) add(`wait-${ref}`, 'tareas', 2, wait.length === 1 ? `Sin respuesta: ${wait[0].t.title}` : `${wait.length} respuestas por revisar`, 'pedidos', { act: 'esperando', arg: '', label: 'Ver' });
  if (W) for (const c of db.certs) {
    if (c.expires) { const d = diffDays(ref, c.expires); if (d < 0) add(`cex-${c.id}-${c.expires}`, 'trabajo', 2, `${c.title} caducó ${relDate(c.expires, ref)}`, 'carrera'); else if (d <= 60) add(`cex-${c.id}-${c.expires}`, 'trabajo', d <= 14 ? 3 : 2, `${c.title} caduca ${inDays(d)}`, 'carrera'); }
    if (c.exam && c.status !== 'obtenida') { const d = diffDays(ref, c.exam); if (d >= 0 && d <= 10) add(`exa-${c.id}-${c.exam}`, 'trabajo', 2, `Examen de ${c.title} ${inDays(d)}`, 'estudio-' + c.id); }
    const again = c.status !== 'obtenida' ? prep(c, ref).again.length : 0; if (again) add(`rep-${c.id}-${ref}`, 'trabajo', 1, `${c.title}: ${plural(again, 'tema', 'temas')} por repasar`, 'estudio-' + c.id);
  }
  for (const p of db.projects.filter(L)) { const x = projectHealth(p, db, ref, st.stale); if (x.stale) add(`prj-${p.id}`, 'proyectos', 1, `${p.title}: ${x.idle} días parado`, 'proyecto-' + p.id); else if (x.noNext) add(`nxt-${p.id}`, 'proyectos', 1, `${p.title}: sin próximo paso`, 'proyecto-' + p.id); }
  for (const t of db.tasks) if (t.status !== 'done' && (t.prio || 0) >= 2 && L(t) && !t.due && !asleep(t, db)) { const n = diffDays(stamp(t.updatedAt || t.createdAt).date, ref); if (n >= 5) add(`imp-${t.id}`, 'tareas', 2, `${t.title}: ${n} días parada`, 'tareas'); }
  for (const g of db.goals.filter(L)) if (goalHealth(g, db, ref).state === 'descuidado') add(`gol-${g.id}`, 'objetivos', 1, `${g.title}: ${goalHealth(g, db, ref).idle} días parado`, 'objetivo-' + g.id);
  const off = Object.fromEntries((db.meta?.find(m => m.id === 'notices')?.list || []).map(x => [x.id, x.until])), min = { minimo: 3, normal: 1, todo: 1 }[st.noticeLevel] || 1;
  return calm(out, travel(db, st, ref)).filter(n => !(off[n.id] >= ref) && n.sev >= min && !(st.mutedNotices || []).includes(n.group)).sort((a, b) => b.sev - a.sev);
}

/* ================= Próximos acontecimientos ================= */
export function upcoming(db, ref, lens, days = 45) {
  const seen = new Set();
  return agenda(db, addDays(ref, 1), addDays(ref, days), lens).filter(x => {
    if (!['event', 'trip', 'cert', 'goal', 'gcal'].includes(x.type)) return false;
    if (x.type === 'gcal' && (x.free || diffDays(ref, x.date) > 7)) return false;
    if (x.type === 'event') { const e = db.events.find(k => k.id === x.id); if (!(e.important || ['competicion', 'cumple', 'fecha'].includes(e.type) || diffDays(ref, x.date) <= 7)) return false; }
    const k = x.type + (x.serie || x.id); if (seen.has(k)) return false; seen.add(k); return true;
  });
}

/* ================= Resumen del día ================= */
/** Frases construidas solo con datos registrados. */
export function headline(db, now, lens) {
  const ref = now.date, A = agenda(db, ref, ref, lens), ev = A.filter(x => x.type === 'event' || (x.type === 'gcal' && !x.free)), tl = ev.filter(x => x.time).map(x => ({ ...x, m: toMin(x.time) }));
  const left = tl.filter(x => x.m >= now.min), day = A.find(x => x.type === 'trip'), next = left[0];
  const T = db.tasks.filter(t => t.status !== 'done' && inLens(lens)(t) && !asleep(t, db)), late = T.filter(t => t.due && t.due < ref).length, due = T.filter(t => t.due === ref).length;
  let head;
  if (next) head = next.m - now.min <= 90 ? `${next.title} a las ${next.time}` : left.length === 1 ? `Un compromiso hoy, a las ${next.time}` : `${cap(numWord(left.length))} compromisos, el primero a las ${next.time}`;
  else if (tl.length) head = 'Nada más en la agenda';
  else if (ev.length) head = ev.length === 1 ? ev[0].title : `Hoy: ${joinY(ev.slice(0, 2).map(x => x.title))}`;
  else if (day) head = `Estás en ${day.title}`;
  else if (due) head = `Sin citas y ${due === 1 ? 'una tarea que vence' : numWord(due) + ' tareas que vencen'} hoy`;
  else if (!T.length && !db.goals.length) head = 'Nada en la agenda';
  else head = 'Día despejado';
  const parts = [];
  if (ev.length && due) parts.push(plural(due, 'tarea vence hoy', 'tareas vencen hoy'));
  if (late) parts.push(plural(late, 'tarea atrasada', 'tareas atrasadas'));
  const last = tl.at(-1); if (last && left.length) { const end = toMin(last.endTime) ?? null; if (end && end > last.m) parts.push(`libre desde las ${last.endTime}`); }
  return { head, sub: parts.length ? cap(joinY(parts)) + '.' : '' };
}
const numWord = n => ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'][n] || String(n);

/* ================= Revisiones ================= */
export function period(db, a, b, ref) {
  const In = d => d && d >= a && d <= b, W = db.workouts.filter(w => w.state === 'done' && In(w.date)), D = db.daily.filter(d => In(d.id));
  const doneT = db.tasks.flatMap(t => [...(In(t.doneAt) && t.status === 'done' ? [t] : []), ...(t.log || []).filter(In).map(() => t)]), avg = k => { const v = D.filter(d => d[k] != null); return v.length ? sum(v, d => d[k]) / v.length : null; };
  const goals = db.goals.filter(g => g.status === 'activo' || g.status === 'conseguido');
  const planned = db.sessions.filter(s => In(s.date) && s.date <= ref && s.kind !== 'descanso');
  return {
    a, b, done: doneT, doneWork: doneT.filter(isWork).length, open: db.tasks.filter(t => t.status !== 'done' && t.due && t.due <= b),
    workouts: W, planned: planned.length, plannedDone: planned.filter(s => s.done).length, minutes: sum(W, w => w.min), vol: sum(W, volume), sleep: avg('sleep'), energy: avg('energy'), mood: avg('mood'), recovery: avg('recovery'),
    flow: flow(db, t => In(t.date)), wins: db.wins.filter(w => In(w.date)), certs: db.certs.filter(c => In(c.got)),
    reached: goals.filter(g => In(g.reachedAt)), moved: goals.filter(g => (g.history || []).some(x => In(x.d)) || doneT.some(t => t.goal === g.id)), idle: goals.filter(g => goalHealth(g, db, ref).state === 'descuidado'),
    projects: db.projects.filter(p => (p.log || []).some(x => In(x.d)) || doneT.some(t => t.project === p.id)), stale: db.projects.filter(p => projectHealth(p, db, ref).stale),
    lived: db.wishes.filter(w => w.done && In(w.doneAt)), trips: db.trips.filter(t => t.from && t.from <= b && (t.to || t.from) >= a), areas: Object.entries(doneT.reduce((m, t) => (m[t.area || 'sin'] = (m[t.area || 'sin'] || 0) + 1, m), {})).sort((x, y) => y[1] - x[1])
  };
}
/** Qué revisión toca ahora, si toca alguna y no está hecha. */
export function dueReview(db, now, st) {
  const d = now.date, done = id => db.reviews.some(r => r.id === id), first = ym(d) + '-01';
  const prevM = ym(addDays(first, -1));
  if (st.revDay !== 'no' && diffDays(first, d) < 4 && !done('mes-' + prevM) && hasHistory(db, addDays(first, -1))) return { type: 'mes', key: prevM };
  const wk = st.revDay === 'no' ? '' : dow(d) === 6 && now.min >= 960 && st.revDay !== 'lun' ? weekStart(d) : dow(d) === 0 ? addDays(d, -7) : '';
  if (wk && !done('semana-' + wk) && hasHistory(db, addDays(wk, 6))) return { type: 'semana', key: wk };
  if (now.min >= Math.max(toMin(st.dayEnd) - 240, 1140) && !done('noche-' + d)) return { type: 'noche', key: d };
  if (now.min < 690 && !done('dia-' + d)) return { type: 'dia', key: d };
  return null;
}
const hasHistory = (db, upTo) => [...db.tasks, ...db.goals, ...db.projects, ...db.workouts, ...db.tx].some(x => stamp(x.createdAt).date <= upTo);
export { shortDate };
