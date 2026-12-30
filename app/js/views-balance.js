// Mis días: la nota 40/40/20, el resumen de cada día, y la semana y el mes con los mismos datos.
import { foodPic } from './dish.js';
import { h, Safe, ico, today, addDays, stamp, longDate, relDate, num, plural, cap, dow, DAY1, DAYS, sum, ym, monthEnd, monthName, addMonths, weekStart, readNum, eur } from './util.js';
import * as S from './store.js';
import * as F from './food.js';
import * as B from './balance.js';
import * as Q from './score.js';
import * as OLD from './legacy.js';
import { act, $, $$, sheet, closeSheet, btn, ask, tag, toast, onHydrate } from './ui.js';
import { logo } from './brand.js';
import { db, st, go, save, fhero, tabs, sec, more, ibtn } from './core.js';
import { V, rerender } from './views-main.js';
import { land } from './land.js';

const joinS = a => a.filter(Boolean).join(' · '), sh = v => v == null ? '–' : Q.show(v), dec = v => num(v, 2);
const DIM = [['c', 'Comida', 'food'], ['t', 'Entreno', 'gym'], ['s', 'Sueño', 'moon']], tName = X => X.t.isRest ? 'Descanso' : 'Entreno';
let bd = null, tab = 'dia', wk = 0, cm = 0;
act.diago = d => { tab = 'dia'; bd = d && d < today() ? d : null; location.hash === '#dia' ? rerender() : go('dia'); };
act.dianav = n => { const d = addDays(bd || today(), +n); bd = d >= today() ? null : d; rerender(); };
act.diatab = k => { tab = k; wk = cm = 0; location.hash === '#dia' ? rerender() : go('dia'); };
act.diawk = n => { wk = Math.min(0, wk + +n); rerender(); };
act.diamon = n => { cm = Math.min(0, cm + +n); rerender(); };

/* ---------- La nota: un anillo en tres tramos, tan largos como lo que pesa cada pilar ---------- */
const CIR = 2 * Math.PI * 65, SEG = { c: [0, .4], t: [.4, .4], s: [.8, .2] }, LG = 17, MI = 21;
const len = (k, w) => SEG[k][1] * CIR - w - 5, turn = (k, w) => ((SEG[k][0] * CIR + (w + 5) / 2) / CIR * 360 - 90).toFixed(1), dash = (k, v, w = LG) => `${(Math.max(0, Math.min(100, v || 0)) / 100 * len(k, w)).toFixed(1)} ${CIR.toFixed(1)}`;
const mid = X => X.closed ? String(sh(X.total)) : X.ready != null ? String(sh(X.ready)) : `${3 - X.miss.length}/3`;
const arcs = (X, w) => DIM.map(([k]) => { const v = X[k] ? X[k].v ?? X[k].part : 0, a = `cx="80" cy="80" r="65" stroke-width="${w}" transform="rotate(${turn(k, w)} 80 80)"`; return `<circle class="rt0 r-${k}" ${a} stroke-dasharray="${dash(k, 100, w)}"/><circle class="r-${k} ${v > 0 ? '' : 'nil'}" data-k="${k}" ${a} stroke-dasharray="${dash(k, v, w)}"/>`; }).join('');
export function rings(X, size = '') {
  const m = mid(X), say = DIM.map(([k, n]) => `${n} ${X[k].v == null ? 'pendiente' : sh(X[k].v)}`).join(', ');
  return new Safe(`<svg viewBox="0 0 160 160" class="rings ${size} ${X.closed ? '' : 'soft'}" role="img" aria-label="Nota ${X.closed ? m : 'pendiente'}. ${say}">${arcs(X, size === 'sm' ? MI : LG)}<text x="80" y="82" class="${m.length > 2 ? 'sm' : ''}">${m}</text></svg>`);
}
/** Un día en pequeño: su nota, lo que lleva hoy o un más si está por poner. */
const X3 = x => x.ready != null ? sh(x.ready) : '+';
function coin(x, first, now) {
  const old = !x.fut && x.total == null && past(x, first, now) ? OLD.score(db(), st(), x.d, now).total : null, today1 = x.d === now.date, t = x.total != null ? sh(x.total) : x.fut ? '' : old != null ? old : today1 ? X3(x) : x.any ? '+' : '';
  return { say: x.total != null ? `${sh(x.total)}, ${x.word}` : x.fut ? 'aún no' : old != null ? `${old}, nota anterior` : x.any || today1 ? 'pendiente' : 'sin datos', svg: new Safe(`<svg viewBox="0 0 160 160" class="rings mi ${x.fut ? 'fut' : x.total == null ? x.any || today1 ? 'soft' : 'none' : ''}" aria-hidden="true">${arcs(x, MI)}<text x="80" y="83" class="${String(t).length > 2 ? 'sm' : ''}">${t}</text></svg>`) };
}
const coins = (L, sel, first, now) => L.map(x => { const c = coin(x, first, now); return h`<button data-a="diago" data-x="${x.d}" class="${x.d === sel && 'sel'} ${x.d === now.date && 'now'}" ${x.fut && new Safe('disabled')} aria-current="${x.d === sel}" aria-label="${longDate(x.d)}: ${c.say}${x.t?.isRest ? ', descanso' : ''}"><em>${DAY1[dow(x.d)]}</em>${c.svg}<small>${+x.d.slice(8)}</small></button>`; });
const lines = X => h`<span class="tri">${DIM.map(([k, n]) => h`<span class="d-${k}"><i></i><span>${k === 't' ? tName(X) : n}</span><b class="${X[k].v == null && 'no'}">${sh(X[k].v)}</b></span>`)}</span>`;
/** Días apilados: cada tramo es lo que ese pilar aporta a la nota. */
const stack = (D, first, now) => h`<div class="wks">${D.map(x => { const o = !x.fut && x.total == null && past(x, first, now); return h`<button data-a="diago" data-x="${x.d}" class="${x.d === now.date && 'now'}" ${x.fut && new Safe('disabled')} aria-label="${longDate(x.d)}: ${x.total != null ? sh(x.total) : x.fut ? 'aún no' : 'pendiente'}${x.t?.isRest ? ', descanso' : ''}"><small>${x.total != null ? sh(x.total) : ''}</small><span class="wbar ${x.total == null && (o ? 'pre' : 'nil')}">${x.total != null && DIM.map(([k]) => h`<i class="d-${k}" style="height:${(x[k].v * Q.PART[k] / 100).toFixed(1)}%"></i>`)}</span><em>${DAY1[dow(x.d)]}${x.t?.isRest && h`<u></u>`}</em></button>`; })}</div>`;
/** Los días anteriores a la primera nota cerrada se enseñan aparte, con el cálculo de entonces. */
const firstDay = D => D.scores.filter(x => x.closed).map(x => x.id).sort()[0] || '9999';
const past = (x, first, now) => x.d < first && x.d < now.date;

/* ================= Pantalla ================= */
V.dia = () => {
  const D = db(), now = stamp(), s = st(), X = { dia: day, semana: week, mes: month }[tab](D, s, now);
  return h`${fhero('Mis días', ibtn('target', 'foodgoal', '', 'Mis datos'), h`${tabs(tab, 'diatab', [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']])}${X.hero}`, 'dia')}${X.body}`;
};
/** Semanas seguidas que se pasan con el dedo. La elegida queda a la vista. */
function reel(D, s, d, now) {
  const cur = weekStart(now.date), w = weekStart(d), a = w < addDays(cur, -28) ? w : addDays(cur, -28), first = firstDay(D);
  return h`<div class="dwk" aria-label="Días">${Array.from({ length: 5 }, (_, i) => { const o = addDays(a, i * 7); return o <= cur && h`<div class="${o === w && 'on'}">${coins(Array.from({ length: 7 }, (_, j) => { const x = addDays(o, j); return x > now.date ? { d: x, fut: true } : Q.score(D, s, x, now); }), d, first, now)}</div>`; })}</div>`;
}
onHydrate(r => { const o = $('.dwk>.on', r) || $('.dwk>.on'); if (o) o.parentNode.scrollLeft = o.offsetLeft - o.parentNode.offsetLeft; });
/* Con el dedo sobre la nota se pasa de día. */
let sx = null; document.addEventListener('touchstart', e => { const t = e.touches[0]; sx = e.touches.length === 1 && e.target.closest?.('.fh[data-f=dia] .scoreh') ? [t.clientX, t.clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!sx) return; const t = e.changedTouches[0], dx = t.clientX - sx[0], dy = t.clientY - sx[1]; sx = null; if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.6) return; if (dx < 0 && !bd) return; navigator.vibrate?.(8); act.dianav(dx > 0 ? -1 : 1); }, { passive: true });

/* ---------- El resumen: lo que hubo ese día, cada cosa en su cuadro ---------- */
const hm = v => { const m = Math.round(v * 60); return h`${Math.floor(m / 60)}<em> h</em>${m % 60 > 0 && h` ${m % 60}<em> min</em>`}`; };
function mosaic(D, X, A, T, d) {
  const y = D.daily.find(x => x.id === d) || {}, G = D.tx.filter(t => t.type === 'gasto' && t.date === d), K = D.tasks.filter(t => t.status === 'done' && t.doneAt === d), E = D.events.filter(e => e.date === d), w = A.works.map(o => o.w), C = [];
  const box = (f, icon, name, big, sub, a, x, art = '', wide) => C.push({ wide, el: (last) => h`<button class="${(wide || last) && 'wide'}" data-f="${f}" data-a="${a}" data-x="${x}">${land(f)}<small>${ico(icon)}${name}</small><strong>${big}</strong>${sub && h`<span>${sub}</span>`}${art}</button>` });
  if (T.list.length) box('comida', 'food', plural(T.list.length, 'comida', 'comidas'), T.kcal != null ? h`${num(T.kcal, 0)}<em> kcal</em>` : 'Anotada', T.kcal != null && tag('est'), 'diadet', '', h`<div class="plt">${T.list.slice(0, 4).map(m => foodPic(m.title))}</div>`, true);
  if (w.length) { const min = sum(w, x => x.min), km = sum(w, x => x.km); box('entrenos', 'gym', w.length > 1 ? `${w.length} entrenos` : 'Entreno', km > 0 ? h`${num(km)}<em> km</em>` : min ? h`${min}<em> min</em>` : 'Hecho', w.map(x => x.title).join(', '), 'go', 'entreno-' + w[0].id); } else if (X.t.isRest) box('entrenos', 'moon', 'Entreno', 'Descanso', '', 'diaset', d + '|t');
  if (y.sleep > 0) box('whoop', 'moon', 'Sueño', hm(y.sleep), y.recovery != null && `Recuperación ${num(y.recovery, 0)}\u00a0%`, 'diabody', d);
  if (G.length) box('gastos', 'money', plural(G.length, 'gasto', 'gastos'), eur(sum(G, x => x.amount)), '', 'gomes', '', h`<div class="lgs">${G.slice(0, 4).map(t => logo(t.title || t.cat, 'sm', t.cat))}</div>`);
  if (K.length) box('tareas', 'check', K.length > 1 ? 'Tareas hechas' : 'Tarea hecha', K.length, K.slice(0, 2).map(t => t.title).join(', '), 'go', 'tareas');
  if (E.length) box('agenda', 'cal', 'Agenda', E.length > 1 ? E.length : E[0].time || 'Todo el día', E.slice(0, 2).map(e => e.title).join(', '), 'go', 'agenda');
  if (y.mood || y.energy) box('dia', 'heart', 'Estado', y.mood ? MOOD[y.mood - 1] : `Energía ${ENER[y.energy - 1].toLowerCase()}`, y.mood && y.energy && `Energía ${ENER[y.energy - 1].toLowerCase()}`, 'diabody', d, y.mood && h`<i class="fc">${face(y.mood)}</i>`);
  const N = C.filter(c => !c.wide).length; return C.length > 0 && h`<div class="dmo">${C.map((c, i) => c.el(i === C.length - 1 && N % 2 === 1))}</div>`;
}
act.diadet = () => $('#ddet')?.closest('.s').scrollIntoView({ behavior: 'smooth', block: 'start' });
const nav = (title, a, back, fwd, wb, wf) => h`<div class="mnav">${ibtn('back', a, '-1', wb)}<b>${title}</b>${fwd ? ibtn('next', a, '1', wf) : h`<span class="ib"></span>`}</div>`;

function card(X, [k, n, icon]) {
  const P = X[k], w = Q.PART[k], rest = k === 't' && P.isRest, one = k === 't' && P.list.length === 1, f = k !== 't' ? [P.f, P.text] : one ? [P.list[0].v, P.list[0].text] : null;
  const why = k === 't' ? rest ? P.rest === 'plan' ? 'Descanso previsto' : joinS(['Descanso adaptado', (S.get('scores', X.d) || {}).why?.toLowerCase()]) : P.rest === 'no' && !P.n ? 'Sin entreno' : !P.n ? 'Sin anotar' : one ? P.list[0].w.title : plural(P.n, 'entreno', 'entrenos') : k === 'c' && !P.T.n && P.v == null ? 'Sin anotar' : '';
  return h`<button class="dimc d-${k}" data-a="diaset" data-x="${X.d}|${k}"><header><span class="ric">${ico(rest ? 'moon' : icon)}</span><span><b>${k === 't' ? tName(X) : n}</b><small>${joinS([why, P.v != null ? `${dec(P.v * w / 100)} de ${w} puntos` : `${w} % de la nota`])}</small></span>${P.v != null ? h`<strong>${sh(P.v)}</strong>` : h`<span class="ponme">${ico('plus')}</span>`}</header>
    ${f && !rest && h`<div class="fx">${Q.FACT[k].map(([id, name]) => h`<span class="${f[0][id] == null && 'no'}"><i><u style="width:${f[0][id] ?? 0}%"></u></i><small>${name}</small></span>`)}</div>`}${k === 't' && P.list.length > 1 && h`<div class="fx">${P.list.map(x => h`<span class="${x.score == null && 'no'}"><i><u style="width:${x.score ?? 0}%"></u></i><small>${x.w.title}${x.extra ? ' (extra)' : ''}</small></span>`)}</div>`}</button>`;
}
function day(D, s, now) {
  const d = bd || now.date, X = Q.score(D, s, d, now), A = B.analyse(D, s, d, now), T = A.food, old = !X.closed && past(X, firstDay(D), now) ? OLD.score(D, s, d, now).total : null;
  const items = [...T.list.map(m => ({ t: m.time, title: m.title, v: m.kcal != null ? `${num(m.kcal, 0)} kcal` : 'sin kcal', a: 'mealopen', x: m.id })), ...A.works.map(({ w, kcal }) => ({ t: w.startedAt, title: w.title, v: w.min ? `${w.min} min` : kcal != null ? `${num(kcal, 0)} kcal` : '', a: 'go', x: 'entreno-' + w.id, ex: true }))].sort((a, b) => (a.t || '99') < (b.t || '99') ? -1 : 1);
  const hero = h`${nav(d === now.date ? `Hoy, ${longDate(d).split(' de ')[0]}` : cap(longDate(d)), 'dianav', 1, d < now.date, 'Día anterior', 'Día siguiente')}${reel(D, s, d, now)}<div class="scoreh"><button class="rgb" data-a="diaset" data-x="${d}" aria-label="${X.closed ? 'Cambiar la nota' : 'Poner nota'}">${X.closed || X.ready != null ? rings(X, 'lg') : new Safe(String(rings(X, 'lg')).replace(/<text.*<\/text>/, '<path class="rpl" d="M80 58v44M58 80h44"/>'))}</button><h2>${X.closed ? X.word : X.ready != null ? 'Lista para guardar' : d === now.date ? 'Día en marcha' : 'Sin nota'}</h2>${X.closed ? h`<p class="eqn">${DIM.map(([k], i) => h`${i > 0 && ' + '}<b class="d-${k}">${dec(X[k].v * Q.PART[k] / 100)}</b>`)} = ${dec(X.total)}</p>` : h`<p class="eqn">${X.miss.length > 0 ? `Falta ${X.miss.join(', ').replace(/, ([^,]*)$/, ' y $1')}` : ''}${old != null ? h`<br>Nota anterior: ${old}` : ''}</p>`}</div>`;
  const body = h`<div class="btns lead-btns">${btn(X.closed ? X.newer ? 'Revisar la nota' : 'Cambiar la nota' : 'Poner nota', 'diaset', d, X.closed && !X.newer ? 'soft' : 'hot', X.closed ? 'edit' : 'check')}</div>
    ${mosaic(D, X, A, T, d)}
    <div class="btns addrow3">${btn('Comida', 'diameal', d, 'soft', 'food')}${btn('Entreno', 'diawork', d, 'soft', 'gym')}${btn('Estado', 'diabody', d, 'soft', 'heart')}</div>
    ${sec('La nota', h`<div class="dims">${DIM.map(k => card(X, k))}</div>`)}
    ${B.week(D, s, now.date, now).low && h`<div class="note">${ico('heart')}<div><b>Varios días comiendo muy poco</b><p>Si te notas sin fuerza, consúltalo.</p></div></div>`}
    ${T.kcal != null && A.need && sec('Comido y gastado', h`<div class="pts eb">${[['Comido', T.kcal, 'c'], ['Gastado', A.need, 'g']].map(([n, v, k]) => h`<div class="pt ${k}"><span>${n}</span><small>${num(v, 0)} kcal</small><i><u style="width:${(v / Math.max(T.kcal, A.need) * 100).toFixed(0)}%"></u></i></div>`)}</div>`, more('Detalle', 'diahow', d))}
    ${items.length > 0 && sec('Lo anotado', h`<div class="meals" id="ddet">${items.map(x => h`<button data-a="${x.a}" data-x="${x.x}">${x.ex ? h`<span class="ric" data-f="entrenos">${ico('gym')}</span>` : foodPic(x.title)}<span><b>${x.title}</b>${x.t && h`<small>${x.t}</small>`}</span><span class="kc ${x.ex && 'ex'}">${x.v}</span></button>`)}</div>`)}
    ${items.length > 0 && h`<div class="btns" style="margin-top:22px">${btn(S.own ? 'Preguntar a una IA' : 'Preguntar a Claude', 'diaai', d, 'soft wide', 'spark')}</div>`}`;
  return { hero, body };
}
const bigN = P => h`<div class="huge">${sh(P.total)}</div><p class="under">${P.of ? `${P.ok} de ${plural(P.of, 'día', 'días')} con nota${P.running && P.ok ? ', en curso' : ''}` : 'Aún sin días terminados'}</p>`;
const dims = (P, dif) => h`<div class="dims mini">${DIM.map(([k, n, icon]) => h`<div class="dimc d-${k}"><header><span class="ric">${ico(icon)}</span><span><b>${n}</b>${dif && h`<small>${Math.abs(dif[k]) < .5 ? 'Igual que antes' : `${dif[k] > 0 ? '+' : '−'}${num(Math.abs(dif[k]), 0)} puntos`}</small>`}</span><strong>${sh(P[k])}</strong></header><div class="fx"><span><i><u style="width:${P[k] ?? 0}%"></u></i></span></div></div>`)}</div>`;
const facts = P => (P.sessions > 0 || P.rests > 0) && h`<div class="stats"><div><small>Entrenos</small><b>${P.sessions}</b></div><div><small>Descansos</small><b>${P.rests}</b></div>${P.quality != null && h`<div><small>Media de los entrenos</small><b>${sh(P.quality)}</b></div>`}</div>`;
function week(D, s, now) {
  const a = addDays(weekStart(now.date), wk * 7), b = addDays(a, 6), P = Q.period(D, s, a, b, now), n = wk ? 7 : Math.max(1, P.of), R = Q.period(D, s, addDays(a, -7), addDays(a, n - 8), now), dif = Q.versus(P, R), todo = P.days.filter(x => !x.fut && !x.closed && x.any && x.d < now.date), m = x => monthName(x).slice(0, 3);
  const hero = h`${nav(wk ? `${+a.slice(8)}${ym(a) === ym(b) ? '' : ' ' + m(a)} – ${+b.slice(8)} ${m(b)}` : 'Esta semana', 'diawk', 1, wk < 0, 'Semana anterior', 'Semana siguiente')}${bigN(P)}${stack(P.days, firstDay(D), now)}`;
  return { hero, body: h`${dims(P, dif)}${facts(P)}${todo.length > 0 && sec('Sin nota', h`<div class="chips">${todo.map(x => h`<button data-a="diaset" data-x="${x.d}">${cap(DAYS[dow(x.d)])}</button>`)}</div>`)}` };
}
function month(D, s, now) {
  const m = ym(addMonths(ym(now.date) + '-01', cm)), a = m + '-01', P = Q.period(D, s, a, monthEnd(a), now), first = firstDay(D), prev = Q.period(D, s, addMonths(a, -1), cm ? addDays(a, -1) : addDays(addMonths(a, -1), Math.max(1, P.of) - 1), now), dif = Q.versus(P, prev);
  const hero = h`${nav(cap(monthName(a)), 'diamon', 1, cm < 0, 'Mes anterior', 'Mes siguiente')}${bigN(P)}`;
  const best = P.days.filter(x => x.total != null).sort((p, q) => q.total - p.total)[0];
  const body = h`<div class="dcal"><header>${DAY1.map(x => h`<span>${x}</span>`)}</header><div>${Array.from({ length: dow(a) }, () => h`<i></i>`)}${coins(P.days, '', first, now)}</div></div>${best && P.ok > 1 && h`<button class="strip dbest" data-a="diago" data-x="${best.d}">${rings(best, 'sm')}<span class="dstx"><small>El mejor día</small><b>${cap(longDate(best.d))}</b></span>${ico('next')}</button>`}${dims(P, dif)}${facts(P)}`;
  return { hero, body };
}

/* ================= Poner la nota ================= */
let Z = null;
const zday = () => { const D = db(), r = { ...Z.rec, id: Z.d, closed: 0 }; return Q.score(D, st(), Z.d, stamp(), r); };
act.diaset = x => {
  const [d, k] = x.split('|'), old = S.get('scores', d); Z = { d, old, rec: { f: { ...(old?.f || {}) }, w: structuredClone(old?.w || {}), rest: old?.rest || '', why: old?.why || '' } };
  const el = Z.el = sheet(d === today() ? 'Tu nota de hoy' : `Nota, ${longDate(d)}`, h`<div class="cztop"><div id="czr"></div><div id="czl"></div></div><div id="cz"></div>`, { cls: 'full', foot: h`<button class="btn hot wide" data-a="czsave" id="czs"></button>` });
  const X = zday(); $('#czr', el).innerHTML = String(rings(X)); czdraw(); if (k) setTimeout(() => $('#cz-' + k, el)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 260);
};
const pick = (k, [id, name, , W], v, mine, text, wid = '') => h`<div class="fq ${v == null && 'no'}"><div><b>${name}</b><small>${joinS([text, v != null && !Q.LEVEL.includes(v) && String(sh(v))])}</small></div><div class="lv" role="radiogroup" aria-label="${name}">${Q.LEVEL.map((l, i) => h`<button data-a="czset" data-x="${id}|${l}|${wid}" role="radio" aria-checked="${v === l}" class="${v === l && mine == null && 'auto'}">${W[i]}</button>`)}</div></div>`;
const WHY = ['Cansancio', 'Molestias', 'Sin tiempo', 'Viaje', 'Otro plan'];
function czdraw() {
  const X = zday(), { el, rec } = Z, box = (k, n, body) => h`<section class="czb d-${k}" id="cz-${k}"><header><i></i><h3>${n}</h3><b>${sh(X[k].v)}</b></header>${body}</section>`, T = X.t;
  const train = h`${T.list.map(x => h`${(T.list.length > 1 || x.extra) && h`<h4>${x.w.title}${x.extra ? ', extra' : ''}</h4>`}${Q.FACT.t.map(f => pick('t', f, x.v[f[0]], x.mine[f[0]], x.text[f[0]], x.w.id))}`)}${(!T.n || T.skip.length > 0) && h`<div class="fq ${!T.rest && !rec.rest && 'no'}"><div><b>${T.n ? `${T.skip.map(p => p.title).join(', ')}, sin hacer` : T.planned.length ? T.planned.map(p => p.title).join(', ') : 'Sin entrenos anotados'}</b></div><div class="lv two" role="radiogroup" aria-label="Entreno">${[[T.rest === 'plan' ? 'plan' : 'adapt', 'Tocaba descansar'], ['no', 'No entrené']].map(([v, n]) => h`<button data-a="czrest" data-x="${v}" role="radio" aria-checked="${(rec.rest || T.rest) === v}">${n}</button>`)}</div></div>${T.planned.length > 0 && rec.rest && h`<div class="chips" role="radiogroup" aria-label="Motivo" style="margin-top:10px">${WHY.map(y => h`<button data-a="czwhy" data-x="${y}" role="radio" aria-checked="${rec.why === y}">${y}</button>`)}</div>`}`}`;
  $('#cz', el).innerHTML = String(h`${box('c', 'Comida', Q.FACT.c.map(f => pick('c', f, X.c.f[f[0]], rec.f[f[0]], X.c.text[f[0]])))}${box('t', tName(X), train)}${box('s', 'Sueño y descanso', Q.FACT.s.map(f => pick('s', f, X.s.f[f[0]], rec.f[f[0]], X.s.text[f[0]])))}`);
  $('#czl', el).innerHTML = String(lines(X)); const svg = $('.rings', el), m = mid(X); svg.classList.toggle('soft', X.ready == null);
  for (const [k] of DIM) { const c = $(`[data-k=${k}]`, svg), v = X[k].v ?? X[k].part; c.setAttribute('stroke-dasharray', dash(k, v)); c.classList.toggle('nil', !(v > 0)); } const t = $('text', svg); t.textContent = m; t.setAttribute('class', m.length > 2 ? 'sm' : '');
  const no = $$('.fq.no', el).length; $('#czs', el).textContent = X.ready != null ? `Guardar un ${sh(X.ready)}` : no ? `Guardar, ${no === 1 ? 'falta 1' : `faltan ${no}`}` : 'Guardar'; $('#czs', el).classList.toggle('soft', X.ready == null);
}
act.czset = x => { const [id, l, w] = x.split('|'), o = w ? Z.rec.w[w] ||= {} : Z.rec.f; o[id] = o[id] === +l ? undefined : +l; if (o[id] === undefined) delete o[id]; navigator.vibrate?.(8); czdraw(); };
act.czwhy = y => { Z.rec.why = Z.rec.why === y ? '' : y; czdraw(); };
act.czrest = v => { Z.rec.rest = Z.rec.rest === v ? '' : v; navigator.vibrate?.(8); czdraw(); };
act.czsave = () => {
  const { d, old, rec } = Z, X = zday(); S.put('scores', d, Q.seal(X, rec, Date.now())); closeSheet(true); if (X.ready != null) navigator.vibrate?.([20, 60, 30]);
  toast(X.ready != null ? `${sh(X.ready)}. ${Q.WORD[Q.band(X.ready)]}` : 'Guardado, sigue pendiente', 'Deshacer', () => old ? S.put('scores', d, old) : S.del('scores', d));
};

/* ================= Detalle y registros ================= */
act.diameal = d => act.meal('', d);
act.diawork = d => d === today() ? act.train() : act.add('workout|' + JSON.stringify({ date: d }));
/** Cómo estoy, sin teclado: dos escalas y dos cifras con más y menos. Solo se guarda lo que se toca. */
export const face = n => new Safe(`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="14" cy="16" r="2.2"/><circle cx="26" cy="16" r="2.2"/><path d="M12 ${27 - (n - 3) * 1.2}Q20 ${27 + (n - 3) * 3.4} 28 ${27 - (n - 3) * 1.2}"/></svg>`);
const bolt = n => h`<span class="bat" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => h`<i class="${i <= n && 'on'}"></i>`)}</span>`;
export const MOOD = ['Muy mal', 'Mal', 'Normal', 'Bien', 'Muy bien'], ENER = ['Sin fuerzas', 'Baja', 'Normal', 'Alta', 'A tope'];
act.diabody = d => {
  const D = db(), x = D.daily.find(y => y.id === d) || {}, prev = D.daily.filter(y => y.id < d && y.weight > 0).sort((a, b) => a.id < b.id ? 1 : -1)[0]?.weight, v = {}, get = k => k in v ? v[k] : x[k] ?? null, rnd = (n, k) => +n.toFixed(k);
  const el = sheet(d === today() ? '¿Cómo estás?' : cap(longDate(d)), h`<div id="dbd"></div>`, { sec: 'dia', foot: h`${btn('Más datos', 'dbmore', d, 'soft')}${btn('Guardar', 'dbsave', '', 'hot wide')}` });
  const scale = (k, t, W, f) => h`<div class="scl"><p><b>${t}</b><span>${get(k) ? W[get(k) - 1] : ''}</span></p><div role="radiogroup" aria-label="${t}">${W.map((w, i) => h`<button role="radio" aria-checked="${get(k) === i + 1}" aria-label="${w}" data-a="dbset" data-x="${k}|${i + 1}">${f(i + 1)}</button>`)}</div></div>`;
  const step = (k, t, u, dec) => h`<div class="stp"><small>${t}</small><div><button data-a="dbstep" data-x="${k}|-1" aria-label="Menos ${t.toLowerCase()}">${ico('minus')}</button><label><input class="xl" inputmode="decimal" data-db="${k}" value="${get(k) == null ? '' : num(get(k), dec)}" placeholder="—" aria-label="${t}"><em>${u}</em></label><button data-a="dbstep" data-x="${k}|1" aria-label="Más ${t.toLowerCase()}">${ico('plus')}</button></div></div>`;
  const draw = () => { $('#dbd', el).innerHTML = String(h`${scale('mood', 'Ánimo', MOOD, face)}${scale('energy', 'Energía', ENER, bolt)}<div class="stp2">${step('sleep', 'Sueño', 'h', 1)}${step('weight', 'Peso', 'kg', 1)}</div>`); }; draw();
  act.dbset = q => { const [k, n] = q.split('|'); v[k] = get(k) === +n ? null : +n; navigator.vibrate?.(8); draw(); };
  act.dbstep = q => { const [k, s] = q.split('|'), W = k === 'weight', c = get(k); v[k] = c == null ? W ? prev ? rnd(prev, 1) : 70 : 7.5 : rnd(Math.max(0, W ? rnd(c, 1) + s * .1 : c + s * .5), 1); if (!W) v[k] = Math.min(24, v[k]); draw(); };
  $('#dbd', el).oninput = e => { const k = e.target.dataset.db; if (!k) return; const n = readNum(e.target.value); v[k] = n > 0 && n < (k === 'sleep' ? 24.1 : 400) ? n : null; };
  act.dbsave = () => { const own = S.get('daily', d); if (!Object.keys(v).length) return closeSheet(true); closeSheet(true); save('daily', own ? d : null, { date: d, ...v }, true); toast('Anotado', 'Deshacer', () => own ? S.put('daily', d, own) : S.del('daily', d)); };
  act.dbmore = q => { closeSheet(true); const own = S.get('daily', q); own ? act.edit('daily|' + q) : act.add('daily|' + JSON.stringify({ date: q, energy: null, mood: null, sleep: null, weight: null, ...v })); };
};
act.diahow = d => { const A = B.analyse(db(), st(), d, stamp()), r = (t, sub, v) => h`<div class="row"><span class="rt"><b>${t}</b><small>${sub}</small></span><span class="rr"><strong>${v}</strong></span></div>`;
  sheet('Gasto del día', h`<p>${tag('est')}</p><div class="rows" style="margin-top:10px">${r('Cuerpo', `Reposo ${num(A.rest, 0)} × 1,4`, num(A.base, 0))}${A.works.map(({ w, kcal, src }) => r(w.title, src === 'dato' ? 'WHOOP' : src ? joinS([w.km && `${num(w.km)} km`, w.min && `${w.min} min`, `${num(A.kg)} kg`]) : 'Falta la duración', kcal != null ? num(kcal, 0) : '—'))}${r('Total', F.AIMS[st().bAim]?.n || 'Mantenerme', num(A.need, 0))}</div>`, { sec: 'dia', foot: btn('Mis datos', 'diadata', '', 'soft wide') }); };
act.diadata = () => { act.close(); act.foodgoal(); };
if (!S.own) act.diaai = d => {
  const run = () => { go('asistente'); act.askai(`Analiza ${d === today() ? 'mi día de hoy' : `mi día del ${longDate(d)}`}: qué he comido y cuánto ejercicio he hecho. Dime en pocas frases qué tal ha ido y dos mejoras concretas. Sin dietas restrictivas.`); };
  st().aiHealth ? run() : ask('¿Dejar que Claude lo vea?', 'Verá tus comidas, entrenos y registros de salud.', 'Permitir', () => { S.setSettings({ aiHealth: true }); run(); });
};

/* ---------- Versiones pequeñas para otras pantallas ---------- */
export function daysCard(D, s) {
  const now = stamp(), W = Array.from({ length: 7 }, (_, i) => Q.score(D, s, addDays(now.date, i - 6), now)), X = W[6], Y = W[5], first = firstDay(D), late = now.min < 840 && !Y.closed && Y.any && first <= Y.d, on = !X.closed && (now.min >= 1200 || X.ready != null);
  return h`<section class="scard dcard" data-f="dia" aria-label="Mis días">${land('dia')}<button class="dch" data-a="diago" data-x="${now.date}"><strong>Mis días</strong><span>Resumen y nota</span>${ico('next')}</button><div class="dw7">${coins(W, now.date, first, now)}</div>${(late || on || X.newer) && h`<div class="btns">${btn(late ? 'Poner nota a ayer' : X.newer ? 'Revisar la nota' : 'Poner nota a hoy', 'diaset', late ? Y.d : now.date, 'inv wide', 'check')}</div>`}</section>`;
}
export function dayStrip(D, s, d, always) {
  const X = Q.score(D, s, d, stamp()); if (!X.any && !always) return '';
  return h`<button class="strip" data-a="diago" data-x="${d}">${rings(X, 'sm')}<span class="dstx"><b>${X.closed ? X.word : 'Nota pendiente'}</b><small>${joinS(DIM.filter(([k]) => X[k].v != null).map(([k, n]) => `${k === 't' ? tName(X) : n} ${sh(X[k].v)}`)) || (d === today() ? 'Se cierra al final del día' : 'Sin cerrar')}</small></span>${ico('next')}</button>`;
}
