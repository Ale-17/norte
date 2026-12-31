// Agenda, captura, tareas, objetivos, proyectos y el menú Más.
import { sportIco } from './sport.js';
import { dayChip } from './views-sky.js';
import { starts } from './starts.js';
import { logo, orIco, tile } from './brand.js';
import { h, ico, today, addDays, addMonths, diffDays, dow, weekStart, monthEnd, ym, stamp, longDate, shortDate, relDate, inDays, monthName, DAY1, toMin, toTime, eur, num, readNum, plural, cap, by, plain, esc, uid } from './util.js';
import { ENT, AREAS, LEVELS, PSTATUS, AUTO, EVTYPE } from './schema.js';
import * as CP from './copy.js';
import * as S from './store.js';
import { turns } from './gifts.js';
import * as Pt from './path.js';
import * as L from './logic.js';
import { QUICK, quickOf } from './views-week.js';
import { live as liveO } from './orders.js';
import { act, cico, $, $$, sheet, closeSheet, closeAll, toast, openForm, frow, empty, btn, dot, row, meter, lineChart, onHydrate, link, tag, ask, hydrate } from './ui.js';
import { db, st, lens, go, save, taskRow, head, fhero, ibtn, nextUp, say, sec, more, setTop, base, lost } from './core.js';
import { parse, guessArea } from './parse.js';
import { estimate, total, tagsOf, typeAt, moments, day as foodDay } from './food.js';
import { land } from './land.js';
import { tell } from './tell.js';
import { isAsk } from './find.js';
import './views-find.js';
import { foodPic } from './dish.js';
import * as G from './gcal.js';
import * as M from './mail.js';

export const V = {};
const joinS = a => a.filter(Boolean).join(' · ');

/* ================= Cabecera ================= */
const LENS = { todo: 'Todo', personal: 'Personal', trabajo: 'Trabajo' };
const lensBtn = () => h`<button class="ib" style="width:auto;padding:0 12px;border-radius:14px;font-weight:600;font-size:15px" data-a="lens" aria-label="Ámbito: ${LENS[lens()]}. Cambiar">${LENS[lens()]}</button>`;
act.lens = () => { const k = Object.keys(LENS), n = k[(k.indexOf(lens()) + 1) % 3]; S.setSettings({ lens: n }); toast(n === 'todo' ? 'Todo' : LENS[n]); };
const syncIco = () => { const m = S.sync.mode, p = S.pending(); return !(S.own && m === 'cloud') && (m === 'lost' || S.sync.late || (m === 'cloud' && p > 0)) && ibtn(m === 'lost' || S.sync.late ? 'off' : 'cloud', 'go', 'ajustes', p ? `${p} cambios por sincronizar` : 'Sin conexión con la nube'); };
export const tools = () => h`${syncIco()}${lensBtn()}${ibtn('spark', 'go', S.own ? 'ias' : 'asistente', S.own ? 'IA' : 'Asistente')}${ibtn('grid', 'go', 'vida', 'Más')}`;
/** En la app propia no hay nube: si pasa un mes sin copia, se recuerda. */
const copyDue = () => { if (CP.on()) return false; const D = S.all('tx').concat(S.all('meals'), S.all('tasks'), S.all('workouts')), first = Math.min(...D.map(d => d.createdAt || Infinity)), last = S.settings().bakAt ? Date.parse(S.settings().bakAt) : first; return D.length > 5 && Date.now() - last > 30 * 864e5; };
export const copyBar = () => S.own && S.sync.mode === 'cloud' && !S.sync.error && (CP.late() ? h`<button class="syncbar go" data-a="copia">${ico('shield')}La copia automática no sale</button>` : copyDue() && h`<button class="syncbar go" data-a="${CP.ready() ? 'copia' : 'backup'}">${ico('down')}Guardar copia de seguridad</button>`);
export const syncBar = quiet => S.sync.error ? h`<p class="syncbar" role="alert">${S.sync.error}</p>` : S.own && S.sync.mode === 'cloud' ? !quiet && copyBar() : S.sync.mode === 'local' ? h`<p class="syncbar">Los datos se guardan solo en este navegador.</p>` : S.sync.mode === 'lost' ? h`<p class="syncbar" role="alert">${S.own ? 'No puedo guardar bien en este móvil. Exporta una copia y vuelve a abrir Norte.' : 'Sin conexión. Los cambios se enviarán después.'}</p>` : S.sync.late && !S.ready() ? h`<p class="syncbar">Conectando. Puede que no esté al día.</p>` : '';

/** Aviso de Google. En la app propia, si solo falta renovar el permiso, es un botón. */
export const gbar = (w, code) => !w ? '' : S.own && code === 'needs_reauth' ? h`<button class="syncbar go" data-a="gauth"><i>${ico('loop')}</i><span>Google por actualizar</span><b>Actualizar</b></button>` : h`<p class="syncbar" role="status">${w}</p>`;

act.pick3 = () => {
  const D = db(), ref = today(), cur = new Set(S.get('daily', ref)?.top || L.topThree(D, ref, lens()).items.map(x => x.t.id)), R = L.rankTasks(D, ref, lens()).slice(0, 25);
  if (!R.length) return toast('No hay tareas pendientes entre las que elegir');
  const el = sheet('Elige hasta tres', h`<div class="rows">${R.map(x => h`<div class="task"><button class="tick ${cur.has(x.t.id) && 'on'}" data-a="p3" data-x="${x.t.id}" aria-pressed="${cur.has(x.t.id)}" aria-label="${x.t.title}">${ico('check')}</button><button class="row" data-a="p3" data-x="${x.t.id}"><span class="rt"><b>${x.t.title}</b>${x.why.length > 0 && h`<small>${cap(x.why.join(' · '))}</small>`}</span></button></div>`)}</div>`, { sec: 'tareas', foot: btn('Fijar prioridades', 'p3save', '', 'wide') });
  act.p3 = id => { if (cur.has(id)) cur.delete(id); else if (cur.size >= 3) return toast('Tres es el máximo: quita una antes'); else cur.add(id); $$('.tick', el).forEach(b => { b.classList.toggle('on', cur.has(b.dataset.x)); b.setAttribute('aria-pressed', cur.has(b.dataset.x)); }); };
  act.p3save = () => { setTop([...cur]); closeSheet(true); };
};
act.energy = n => { const d = today(); save('daily', d, { date: d, energy: +n }, true); toast('Energía anotada'); };
act.sesmove = id => { const s = S.get('sessions', id), old = s.date; S.patch('sessions', id, { date: addDays(old, 1) }); toast('Sesión movida a mañana', 'Deshacer', () => S.patch('sessions', id, { date: old })); };
const NI = { sub: 'loop', pre: 'loop', can: 'loop', bud: 'money', near: 'money', ord: 'box', eta: 'box', gif: 'gift', doc: 'plane', pak: 'plane', wait: 'timer', cex: 'work', exa: 'work', rep: 'work', prj: 'folder', nxt: 'folder', imp: 'check', gol: 'target' };
export const noticeRow = n => h`<div class="task nt s${n.sev}" style="margin-left:0"><button class="row" data-a="${n.act ? n.act : 'go'}" data-x="${n.act ? n.arg : n.go}">${orIco(['sub', 'pre', 'can', 'ord', 'eta'].includes(n.id.split('-')[0]) && n.text, cico(NI[n.id.split('-')[0]] || 'bell'))}<span class="rt"><b>${n.text}</b></span>${n.label && h`<span class="rr"><strong>${n.label}</strong></span>`}</button>${ibtn('x', 'snoozeask', n.id, 'Posponer o descartar')}</div>`;
act.snoozeask = id => sheet('Este aviso', h`<div class="rows">${[['3', 'Recordar en 3 días'], ['14', 'Recordar en 2 semanas'], ['3650', 'No volver a mostrarlo']].map(([n, t]) => h`<button class="row" data-a="snz" data-x="${id}|${n}"><span class="rt"><b>${t}</b></span></button>`)}</div>`);
act.snz = x => { closeSheet(true); act.snooze(x); };
export function attention(D, ref, s, ln) {
  const q = stamp().time, quiet = s.quietFrom > s.quietTo ? q >= s.quietFrom || q < s.quietTo : q >= s.quietFrom && q < s.quietTo, N = L.notices(D, ref, s, ln).filter(n => !quiet || n.sev === 3), late = L.rankTasks(D, ref, ln).filter(r => r.t.due && r.t.due < ref).length;
  if (!N.length && !late) return '';
  return sec('Pendiente de ti', h`<div class="rows">${late > 0 && row({ a: 'replan', icon: 'list', col: 1, title: plural(late, 'tarea atrasada', 'tareas atrasadas'), right: h`<strong>Replanificar</strong>` })}${N.slice(0, 3).map(noticeRow)}</div>`, N.length > 3 ? more(`Ver ${N.length}`, 'go', 'avisos') : '');
}
act.replan = () => {
  const P = L.replan(db(), today(), lens()); if (!P.length) return toast('No hay tareas atrasadas');
  sheet('Propuesta de reparto', h`<div class="rows">${P.map(p => h`<div class="row"><span class="rt"><b>${p.title}</b><small>Venció ${relDate(p.from)}</small></span><span class="rr"><strong>${cap(relDate(p.to))}</strong></span></div>`)}</div>`, { sec: 'tareas', foot: h`${btn('Dejar como está', 'close', '', 'ghost')}${btn('Aplicar reparto', 'doreplan', '', 'wide')}` });
  act.doreplan = () => { P.forEach(p => S.patch('tasks', p.id, { due: p.to })); closeSheet(true); toast(`${plural(P.length, 'tarea movida', 'tareas movidas')}`, 'Deshacer', () => P.forEach(p => S.patch('tasks', p.id, { due: p.from }))); };
};
/** Accesos directos con lo que está pendiente en cada sitio. */
export function hub(D, ref, s, ln) {
  const T = D.tasks.filter(t => t.status !== 'done' && L.inLens(ln)(t)), n = { agenda: L.agenda(D, ref, ref, ln).filter(x => ['event', 'gcal', 'trip', 'cert'].includes(x.type)).length, tareas: T.filter(t => t.due && t.due <= ref).length || 0, correo: M.conf().on ? M.attention().filter(L.inLens(ln)).length : 0, avisos: L.notices(D, ref, s, ln).length, suscripciones: D.subs.filter(x => !x.off && x.next && x.next >= ref && x.next <= addDays(ref, 7)).length };
  const K = (s.favs?.length ? s.favs : ['agenda', 'tareas', 'correo', 'suscripciones', 'objetivos', 'proyectos', 'ocio', 'viajes', 'avisos', 'planes', 'personas', 'carrera', 'revisiones'].filter(k => !s.hidden.includes(k))).filter(k => MODS[k] && !(ln === 'trabajo' && ['suscripciones', 'viajes', 'planes', 'ocio', 'personas'].includes(k)) && !(ln === 'personal' && k === 'carrera')).slice(0, 7);
  return h`<nav class="hub" aria-label="Accesos">${K.map(k => h`<button data-a="go" data-x="${k}" aria-label="${MODS[k][0]}${n[k] ? `, ${n[k]}` : ''}" data-f="${TINT[k] || k}"><span>${ico(MODS[k][1])}${n[k] > 0 && h`<em>${n[k]}</em>`}</span>${MODS[k][2] || MODS[k][0]}</button>`)}<button data-a="search" data-f="ajustes"><span>${ico('search')}</span>Buscar</button></nav>`;
}
export function soon(D, ref, ln) {
  const U = L.upcoming(D, ref, ln).slice(0, 6); if (!U.length) return '';
  const look = x => ({ trip: 'viaje', cert: 'carrera', goal: 'metas' })[x.type] || (x.type === 'event' && { cumple: 'personas', competicion: 'entrenos' }[D.events.find(e => e.id === x.id)?.type]) || 'agenda';
  return sec('Próximamente', h`<div class="hs sn">${U.map(x => { const n = diffDays(ref, x.date); const k = look(x); return h`<button data-a="open" data-x="${x.type}|${x.id}" data-f="${k}">${land(k)}<span><strong>${n}</strong><small>${n === 1 ? 'día' : 'días'}</small></span><b>${x.title}</b><small>${shortDate(x.date).replace(/ \d{4}$/, '')}${x.time && `, ${x.time}`}</small></button>`; })}</div>`, more('Agenda', 'go', 'agenda'));
}
export function push(D, ref, ln) {
  const G = D.goals.filter(g => g.status === 'activo' && L.inLens(ln)(g)).map(g => ({ g, hl: L.goalHealth(g, D, ref) })).filter(x => x.hl.state !== 'listo').sort((a, b) => (b.hl.state !== 'bien') - (a.hl.state !== 'bien') || b.hl.idle - a.hl.idle)[0];
  if (!G) return '';
  const t = L.rankTasks(D, ref, ln).find(r => r.t.goal === G.g.id)?.t, m = (G.g.milestones || []).find(x => !x.d), p = L.goalProgress(G.g, D, ref);
  return sec('Para avanzar hoy', h`<button class="goal" data-a="go" data-x="objetivo-${G.g.id}"><span><b>${G.g.title}</b><span class="st ${G.hl.state}">${p.p == null ? L.HEALTH[G.hl.state] : Math.round(p.p * 100) + ' %'}</span></span>${p.p != null && meter(p.p, G.hl.state)}<small>${t ? `Siguiente acción: ${t.title}` : m ? `Siguiente hito: ${m.t}` : 'Sin acciones'}</small></button>${!t && btn('Añadir una acción', 'add', 'task|' + JSON.stringify({ goal: G.g.id, area: G.g.area || '', title: m?.t || '' }), 'sm soft', 'plus')}`);
}
/* ================= Captura rápida ================= */
const KIND = { inbox: 'Bandeja', task: 'Tarea', event: 'Evento', comida: 'Comida', entreno: 'Entreno', gasto: 'Gasto', sub: 'Suscripción', cuerpo: 'Cuerpo', idea: 'Idea' };
let cap0 = { text: '', kind: null, ks: {}, off: new Set(), P: [] };
export const captureState = () => cap0.open ? { text: cap0.text, kind: cap0.kind } : null;
act.capture = x => {
  cap0 = { text: typeof x === 'string' ? x : '', kind: null, open: true, ks: {}, off: new Set(), sel: -1, P: [], old: new Set() };
  const el = sheet('Apuntar', h`<div class="capt"><textarea id="cap" rows="3" placeholder="30 en gasolina, corrí 5 km y mañana llamar al fisio" aria-label="Qué tienes en mente"></textarea><div class="capl" id="capl"></div><div class="hint" id="caph"></div></div>
    <div class="quick">${[...new Set([...quickOf(st()).filter(k => k !== 'ver'), 'vernew', 'cuaderno', 'nota', 'tarea', 'evento', 'pedido', 'gasto', 'comida', 'entreno'])].slice(0, 9).map(k => QUICK[k]).map(([a, k, i, t, f]) => h`<button data-a="capgo" data-x="${a}:${k}" data-f="${f}"><i>${ico(i)}</i>${t}</button>`)}<button class="ed" data-a="capgo" data-x="accesos:">${ico('edit')}Cambiar accesos</button></div>`,
    { sec: false, focus: '#cap', foot: h`<button class="ib" id="mic" data-a="mic" aria-label="Dictar" hidden>${ico('mic')}</button>${btn('Guardar', 'capsave', '', 'hot wide')}`, onClose: () => { cap0.open = false; stopMic(); if (cap0.text.trim()) { const t = cap0.text; toast('Texto sin guardar', 'Recuperar', () => act.capture(t)); } } });
  $('#cap', el).value = cap0.text; $('#cap', el).oninput = e => { cap0.text = e.target.value; capDraw(); };
  $('#cap', el).onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) act.capsave(); };
  capDraw(); initMic();
};
const auto = r => !r.sure || ['ingreso', 'aporte'].includes(r.kind) ? 'inbox' : r.kind, keyOf = p => `${p.t}|${p.r.kind}|${p.r.title}`;
const kindOf = p => cap0.P.length === 1 && cap0.kind || cap0.ks[keyOf(p)] || auto(p.r), isOn = p => cap0.P.length === 1 || !cap0.off.has(keyOf(p));
const CICO = { inbox: 'inbox', task: 'check', event: 'cal', entreno: 'gym', cuerpo: 'moon', idea: 'star' };
const capPic = (r, k) => k === 'comida' ? foodPic(r.title) : k === 'gasto' || k === 'sub' ? logo(r.title, 'lg', r.cat) : h`<span class="ric cic" data-f="${{ inbox: 'ajustes', task: 'tareas', event: 'agenda', entreno: 'entrenos', cuerpo: 'dia', idea: 'proyectos' }[k]}">${ico(k === 'cuerpo' && r.log?.weight ? 'gauge' : CICO[k])}</span>`;
/** Lo importante a la derecha y el resto debajo del nombre. */
function capSay(r, k) {
  const day1 = r.due && (r.due !== today() || k === 'event' || k === 'task') && cap(relDate(r.due)), e = k === 'comida' && estimate(r.title), kc = e && e.items.length && !e.unknown.length && total(e.items).kcal;
  const v = k === 'gasto' || k === 'sub' ? r.amount != null ? eur(r.amount) : '' : k === 'comida' ? kc ? `${num(kc, 0)} kcal` : '' : k === 'entreno' ? r.km ? `${num(r.km)} km` : r.min ? `${r.min} min` : '' : k === 'cuerpo' ? r.log?.weight ? `${num(r.log.weight)} kg` : r.log?.sleep ? `${Math.floor(r.log.sleep)} h${r.log.sleep % 1 ? ` ${Math.round(r.log.sleep % 1 * 60)} min` : ''}` : '' : k === 'event' || k === 'task' ? r.time : '';
  return { v, est: !!kc, sub: joinS([k === 'comida' ? { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', snack: 'Snack' }[r.meal || typeAt(stamp().min)] : KIND[k], day1, k === 'gasto' && r.cat, k === 'entreno' && r.km && r.min && `${r.min}\u00a0min`, k === 'sub' && r.every && ({ yearly: 'Al año', quarterly: 'Al trimestre', semiannual: 'Al semestre' }[r.every] || 'Al mes'), k === 'task' && r.dur && `${r.dur} min`, k === 'task' && r.prio && (r.prio === 3 ? 'Crítica' : 'Alta'), ['task', 'event'].includes(k) && r.repeat && 'Se repite']) };
}
function capDraw() {
  const P = cap0.P = tell(cap0.text, today()), one = P.length === 1, n = P.filter(isOn).length, seen = new Set(); if (cap0.sel >= P.length) cap0.sel = -1;
  $('#capl').innerHTML = String(h`${P.map((p, i) => { const k = kindOf(p), s = capSay(p.r, k), on = isOn(p), id = i + k, open = one || cap0.sel === i; seen.add(id); return h`<div class="tli ${!on && 'off'} ${!cap0.old.has(id) && 'nw'}"><button class="tlc" data-a="capsel" data-x="${i}" aria-expanded="${open}" ${one ? 'tabindex=-1' : ''}>${capPic(p.r, k)}<span><b>${k === 'inbox' ? cap(p.t) : p.r.title}</b><small>${s.sub}${s.est && h` ${tag('est')}`}</small></span>${s.v && h`<strong>${s.v}</strong>`}</button>${!one && h`<button class="tick ${on && 'on'}" data-a="capoff" data-x="${i}" aria-pressed="${on}" aria-label="Guardar ${p.r.title}">${ico('check')}</button>`}</div>${open && h`<div class="chips tlk" role="radiogroup" aria-label="Guardar como">${Object.entries(KIND).map(([a, b]) => h`<button role="radio" aria-checked="${a === k}" data-a="capkind" data-x="${i}|${a}">${b}</button>`)}</div>`}`; })}`);
  cap0.old = seen; $('.quick').hidden = P.length > 0;
  $('#caph').innerHTML = String(moments(cap0.text) > 1 && P.some(p => kindOf(p) === 'comida') ? h`<button data-a="capday">${ico('spark')}Calcular como comida del día</button>` : isAsk(cap0.text) ? h`<button data-a="capask">${ico('search')}Buscar la respuesta</button>` : '');
  const g = $('.sheet [data-a=capsave]'); if (g) { g.textContent = P.length > 1 ? n ? `Guardar ${n}` : 'Nada marcado' : 'Guardar'; g.disabled = P.length > 1 && !n; }
}
act.capsel = i => { if (cap0.P.length < 2) return; cap0.sel = cap0.sel === +i ? -1 : +i; capDraw(); };
act.capoff = i => { const k = keyOf(cap0.P[i]); cap0.off.has(k) ? cap0.off.delete(k) : cap0.off.add(k); navigator.vibrate?.(8); capDraw(); };
act.capask = () => { const t = cap0.text; cap0.text = ''; cap0.open = false; stopMic(); closeAll(); act.search(t); };
act.capday = () => { const t = cap0.text; cap0.text = ''; cap0.open = false; stopMic(); closeAll(); act.fullday('', t); };
act.capkind = x => { const [i, k] = x.split('|'), p = cap0.P[i]; if (cap0.P.length === 1) cap0.kind = k; else { cap0.ks[keyOf(p)] = k; cap0.off.delete(keyOf(p)); cap0.sel = -1; } capDraw(); };
act.capgo = x => { const [a, k] = x.split(':'); cap0.text = ''; closeAll(); cap0.open = false; stopMic(); act[a](k); };
const past = r => r.due && r.due < today() ? r.due : today();
export function capture(text, kind, r = parse(text, today())) {
  let k = kind || auto(r);
  if (k === 'gasto' && r.amount == null) return { need: 'tx', gasto: { title: r.title, cat: r.cat || '' } };
  if (k === 'cuerpo') { if (!r.log) return { need: 'daily', v: base('daily') }; const d = past(r), old = S.get('daily', d); S.patch('daily', d, { date: d, ...r.log }); return { undo: () => old ? S.put('daily', d, { ...old }) : S.del('daily', d), msg: d !== today() ? `Anotado en ${shortDate(d)}` : r.log.weight ? `Peso de hoy: ${num(r.log.weight)} kg` : `Sueño de hoy: ${num(r.log.sleep)} h` }; }
  if (k === 'sub') return { need: 'sub', v: { ...base('sub'), title: r.title, ...(r.amount != null ? { amount: r.amount } : {}), ...(r.every ? { every: r.every } : {}), ...(r.cat ? { cat: r.cat } : {}) } };
  if (k === 'event' && !r.due) return { need: 'event', v: { ...base('event'), title: r.title, date: '', time: r.time } };
  if (k === 'inbox') return { col: 'inbox', doc: S.put('inbox', null, { text: text.trim() }), msg: 'Guardado en la bandeja' };
  if (k === 'comida') { const e = estimate(r.title), t = total(e.items), ok = e.items.length > 0 && !e.unknown.length, type = r.meal || typeAt(stamp().min); return { col: 'meals', kind: 'meal', doc: save('meal', null, { title: r.title, type, date: past(r), time: past(r) === today() ? stamp().time : '', ...(ok ? { ...t, items: e.items } : {}), tags: tagsOf(e.items), src: 'estimado' }, true), msg: ok ? `${num(t.kcal, 0)} kcal aprox.` : 'Comida anotada, sin calorías' }; }
  if (k === 'entreno') return { col: 'workouts', kind: 'workout', doc: save('workout', null, { title: r.title, kind: r.wkind || 'otro', date: past(r), min: r.min ?? r.dur ?? null, km: r.km ?? null }, true), msg: 'Entreno anotado' };
  if (k === 'idea') return { col: 'projects', kind: 'project', doc: save('project', null, { title: r.title, status: 'idea', area: r.area === 'trabajo' ? 'trabajo' : 'proyectos' }, true), msg: 'Idea guardada en Proyectos' };
  if (k === 'gasto') return { col: 'tx', kind: 'tx', doc: save('tx', null, { type: 'gasto', amount: r.amount, title: r.title, cat: r.cat || '', date: r.due && r.due <= today() ? r.due : today() }, true), msg: `${eur(r.amount)} anotados` };
  if (k === 'event') return { col: 'events', kind: 'event', doc: save('event', null, { title: r.title, date: r.due, time: r.time, endTime: r.endTime || (r.time && r.dur && toMin(r.time) + r.dur < 1440 ? toTime(toMin(r.time) + r.dur) : ''), type: r.type || (lens() === 'trabajo' || r.area === 'trabajo' ? 'trabajo' : 'evento'), repeat: r.repeat }, true), msg: `Evento para ${relDate(r.due)}` };
  return { col: 'tasks', kind: 'task', doc: save('task', null, { title: r.title, due: r.due || (r.time ? today() : ''), time: r.time, dur: r.dur, prio: r.prio, repeat: r.repeat, area: lens() === 'trabajo' ? 'trabajo' : r.area, notes: r.amount != null ? `Importe mencionado: ${eur(r.amount)}` : '' }, true), msg: r.due ? `Tarea para ${relDate(r.due)}` : 'Tarea guardada' };
}
act.capsave = () => {
  if (!cap0.P.length) return $('#cap').focus();
  const L1 = cap0.P.filter(isOn).map(p => [p, kindOf(p)]), many = L1.length > 1; if (!L1.length) return;
  let need = null; const out = [];
  for (const [p, k] of L1) { const r = capture(p.t, k, p.r); if (!r.need) out.push(r); else if (!need) need = r; else out.push(capture(p.t, 'inbox', p.r)); }   // un solo formulario; el resto espera en la bandeja
  cap0.text = ''; cap0.open = false; stopMic(); closeSheet(true); navigator.vibrate?.(12);
  if (need?.gasto) return act.gasto(JSON.stringify(need.gasto)); if (need) return openForm(need.need, null, need.v);
  const undo = () => [...out].reverse().forEach(r => r.undo ? r.undo() : S.del(r.col, r.doc.id));
  if (!many && out[0].kind) toast(out[0].msg, 'Editar', () => openForm(out[0].kind, out[0].doc.id)); else toast(many ? `${out.length} cosas apuntadas` : out[0].msg, 'Deshacer', undo);
};
/* Dictado: solo se muestra donde la plataforma lo ofrece. En Android siempre sirve el micrófono del teclado. */
let mic = null, micOn = false, micBase = '';
async function initMic() {
  const d = mic || (mic = await window.claude?.use?.('dictation').catch(() => null)); if (!d) return;
  const b = $('#mic'); if (b) b.hidden = false; if (d.__n) return; micSetup(d);
}
let wired = false;
function micSetup(d) {
  if (wired) return; wired = true;
  const put = t => { cap0.text = (micBase + ' ' + t).trim(); const e = $('#cap'); if (e) { e.value = cap0.text; capDraw(); } };
  d.onPartial(({ text }) => put(text)); d.onFinal(({ text }) => { put(text); micBase = cap0.text; });
  d.onState(({ state }) => { micOn = state === 'listening'; $('#mic')?.classList.toggle('listening', micOn); });
}
act.mic = () => { if (!mic) return; if (micOn) return mic.stop(); micBase = cap0.text; mic.start().catch(e => { if (e?.code === 'not_granted') $('#mic').hidden = true; toast('No se pudo usar el micrófono. Prueba con el del teclado.'); }); };
const stopMic = () => { if (micOn) mic?.stop(); };

/* ---------- Bandeja ---------- */
V.bandeja = () => {
  const I = S.all('inbox').sort(by(x => x.createdAt, -1)), T = [['task', 'check', 'Tarea'], ['event', 'cal', 'Evento'], ['project', 'bulb', 'Idea']];
  return h`${fhero('Bandeja', ibtn('plus', 'capture', '', 'Apuntar'), say(I.length ? `${I.length} por ordenar` : 'Todo ordenado'), 'tareas')}
    ${!I.length ? h`<div class="btns lead-btns">${btn('Apuntar algo', 'capture', '', 'hot wide', 'plus')}</div>` : h`${!S.own && h`<div class="btns">${btn('Clasificar con Claude', 'aiinbox', '', 'sm soft', 'spark')}</div>`}<div class="hcards">${I.map(x => { const g = x.guess, area = g?.area || guessArea(x.text), k = g?.kind === 'idea' ? 'project' : g?.kind; return h`<article class="note1"><div><p>${x.text}</p>${ibtn('trash', 'inboxdel', x.id, 'Eliminar nota')}</div><small>${joinS([cap(relDate(stamp(x.createdAt).date)), area && AREAS[area], g?.next])}</small><div class="sort">${T.map(([t, i, n]) => h`<button data-a="sort" data-x="${x.id}|${t}" class="${k === t && 'on'}">${ico(i)}${n}</button>`)}<button data-a="inboxas" data-x="${x.id}">${ico('dots')}Otra cosa</button></div></article>`; })}</div>`}`;
};
act.sort = x => {
  const [id, k] = x.split('|'), it = S.get('inbox', id), r = parse(it.text, today()), area = it.guess?.area || r.area, v = { ...base(k), title: r.title, area: k === 'project' ? (area === 'trabajo' ? 'trabajo' : 'proyectos') : area };
  if (k === 'task') Object.assign(v, { due: r.due, time: r.time, dur: r.dur, prio: r.prio }); if (k === 'event') Object.assign(v, { date: r.due || '', time: r.time }); if (k === 'project') v.status = 'idea';
  openForm(k, null, v, { onSave: (kind, i, val) => { save(kind, i, val); S.del('inbox', id); } });
};
act.inboxdel = id => { const d = S.del('inbox', id); toast('Nota eliminada', 'Deshacer', () => S.put('inbox', id, d)); };

/* ================= Tareas ================= */
let tf = { v: 'ahora', area: '', q: '', day: '', to: '' };
const PRE = ref => { const d = new Date(ref + 'T12:00:00Z').getUTCDay(); return [['Hoy', ref], ['Mañana', addDays(ref, 1)], ...(d > 0 && d < 5 ? [['Sábado', addDays(ref, 6 - d)]] : []), ...(d === 0 ? [] : [['Lunes', addDays(ref, 8 - d)]])]; };
act.tday = d => { tf.day = tf.day === d ? '' : d; rerender(); };
act.tpre = d => { tf.to = tf.to === d ? '' : d; const i = $('#tqi'), v = i?.value; rerender(); $$('[data-a=tpre]').forEach(b => b.setAttribute('aria-checked', b.dataset.x === tf.to)); if (v) $('#tqi').value = v; $('#tqi')?.focus({ preventScroll: true }); };
act.tmv = id => {
  const t = S.get('tasks', id), ref = today(); sheet(t.title, h`<div class="tmg">${PRE(ref).map(([n, d]) => h`<button data-a="tto" data-x="${d}" class="${t.due === d && 'on'}"><b>${n}</b><small>${shortDate(d)}</small></button>`)}<button data-a="tto" data-x="" class="${!t.due && 'on'}"><b>Sin fecha</b><small>Cuando pueda</small></button></div>`, { cls: 'small', sec: 'tareas', foot: btn('Otra fecha', 'edit', `task|${id}`, 'soft wide', 'edit') });
  act.tto = d => { closeSheet(true); if ((t.due || '') === d) return; S.patch('tasks', id, { due: d }); toast(d ? `Pasa a ${relDate(d)}` : 'Sin fecha', 'Deshacer', () => S.patch('tasks', id, { due: t.due || '' })); };
};
const hmin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
V.tareas = () => {
  const D = db(), ref = today(), wk = addDays(ref, 7), ok = t => L.inLens(lens())(t) && (!tf.area || t.area === tf.area), all = D.tasks.filter(ok), open = all.filter(t => t.status !== 'done'), rank = L.rankTasks({ ...D, tasks: all }, ref, 'todo');
  const now = rank.filter(r => !r.t.due || r.t.due <= wk), views = { ahora: ['Ahora', now], proximas: ['Luego', open.filter(t => t.due > wk).sort(by(t => t.due)).map(t => ({ t }))], bloqueadas: ['Paradas', open.filter(t => t.status === 'blocked').map(t => ({ t }))], hechas: ['Hechas', all.filter(t => t.status === 'done').sort(by(t => t.doneAt, -1)).slice(0, 80).map(t => ({ t }))] };
  const cur = views[tf.v][1], areas = [...new Set(D.tasks.filter(t => t.status !== 'done').map(t => t.area).filter(Boolean))], box = S.all('inbox').length;
  const late = now.filter(r => r.t.due && r.t.due < ref), hoy = now.filter(r => r.t.due === ref), day = [...late, ...hoy], min = day.reduce((a, r) => a + (r.t.dur || 0), 0), did = all.filter(t => t.doneAt === ref).length, up1 = (day[0] || now[0])?.t;
  const grp = (t, l, b) => l.length > 0 && sec(t, h`<div class="rows">${l.map(r => taskRow(r.t, tf.v === 'ahora' ? r.why.filter(w => !/^hoy$/i.test(w)) : null, 1))}</div>`, b), W = [...Array(7)].map((_, i) => { const d = addDays(ref, i); return { d, n: open.filter(t => t.due === d || (!i && t.due && t.due < ref)).length }; }), one = tf.v === 'ahora' && W.some(w => w.d === tf.day) ? tf.day : '', tot = did + day.length;
  return h`${fhero('Tareas', h`${ibtn('timer', 'go', 'foco', 'Sesión de concentración')}`, h`<div class="tabs">${Object.entries(views).map(([k, [n, l]]) => h`<button data-a="tv" data-x="${k}" aria-current="${tf.v === k}">${n}${k !== 'hechas' && k !== 'ahora' && l.length > 0 && ` ${l.length}`}</button>`)}</div>${tf.v === 'ahora' ? h`${up1 ? nextUp({ k: up1.due && up1.due < ref ? 'Atrasada' : up1.due === ref ? up1.time ? `Hoy, ${up1.time}` : 'Ahora' : up1.due ? cap(relDate(up1.due)) : 'Cuando puedas', t: up1.title, a: 'edit', x: 'task|' + up1.id, tick: 'done', tx: up1.id }) : h`<div class="say">${did ? 'Todo hecho' : 'Nada pendiente'}</div>`}<p class="under">${joinS([day.length ? `${day.length} para hoy` : now.length > 0 && plural(now.length, 'pendiente', 'pendientes'), late.length && plural(late.length, 'atrasada', 'atrasadas'), min > 0 && hmin(min), did > 0 && plural(did, 'hecha', 'hechas')])}</p>` : h`<div class="say">${cur.length ? { proximas: `${cur.length} más adelante`, bloqueadas: plural(cur.length, 'parada', 'paradas'), hechas: plural(cur.length, 'hecha', 'hechas') }[tf.v] : { proximas: 'Nada a la vista', bloqueadas: 'Nada parado', hechas: 'Aún sin hechas' }[tf.v]}</div>`}${tf.v === 'ahora' && h`${tot > 0 && h`<span class="tdb" role="img" aria-label="${did} de ${tot} hechas hoy"><u style="width:${(did / tot * 100).toFixed(0)}%"></u></span>`}<div class="tds">${W.map(w => h`<button data-a="tday" data-x="${w.d}" aria-pressed="${one === w.d}" aria-label="${longDate(w.d)}, ${plural(w.n, 'tarea', 'tareas')}"><small>${'DLMXJVS'[new Date(w.d + 'T12:00:00Z').getUTCDay()]}</small><b>${+w.d.slice(8)}</b><i class="${w.n > 0 && 'on'}">${w.n || ''}</i></button>`)}</div>`}`, 'tareas')}
    ${tf.v === 'ahora' && h`<form id="tq" class="qadd"><input id="tqi" aria-label="Nueva tarea" placeholder="Llamar mañana a las 10" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Añadir tarea">${ico('plus')}</button></form><div class="chips tpr" role="radiogroup" aria-label="Para cuándo">${PRE(ref).map(([n, d]) => h`<button data-a="tpre" data-x="${d}" role="radio" aria-checked="${tf.to === d}">${n}</button>`)}</div>`}
    ${(areas.length > 1 || (box > 0 && tf.v === 'ahora')) && h`<div class="tabs thin">${box > 0 && tf.v === 'ahora' && h`<button data-a="go" data-x="bandeja" class="inb">${ico('list')}Bandeja ${box}</button>`}${areas.length > 1 && areas.map(a => h`<button data-a="ta" data-x="${a}" aria-current="${tf.area === a}">${dot(a)}${AREAS[a]}</button>`)}</div>`}
    ${one ? grp(cap(relDate(one)), [...(one === ref ? late : []), ...now.filter(r => r.t.due === one)]) || h`<p class="mute" style="margin-top:20px">Nada para ${relDate(one)}</p>` : tf.v === 'ahora' ? h`${grp('Atrasadas', late, more('Reprogramar', 'replan'))}${grp('Hoy', hoy)}${grp('Esta semana', now.filter(r => r.t.due > ref))}${grp('Sin fecha', now.filter(r => !r.t.due))}` : cur.length > 0 && h`<div class="rows" style="margin-top:12px">${cur.map(r => taskRow(r.t, null, 1))}</div>`}
    ${!D.tasks.length && tf.v === 'ahora' ? starts('tareas') : ''}`;
};
document.addEventListener('submit', e => {
  if (e.target.id !== 'tq') return; e.preventDefault(); const i = $('#tqi'), v = i.value.trim(); if (!v) return i.focus();
  const r = parse(v, today()), d = S.put('tasks', null, { ...base('task'), title: r.title || v, due: r.due || tf.to, time: r.time || '', dur: r.dur, prio: r.prio || 0, repeat: r.repeat || '', area: r.area || tf.area || base('task').area });
  i.value = ''; i.blur(); rerender(); $('#tqi')?.focus({ preventScroll: true }); toast(d.due ? `Anotada, ${relDate(d.due)}` : 'Anotada', 'Deshacer', () => S.del('tasks', d.id));
});
act.tv = k => { tf.v = k; rerender(); }; act.ta = k => { tf.area = tf.area === k ? '' : k; rerender(); };
export const rerender = () => document.dispatchEvent(new Event('rerender'));

/* ---------- Concentración ---------- */
let foco = S.ls.get('foco') || null, ft;
V.foco = () => {
  clearInterval(ft);
  if (foco) {
    ft = setInterval(tickFoco, 500); const t = foco.task && S.get('tasks', foco.task), C = 2 * Math.PI * 88;
    return h`${fhero('Concentración', '', h`<div class="fring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle id="fring" class="v" cx="100" cy="100" r="88" transform="rotate(-90 100 100)" stroke-dasharray="${(focoP() * C).toFixed(1)} ${C.toFixed(1)}"/></svg><div class="clock" id="clock" role="timer">${left()}</div></div><h2 class="ftask">${t ? t.title : foco.cert && S.get('certs', foco.cert)?.title || ''}</h2>`, 'tareas')}
      <div class="btns lead-btns">${t && btn('Hecha', 'focodone', '', 'hot', 'check')}${btn('5 min', 'focoplus', '', 'soft', 'plus')}${btn('Terminar', 'focostop', '', 'soft', 'x')}</div>
      ${t?.checklist?.length > 0 && sec('Pasos', h`<div class="rows">${t.checklist.map((x, i) => h`<div class="task ${x.d && 'done'}"><button class="tick ${x.d && 'on'}" data-a="chk" data-x="tasks|${t.id}|checklist|${i}" aria-label="${x.t}">${ico('check')}</button><span class="rt"><b>${x.t}</b></span></div>`)}</div>`)}`;
  }
  const F = L.fits(db(), today(), fm, lens()).slice(0, 10);
  return h`${fhero('Concentración', '', h`<div class="fring pick"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="v" cx="100" cy="100" r="88" transform="rotate(-90 100 100)" stroke-dasharray="${(fm / 90 * 553).toFixed(1)} 553"/></svg><div class="clock"><span>${fm}<small>min</small></span></div></div>${fday() > 0 && h`<p class="under fdy">Hoy llevas ${hmin(fday())}</p>`}<div class="fmin" role="radiogroup" aria-label="Duración">${[15, 25, 30, 50, 90].map(n => h`<button data-a="focomin" data-x="${n}" role="radio" aria-checked="${fm === n}">${n}</button>`)}</div>`, 'tareas')}
    <div class="btns lead-btns">${btn('Empezar', 'focostart', '', 'hot wide', 'timer')}</div>
    ${F.length > 0 && sec('Con una tarea', h`<div class="rows">${F.map(r => row({ a: 'focostart', x: r.t.id, icon: 'timer', title: r.t.title, sub: cap(r.why.join(' · ')), right: r.t.dur ? `${r.t.dur} min` : '' }))}</div>`)}`;
};
const focoP = () => Math.max(0, Math.min(1, (foco.end - Date.now()) / ((foco.len || 30) * 6e4)));
let fm = 30; const left = () => { const s = Math.max(0, Math.round((foco.end - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const tickFoco = () => { const c = $('#clock'); if (!c || !foco) return clearInterval(ft); c.textContent = left(); $('#fring')?.setAttribute('stroke-dasharray', `${(focoP() * 553).toFixed(1)} 553`); if (Date.now() >= foco.end) { clearInterval(ft); c.textContent = 'Tiempo'; navigator.vibrate?.([200, 100, 200]); } };
act.focomin = n => { fm = +n; rerender(); };
const fday = () => S.get('daily', today())?.foco || 0;
/** Al parar se suman los minutos hechos al día y, si era de una preparación, a su estudio. */
const fclose = () => { const min = Math.round(Math.min(foco.len || 30, (foco.len || 30) - (foco.end - Date.now()) / 6e4)), d = today(), c = foco.cert && S.get('certs', foco.cert); if (min < 1) return 0; save('daily', d, { date: d, foco: fday() + min }, true); if (c) S.patch('certs', c.id, { study: [...(c.study || []), { d, min }].slice(-600), ...(c.status === 'pendiente' ? { status: 'curso' } : {}) }); return min; };
act.fococert = id => { foco = { task: '', cert: id, len: fm, end: Date.now() + fm * 6e4 }; S.ls.set('foco', foco); go('foco'); };
act.focostart = id => { foco = { task: id || '', len: fm, end: Date.now() + fm * 6e4 }; S.ls.set('foco', foco); if (id && S.get('tasks', id)?.status === 'todo') S.patch('tasks', id, { status: 'doing' }); rerender(); };
act.focoplus = () => { foco = { ...foco, len: (foco.len || 30) + 5, end: Math.max(Date.now(), foco.end) + 3e5 }; S.ls.set('foco', foco); rerender(); };
act.focostop = () => { const n = foco && fclose(); foco = null; S.ls.del('foco'); rerender(); if (n) toast(`${hmin(n)} de concentración`); }; act.focodone = () => { const t = foco.task; act.focostop(); act.done(t); };
/** Marca un elemento de cualquier lista interna: colección|id|campo|índice */
act.chk = x => { const [c, id, k, i] = x.split('|'), d = S.get(c, id), a = structuredClone(d[k]); a[i].d = !a[i].d; const kind = { goals: 'goal' }[c]; kind ? save(kind, id, { [k]: a }, true) : S.patch(c, id, { [k]: a }); };

/* ================= Agenda ================= */
let ag = { d: null, month: false };
export const agRow = x => h`<button class="row" data-a="open" data-x="${x.type}|${x.id}">${dot(x.area)}<span class="rt"><b>${x.title}</b>${(x.place || x.sub || x.endTime || x.ask) && h`<small>${[x.endTime && `hasta ${x.endTime}`, x.place, EVTYPE[x.sub] !== 'Evento' && EVTYPE[x.sub], x.ask && 'sin responder'].filter(Boolean).join(' · ')}</small>`}</span><span class="rr">${x.done ? 'Hecho' : { task: 'Tarea', session: 'Entreno', sub: 'Cobro', goal: 'Meta', cert: 'Certificación', trip: 'Viaje', gift: 'Entrega', project: 'Proyecto', gcal: 'Google' }[x.type]}</span></button>`;
act.open = x => { const [t, id] = x.split('|'); if (t === 'gcal') return openGoogle(id); if (t === 'sub') return act.subopen(id); if (t === 'media') return act.mshow(id); const r = { goal: 'objetivo-', trip: 'viaje-', cert: 'estudio-', home: 'casa-', order: 'pedido-', project: 'proyecto-' }[t]; if (r) return go(r + id); openForm({ sub: 'sub', cert: 'cert', gift: 'gift' }[t] || t, id); };
function openGoogle(id) {
  const x = G.find(id); if (!x) return toast('Ese evento ya no está en Google Calendar');
  sheet(x.title, h`<p class="lead">${cap(longDate(x.date))}${x.time && `, ${x.time}${x.endTime ? ` a ${x.endTime}` : ''}`}</p>${x.place && h`<p style="margin-top:8px">${x.place}</p>`}${x.ask && h`<p class="mute" style="margin-top:8px">Sin responder</p>`}<p class="mute" style="margin-top:14px">${x.calName}</p>${link(x.url)}`, { sec: 'agenda', cls: 'small', foot: btn('Cerrar', 'close', '', 'wide') });
}
const agIco = x => ({ session: 'gym', sub: 'loop', goal: 'target', cert: 'work', trip: 'plane', gift: 'gift', project: 'folder', task: 'check' })[x.type] || (x.sub === 'cumple' ? 'cake' : x.sub === 'viaje' ? 'plane' : 'cal');
const age = x => x.sub === 'cumple' ? turns(S.get('events', x.id), x.date) : 0, slot = (x, past) => h`<button class="slot ${(x.done || past) && 'past'}" style="--c:var(--${x.area || 'mute'})" data-a="open" data-x="${x.type}|${x.id}">${x.type === 'sub' ? logo(x.title.replace(/^(Cobro de|Cancelar) |, [^,]*$/g, ''), 'sm') : x.type === 'session' ? sportIco(S.get('sessions', x.id) || { title: x.title }) : x.type === 'trip' ? orIco(x.title, cico(agIco(x))) : cico(agIco(x))}<span class="rt"><b>${x.title.replace(/ €/g, '\u00a0€')}</b>${(x.time || x.place || x.ask || x.sub) && h`<small>${joinS([x.time && `${x.time}${x.endTime ? ` a ${x.endTime}` : ''}`, x.place, x.type === 'event' && EVTYPE[x.sub] !== 'Evento' && (age(x) ? `Cumple ${age(x)}` : EVTYPE[x.sub]), x.ask && 'sin responder', x.done && 'hecho'])}</small>`}</span></button>`;
V.agenda = () => {
  const D = db(), ref = today(), d = ag.d || ref, a = ag.month ? weekStart(ym(d) + '-01') : weekStart(d), b = ag.month ? addDays(weekStart(monthEnd(d)), 6) : addDays(a, 6), A = (G.need(a, addDays(b, 14)), L.agenda(D, a, addDays(b, 14), lens())), at = x => A.filter(i => i.date === x), days = []; for (let x = a; x <= b; x = addDays(x, 1)) days.push(x);
  const gaps = l => { const o = []; let end = d === ref ? t0 > st().dayStart ? t0 : st().dayStart : st().dayStart; const m = t => +t.slice(0, 2) * 60 + +t.slice(3, 5); l.forEach((x, i) => { if (x.time > end && m(x.time) - m(end) >= 60) o.push([i, end, x.time]); const e = x.endTime || x.time; if (e > end) end = e; }); if (end < st().dayEnd && m(st().dayEnd) - m(end) >= 60) o.push([l.length, end, st().dayEnd]); return o; }, gapRow = (a, b) => h`<button class="gap" data-a="add" data-x="event|${JSON.stringify({ date: d, time: a })}"><span>${hmin((+b.slice(0, 2) * 60 + +b.slice(3)) - (+a.slice(0, 2) * 60 + +a.slice(3)))} libres</span><small>${a} a ${b}</small>${ico('plus')}</button>`;
  const T = at(d), t0 = stamp().time, isPast = x => d === ref && x.time && (x.endTime || x.time) < t0, free = T.filter(x => !x.time), timed = T.filter(x => x.time), nxt = d === ref && timed.find(x => !isPast(x)), next = []; for (let x = addDays(d, 1); x <= addDays(d, 14) && next.length < 5; x = addDays(x, 1)) { const l = A.filter(i => i.date === x); if (l.length) next.push([x, l]); }
  const gp = d >= ref && timed.length ? gaps(timed) : [], nowAt = d === ref && timed.length ? timed.findIndex(x => !isPast(x)) : -2, line = h`<div class="nowl" aria-hidden="true"><time>${t0}</time><i></i></div>`;
  return h`${fhero('Agenda', h`${lensBtn()}${ibtn('plus', 'add', 'event|' + JSON.stringify({ date: d }), 'Nuevo evento')}`, h`<div class="agn"><button data-a="agm" aria-label="${ag.month ? 'Ver semana' : 'Ver mes'}">${cap(monthName(d))}${ico(ag.month ? 'up' : 'down')}</button><span class="sp"></span>${d !== ref && h`<button data-a="agd" data-x="${ref}">Hoy</button>`}${ibtn('back', 'agn', '-1', 'Anterior')}${ibtn('next', 'agn', '1', 'Siguiente')}</div>
    <div class="week">${DAY1.map(x => h`<span>${x}</span>`)}${days.map(x => h`<button class="day ${x === ref && 'today'} ${ag.month && ym(x) !== ym(d) && 'off'}" data-a="agd" data-x="${x}" aria-pressed="${x === d}" aria-label="${longDate(x)}, ${plural(at(x).length, 'elemento', 'elementos')}">${+x.slice(8)}<i>${[...new Set(at(x).map(i => i.area || 'sin'))].slice(0, 3).map(() => h`<u></u>`)}</i></button>`)}</div>`, 'agenda')}${gbar(G.warning(), G.state.code)}
    <section class="agd"><header><h2>${cap(d === ref ? 'Hoy' : longDate(d))}</h2>${dayChip(d)}<small>${nxt ? `${nxt.time} ${nxt.title}` : T.length ? plural(T.length, 'cosa', 'cosas') : ''}</small></header>
      ${free.length > 0 && h`<div class="slots">${free.map(x => slot(x))}</div>`}${timed.length > 0 && h`<div class="slots">${timed.map((x, i) => h`${i === nowAt && line}${gp.filter(q => q[0] === i).map(q => gapRow(q[1], q[2]))}${slot(x, isPast(x))}`)}${nowAt === -1 && line}${gp.filter(q => q[0] === timed.length).map(q => gapRow(q[1], q[2]))}</div>`}${!T.length && h`<button class="slot add" data-a="add" data-x="event|${JSON.stringify({ date: d })}"><span class="sico">${ico('plus')}</span><span class="rt"><b>Día libre</b></span></button>`}</section>
    ${next.length > 0 && sec('Después', h`<div class="nexts">${next.map(([x, l]) => h`<div class="nday"><button data-a="agd" data-x="${x}" aria-label="${longDate(x)}"><b>${+x.slice(8)}</b><small>${longDate(x).slice(0, 3)}</small></button><div class="slots">${l.map(i => slot(i))}</div></div>`)}</div>`)}
    <div class="btns">${!G.conf().on && S.sync.mode !== 'local' && btn('Conectar Google', 'gcon', '', 'soft', tile('gcal', 'xs'))}${btn('Exportar', 'icsout', '', 'soft', 'up')}</div>`;
};
act.agd = d => { ag.d = d; rerender(); }; act.agm = () => { ag.month = !ag.month; rerender(); };
act.agn = n => { const d = ag.d || today(); ag.d = ag.month ? addMonths(d, +n) : addDays(d, 7 * n); rerender(); };

/* ================= Objetivos ================= */
/** El paisaje de cada meta, según su área. */
export const GLAND = { trabajo: 'carrera', cuerpo: 'entrenos', dinero: 'gastos', proyectos: 'proyectos', vida: 'viaje', crecer: 'semana' };
export const goalVal = (g, p) => { const u = g.mode === 'auto' ? AUTO[g.auto]?.[1] || '' : g.unit || '', f = v => v == null ? 'sin datos' : u === '€' ? eur(v) : `${num(v)}${u ? ' ' + u : ''}`; return g.mode === 'num' || g.mode === 'auto' ? `${f(p.v)}${g.target != null ? `, meta ${f(g.target)}` : ''}` : p.of ? `${p.done} de ${p.of} ${p.of === 1 ? p.what.slice(0, -1) : p.what}` : 'Sin medir todavía'; };
export const goalRow = ({ g, hl, p }) => h`<button class="goal" data-a="go" data-x="objetivo-${g.id}"><span><b>${g.title}</b><span class="st ${hl.state}">${p.p == null ? '' : Math.round(p.p * 100) + ' %'}</span></span>${meter(p.p, hl.state)}<span><small>${joinS([LEVELS[g.level], goalVal(g, p), g.due && `hasta ${shortDate(g.due)}`])}</small><span class="st ${hl.state}">${hl.state === 'bien' ? '' : L.HEALTH[hl.state]}</span></span></button>`;
const pct = p => Math.round((p || 0) * 100);
V.objetivo = id => {
  const g = S.get('goals', id), D = db(), ref = today(); if (!g) return lost('Meta', 'metas', 'Ver metas', 'objetivos');
  const p = L.goalProgress(g, D, ref), hl = L.goalHealth(g, D, ref), T = D.tasks.filter(t => t.goal === id), kids = D.goals.filter(x => x.parent === id), H = g.history || [], up = g.parent && S.get('goals', g.parent), on = g.status === 'activo', left = g.due ? diffDays(ref, g.due) : null, ms = g.milestones || [], addT = 'task|' + JSON.stringify({ goal: id, area: g.area || '' }), fc = Pt.forecast(g, ref);
  return h`${fhero('Meta', ibtn('edit', 'edit', 'goal|' + id, 'Editar meta'), h`<h2 class="htitle">${g.title}</h2><div class="huge">${p.p == null ? '—' : `${pct(p.p)} %`}</div>${p.p != null && h`<i class="hbar"><u style="width:${pct(p.p)}%"></u></i>`}<p class="under">${joinS([LEVELS[g.level], goalVal(g, p), left != null && (left < 0 ? 'fuera de plazo' : left === 0 ? 'acaba hoy' : `${plural(left, 'día', 'días')} por delante`)])}</p>`, GLAND[g.area] || 'metas')}
    <div class="btns lead-btns">${on && p.p === 1 ? btn('Meta conseguida', 'greach', id, 'hot', 'check') : on && g.mode === 'num' ? btn('Actualizar valor', 'gval', id, 'hot', 'edit') : ''}${btn('Añadir acción', 'add', addT, on && (g.mode === 'num' || p.p === 1) ? 'soft' : 'hot', 'plus')}</div>
    ${hl.state !== 'bien' && hl.state !== 'listo' && on && h`<div class="note">${ico('timer')}<div><p><b>${L.HEALTH[hl.state]}</b>${hl.idle > 0 && `, ${plural(hl.idle, 'día', 'días')} sin avances`}</p></div></div>`}
    ${ms.length > 0 && sec('Hitos', h`<ol class="path">${ms.map((m, i) => h`<li class="${m.d && 'ok'} ${!m.d && ms.findIndex(q => !q.d) === i && 'nx'}"><button data-a="chk" data-x="goals|${id}|milestones|${i}" aria-pressed="${!!m.d}"><i>${m.d ? ico('check') : i + 1}</i><b>${m.t}</b></button></li>`)}</ol>`)}
    ${fc && on && h`<div class="gfc"><span class="ric">${ico('target')}</span><span><small>A este ritmo ${tag('est')}</small><b>${shortDate(fc.on)}${fc.slack != null && h`<em class="${fc.slack < 0 && 'late'}">${fc.slack === 0 ? 'Justo a tiempo' : `${plural(Math.abs(fc.slack), 'día', 'días')} ${fc.slack > 0 ? 'antes' : 'tarde'}`}</em>`}</b></span></div>`}
    ${g.mode === 'num' && H.length > 1 && sec('Evolución', lineChart({ pts: H.map(x => ({ x: x.d, y: x.v })), target: g.target, fmt: v => g.unit === '€' ? eur(v) : num(v), label: 'Evolución de ' + g.title }))}
    ${T.length > 0 && sec('Acciones', h`<div class="rows">${T.sort(by(t => t.status === 'done' ? 1 : 0)).map(t => taskRow(t))}</div>`)}
    ${kids.length > 0 && sec('Metas que contribuyen', h`<div class="rows">${kids.map(x => goalRow({ g: x, hl: L.goalHealth(x, D, ref), p: L.goalProgress(x, D, ref) }))}</div>`)}
    ${up && sec('Contribuye a', h`<div class="rows">${row({ a: 'go', x: 'objetivo-' + up.id, icon: 'target', title: up.title })}</div>`)}
    ${(g.why || g.notes) && sec('Por qué', h`<div class="quote">${g.why && h`<p>${g.why}</p>`}${g.notes && h`<p class="mute">${g.notes}</p>`}</div>`)}`;
};
act.greach = id => { save('goal', id, { status: 'conseguido' }, true); toast('Meta conseguida'); };
act.gval = id => {
  const g = S.get('goals', id), u = g.unit || '', from = +(g.current ?? g.start ?? 0), span = Math.abs((g.target ?? from + 10) - (g.start ?? 0)), big = span >= 1000 ? 100 : span >= 100 ? 10 : span >= 20 ? 1 : .5, S5 = [-big, -big / 5, big / 5, big]; let v = from;
  const el = sheet(g.title, h`<div class="gvl"><i class="gring" aria-hidden="true"><u></u></i><span><input id="gvi" inputmode="decimal" autocomplete="off" aria-label="Valor actual"><b>${u}</b></span><small id="gvd"></small></div><div class="gvs">${S5.map(n => h`<button data-a="gvb" data-x="${n}">${n > 0 ? '+' : '−'}${num(Math.abs(n), 2)}</button>`)}</div>`, { cls: 'small', sec: GLAND[g.area] || 'metas', foot: btn('Guardar', 'gvok', '', 'hot wide') }), i = $('#gvi', el);
  const draw = txt => { const p = L.goalProgress({ ...g, current: v }, db(), today()).p || 0; if (!txt) i.value = num(v, 2).replace(/\./g, ''); i.style.width = Math.max(1, i.value.length) + 'ch'; $('.gring', el).style.setProperty('--p', (p * 100).toFixed(1) + '%'); $('.gring u', el).textContent = pct(p) + ' %'; $('#gvd', el).textContent = joinS([v !== from && `${v > from ? '+' : '−'}${num(Math.abs(v - from), 2)}`, g.target != null && `meta ${num(g.target, 2)}${u && ' ' + u}`]); };
  i.oninput = () => { const n = readNum(i.value); if (n != null && n !== '') v = +n; draw(1); }; act.gvb = n => { v = Math.round((v + +n) * 100) / 100; draw(); navigator.vibrate?.(5); }; draw();
  act.gvok = () => { closeSheet(true); if (v === from) return; const old = structuredClone(g), P = L.goalProgress({ ...g, current: v }, db(), today()).p; save('goal', id, { current: v }, true); toast(P === 1 ? 'Meta conseguida' : 'Actualizada', 'Deshacer', () => S.put('goals', id, old)); };
};

/* ---------- Propuestas ---------- */
V.propuestas = () => {
  const P = props().sort(by(p => p.order ?? 99)), K = { goal: 'Meta', project: 'Proyecto', routine: 'Rutina' };
  return h`${fhero('Propuestas', '', say(P.length ? `${P.length} por decidir` : 'Todo decidido'), 'metas')}${P.length ? h`<div class="props">${P.map(p => h`<div><small>${ico({ goal: 'target', project: 'folder' }[p.kind] || 'loop')}${K[p.kind]}</small><h3>${p.title}</h3><div class="btns">${btn('Aceptar', 'prop', p.id + '|ok', 'sm hot', 'check')}${btn('Modificar', 'prop', p.id + '|edit', 'sm soft')}${btn('Descartar', 'prop', p.id + '|no', 'sm ghost')}</div></div>`)}</div>` : h`<div class="btns lead-btns">${btn('Ir a Metas', 'go', 'objetivos', 'hot wide', 'target')}</div>`}`;
};
act.prop = x => {
  const [id, a] = x.split('|'), p = S.get('proposals', id); if (!p) return;
  if (a === 'edit') return openForm(p.kind, null, { ...base(p.kind), ...p.data }, { onSave: (k, i, v) => { save(k, i, v); S.del('proposals', id); } });
  const made = a === 'ok' ? save(p.kind, null, { ...base(p.kind), ...p.data }, true) : null; S.del('proposals', id);
  toast(a === 'ok' ? 'Aceptada' : 'Descartada', 'Deshacer', () => { if (made) S.del({ goal: 'goals', project: 'projects', routine: 'routines' }[p.kind], made.id); S.put('proposals', id, p); });
};

/* ================= Proyectos ================= */
V.proyecto = id => {
  const p = S.get('projects', id), D = db(), ref = today(); if (!p) return lost('Proyecto', 'proyectos', 'Ver proyectos', 'proyectos');
  const x = L.projectHealth(p, D, ref, st().stale), T = D.tasks.filter(t => t.project === id), hist = [...(p.log || []).map(k => ({ ...k, k: 'Avance', i: 'check' })), ...(p.decisions || []).map(k => ({ ...k, k: 'Decisión', i: 'swap' })), ...(p.costs || []).map(k => ({ ...k, t: `${k.t}, ${eur(k.v)}`, k: 'Coste', i: 'money' }))].sort(by(k => k.d, -1));
  const ms = p.milestones || [], all = T.length + ms.length, did = T.filter(t => t.status === 'done').length + ms.filter(m => m.d).length, sub = k => `projects|${id}|${k}`, on = p.status !== 'terminado', over = p.budget > 0 && x.spent > p.budget;
  return h`${fhero('Proyecto', ibtn('edit', 'edit', 'project|' + id, 'Editar proyecto'), h`<h2 class="htitle">${p.title}</h2>${all > 0 ? h`<div class="huge">${pct(did / all)} %</div><i class="hbar"><u style="width:${pct(did / all)}%"></u></i>` : ''}<p class="under">${joinS([PSTATUS[p.status], all > 0 && `${did} de ${all} hecho${did === 1 ? '' : 's'}`, p.area === 'trabajo' && 'Trabajo', p.due && `para el ${shortDate(p.due)}`, p.conf && 'confidencial', x.stale && `${x.idle} días parado`])}</p>`, Pt.projLand(p))}
    ${on && h`<section class="step"><small>Próximo paso</small><h2>${x.next || 'Por decidir'}</h2><div class="btns">${p.next ? btn('Hecho', 'pnext', id, 'hot', 'check') : btn(x.next ? 'Fijar otro' : 'Definir', 'edit', 'project|' + id, 'hot')}${x.stale && btn('Aparcar', 'ppause', id, 'soft')}</div>${(p.blocked || p.deps) && h`<p class="gblk">${ico('lock')}${p.blocked || `Depende de ${p.deps}`}</p>`}</section>`}
    <div class="adds">${[['Tarea', 'add', 'task|' + JSON.stringify({ project: id, area: p.area })], ['Avance', 'sub', sub('log'), 'bolt'], ['Hito', 'sub', sub('milestones'), 'target'], ['Coste', 'sub', sub('costs'), 'money'], ['Decisión', 'sub', sub('decisions'), 'swap'], ['Enlace', 'sub', sub('links'), 'link']].map(([n, a, q, i = 'check']) => h`<button data-a="${a}" data-x="${q}">${ico(i)}${n}</button>`)}</div>
    ${T.length > 0 && sec('Tareas', h`<div class="rows">${T.sort(by(t => t.status === 'done' ? 1 : 0)).slice(0, 40).map(t => taskRow(t))}</div>`)}
    ${ms.length > 0 && sec('Hitos', list('projects', p, 'milestones'))}
    ${(p.budget > 0 || x.spent > 0) && sec('Costes', h`<div class="cost ${over && 'over'}"><b>${eur(x.spent)}</b><small>${p.budget > 0 ? `de ${eur(p.budget)}` : 'gastado'}</small>${p.budget > 0 && h`<i class="meter"><u style="width:${Math.min(100, pct(x.spent / p.budget))}%"></u></i><p>${over ? `${eur(x.spent - p.budget)} por encima` : `Quedan ${eur(p.budget - x.spent)}`}</p>`}</div>`)}
    ${(p.links || []).length > 0 && sec('Enlaces', h`<div class="rows">${p.links.map((l, i) => h`<div class="task" style="margin-left:0"><span class="rt" style="padding:8px 0"><b>${l.t}</b>${link(l.u)}</span>${ibtn('x', 'subdel', `projects|${id}|links|${i}`, 'Quitar enlace')}</div>`)}</div>`)}
    ${hist.length > 0 && sec('Historial', h`<ol class="logl">${hist.slice(0, 30).map(k => h`<li><i>${ico(k.i)}</i><div><b>${k.t}</b><small>${joinS([k.k, shortDate(k.d), k.why])}</small></div></li>`)}</ol>`)}
    ${(p.desc || p.aim || p.notes) && sec('Sobre el proyecto', h`<div class="quote">${p.desc && h`<p>${p.desc}</p>`}${p.aim && h`<p>${p.aim}</p>`}${p.notes && h`<p class="mute">${p.notes}</p>`}</div>`)}`;
};
export const list = (c, d, k) => h`<div class="rows">${(d[k] || []).map((m, i) => h`<div class="task ${m.d && 'done'}"><button class="tick ${m.d && 'on'}" data-a="chk" data-x="${c}|${d.id}|${k}|${i}" aria-label="${m.t}">${ico('check')}</button><span class="rt"><b>${m.t}</b>${link(m.u)}</span>${ibtn('x', 'subdel', `${c}|${d.id}|${k}|${i}`, 'Quitar ' + m.t)}</div>`)}</div>`;
act.pnext = id => { const p = S.get('projects', id), old = { next: p.next, log: p.log || [] }; S.patch('projects', id, { next: '', log: [...old.log, { d: today(), t: p.next }] }); toast('Anotado como avance', 'Deshacer', () => S.patch('projects', id, old)); };
act.ppause = id => { save('project', id, { status: 'pausado' }, true); toast('En pausa', 'Deshacer', () => save('project', id, { status: 'activo' }, true)); };

/* ---------- Editor de elementos internos (costes, enlaces, reservas…) ---------- */
const SUB = {
  costs: ['Coste', [['t', 'Concepto', 'text', 1], ['v', 'Importe (€)', 'money', 1], ['d', 'Fecha', 'date']]], links: ['Enlace', [['t', 'Nombre', 'text', 1], ['u', 'Dirección (https)', 'url', 1]]], log: ['Avance', [['t', 'Qué ha avanzado', 'text', 1], ['d', 'Fecha', 'date']]],
  decisions: ['Decisión', [['t', 'Qué has decidido', 'text', 1], ['why', 'Por qué', 'text'], ['d', 'Fecha', 'date']]], milestones: ['Hito', [['t', 'Hito', 'text', 1]]],
  bookings: ['Reserva', [['t', 'Vuelo, hotel, actividad…', 'text', 1], ['date', 'Día', 'date'], ['time', 'Hora', 'time'], ['ref', 'Localizador', 'text'], ['v', 'Coste (€)', 'money'], ['u', 'Enlace', 'url']]], packing: ['Equipaje', [['t', 'Qué llevar', 'text', 1]]], docs: ['Documento', [['t', 'Pasaporte, seguro, visado…', 'text', 1], ['u', 'Enlace a Drive u otra nube', 'url']]]
};
act.sub = async x => {
  const { readNum, safeUrl } = await import('./util.js'), [c, id, k] = x.split('|'), [name, fs] = SUB[k];
  const IC = { money: 'money', date: 'cal', time: 'timer', url: 'link' }, QI = { t: 'edit', why: 'spark', ref: 'copy' }, el = sheet(name, h`<form id="sf"><div class="fg">${fs.map(([q, l, t]) => frow('s-' + q, l.replace(' (€)', ''), IC[t] || QI[q] || 'edit', t === 'date' && q === 'd' ? today() : '', t === 'money' ? 'num' : t))}</div><p class="err" id="s-err" hidden></p></form>`, { cls: 'fsx plain', sec: { projects: 'proyectos', trips: 'viaje', goals: 'metas' }[c], focus: '#s-t', foot: btn('Guardar', 'subsave', '', 'hot wide') });
  const go1 = () => {
    const v = {}; let err = '';
    for (const [q, l, t, req] of fs) { let z = $('#s-' + q, el).value.trim(); if (t === 'money') { z = z ? readNum(z) : null; if (z === null && ($('#s-' + q, el).value.trim() || req)) err = `Revisa «${l}»: escribe un número.`; } if (t === 'url' && z && !safeUrl(z)) err = 'El enlace debe empezar por https://'; if (req && (z === '' || z == null) && !err) err = `Falta «${l}».`; v[q] = z; }
    if (err) { $('#s-err', el).textContent = err; $('#s-err', el).hidden = false; return; }
    if (['milestones', 'packing', 'docs'].includes(k)) v.d = false; if ('d' in v && v.d === '') v.d = today();
    S.patch(c, id, { [k]: [...(S.get(c, id)[k] || []), v] }); closeSheet(true);
  };
  act.subsave = go1; $('#sf', el).onsubmit = e => { e.preventDefault(); go1(); };
};
act.subdel = x => { const [c, id, k, i] = x.split('|'), a = S.get(c, id)[k]; S.patch(c, id, { [k]: a.filter((_, j) => j !== +i) }); toast('Eliminado', 'Deshacer', () => S.patch(c, id, { [k]: a })); };

/* ================= Más ================= */
export const props = () => S.all('proposals').filter(p => p.kind !== 'memory');
export const MODS = {
  dia: ['Mis días', 'heart'], agenda: ['Agenda', 'cal'], tareas: ['Tareas', 'list'], objetivos: ['Metas', 'target'], proyectos: ['Proyectos', 'folder'], suscripciones: ['Suscripciones', 'loop', 'Cuotas'], correo: ['Correo', 'mail'], asistente: ['Asistente', 'spark'], viajes: ['Viajes', 'plane'], vivienda: ['Vivienda', 'home'], pedidos: ['Pedidos', 'box'], personas: ['Cumpleaños y regalos', 'gift'], planes: ['Planes', 'star'], ocio: ['Ver y leer', 'tv'], carrera: ['Carrera', 'work'], revisiones: ['Revisiones', 'sun'], avisos: ['Avisos', 'bell'], ias: ['ChatGPT y Meta AI', 'swap']
};
const TINT = { objetivos: 'metas', suscripciones: 'subs', viajes: 'viaje', vivienda: 'casa', revisiones: 'semana', asistente: 'ias' };
if (S.own) { delete MODS.asistente; MODS.ias = ['IA', 'spark']; }
V.vida = () => {
  const D = db(), ref = today(), s = st(), ln = lens(), nx = L.agenda(D, ref, addDays(ref, 60), 'personal').find(x => x.type === 'event' && ['cumple', 'fecha'].includes(x.sub)), nt = D.trips.filter(t => (t.to || t.from) >= ref).sort(by(t => t.from))[0], open = D.tasks.filter(t => t.status !== 'done' && L.inLens(ln)(t)).length, ev = L.agenda(D, ref, addDays(ref, 14), ln).find(x => ['event', 'gcal'].includes(x.type)), A = D.subs.filter(x => !x.off), n = (v, a, b) => v ? plural(v, a, b) : '';
  const live = { agenda: ev ? `${cap(relDate(ev.date, ref))}${ev.time ? `, ${ev.time}` : ''}` : '', tareas: n(open, 'pendiente', 'pendientes'), objetivos: (G => n(Pt.yearTree(G, Pt.goalYear(G, ref), ref).length, 'meta', 'metas'))(D.goals.filter(L.inLens(ln))), proyectos: n(D.projects.filter(p => p.status === 'activo' && L.inLens(ln)(p)).length, 'activo', 'activos'), suscripciones: A.length ? `${eur(A.reduce((a, x) => a + L.subMonthly(x), 0))} al mes` : '', correo: M.conf().on ? n(M.attention().length, 'pide algo', 'piden algo') : 'Sin conectar', viajes: nt ? `${nt.title}${nt.from ? ', ' + inDays(Math.max(0, diffDays(ref, nt.from))) : ''}` : '', vivienda: n(D.homes.filter(x => x.status !== 'descartada').length, 'en estudio', 'en estudio'), pedidos: n(D.orders.filter(liveO).length, 'en marcha', 'en marcha'), planes: n(D.wishes.filter(w => !w.done).length, 'pendiente', 'pendientes'), ocio: n(D.media.filter(x => x.state === 'ahora').length, 'en marcha', 'en marcha') || n(D.media.filter(x => x.state === 'quiero').length, 'pendiente', 'pendientes'), personas: nx ? `${nx.title}, ${relDate(nx.date, ref)}` : '', carrera: n(D.certs.length, 'certificación', 'certificaciones'), avisos: n(L.notices(D, ref, s, ln).length, 'activo', 'activos') };
  const only = { trabajo: ['agenda', 'tareas', 'objetivos', 'proyectos', 'correo', 'asistente', 'carrera', 'revisiones', 'avisos', 'ias'], personal: Object.keys(MODS).filter(k => k !== 'carrera') }[ln] || Object.keys(MODS), show = only.filter(k => MODS[k] && !s.hidden.includes(k)), big = [4, 2, 6].find(b => (show.length - b) % 3 === 0);
  const nota = { agenda: ev && relDate(ev.date, ref), suscripciones: A.length && `${eur(A.reduce((a, x) => a + L.subMonthly(x), 0), false)}/mes`, viajes: nt && inDays(Math.max(0, diffDays(ref, nt.from))), personas: nx && relDate(nx.date, ref), carrera: n(D.certs.filter(c => c.status !== 'obtenida').length, 'en curso', 'en curso') };
  return h`<header class="hero mini" data-scene="vida">${head('Más', h`${syncIco()}${lensBtn()}${ibtn('search', 'search', '', 'Buscar')}${ibtn('gear', 'go', 'ajustes', 'Ajustes')}`)}</header><div class="mods">${show.map((k, i) => h`<button data-a="go" data-x="${k}" data-f="${TINT[k] || k}" class="${i >= big && 'mini'}">${land(TINT[k] || k)}${ico(MODS[k][1])}<b>${k === 'personas' && i >= big ? 'Cumpleaños' : MODS[k][0]}</b>${live[k] && h`<small>${i >= big && nota[k] || live[k]}</small>`}</button>`)}</div>`;
};
