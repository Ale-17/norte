// Sugerencias con motivo y resumen de la semana. Reglas fijas sobre lo que ya está apuntado; no aprenden ni cambian datos.
import { addDays, diffDays, plural, relDate, inDays, toMin, num } from './util.js';
import * as L from './logic.js';
import * as D2 from './day.js';
import * as O from './orders.js';
import * as P from './path.js';
import * as H from './homes.js';
import * as Q from './score.js';

const mutes = db => Object.fromEntries((db.meta?.find(m => m.id === 'notices')?.list || []).map(x => [x.id, x.until]));
/** Cada sugerencia lleva `why`. `skip` es lo que ya se ve en otro sitio de la pantalla. */
export function suggest(db, now, st, lens = 'todo', skip = '') {
  const ref = now.date, out = [], me = lens !== 'trabajo', work = lens !== 'personal', ok = L.inLens(lens), add = (s, id, icon, title, why, act) => out.push({ s, id: 'h-' + id, icon, title, why, act });
  const ev = D2.plan(db, now, st, lens).items.filter(x => x.k === 'event' && x.m != null), busy = ev.some(x => x.m <= now.min && x.e > now.min), nx = ev.find(x => x.m > now.min), gap = nx ? nx.m - now.min : null;
  if (!busy && gap >= 20 && gap <= 240) { const r = L.rankTasks(db, ref, lens).find(r => r.t.dur && r.t.dur <= gap - 5 && r.t.dur >= gap * .25 && 't-' + r.t.id !== skip); if (r) add(90, 'gap-' + r.t.id, 'timer', r.t.title, `Tienes ${gap} min hasta ${nx.title} y dura ${r.t.dur}`, ['Empezar', 'focostartgo', r.t.id]); }
  if (me) {
    const s = db.sessions.find(s => s.date === ref && !s.done && s.kind !== 'descanso'), n7 = [1, 2, 3, 4, 5, 6, 7].filter(i => db.workouts.some(w => w.state === 'done' && w.date === addDays(ref, -i))).length, R = s && L.readiness(db.daily.find(d => d.id === ref), n7); if (R?.easy) add(80, `easy-${ref}`, 'heart', `Puedes suavizar ${s.title}`, `${R.text}, dato de hoy`, ['Ver', 'go', 'deporte']);
    const t = db.trips.filter(t => t.from && diffDays(ref, t.from) >= 0 && diffDays(ref, t.from) <= 7 && !(t.packing || []).length).sort((a, b) => a.from < b.from ? -1 : 1)[0]; if (t) add(70, 'pack-' + t.id, 'plane', `Prepara la lista de ${t.title}`, `Sales ${inDays(diffDays(ref, t.from))} y está vacía`, ['Abrir', 'tgo', t.id + '|lista']);
    const c = st.hCrit || {}, old = db.homes.filter(x => H.OPEN(x) && H.seenOf(x) && diffDays(H.seenOf(x), ref) > H.FRESH && H.verdict(x, db.homes, c, ref).k !== 'no'); if (old.length) add(35, `homes-${ref.slice(0, 7)}`, 'home', old.length === 1 ? `Comprueba ${old[0].title}` : `Comprueba ${old.length} viviendas`, `Precio visto hace más de ${H.FRESH} días`, ['Ver', 'go', old.length === 1 ? 'casa-' + old[0].id : 'vivienda']);
    const used = new Set(db.orders.map(o => o.tx).filter(Boolean)), od = db.orders.find(o => !o.tx && O.match(o, db.tx, used)); if (od) { const x = O.match(od, db.tx, used); add(45, 'tx-' + od.id, 'money', `¿${od.title} es el gasto «${x.title || x.cat}»?`, 'Mismo importe y fechas cercanas', ['Enlazar', 'olink', `${od.id}|${x.id}`]); }
  }
  if (work) for (const c of db.certs.filter(c => c.status !== 'obtenida' && c.exam)) { const d = diffDays(ref, c.exam), lastD = (c.study || []).map(x => x.d).sort().at(-1), idle = lastD ? diffDays(lastD, ref) : null; if (d >= 0 && d <= 21 && (idle == null || idle >= 3)) add(75 - d, `exam-${c.id}`, 'work', P.prep(c, ref).next || `Estudia ${c.title}`, `Examen ${inDays(d)} y ${idle == null ? 'aún sin estudio apuntado' : `último estudio hace ${plural(idle, 'día', 'días')}`}`, ['Abrir', 'go', 'estudio-' + c.id]); }
  for (const p of db.projects.filter(p => ok(p) && ['activo', 'bloqueado'].includes(p.status) && p.blocked)) add(50, 'blk-' + p.id, 'lock', `Desbloquea ${p.title}`, p.blocked, ['Abrir', 'go', 'proyecto-' + p.id]);
  const g = db.goals.filter(g => ok(g) && g.status === 'activo' && ['anual', 'trimestral'].includes(g.level) && L.goalProgress(g, db, ref).p !== 1 && !db.tasks.some(t => t.goal === g.id && t.status !== 'done') && !db.projects.some(p => p.goal === g.id && p.status === 'activo') && !db.goals.some(k => k.parent === g.id && k.status === 'activo')).map(g => ({ g, idle: L.goalHealth(g, db, ref).idle })).filter(x => x.idle >= 7).sort((a, b) => b.idle - a.idle)[0];
  if (g) add(40, 'goal-' + g.g.id, 'target', `Da un paso en ${g.g.title}`, `Sin acciones y ${plural(g.idle, 'día', 'días')} sin avances`, ['Añadir', 'add', 'task|' + JSON.stringify({ goal: g.g.id, area: g.g.area || '' })]);
  const off = mutes(db); return out.filter(x => !(off[x.id] >= ref)).sort((a, b) => b.s - a.s);
}

/** Lo que espera una decisión, sin dinero ni salud. */
export function decide(db, ref, lens = 'todo') {
  const ok = L.inLens(lens), out = [], add = (icon, title, why, go) => out.push({ icon, title, why, go });
  if (lens !== 'trabajo') for (const o of O.order(db.orders, ref)) { const r = O.risk(o, ref); if (r?.sev > 1) add('box', o.title, r.text, 'pedido-' + o.id); }
  for (const w of O.waiting(db.tasks.filter(ok), ref)) if (w.due) add('timer', w.t.title, `${w.t.wait} no contesta desde hace ${plural(w.days, 'día', 'días')}`, 'pedidos');
  for (const p of db.projects.filter(ok)) if (p.status === 'bloqueado' || (p.status === 'activo' && p.blocked)) add('lock', p.title, p.blocked || 'Bloqueado', 'proyecto-' + p.id);
  for (const g of db.goals.filter(ok)) { const s = L.goalHealth(g, db, ref).state; if (['vencido', 'retrasado'].includes(s)) add('target', g.title, L.HEALTH[s], 'objetivo-' + g.id); }
  return out;
}
/** La semana entera. Lo no cerrado queda fuera de la media y se dice cuántos días cuentan. */
export function weekly(db, st, a, now, lens = 'todo') {
  const b = addDays(a, 6), pa = addDays(a, -7), N = Q.period(db, st, a, b, now), O1 = Q.period(db, st, pa, addDays(a, -1), now), X = L.period(db, a, b, now.date), ok = L.inLens(lens), run = b >= now.date, from = run ? addDays(now.date, 1) : now.date;
  const next = L.agenda(db, from, addDays(run ? b : now.date, 7), lens).filter(x => !['sub', 'task', 'gift'].includes(x.type)), seen = new Set();
  return { a, b, now: N, vs: N.ok >= 3 ? Q.versus(N, O1) : null, done: X.done.filter(ok), wins: X.wins, workouts: X.workouts, moved: X.moved.filter(ok), reached: X.reached.filter(ok), lived: X.lived, study: db.certs.flatMap(c => c.study || []).filter(x => x.d >= a && x.d <= b).reduce((s, x) => s + x.min, 0), next: next.filter(x => { const k = x.type + x.id + (x.time || ''); return !seen.has(k) && seen.add(k); }) };
}

/* ---------- Texto compartido desde otra app ---------- */
export function guess(text, looks, ads) {
  const t = String(text || ''), p = t.toLowerCase(); if (looks(t)) return 'rutina';
  if (ads(t).some(a => a.price >= 10000 || /idealista|fotocasa|habitaclia|pisos\.com|yaencontre/.test(a.url))) return 'vivienda';
  if (/\b(pedido|env[ií]o|paquete|seguimiento|reparto|entrega|tracking|order)\b/.test(p)) return 'pedido'; return '';
}
export function readOrder(text, dateOf) {
  const t = String(text || ''), url = /https:\/\/[^\s<>()"]+/.exec(t)?.[0].replace(/[.,;]+$/, '') || '', num0 = /(?:pedido|env[ií]o|seguimiento|tracking|order|n[.º°]+)\s*(?:n[.º°]*|n[uú]mero|number)?\s*[:#]?\s*((?=[A-Z0-9-]*\d)[A-Z0-9-]{6,30})\b/i.exec(t.replace(url, ' '))?.[1] || '', m = /(\d{1,5}(?:[.,]\d{1,2})?)\s*(?:€|eur\b|euros?\b)/i.exec(t), L0 = t.split('\n').map(l => l.replace(url, '').trim()).filter(l => /[a-záéíóú]{4}/i.test(l)), when = L0.find(l => /llega|entrega|reparto|previst|recib/i.test(l));
  return { title: (L0[0] || '').slice(0, 90), url, num: num0, amount: m ? +m[1].replace(',', '.') : null, eta: when ? dateOf(when) || '' : '' };
}
