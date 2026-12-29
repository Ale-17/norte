// Texto para otra IA. Solo entra lo que se marca; el patrimonio, lo confidencial, WHOOP, el correo y Google Calendar no salen nunca.
import { longDate, relDate, addDays, plural, num, eur, ym, toTime } from './util.js';
import * as L from './logic.js';
import * as F from './food.js';
import * as D2 from './day.js';

export const CATS = { agenda: ['Agenda', 'cal'], tareas: ['Tareas', 'check'], metas: ['Metas', 'target'], proyectos: ['Proyectos', 'folder'], viajes: ['Viajes', 'plane'], carrera: ['Carrera', 'work'], comida: ['Comida', 'food'], entrenos: ['Entrenos', 'gym'], gastos: ['Gastos', 'money'], sobremi: ['Sobre mí', 'heart'] };
export const START = ['agenda', 'tareas', 'sobremi'];
/** `allowed` es el filtro de privacidad general; marcar una categoría da permiso solo para este texto. */
export function write(pick, D, s, now, q, allowed) {
  const on = k => pick.includes(k), A = allowed(D, { ...s, aiCal: false, aiMail: false, aiHealth: on('comida') || on('entrenos'), aiFin: on('gastos') }), ref = now.date, out = ['Ayúdame con esto. Responde en español, con frases concretas y sin inventar datos que no te doy.', `Hoy es ${longDate(ref)}, ${now.time}.`], add = (t, l) => out.push(`${t}:\n${l.length ? l.map(x => '- ' + x).join('\n') : '- nada apuntado'}`);
  const N = { ...A, gcal: [], sessions: on('entrenos') ? A.sessions : [], meals: on('comida') ? A.meals : [], workouts: on('entrenos') ? A.workouts : [], subs: [], trips: on('viajes') ? A.trips : [], certs: on('carrera') ? A.certs : [], goals: on('metas') ? A.goals : [], projects: on('proyectos') ? A.projects : [], tasks: on('tareas') ? A.tasks : [], gifts: [] };
  if (on('sobremi')) add('Sobre mí', (D.memory || []).filter(m => !m.conf && L.inLens(s.lens)(m) && (m.area !== 'cuerpo' || on('comida') || on('entrenos')) && (m.area !== 'dinero' || on('gastos'))).map(m => m.text));
  if (on('agenda')) add('Mi agenda', L.agenda(N, ref, addDays(ref, 7), s.lens).filter(x => !['task', 'goal', 'project'].includes(x.type)).slice(0, 25).map(x => `${longDate(x.date)}${x.time ? `, ${x.time}` : ''}: ${x.title}`));
  if (on('tareas')) add('Mis tareas', L.rankTasks(N, ref, s.lens).slice(0, 15).map(r => `${r.t.title}${r.t.due ? `, para ${relDate(r.t.due, ref)}` : ''}${r.t.dur ? `, ${r.t.dur} min` : ''}`));
  if (on('metas')) add('Mis metas', N.goals.filter(g => g.status === 'activo').map(g => { const p = L.goalProgress(g, A, ref).p; return `${g.title}${p == null ? '' : `, ${Math.round(p * 100)} %`}${g.due ? `, hasta ${relDate(g.due, ref)}` : ''}`; }));
  if (on('proyectos')) add('Mis proyectos', N.projects.filter(p => p.status === 'activo').map(p => `${p.title}${p.next ? `, siguiente: ${p.next}` : ''}${p.blocked ? `, bloqueado: ${p.blocked}` : ''}`));
  if (on('viajes')) add('Mis viajes', N.trips.filter(t => !t.from || (t.to || t.from) >= ref).map(t => `${t.title}${t.dest ? `, ${t.dest}` : ''}${t.from ? `, ${relDate(t.from, ref)}` : ''}${(t.bookings || []).length ? `: ${t.bookings.map(b => b.t).join('; ')}` : ''}`));
  if (on('carrera')) add('Lo que preparo', N.certs.filter(c => c.status !== 'obtenida').map(c => `${c.title}${c.exam ? `, examen ${relDate(c.exam, ref)}` : ''}${c.next ? `, siguiente: ${c.next}` : ''}`));
  if (on('comida')) { const W = F.week(A.meals || [], ref); add('Lo que he comido, con calorías estimadas', W.days.filter(d => d.n).map(d => `${longDate(d.d)}: ${d.list.map(m => m.title).join('; ')}${d.kcal != null ? ` (unas ${d.kcal} kcal, ${d.prot} g de proteína)` : ''}`)); if (s.kcalGoal) out.push(`Mi referencia: ${s.kcalGoal} kcal${s.protGoal ? ` y ${s.protGoal} g de proteína` : ''}.`); }
  if (on('entrenos')) add('Mis últimos entrenos', (A.workouts || []).filter(w => w.state === 'done').sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 10).map(w => `${w.date} ${w.title}${w.min ? `, ${w.min} min` : ''}${w.km ? `, ${num(w.km)} km` : ''}${w.rpe ? `, esfuerzo ${w.rpe} de 10` : ''}${w.ex?.length ? `: ${w.ex.map(e => `${e.name} ${e.sets.filter(x => x.d).map(x => x.kg ? `${x.kg}kg×${x.reps ?? '?'}` : x.reps ?? '?').join(', ')}`).join('; ')}` : ''}`));
  if (on('gastos')) { const f = L.monthFlow(A, ym(ref)); add('Mis gastos de este mes', f.exp ? [`Total ${eur(f.exp)}`, ...f.cats.slice(0, 10).map(([c, v]) => `${c}: ${eur(v)}`)] : []); }
  if (q) out.push('Mi pregunta: ' + q); return out.join('\n\n');
}
