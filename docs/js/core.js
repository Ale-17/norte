// Contexto común de las vistas y operaciones sobre los datos (guardar, completar, eliminar, deshacer).
import { land } from './land.js';
import { h, ico, today, addDays, stamp, uid, cap, eur, relDate, ym } from './util.js';
import { ENT } from './schema.js';
import * as S from './store.js';
import * as G from './gcal.js';
import * as M from './mail.js';
import * as WL from './wlive.js';
import { typeAt } from './food.js';
import { nextDue, nextCharge, topThree, goalProgress } from './logic.js';
import { act, toast, saver, ask, openForm, dot, row, cico, btn } from './ui.js';

export const db = () => WL.apply({ ...Object.fromEntries(S.COLS.map(c => [c, S.all(c)])), gcal: G.items(), mail: M.items() });
export const st = () => S.settings();
export const lens = () => st().lens;
export const go = r => { if (location.hash === '#' + r) document.dispatchEvent(new Event('rerender')); else location.hash = r; };
act.go = x => go(x);
act.back = () => history.length > 1 ? history.back() : go('hoy');

/* ---------- Guardado con reglas por entidad ---------- */
export function save(kind, id, v, quiet) {
  const e = ENT[kind], prev = id ? S.get(e.col, id) : null, d = today(); let doc = { ...(prev || {}), ...v }, said = '';
  if (kind === 'task') {
    doc.status ||= 'todo'; doc.prio ??= 0; doc.area ||= '';
    if (doc.status === 'done' && prev?.status !== 'done') { S.put('tasks', id || (id = uid()), { ...doc, status: prev?.status || 'todo' }); return complete(id); }
    if (doc.status !== 'done') doc.doneAt = '';
    if (doc.wait && !prev?.wait) { doc.since = d; if (doc.status === 'todo') doc.status = 'blocked'; } if (!doc.wait && prev?.wait) { doc.since = doc.review = ''; if (doc.status === 'blocked' && !doc.blocked) doc.status = 'todo'; }
  }
  if (kind === 'event') { doc.type ||= 'evento'; if (doc.type === 'cumple' && !doc.repeat) doc.repeat = 'yearly'; }
  if (kind === 'goal') {
    doc.status ||= 'activo'; doc.mode ||= 'hitos'; doc.history = [...(prev?.history || [])];
    if (doc.mode === 'num' && prev && prev.current !== doc.current && doc.current != null) doc.history.push({ d, v: doc.current });
    const a = (prev?.milestones || []).filter(m => m.d).length, b = (doc.milestones || []).filter(m => m.d).length;
    if (prev && doc.mode !== 'num' && b > a) doc.history.push({ d, v: Math.round((goalProgress(doc, db(), d).p || 0) * 100) });
    if (doc.status === 'conseguido' && prev?.status !== 'conseguido') doc.reachedAt = d;
    doc.history = doc.history.slice(-200);
  }
  if (kind === 'project') { doc.status ||= 'idea'; doc.area ||= 'proyectos'; doc.log ||= []; if (prev && prev.status !== doc.status) doc.log = [...doc.log, { d, t: `Estado: ${doc.status}`, auto: true }]; }
  if (kind === 'account') {
    doc.kind ||= 'cuenta'; const val = doc.value; delete doc.value;
    doc.hist = (prev?.hist || []).filter(x => x.d !== d || val == null); if (val != null) doc.hist.push({ d, v: val });
  }
  if (kind === 'daily') {
    // Sin id: registro nuevo. Si ese día ya tenía datos, los huecos vacíos no los borran (salvo hoy, que llega precargado).
    const cur = S.get('daily', doc.date);
    if (id && id !== doc.date) S.del('daily', id);
    if (cur && id !== doc.date) doc = { ...cur, ...(doc.date === d ? doc : Object.fromEntries(Object.entries(doc).filter(([, x]) => x !== null && x !== ''))) };
    id = doc.date;
  }
  if (kind === 'meal') { doc.type ||= typeAt(stamp().min); doc.date ||= d; doc.tags ||= []; }
  if (kind === 'workout') { doc.state ||= 'done'; doc.ex ||= []; doc.kind ||= 'otro'; }
  if (kind === 'sub') { doc.every ||= 'monthly'; if (doc.next && doc.next !== prev?.next) { doc.anchor = doc.day || +doc.next.slice(8); for (let i = 0; doc.next < ym(d) + '-01' && i < 600; i++) doc.next = nextCharge(doc, doc.next); } delete doc.day; }
  if (kind === 'order') { doc.status ||= 'pedido'; if (!prev) doc.date ||= d; const g = doc.gift && S.get('gifts', doc.gift); if (g && g.status === 'idea') S.patch('gifts', g.id, { status: 'pedido', eta: doc.eta || '' }); }
  if (kind === 'home') { doc.status ||= 'vista'; doc.legal ||= 'pendiente'; if (!prev || prev.price !== doc.price) { doc.seen = d; doc.avail = ''; } if (prev?.price && doc.price && prev.price !== doc.price) doc.prices = [...(prev.prices || []), { d, v: prev.price }]; }
  if (kind === 'trip') { doc.kind ||= 'viaje'; if (doc.from && !doc.to) doc.to = doc.from; }
  if (kind === 'wish') { doc.kind ||= 'experiencia'; if (doc.done && !doc.doneAt) doc.doneAt = d; }
  if (kind === 'media') { doc.kind ||= 'serie'; doc.state ||= 'quiero'; if (doc.state === 'hecho' && !doc.doneAt) doc.doneAt = d; if (doc.state !== 'hecho') doc.doneAt = ''; if (doc.state === 'ahora' && !doc.from) doc.from = doc.seenAt = d; }
  if (kind === 'gift') doc.status ||= 'idea';
  if (kind === 'cert') { doc.status ||= 'pendiente'; if (doc.topics) doc.topics = doc.topics.map(t => t.d ? { at: d, n: 0, ...prev?.topics?.find(o => o.t === t.t && o.d), ...t } : { t: t.t, d: false }); if (doc.status === 'obtenida' && !doc.got && prev?.status !== 'obtenida') doc.got = d; }
  if (kind === 'memory') { doc.kind ||= 'hecho'; doc.src ||= 'tú'; }
  if (kind === 'tx') doc.type ||= 'gasto';
  const r = S.put(e.col, id, doc);
  if (!quiet) toast(said || `${cap(e.one)} ${prev ? (e.art === 'la' ? 'actualizada' : 'actualizado') : (e.art === 'la' ? 'guardada' : 'guardado')}`);
  return r;
}
export function remove(kind, id) {
  const e = ENT[kind], d = S.del(e.col, id); if (!d) return;
  if (['project', 'goal', 'trip'].includes(kind)) go({ project: 'proyectos', goal: 'objetivos', trip: 'viajes' }[kind]);
  toast(`${cap(e.one)} ${e.art === 'la' ? 'eliminada' : 'eliminado'}`, 'Deshacer', () => S.put(e.col, id, d));
}
saver.save = save; saver.remove = remove;

export function complete(id) {
  const t = S.get('tasks', id), d = today(); if (!t) return;
  const back = { status: t.status, doneAt: t.doneAt || '', due: t.due || '', log: t.log || [], checklist: t.checklist || [] };
  if (t.status === 'done') { S.patch('tasks', id, { status: 'todo', doneAt: '' }); return; }
  if (t.repeat) {
    const n = nextDue(t.repeat, t.due, d); S.patch('tasks', id, { due: n, status: 'todo', log: [...(t.log || []), d].slice(-120), checklist: (t.checklist || []).map(x => ({ ...x, d: false })) });
    toast(`Hecho. Vuelve ${relDate(n)}`, 'Deshacer', () => S.patch('tasks', id, back));
  } else { S.patch('tasks', id, { status: 'done', doneAt: d }); toast('Tarea completada', 'Deshacer', () => S.patch('tasks', id, back)); }
  return t;
}
act.done = id => complete(id);
act.edit = x => { const i = x.indexOf('|'); openForm(x.slice(0, i), x.slice(i + 1)); };
/** data-x="tipo|{json de valores iniciales}" */
act.add = x => { const i = x.indexOf('|'), k = i < 0 ? x : x.slice(0, i); openForm(k, null, { ...base(k), ...(i < 0 ? {} : JSON.parse(x.slice(i + 1))) }); };
export const base = k => ({
  task: { prio: 0, status: 'todo', area: lens() === 'trabajo' ? 'trabajo' : '' }, event: { date: today(), type: lens() === 'trabajo' ? 'trabajo' : 'evento' }, goal: { level: 'mensual', status: 'activo', mode: 'hitos', area: lens() === 'trabajo' ? 'trabajo' : '' },
  project: { status: 'activo', area: lens() === 'trabajo' ? 'trabajo' : 'proyectos', prio: 0 }, routine: { place: 'casa', ex: [] }, session: { date: today(), kind: 'fuerza' }, daily: { ...(S.get('daily', today()) || {}), date: today() }, meal: { date: today(), time: stamp().time, type: typeAt(stamp().min), tags: [] }, workout: { date: today(), kind: 'carrera' },
  tx: { type: 'gasto', date: today() }, account: { kind: 'cuenta' }, sub: { every: 'monthly', warn: 3, auto: true }, home: { status: 'vista', legal: 'pendiente' }, trip: { kind: 'viaje' }, wish: { kind: 'destino' }, gift: { status: 'idea' }, order: { status: 'pedido', date: today() }, cert: { status: 'pendiente' }, win: { date: today() }, memory: { kind: 'hecho' }
}[k] || {});

/* ---------- Prioridades del día ---------- */
export const setTop = ids => { const d = today(), cur = S.get('daily', d); cur ? S.patch('daily', d, { top: ids }) : S.put('daily', d, { date: d, top: ids }); };
act.fix3 = () => { setTop(topThree(db(), today(), lens()).items.map(x => x.t.id)); toast('Prioridades fijadas para hoy'); };
act.unfix = () => setTop([]);

/* ---------- Registro de un cargo recurrente ---------- */
act.charge = id => {
  const s = S.get('subs', id); if (!s) return;
  const t = S.put('tx', null, { type: 'gasto', amount: s.amount, title: s.title, cat: s.cat || 'Suscripciones', date: s.next && s.next <= today() ? s.next : today(), fixed: true, sub: id });
  const old = s.next; S.patch('subs', id, { next: nextCharge(s, s.next || today()) });
  toast(`${s.title}: ${eur(s.amount)} anotado`, 'Deshacer', () => { S.del('tx', t.id); S.patch('subs', id, { next: old || '' }); });
};

/* ---------- Avisos ---------- */
act.snooze = x => {
  const [id, n] = x.split('|'), cur = S.get('meta', 'notices')?.list || [], t = today(), keep = cur.filter(k => k.until >= t && k.id !== id);
  S.put('meta', 'notices', { list: [...keep, { id, until: addDays(t, +n) }].slice(-200) });
  toast(+n > 300 ? 'Ocultado' : `Vuelve en ${n} días`, 'Deshacer', () => S.put('meta', 'notices', { list: cur }));
};

/* ---------- Filas compartidas ---------- */
export const taskRow = (t, why, mv) => {
  const d = today(), late = t.due && t.due < d && t.status !== 'done', sub = why?.length ? cap(why.join(' · ')) : [t.status === 'doing' && 'En progreso', t.status === 'blocked' && `Bloqueada${t.blocked ? ': ' + t.blocked : ''}`, t.due && cap(relDate(t.due, d)) + (t.time ? ` a las ${t.time}` : ''), t.repeat && 'se repite', t.dur && `${t.dur} min`, t.checklist?.length && `${t.checklist.filter(x => x.d).length} de ${t.checklist.length} pasos`].filter(Boolean).join(' · ');
  return h`<div class="task ${t.status === 'done' && 'done'}"><button class="tick ${t.status === 'done' && 'on'}" data-a="done" data-x="${t.id}" aria-label="${t.status === 'done' ? 'Reabrir' : 'Completar'} ${t.title}">${ico('check')}</button>
    <button class="row" data-a="edit" data-x="task|${t.id}"><span class="rt"><b>${t.title}</b>${sub && h`<small class="${late && !why && 'late'}">${sub}</small>`}</span>${t.area && dot(t.area)}</button>${mv && t.status !== 'done' && h`<button class="ib" data-a="tmv" data-x="${t.id}" aria-label="Cambiar de día ${t.title}">${ico('cal')}</button>`}</div>`;
};
export const head = (title, right, back = true) => h`<div class="top">${back && h`<button class="ib" data-a="back" aria-label="Volver">${ico('back')}</button>`}${title ? h`<h1>${title}</h1>` : h`<span class="sp"></span>`}${right}</div>`;
/** Cabecera de color de las secciones principales. */
export const fhero = (title, right, body, key = 'gastos', art, sky) => h`<header class="fh" data-f="${key}" style="${sky || ''}">${art || land(key, true)}${head(title, h`${right}${ibtn('grid', 'go', 'vida', 'Más')}`, false)}${body}</header>`;
/** Titular de cabecera: lo siguiente que toca, con su casilla si se puede dar por hecho. */
export const nextUp = ({ k, t, sub, a, x, tick, tx, art }) => h`<div class="hnx ${art && 'art'}">${tick && h`<button class="tick" data-a="${tick}" data-x="${tx}" aria-label="Hecho: ${t}">${ico('check')}</button>`}<button class="hnt" data-a="${a}" data-x="${x}"><small>${k}</small><strong>${t}</strong>${sub && h`<span>${sub}</span>`}</button>${art}</div>`;
export const say = (t, sub) => h`<div class="say">${t}</div>${sub && h`<p class="under">${sub}</p>`}`;
/** La ficha de algo borrado: titular y vuelta a su sección. */
export const lost = (title, key, label, to) => h`${fhero(title, '', say('Ya no existe'), key)}<div class="btns lead-btns">${btn(label, 'go', to, 'hot wide')}</div>`;
export const tabs = (cur, a, T) => h`<div class="tabs" role="tablist">${T.map(([k, n]) => h`<button data-a="${a}" data-x="${k}" aria-current="${cur === k}">${n}</button>`)}</div>`;
/** Recorrido de estados: los pasos en orden y, debajo, las salidas. `x` va delante del estado que se elige. */
export const steps = (M, out, cur, a, x) => { const K = Object.keys(M).filter(k => !out.includes(k)), at = K.indexOf(cur); return h`<div class="prog" role="radiogroup" aria-label="Estado">${K.map((k, i) => h`<button data-a="${a}" data-x="${x}|${k}" role="radio" aria-checked="${i === at}" class="${i < at && 'was'}"><i>${i < at || (i === at && i === K.length - 1) ? ico('check') : i + 1}</i><span>${M[k]}</span></button>`)}</div>${out.length > 0 && h`<div class="chips outs">${out.map(k => h`<button data-a="${a}" data-x="${x}|${k}" role="radio" aria-checked="${k === cur}">${M[k]}</button>`)}</div>`}`; };
export const ibtn = (icon, a, x, label) => h`<button class="ib" data-a="${a}" data-x="${x}" aria-label="${label}">${ico(icon)}</button>`;
export const sec = (title, body, b) => h`<section class="s"><header><h2>${title}</h2>${b}</header>${body}</section>`;
export const more = (label, a, x = '') => h`<button data-a="${a}" data-x="${x}">${label}</button>`;
export { row, stamp, ym, ask };

/* ---------- Plegables: recuerdan si estaban abiertos ---------- */
const opened = new Set();
export const fold = (t, body, icon) => h`<details class="fold" data-k="${t}" ${opened.has(t) ? 'open' : ''}><summary>${icon ? h`<span class="ft">${cico(icon)}${t}</span>` : t}${ico('next')}</summary><div>${body}</div></details>`;
addEventListener('toggle', e => { const k = e.target.dataset?.k; if (k) opened[e.target.open ? 'add' : 'delete'](k); }, true);
