// Carrera, metas del año, proyectos a la vez y viajes: reglas puras.
import { addDays, diffDays, plain, weekStart, stamp, sum, toMin, toTime } from './util.js';

/* ---------- Preparaciones ---------- */
export const FIELDS = ['Técnica', 'Arquitectura', 'IA', 'Liderazgo'];
const GAP = [3, 7, 21];
/** Un tema hecho vuelve a los 3, 7 y 21 días. Después deja de pedir repaso. */
export const againOn = t => t.d && t.at && (t.n || 0) < GAP.length ? addDays(t.at, GAP[t.n || 0]) : '';
export const toReview = (c, ref) => (c.topics || []).map((t, i) => ({ t, i })).filter(({ t }) => { const d = againOn(t); return d && d <= ref; });
export function prep(c, ref) {
  const T = c.topics || [], done = T.filter(t => t.d).length, ws = weekStart(ref), St = c.study || [];
  return { of: T.length, done, p: T.length ? done / T.length : null, again: toReview(c, ref), days: c.exam && c.exam >= ref ? diffDays(ref, c.exam) : null, past: !!c.exam && c.exam < ref, week: sum(St.filter(x => x.d >= ws && x.d <= ref), x => x.min), total: sum(St, x => x.min), next: c.next || T.find(t => !t.d)?.t || '' };
}
export const studyMin = (certs, y) => sum(certs.flatMap(c => c.study || []).filter(x => x.d.startsWith(y)), x => x.min);
/** Lo que respalda cada área: certificaciones obtenidas y logros. */
export const evidence = (db, fields) => fields.map(f => ({ f, certs: db.certs.filter(c => c.field === f && c.status === 'obtenida'), prep: db.certs.filter(c => c.field === f && c.status !== 'obtenida'), wins: db.wins.filter(w => w.field === f) }));

/* ---------- Metas del año ---------- */
const born = g => stamp(g.createdAt || Date.now()).date.slice(0, 4);
export function inYear(g, y, ref) {
  const now = ref.slice(0, 4), open = ['activo', 'pausado'].includes(g.status); if (g.status === 'descartado') return false;
  if (g.due) return g.due.slice(0, 4) === y || (open && g.due.slice(0, 4) < y && y === now); return open ? y === now : (g.reachedAt || '').slice(0, 4) === y || born(g) === y;
}
/** Metas de un año. Cuelga cada una de la mayor a la que contribuye, sin repetirla. */
/** El año que enseña Metas: en diciembre, el que viene si ya hay algo o si este está vacío. */
export const goalYear = (G, ref) => { const now = ref.slice(0, 4), nx = String(+now + 1); return ref.slice(5, 7) === '12' && (G.some(g => g.due?.startsWith(nx)) || !yearTree(G, now, ref).length) ? nx : now; };
export function yearTree(goals, y, ref) {
  const G = goals.filter(g => inYear(g, y, ref)), ids = new Set(G.map(g => g.id)), root = g => !g.parent || !ids.has(g.parent) || g.parent === g.id, seen = new Set(), kids = id => G.filter(g => g.parent === id && !root(g) && !seen.has(g.id) && seen.add(g.id)).flatMap(g => [g, ...kids(g.id)]), rank = { anual: 0, trimestral: 1, mensual: 2, semanal: 3 };
  const R = G.filter(root); R.forEach(g => seen.add(g.id)); const out = R.map(g => ({ g, kids: kids(g.id) })); for (const g of G) if (!seen.has(g.id)) { seen.add(g.id); out.push({ g, kids: kids(g.id) }); }   // un ciclo no hace desaparecer nada
  return out.sort((a, b) => (a.g.status === 'conseguido') - (b.g.status === 'conseguido') || (rank[a.g.level] ?? 4) - (rank[b.g.level] ?? 4) || a.g.createdAt - b.g.createdAt);
}

/* ---------- Proyectos a la vez ---------- */
/** Una tarea de un proyecto en pausa no avisa ni compite por el día, salvo que se pida. */
export const asleep = (t, db) => { const p = t.project && db.projects.find(x => x.id === t.project); return !!p && p.status === 'pausado' && !p.remind; };
export const wip = (projects, max) => { const n = projects.filter(p => p.status === 'activo').length; return { n, max, over: Math.max(0, n - max), full: n >= max }; };

/* ---------- Viajes ---------- */
export const last = t => t.to || t.from || '';
/** El modo dura hasta que acaba el viaje. No cambia ningún ajuste, así que al terminar no hay nada que restaurar. */
export const travel = (db, st, ref) => { const t = st.tripOn && db.trips.find(x => x.id === st.tripOn); return t && (!last(t) || last(t) >= ref) ? t : null; };
export const soonTrip = (db, ref) => db.trips.filter(t => t.from && diffDays(ref, t.from) <= 2 && last(t) >= ref).sort((a, b) => a.from < b.from ? -1 : 1)[0] || null;
export const calm = (N, trip) => !trip ? N : N.filter(n => n.sev === 3 || ['personal', 'tareas'].includes(n.group));
export function days(t, events = []) {
  const L = [...(t.bookings || []).map((b, i) => ({ ...b, i })), ...events.map(e => ({ t: e.title, date: e.date, time: e.time, place: e.place, k: 'evento', id: e.id }))].sort((a, b) => ((a.date || '9') + (a.time || '99')).localeCompare((b.date || '9') + (b.time || '99'))), M = new Map();
  for (const b of L) { const k = b.date || ''; M.has(k) || M.set(k, []); M.get(k).push(b); } return [...M];
}
export const nextStop = (t, now, events) => days(t, events).flatMap(d => d[1]).find(b => b.date && !b.idea && (b.date > now.date || (b.date === now.date && (!b.time || toMin(b.time) >= now.min)))) || null;
/** Minutos que lleva de adelanto una zona horaria sobre la otra a esa hora. */
export function zoneGap(tz, home, date) {
  try { const at = new Date((date || '2027-01-01') + 'T12:00:00Z'), off = z => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at).map(x => [x.type, x.value])); return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at) / 6e4; }; return off(tz) - off(home); } catch { return 0; }
}
export const homeTime = (time, gap) => { const m = toMin(time) - gap, d = Math.floor(m / 1440); return toTime(((m % 1440) + 1440) % 1440) + (d < 0 ? ' del día antes' : d > 0 ? ' del día siguiente' : ''); };
/** Avances por semana en las ocho últimas, de la más antigua a esta: lo anotado y las tareas hechas. */
export function pulse(p, tasks, ref) {
  const out = Array(8).fill(0); for (const d of [...(p.log || []).map(x => x.d), ...(p.decisions || []).map(x => x.d), ...tasks.filter(t => t.project === p.id && t.doneAt).map(t => t.doneAt)]) { const k = d ? Math.floor(diffDays(d, ref) / 7) : -1; if (k >= 0 && k < 8) out[7 - k]++; }
  return out;
}
/** Tipo de plan por lo que se escribe. Si no está claro, no lo decide. */
const PL = [['casa', /\b(casa|piso|reforma|cocina|mudanza|obra|habitacion|jardin|terraza|bano|mueble)/], ['comida', /\b(receta|restaurante|comida|cocinar|nutricion|cafe)/], ['viaje', /\b(viaje|ruta|camper|furgo)/], ['entrenos', /\b(gimnasio|entren|carrera|deporte|maraton|hyrox)/], ['personas', /\b(video|canal|podcast|contenido|foto|instagram|youtube|boda|musica|disco)/], ['agenda', /\b(app|web|software|bot|programa|codigo|saas|tienda online|pagina)/], ['pedidos', /\b(libro|curso|aprender|estudi|idioma|novela|tesis)/], ['gastos', /\b(negocio|empresa|invers|factur|vender|ventas|startup)/], ['ias', /\b(evento|fiesta|juego|ia\b|inteligencia)/]];
/** El paisaje y el color de un proyecto, según de qué va. */
export const projLand = p => { const t = plain(p.title || ''), k = PL.find(([, r]) => r.test(t)); return k ? k[0] : p.area === 'trabajo' ? 'carrera' : 'proyectos'; };
/** A qué fecha lleva el ritmo de los últimos tres meses: hacen falta dos valores separados una semana y que se acerque. */
export function forecast(g, ref) {
  if (g.mode !== 'num' || g.target == null) return null; const H = (g.history || []).filter(x => x.v != null && x.d >= addDays(ref, -92)); if (H.length < 2) return null;
  const a = H[0], z = H.at(-1), days = diffDays(a.d, z.d), left = g.target - z.v, step = (z.v - a.v) / days; if (days < 7 || !left || !step || Math.sign(step) !== Math.sign(left)) return null;
  const n = Math.ceil(left / step), on = addDays(z.d, n); return n > 1500 || on < ref ? null : { on, week: step * 7, slack: g.due ? diffDays(on, g.due) : null };
}
export const planKind = s => { const t = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return /\b(cenar|comer|desayunar|restaurante|taberna|tapas|brunch|vermut|menu)\b/.test(t) ? 'restaurante' : /\b(viaj\w+|escapada|volar|isla|ruta por|recorrer|finde en)\b/.test(t) ? 'destino' : ''; };
