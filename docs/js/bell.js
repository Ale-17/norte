// Avisos del móvil: qué se avisa y cuándo. Reglas puras. El dinero, WHOOP, el correo y Google Calendar no entran nunca.
import { addDays, toMin, plural, joinY, stamp } from './util.js';
import { zoneGap } from './path.js';
import * as L from './logic.js';
import { plan } from './remind.js';

export const DEF = { day: true, at: '08:30', ev: true, lead: 30, night: false, hide: false }, SPAN = 14, MAX = 120;
/** Momento exacto de una fecha y hora de Norte, que siempre son de Madrid, esté donde esté el móvil. */
export const ms = (d, t) => { const u = Date.parse(`${d}T${t}:00Z`), off = x => { const s = stamp(x); return Date.parse(`${s.date}T${s.time}:00Z`) - x; }; return u - off(u - off(u)); };
const NOTE = ['event', 'trip', 'task', 'session', 'cert', 'gift', 'goal', 'project'];
const inQuiet = (min, s) => { const a = toMin(s.quietFrom), b = toMin(s.quietTo); return a > b ? min >= a || min < b : min >= a && min < b; };
/** Lo que acaba de tocar y aún no ha salido se conserva: el teléfono puede tardar un minuto en despertar. */
export const merge = (old, next, now) => [...old.filter(x => x.at <= now && x.at > now - 5 * 6e4 && !next.some(y => y.id === x.id)), ...next];
/** Lista de los próximos días, por orden: `{ id, at, title, body, go }`. Un día sin nada no avisa. */
export function schedule(db, s, now) {
  const b = { ...DEF, ...(s.bell || {}) }, ref = now.date, end = addDays(ref, SPAN - 1), out = [], add = (id, at, title, body, go) => { if (at > now.ms && out.length < MAX * 2) out.push({ id, at, title, body, go }); };
  const conf = new Set(db.projects.filter(p => p.conf).map(p => p.id)), task = new Map(db.tasks.map(t => [t.id, t])), secret = x => x.type === 'task' ? conf.has(task.get(x.id)?.project) : x.type === 'project' && conf.has(x.id);
  const A = L.agenda({ ...db, gcal: [], subs: [] }, ref, end, 'todo').filter(x => NOTE.includes(x.type) && !x.done), name = x => secret(x) ? 'Algo confidencial' : x.title, hide = b.hide;
  const late = db.tasks.filter(t => t.status !== 'done' && t.due && t.due < ref).length;
  const told = new Set();
  if (b.day) for (let i = 0; i < SPAN; i++) {
    const d = addDays(ref, i), T = A.filter(x => x.date === d), W = L.notices({ ...db, subs: [], tx: [] }, d, { ...s, budgets: [], mBudget: null }, 'todo').filter(n => n.sev === 3 && n.group !== 'dinero' && !T.some(x => n.text.includes(x.title))), old = i < 2 ? late : 0, fresh = W.some(n => !told.has(n.id)); W.forEach(n => told.add(n.id)); if (!T.length && !fresh && !(old && !i)) continue;   // lo mismo que ayer no justifica otro aviso
    const ev = T.filter(x => !['task', 'session'].includes(x.type)).length, tk = T.filter(x => x.type === 'task').length, se = T.filter(x => x.type === 'session').length;
    const head = joinY([ev && plural(ev, 'cosa en agenda', 'cosas en agenda'), tk && plural(tk, 'tarea', 'tareas'), se && plural(se, 'entreno', 'entrenos')].filter(Boolean)) || (W.length ? plural(W.length, 'cosa importante', 'cosas importantes') : plural(old, 'tarea atrasada', 'tareas atrasadas'));
    const lines = [...T.map(x => [x.time, name(x)].filter(Boolean).join(' ')), ...W.map(n => n.text)], more = lines.length - 4;
    add('dia-' + d, ms(d, b.at), hide ? 'Tu día está listo' : `Hoy, ${head}`, hide ? '' : [...lines.slice(0, 4), more > 0 && `y ${more} más`, T.length + W.length > 0 && old > 0 && plural(old, 'tarea atrasada', 'tareas atrasadas')].filter(Boolean).join('\n'), 'hoy');
  }
  if (b.ev) for (const x of A) if (x.time && ['event', 'trip', 'task'].includes(x.type)) {
    const tz = x.type === 'trip' && db.trips.find(t => t.id === x.id)?.tz, at = ms(x.date, x.time) - (tz ? zoneGap(tz, 'Europe/Madrid', x.date) : 0) * 6e4 - b.lead * 6e4, imp = x.type === 'event' && db.events.find(e => e.id === x.id)?.important; if (inQuiet(stamp(at).min, s) && !imp) continue;
    add(`${x.type}-${x.id}-${x.date}-${x.time}`, at, hide ? `Tienes algo a las ${x.time}` : name(x), hide ? '' : [`A las ${x.time}`, !secret(x) && x.place].filter(Boolean).join(' · '), x.type === 'trip' ? 'viaje-' + x.id : x.type === 'task' ? 'tareas' : 'agenda');
  }
  if (b.night) for (let i = 0; i < SPAN; i++) { const d = addDays(ref, i); if (!(db.scores || []).some(q => q.id === d && q.closed > 0)) add('noche-' + d, ms(d, s.dayEnd) - 60 * 6e4, '¿Cómo ha ido el día?', '', 'dia'); }
  for (const x of plan(db, s, ref, SPAN)) add(x.id, ms(x.date, x.time), hide ? 'Toca apuntar' : x.title, hide ? '' : x.body, x.go);
  return out.sort((p, q) => p.at - q.at).slice(0, MAX);
}
