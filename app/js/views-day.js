// Pantalla Hoy: qué toca ahora, el hilo del día, el cuerpo, las recomendaciones y el correo que pide algo.
import { sportIco } from './sport.js';
import { skyNow } from './views-sky.js';
import { storyDue } from './views-recap.js';
import { h, ico, today, addDays, stamp, longDate, shortDate, relDate, weekStart, ym, toMin, toTime, num, eur, plural, cap, esc, DAY1 } from './util.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as D2 from './day.js';
import * as F from './food.js';
import * as M from './mail.js';
import * as G from './gcal.js';
import { act, frow, $, $$, sheet, closeSheet, toast, btn, row, onHydrate } from './ui.js';
import { db, st, lens, go, sec, more, ibtn } from './core.js';
import { daysCard, dayStrip } from './views-balance.js';
import { budget } from './money.js';
import { land } from './land.js';
import { stepsCard } from './steps.js';
import { debtCard } from './debt.js';
import { tile } from './brand.js';
import { mediaNow } from './views-media.js';
import { dueStrip } from './views-remind.js';
import * as WL from './wlive.js';
import { tripCard } from './views-trip.js';
import { ideas, QUICK, quickOf } from './views-week.js';
import { modeOf, shape } from './modes.js';
import { pills, checks } from './views-mode.js';
import { V, rerender, tools, syncBar, copyBar, attention, soon, push, props, hub, gbar } from './views-main.js';

import { sunTimes, phaseOf, place, FULL } from './scene.js';

const rest = (P, now) => { const n = P.items.filter(x => ['event', 'task', 'train'].includes(x.k) && (x.e ?? x.m) >= now.min).length; return n > 1 ? `${cap(['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'][n] || String(n))} cosas por delante` : 'Una cosa por delante'; };
/** Pasos y sueño: uno al lado del otro o, si solo hay uno, a lo ancho. */
const bodyPair = (L, ref) => { const b = debtCard(L, ref), a = stepsCard(L, ref, !!String(b)); return a && b ? h`<div class="bpr">${a}${b}</div>` : h`${a}${b}`; };
/** Solo sale cuando WHOOP pide otra vez el permiso. */
const whoopDue = () => WL.need() && h`<button class="strip whd" data-a="whperm">${tile('whoop', 'sm')}<span class="dstx"><b>WHOOP sin permiso</b><small>${WL.state.at ? `Hasta el ${shortDate(stamp(WL.state.at).date)}` : 'Sin datos'}</small></span><i>Renovar</i></button>`;
let skip = 0, arc = null, old = false;
V.hoy = () => {
  const D0 = db(), now = stamp(), ref = now.date, s0 = st(), ln = lens(), mode = modeOf(D0, s0, ref), { D, s, blocks } = shape(D0, s0, mode, ref), H = L.headline(D, now, ln), sun = sunTimes(ref), P = D2.plan(D, now, s, ln), N = D2.next(D, now, s, ln);
  arc = { now: now.min, sun, items: P.items.filter(x => x.k === 'event' && x.m != null), a: Math.min(toMin(s.dayStart), sun.rise - 20), b: Math.max(toMin(s.dayEnd), sun.set + 90) };
  const parts = { plan: () => thread(P, now, D, ref, ln), correo: () => mail(D, ref), atencion: () => attention(D, ref, s, ln), accesos: () => hub(D, ref, s, ln), proximo: () => soon(D, ref, ln), avance: () => push(D, ref, ln), ahora: () => h`${!first && nowCard(N)}${checks(s, mode, now)}${ideas(D, now, s, ln, N[skip % N.length].id)}`, pulso: () => me && h`${s.compact ? dayStrip(D0, s, ref, true) : daysCard(D0, s)}${bodyPair(D0.daily, ref)}${mediaNow(D0, ref)}`, dinero: () => me && (s.compact ? purse(D, ref, s) : money(D, ref, s)), atajos: () => me && h`${dueStrip(D0, s0, now)}${quick(s, D)}` };
  const me = ln !== 'trabajo', first = N[0].id === 'live';                          // un entreno en curso va siempre arriba
  return h`<header class="hero ${s.compact && 'cmp'}" data-scene="hoy"><div class="top">${ibtn('incog', 'zona', '', 'Zona privada')}<span class="date">${cap(longDate(ref).split(' ')[0])} ${shortDate(ref)}</span><span class="sp"></span>${tools()}</div>
    <h1>${['ev', 'cur'].includes(N[0].id) ? rest(P, now) : H.head}</h1>${H.sub && h`<p class="sub">${H.sub}</p>`}${pills(mode)}<div id="arc" role="img" aria-label="Línea del día: ${arc.items.length ? arc.items.map(x => `${toTime(x.m)} ${x.title}`).join(', ') : 'sin horas ocupadas'}"></div></header>
    ${syncBar(true)}${me && whoopDue()}${first && nowCard(N)}${storyDue(D0, ref)}${me && tripCard(D, s, now)}${!S.own && brief(ref)}${blocks.map(k => parts[k]?.())}
    ${props().length > 0 && h`<div class="rows" style="margin-top:28px">${row({ a: 'go', x: 'propuestas', icon: 'spark', title: `${plural(props().length, 'propuesta', 'propuestas')} para ti` })}</div>`}${copyBar()}`;
};
act.dayold = () => { old = !old; rerender(); };

/* ---------- Ahora ---------- */
function nowCard(N) {
  const x = N[skip % N.length], go2 = x.act;
  return h`<section class="nowc" aria-label="Ahora">${ico(x.icon, 'ghost')}<small>${skip % N.length ? 'Después' : 'Ahora'}</small><h2>${x.title}</h2>${x.why && h`<p>${x.why}</p>`}
    <div class="btns">${btn(go2[0], go2[1], go2[2], 'on')}${x.alt && btn(x.alt[0], x.alt[1], x.alt[2], 'line')}${N.length > 1 && h`<button class="btn line sq" data-a="other" aria-label="Proponme otra cosa">${ico('swap')}</button>`}</div></section>`;
}
act.other = () => { skip++; rerender(); };
act.focostartgo = id => { act.focostart(id); go('foco'); };

/* ---------- Resumen de Claude ---------- */
export const briefOf = d => [...(S.get('meta', 'chat')?.msgs || [])].reverse().find(m => m.brief === d);
let briefing = false; export const setBriefing = v => { briefing = v; rerender(); };
function brief(ref) {
  const b = briefOf(ref), n = (b?.acts || []).filter(a => !a.st).length;
  if (briefing) return h`<section class="brief" aria-live="polite"><div class="think">${ico('spark')}</div><p id="blive">Mirando tu día…</p>${btn('Detener', 'aistop', '', 'sm soft')}</section>`;
  if (!b) return h`<button class="brief ask" data-a="brief">${ico('spark')}<span><b>Prepárame el día</b></span>${ico('next')}</button>`;
  return h`<section class="brief"><header><b>${ico('spark')} Tu resumen</b><small>${stamp(b.at).time}</small></header><p>${b.t}</p><div class="btns">${n > 0 && btn(plural(n, 'propuesta', 'propuestas'), 'go', 'asistente', 'sm')}${btn('Rehacer', 'brief', '', 'sm soft', 'loop')}${btn('Preguntar', 'go', 'asistente', 'sm soft')}</div></section>`;
}

/* ---------- El hilo del día ---------- */
const IC = { event: 'cal', task: 'check', train: 'gym', trained: 'check', meal: 'food', slot: 'food', work: 'work' };
const doThread = (x, now) => {
  const past = x.m != null && (x.e ?? x.m) < now.min && !['slot'].includes(x.k), done = ['trained', 'meal'].includes(x.k), why = x.k === 'task' ? cap((x.why || []).join(' · ')) : '';
  const sub = [x.proposed && 'Propuesta', x.k === 'slot' ? 'Sin anotar' : x.k === 'train' ? '' : x.sub, x.k === 'task' && (x.dur || x.t?.dur) && `${x.dur || x.t.dur} min`, why].filter(Boolean).join(' · ');
  const to = { event: ['open', x.x], task: ['edit', 'task|' + x.t?.id], train: ['startses', x.id], trained: ['go', 'entreno-' + x.id], meal: ['edit', 'meal|' + x.id], slot: ['meal', x.type], work: ['setup', ''] }[x.k];
  return h`<li class="k-${x.k} ${past && 'past'} ${x.proposed && 'prop'} ${done && 'fin'}"><time>${x.m != null ? toTime(x.m) : ''}</time>${x.k === 'task' ? h`<button class="node" data-a="done" data-x="${x.t.id}" aria-label="Completar ${x.title}">${ico('check')}</button>` : ['train', 'trained'].includes(x.k) ? h`<span class="node spn">${sportIco({ title: x.title, kind: x.kind })}${done && h`<u>${ico('check')}</u>`}</span>` : h`<span class="node">${ico(done ? 'check' : IC[x.k])}</span>`}<button class="what" data-a="${to[0]}" data-x="${to[1]}"><b>${x.title}</b>${sub && h`<small>${sub}</small>`}</button></li>`;
};
function thread(P, now, D, ref, ln) {
  const A = L.agenda(D, ref, ref, ln).filter(x => !x.time && ['event', 'trip', 'gift', 'gcal'].includes(x.type)), I = P.items.filter(x => !(x.k === 'slot' && x.missed && now.min > x.m + 360)), i = I.findIndex(x => x.k !== 'work' && (x.m ?? (['trained', 'meal'].includes(x.k) ? -1 : 1e4)) > now.min), cut = i < 0 ? I.length : i, few = st().compact, hasTop = I.concat(P.later).some(x => x.top);
  const left = D.inbox.length, nowLine = h`<li class="tick-now" aria-label="Ahora, ${now.time}"><time>${now.time}</time><i></i></li>`;
  return sec('Hoy', h`${A.length > 0 && h`<div class="allday">${A.map(x => h`<button data-a="open" data-x="${x.type}|${x.id}">${x.title}</button>`)}</div>`}
    ${I.length ? h`<ol class="thread">${!few && (cut > 1 && !old ? h`<li class="k-old fin past"><time></time><span class="node">${ico('check')}</span><button class="what" data-a="dayold"><b>${cut} anteriores</b></button></li>` : I.slice(0, cut).map(x => doThread(x, now)))}${nowLine}${(few ? I.slice(cut, cut + 4) : I.slice(cut)).map(x => doThread(x, now))}</ol>` : h`<div class="stg">${[['add', 'task', 'check', 'Tarea', 'tareas'], ['add', 'event', 'cal', 'Evento', 'agenda'], ['capture', '', 'edit', 'Apuntar', 'ias']].map(([a, x, i, n, f]) => h`<button data-a="${a}" data-x="${x}" data-f="${f}"><span class="ric">${ico(i)}</span><b>${n}</b></button>`)}</div>`}
    ${P.later.length > 0 && h`<p class="mute" style="margin:4px 0 8px">Sin hueco hoy: ${P.later.map(x => x.title).join(', ')}</p>`}
    <div class="btns">${hasTop && !P.fixed && btn('Fijar prioridades', 'fix3', '', 'sm hot')}${D.tasks.some(t => t.status !== 'done') && btn(P.fixed ? 'Cambiar prioridades' : 'Cambiar', 'pick3', '', 'sm soft')}${left > 0 && btn(`Bandeja, ${left}`, 'go', 'bandeja', 'sm soft')}</div>`, more('Agenda', 'go', 'agenda'));
}

/* ---------- Dinero de hoy y registro con un toque ---------- */
function money(D, ref, s) {
  const G = budget(D, s, ym(ref), ref), exp = G.total ? G.net : G.f.exp, day = G.total && G.left >= 0;
  return h`<section class="mcard" data-f="gastos">${land('gastos')}<button data-a="gomes"><small>${day ? G.hoy < 0 ? 'Hoy te has pasado' : 'Hoy puedes gastar' : G.total ? 'Te has pasado este mes' : 'Este mes'}</small><b>${eur(Math.abs(day ? G.hoy : G.total ? G.left : exp), false)}</b>${G.total ? h`<i class="track1" aria-hidden="true"><u style="width:${day ? G.room > 0 ? Math.min(100, G.vari / G.room * 100).toFixed(0) : 100 : 100}%"></u></i><span>${day && G.free < 0 ? `Faltan ${eur(-G.free, false)} para lo fijo` : day ? `Quedan ${eur(G.free, false)} en ${plural(G.days, 'día', 'días')}` : `${eur(exp, false)} de ${eur(G.total - Math.max(0, G.fund), false)}`}</span>` : ''}</button>${!G.total && btn('Crear presupuesto', 'budgets', '', 'inv sm')}<button class="plus" data-a="gasto" aria-label="Añadir gasto">${ico('plus')}</button></section>`;
}
/** Lo mismo en una línea, para la vista compacta. */
function purse(D, ref, s) {
  const G = budget(D, s, ym(ref), ref), day = G.total && G.left >= 0;
  return h`<div class="strip purse"><button data-a="gomes"><b>${eur(Math.abs(day ? G.hoy : G.total ? G.left : G.f.exp), false)}</b><small>${day ? G.hoy < 0 ? 'de más hoy' : 'para hoy' : G.total ? 'de más este mes' : 'este mes'}</small></button>${ibtn('plus', 'gasto', '', 'Añadir gasto')}</div>`;
}
const quick = (s, D) => h`<nav class="qk n${quickOf(s).length}" aria-label="Apuntar">${quickOf(s).map(k => { const w = k === 'entreno' && D.workouts.find(w => w.state === 'live'); return w ? ['go', 'entreno-' + w.id, 'gym', 'Seguir', 'entrenos'] : QUICK[k]; }).map(([a, x, i, t, f]) => h`<button data-a="${a}" data-x="${x}" data-f="${f}"><i>${ico(i)}</i><span>${t}</span></button>`)}</nav>`;

/* ---------- Correo ---------- */
function mail(D, ref) {
  const c = M.conf(), off = (S.get('meta', 'notices')?.list || []).some(x => x.id === 'mail-invite' && x.until >= ref);
  if (!c.on) return S.sync.mode === 'local' || off || G.conf().on ? '' : sec('Correo', h`<div class="rows"><div class="task" style="margin-left:0">${row({ pre: tile('gmail', 'sm'), a: 'mcon', title: S.own ? 'Conectar Gmail y Calendar' : 'Conectar Gmail' })}${ibtn('x', 'snoozeask', 'mail-invite', 'Ocultar')}</div></div>`);
  const A = M.attention().filter(m => L.inLens(lens())(m)), w = M.warning(); if (!A.length && !w) return '';
  return sec('Correo', h`${gbar(w, M.state.code)}${A.length > 0 && h`<div class="rows">${A.slice(0, 3).map(m => row({ a: 'mailopen', x: m.id, icon: 'mail', title: m.subject, sub: `${m.name} · ${M.KINDS[m.kind]}` }))}</div>`}`, more(A.length > 3 ? `Ver ${A.length}` : 'Ver correo', 'go', 'correo'));
}

/* ---------- A tu medida: horario, comidas y entreno ---------- */
act.setup = () => {
  const s = st(), WD = ['L', 'M', 'X', 'J', 'V', 'S', 'D']; let days = [...(s.workDays || [])], x = (id, l, ic, v) => frow(id, l, ic, v || '', 'time');
  const el = sheet('Mi horario', h`<h3>Trabajo</h3><div class="days" id="su-d" role="group" aria-label="Días de trabajo">${WD.map((d, i) => h`<button data-a="suday" data-x="${i}" role="checkbox" aria-checked="${days.includes(i)}">${d}</button>`)}</div><div class="fg">${x('su-wf', 'Entro', 'work', s.workFrom)}${x('su-wt', 'Salgo', 'home', s.workTo)}</div>
    <h3>Entreno</h3><div class="fg">${x('su-tr', 'Suelo entrenar', 'gym', s.trainAt)}</div><h3>Comidas</h3><div class="fg">${x('su-ma', 'Desayuno', 'sun', s.mealAt?.desayuno)}${x('su-mb', 'Comida', 'food', s.mealAt?.comida)}${x('su-mc', 'Cena', 'moon', s.mealAt?.cena)}</div>`, { cls: 'fsx plain', sec: 'dia', foot: btn('Guardar', 'susave', '', 'hot wide') });
  act.suday = i => { i = +i; days = days.includes(i) ? days.filter(d => d !== i) : [...days, i].sort(); $$('#su-d button', el).forEach(b => b.setAttribute('aria-checked', days.includes(+b.dataset.x))); };
  act.susave = () => {
    const v = i => $('#' + i, el).value, a = v('su-wf'), b = v('su-wt'); if (!!a !== !!b) return toast('Pon la hora de entrada y la de salida'); if (a && b <= a) return toast('La salida tiene que ser posterior a la entrada');
    const mealAt = Object.fromEntries([['desayuno', 'su-ma'], ['comida', 'su-mb'], ['cena', 'su-mc']].map(([k, i]) => [k, v(i)]).filter(x => x[1])); S.setSettings({ workFrom: a, workTo: b, workDays: days, trainAt: v('su-tr'), mealAt, setup: true }); closeSheet(true); skip = 0; toast('Horario guardado');
  };
};

/* ---------- Sol, luna y compromisos sobre el paisaje ---------- */
onHydrate(root => {
  if (!$('#view')?.contains(root) && root !== document && root !== $('#view')) return;
  const n = stamp(), sun = sunTimes(n.date); document.documentElement.dataset.phase = phaseOf(n.min, sun);
  const el = $('#arc'); if (!el || !arc || st().compact) return place('', null, skyNow());
  const W = el.clientWidth, H = el.clientHeight, { a, b, now, items } = arc; if (!W) return; const x0 = 30, x1 = W - 30, base = Math.max(56, H - FULL() * .37), X = m => x0 + Math.max(0, Math.min(1, (m - a) / (b - a))) * (x1 - x0), night = 1440 - (sun.set - sun.rise);
  // El astro visible recorre el tramo alto; fuera de sus horas la línea baja tras la sierra.
  const isDay = now >= sun.rise && now <= sun.set, wave = m => m >= sun.rise && m <= sun.set ? Math.sin(Math.PI * (m - sun.rise) / (sun.set - sun.rise)) : -.8 * Math.sin(Math.PI * ((m > sun.set ? m - sun.set : m + 1440 - sun.set) / night)), Y = m => base - (isDay ? wave(m) : -wave(m)) * (base - 24);
  const line = (f, t) => { let s = ''; for (let i = 0; i <= 60; i++) { const m = f + (t - f) * i / 60; s += (i ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(m).toFixed(1); } return s; };
  const c = Math.max(a, Math.min(b, now)), p = [X(c), Y(c)], used = [p[0]];
  const ev = items.map(x => { const q = [X(x.m), Y(x.m)], hit = used.some(u => Math.abs(u - q[0]) < 46); if (!hit) used.push(q[0]); return `<g class="ev ${x.m < now ? 'past' : ''}"><circle cx="${q[0]}" cy="${q[1]}" r="6.500"/>${hit ? '' : `<text x="${q[0]}" y="${q[1] - 14}" text-anchor="middle">${esc(toTime(x.m))}</text>`}</g>`; }).join('');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><path class="way" d="${line(a, b)}"/>${c > a ? `<path class="gone" d="${line(a, c)}"/>` : ''}${ev}</svg>`;
  const hero = $('.hero').getBoundingClientRect(), r = el.getBoundingClientRect(); place('', { x: r.left - hero.left + p[0], y: r.top - hero.top + p[1], r: 19 }, skyNow());
});
export { addDays, today };
