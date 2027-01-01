// Mis días: la nota 40/40/20, el resumen de cada día, y la semana y el mes con los mismos datos.
import { sportIco } from './sport.js';
import { foodPic } from './dish.js';
import { h, Safe, ico, today, addDays, stamp, longDate, relDate, num, plural, cap, dow, DAY1, DAYS, sum, ym, monthEnd, monthName, addMonths, weekStart, readNum, eur } from './util.js';
import * as S from './store.js';
import * as F from './food.js';
import * as B from './balance.js';
import * as Q from './score.js';
import * as MO from './month.js';
import * as WL from './wlive.js';
import { act, $, $$, sheet, closeSheet, btn, ask, tag, toast, onHydrate, duo } from './ui.js';
import { logo } from './brand.js';
import { db, st, go, save, fhero, tabs, sec, more, ibtn } from './core.js';
import { V, rerender } from './views-main.js';
import { land } from './land.js';
import { trail, GOAL } from './steps.js';

const joinS = a => a.filter(Boolean).join(' · '), sh = v => v == null ? '–' : Q.show(v);
const GI = { c1: 'food', c2: 'leaf', c3: 'bolt', c4: 'cake', c5: 'food', s1: 'moon', s2: 'moon', s3: 'timer', s4: 'sun', p: 'run', t1: 'timer', t2: 'gym', t: 'gym' };
export const DIM = [['c', 'Comida', 'food'], ['t', 'Entreno', 'gym'], ['s', 'Sueño', 'moon']], tName = X => X.t.off ? 'Descanso' : 'Entreno';
let bd = null, tab = 'dia', wk = 0, cm = 0;
act.diago = d => { tab = 'dia'; bd = d && d < today() ? d : null; location.hash === '#dia' ? rerender() : go('dia'); };
act.dianav = n => { const d = addDays(bd || today(), +n); bd = d >= today() ? null : d; rerender(); };
act.diatab = k => { tab = k; wk = cm = 0; location.hash === '#dia' ? rerender() : go('dia'); };
act.diawk = n => { wk = Math.min(0, wk + +n); rerender(); };
act.diamon = n => { cm = Math.min(0, cm + +n); vs = ''; rerender(); };

/* ---------- La nota: un anillo en tres tramos, tan largos como lo que pesa cada pilar ---------- */
const CIR = 2 * Math.PI * 65, SEG = { c: [0, .4], t: [.4, .4], s: [.8, .2] }, LG = 17, MI = 21;
const len = (k, w) => SEG[k][1] * CIR - w - 5, turn = (k, w) => ((SEG[k][0] * CIR + (w + 5) / 2) / CIR * 360 - 90).toFixed(1), dash = (k, v, w = LG) => `${(Math.max(0, Math.min(100, v || 0)) / 100 * len(k, w)).toFixed(1)} ${CIR.toFixed(1)}`;
/** Puntos hasta donde llegaría el tramo si se entrena. */
const dots = l => `${Array.from({ length: Math.max(1, Math.floor(l / 13) + 1) }, () => '.1 12.9').join(' ')} 0 ${CIR.toFixed(1)}`;
/** La nota que se enseña: la confirmada, la estimada o, hoy, la que se lleva. */
export const shown = X => X.total ?? X.live ?? null;
const val = P => P.off ? null : P.v ?? P.est ?? null, lab = P => P.off ? 'Libre' : sh(val(P)), mid = X => shown(X) != null ? String(sh(shown(X))) : '–';
const arcs = (X, w) => DIM.map(([k]) => { const v = X[k] ? val(X[k]) ?? (X.open ? X[k].part : 0) : 0, a = `cx="80" cy="80" r="65" stroke-width="${w}" transform="rotate(${turn(k, w)} 80 80)"`; return `<circle class="rt0 r-${k}" ${a} stroke-dasharray="${dash(k, 100, w)}"/><circle class="r-${k} ${v > 0 ? '' : 'nil'}" data-k="${k}" ${a} stroke-dasharray="${dash(k, v, w)}"/>${k === 't' && X.pend && w === LG ? `<circle class="rpd" ${a} stroke-dasharray="${dots(len(k, w) * X.pend.train / 100)}"/>` : ''}`; }).join('');
export function rings(X, size = '') {
  const m = mid(X), say = DIM.map(([k, n]) => `${n} ${X[k].off ? 'libre' : val(X[k]) == null ? 'pendiente' : sh(val(X[k]))}`).join(', ');
  return new Safe(`<svg viewBox="0 0 160 160" class="rings ${size} ${shown(X) != null ? '' : 'soft'}" role="img" aria-label="Nota ${shown(X) != null ? m : 'pendiente'}${X.est ? ', estimada' : ''}. ${say}">${arcs(X, size === 'sm' ? MI : LG)}<text x="80" y="82" class="${m.length > 2 ? 'sm' : ''}">${m}</text></svg>`);
}
/** Un día en pequeño: su nota o un más si le falta algo. */
function coin(x, now) {
  const today1 = x.d === now.date, v = x.fut ? null : shown(x), n = v != null ? sh(v) : x.any || today1 ? '+' : '';
  return { say: x.fut ? 'aún no' : v != null ? `${n}, ${x.pend ? 'falta el entreno' : today1 && !x.closed ? 'de momento' : Q.WORD[Q.band(v)]}${x.est ? ', estimada' : ''}` : x.any || today1 ? 'pendiente' : 'sin datos', svg: new Safe(`<svg viewBox="0 0 160 160" class="rings mi ${x.fut ? 'fut' : v == null ? x.any || today1 ? 'soft' : 'none' : ''}" aria-hidden="true">${arcs(x, MI)}<text x="80" y="83" class="${String(n).length > 2 ? 'sm' : ''}">${n}</text></svg>`) };
}
const coins = (L, sel, now) => L.map(x => { const c = coin(x, now); return h`<button data-a="diago" data-x="${x.d}" class="${x.d === sel && 'sel'} ${x.d === now.date && 'now'}" ${x.fut && new Safe('disabled')} aria-current="${x.d === sel}" aria-label="${longDate(x.d)}: ${c.say}${x.t?.isRest ? ', descanso' : ''}"><em>${DAY1[dow(x.d)]}</em>${c.svg}<small>${+x.d.slice(8)}</small></button>`; });
const lines = X => h`<span class="tri">${DIM.map(([k, n]) => h`<span class="d-${k}"><i></i><span>${k === 't' ? tName(X) : n}</span><b class="${val(X[k]) == null && 'no'}">${lab(X[k])}</b></span>`)}</span>`;
/** Días apilados: cada tramo es lo que ese pilar aporta a la nota. */
const stack = (D, now) => h`<div class="wks">${D.map(x => h`<button data-a="diago" data-x="${x.d}" class="${x.d === now.date && 'now'}" ${x.fut && new Safe('disabled')} aria-label="${longDate(x.d)}: ${x.total != null ? sh(x.total) : x.fut ? 'aún no' : 'pendiente'}${x.t?.isRest ? ', descanso' : ''}"><small>${x.total != null ? sh(x.total) : ''}</small><span class="wbar ${x.total == null && 'nil'}">${x.total != null && DIM.map(([k]) => h`<i class="d-${k}" style="height:${((val(x[k]) || 0) * Q.PART[k] / (x.wt || 100)).toFixed(1)}%"></i>`)}</span><em>${DAY1[dow(x.d)]}${x.t?.isRest && h`<u></u>`}</em></button>`)}</div>`;
/* ================= Pantalla ================= */
V.dia = () => {
  const D = db(), now = stamp(), s = st(), X = { dia: day, semana: week, mes: month }[tab](D, s, now);
  return h`${fhero('Mis días', ibtn('target', 'foodgoal', '', 'Mis datos'), h`${tabs(tab, 'diatab', [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']])}${X.hero}`, 'dia')}${X.body}`;
};
/** Semanas seguidas que se pasan con el dedo. La elegida queda a la vista. */
function reel(D, s, d, now) {
  const cur = weekStart(now.date), w = weekStart(d), a = w < addDays(cur, -28) ? w : addDays(cur, -28);
  return h`<div class="dwk" aria-label="Días">${Array.from({ length: 5 }, (_, i) => { const o = addDays(a, i * 7); return o <= cur && h`<div class="${o === w && 'on'}">${coins(Array.from({ length: 7 }, (_, j) => { const x = addDays(o, j); return x > now.date ? { d: x, fut: true } : Q.score(D, s, x, now); }), d, now)}</div>`; })}</div>`;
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
  if (w.length) { const min = sum(w, x => x.min), km = sum(w, x => x.km); box('entrenos', 'gym', w.length > 1 ? `${w.length} entrenos` : 'Entreno', km > 0 ? h`${num(km)}<em> km</em>` : min ? h`${min}<em> min</em>` : 'Hecho', w.map(x => x.title).join(', '), 'go', 'entrenodia-' + d); } else if (X.t.off) box('entrenos', 'moon', 'Entreno', 'Descanso', '', 'diaset', d + '|t');
  if (y.sleep > 0) box('whoop', 'moon', 'Sueño', hm(y.sleep), y.recovery != null && `Recuperación ${num(y.recovery, 0)}\u00a0%`, 'diabody', d);
  if (y.steps > 0) box('pasos', 'run', 'Pasos', num(y.steps, 0), '', 'metric', 'steps', trail(Math.min(1, y.steps / GOAL), 190));
  if (G.length) box('gastos', 'money', plural(G.length, 'gasto', 'gastos'), eur(sum(G, x => x.amount)), '', 'gomes', '', h`<div class="lgs">${G.slice(0, 4).map(t => logo(t.title || t.cat, 'sm', t.cat))}</div>`);
  if (K.length) box('tareas', 'check', 'Tareas', h`${K.length}<em> ${K.length > 1 ? 'hechas' : 'hecha'}</em>`, K.slice(0, 2).map(t => t.title).join(', '), 'go', 'tareas');
  if (E.length) box('agenda', 'cal', 'Agenda', E.length > 1 ? E.length : E[0].time || 'Todo el día', E.slice(0, 2).map(e => e.title).join(', '), 'go', 'agenda');
  if (y.mood || y.energy) box('dia', 'heart', 'Estado', y.mood ? MOOD[y.mood - 1] : `Energía ${ENER[y.energy - 1].toLowerCase()}`, y.mood && y.energy && `Energía ${ENER[y.energy - 1].toLowerCase()}`, 'diabody', d, y.mood && h`<i class="fc">${face(y.mood)}</i>`);
  const N = C.filter(c => !c.wide).length; return C.length > 0 && h`<div class="dmo">${C.map((c, i) => c.el(i === C.length - 1 && N % 2 === 1))}</div>`;
}
act.diadet = () => $('#ddet')?.closest('.s').scrollIntoView({ behavior: 'smooth', block: 'start' });
const near = (v, u) => { const x = sh(v) - sh(u); return x ? `${Math.abs(x)} ${x > 0 ? 'más' : 'menos'} que tu media` : 'Igual que tu media'; };
/** Los tres pilares en tres pastillas que se tocan. */
export const pills3 = (X, a = 'diaset') => h`<div class="plr">${DIM.map(([k, n, icon]) => h`<button data-a="${a}" data-x="${X.d}|${k}" class="d-${k}" aria-label="${k === 't' ? tName(X) : n}, ${X[k].off ? 'libre' : val(X[k]) == null ? 'pendiente' : sh(val(X[k]))}"><i>${ico(icon)}</i><b class="${X[k].off && 'libre'}">${X[k].off ? 'Libre' : val(X[k]) == null ? ico('plus') : sh(val(X[k]))}</b></button>`)}</div>`;
/** Días anteriores con nota, confirmada o estimada. */
const before = (D, d, n) => Array.from({ length: n }, (_, i) => Q.score(D, st(), addDays(d, -i - 1), stamp()).total);
export const versusUsual = (D, d, v) => { const L = before(D, d, 30).filter(x => x != null); return L.length < 5 ? '' : near(v, sum(L) / L.length); };
const inRow = (D, now) => { const L = before(D, now.date, 90), n = L.findIndex(x => x == null); return (n < 0 ? L.length : n) + (Q.score(D, st(), now.date, now).closed ? 1 : 0); };
const nav = (title, a, back, fwd, wb, wf) => h`<div class="mnav">${ibtn('back', a, '-1', wb)}<b>${title}</b>${fwd ? ibtn('next', a, '1', wf) : h`<span class="ib"></span>`}</div>`;

/** Un pilar con lo que ha sumado y lo que ha restado. */
export function card(X, [k, n, icon]) {
  const P = X[k], v = val(P), rest = k === 't' && P.off, W = (P.why || []).filter(x => x.text), none = k === 's' ? 'Sin datos de sueño' : k === 'c' ? P.T.n ? 'Faltan comidas' : 'Sin anotar' : 'Sin anotar';
  return h`<button class="dimc d-${k}" data-a="${k === 'c' && v == null ? 'fullday' : 'diaset'}" data-x="${k === 'c' && v == null ? X.d : `${X.d}|${k}`}"><header><span class="ric">${ico(rest ? 'moon' : icon)}</span><span><b>${k === 't' ? tName(X) : n}</b><small>${rest ? 'No cuenta para la nota' : v == null ? k === 't' && X.pend ? `Sin entrenar cuenta ${sh(X.pend.none)}` : none : X.open && !X.closed ? `${Q.PART[k]} % de la nota` : `${num(v * Q.PART[k] / X.wt, 0)} de ${num(Q.PART[k] * 100 / X.wt, 0)} puntos`}</small></span>${rest ? h`<strong class="libre">Libre</strong>` : v != null ? h`<strong>${sh(v)}</strong>` : h`<span class="ponme">${ico('plus')}</span>`}</header>${v != null && h`<i class="dbar"><u style="width:${v.toFixed(0)}%"></u></i>`}${k === 't' && P.duo && duo(P.duo)}
    ${W.length > 0 && h`<ul class="dwhy">${[...W].sort((a, b) => a.ok - b.ok).map(x => h`<li class="${x.ok > 0 ? 'g' : x.ok < 0 ? 'b' : ''}"><i>${ico(x.ok > 0 ? 'up' : x.ok < 0 ? 'down' : 'minus')}</i>${x.text}</li>`)}</ul>`}</button>`;
}
function day(D, s, now) {
  const d = bd || now.date, X = Q.score(D, s, d, now), A = B.analyse(D, s, d, now), T = A.food, v = shown(X), lack = !X.open && v == null, sure = X.closed && !X.newer, fix = !X.closed && !(X.open && (now.min >= 1200 || X.ready != null));
  const items = [...T.list.map(m => ({ t: m.time, title: m.title, v: m.kcal != null ? `${num(m.kcal, 0)} kcal` : '', a: 'mealopen', x: m.id, pic: foodPic(m.title) })), ...A.works.map(({ w, kcal }) => ({ t: w.startedAt, title: w.title, v: joinS([w.km > 0 && `${num(w.km)} km`, w.min && `${w.min} min`]) || (kcal != null ? `${num(kcal, 0)} kcal` : ''), a: 'go', x: 'entreno-' + w.id, pic: sportIco(w) })), ...D.events.filter(e => e.date === d && e.time).map(e => ({ t: e.time, title: e.title, v: e.end ? `Hasta las ${e.end}` : '', a: 'open', x: 'event|' + e.id, f: 'agenda', i: 'cal' }))].sort((a, b) => (a.t || '99') < (b.t || '99') ? -1 : 1);
  const hero = h`${nav(d === now.date ? `Hoy, ${longDate(d).split(' de ')[0]}` : cap(longDate(d)), 'dianav', 1, d < now.date, 'Día anterior', 'Día siguiente')}${reel(D, s, d, now)}<div class="scoreh"><button class="rgb" data-a="${lack ? X.t.blind && X.c.est != null ? 'diaset' : 'fullday' : fix ? 'diaset' : 'dianota'}" data-x="${d}" aria-label="${lack ? 'Completar el día' : X.closed ? 'Cambiar la nota' : 'Ajustar la nota'}">${v != null ? rings(X, 'lg') : new Safe(String(rings(X, 'lg')).replace(/<text.*<\/text>/, '<path class="rpl" d="M80 58v44M58 80h44"/>'))}</button><h2>${v != null ? X.pend ? 'Falta el entreno' : X.open && !X.closed ? 'De momento' : Q.WORD[Q.band(v)] : X.open ? 'Día en marcha' : X.t.blind && X.c.est != null ? 'Falta el entreno' : X.c.T.n ? 'Faltan comidas' : 'Sin comidas anotadas'}</h2><p class="eqn">${X.est || X.pend ? tag('est') : ''}${v != null && !X.open ? versusUsual(D, d, v) : ''}</p>${X.pend && sh(X.pend.reach) - sh(v) > 1 && h`<button class="rch" data-a="diawork" data-x="${d}"><i>${ico('gym')}</i><span>Si entrenas</span><b>${sh(v)}</b>${ico('next')}<strong>${sh(X.pend.reach)}</strong></button>`}${pills3(X)}</div>`;
  const body = h`<div class="btns lead-btns">${X.c.est == null ? btn('Contar lo que comí', 'fullday', d, 'hot', 'spark') : btn(sure ? 'Cambiar la nota' : X.newer ? 'Revisar la nota' : fix ? 'Ajustar la nota' : 'Cerrar el día', fix ? 'diaset' : 'dianota', d, sure || fix ? 'soft' : 'hot', sure || fix ? 'edit' : 'check')}</div>
    ${(v != null || X.any) && sec(v != null ? `Por qué un ${sh(v)}` : 'La nota', h`<div class="dims">${DIM.map(k => card(X, k))}</div>`)}
    ${v != null && X.gain.length > 0 && sec('Puntos perdidos', h`<div class="gns">${X.gain.slice(0, 4).map(g => h`<button data-a="diaset" data-x="${d}|${g.k}" class="d-${g.k}"><span class="ric">${ico(GI[g.id] || 'gym')}</span><span><b>${g.name}</b>${g.text && h`<small>${g.text}</small>`}<u style="--w:${(g.pts / X.gain[0].pts * 100).toFixed(0)}%"></u></span><strong>−${num(g.pts, 0)}</strong></button>`)}</div>`, h`<b class="gnt">−${num(X.pend ? sum(X.gain, g => g.pts) : 100 - v, 0)}</b>`)}
    ${monthRow(D, s, d, now)}
    ${mosaic(D, X, A, T, d)}
    <div class="btns addrow3">${btn('Comida', 'diameal', d, 'soft', 'food')}${btn('Entreno', 'diawork', d, 'soft', 'gym')}${btn('Estado', 'diabody', d, 'soft', 'heart')}</div>
    ${items.length > 0 && sec('Hora a hora', h`<ol class="hilo" id="ddet">${items.map(x => h`<li><time>${x.t || ''}</time><button data-a="${x.a}" data-x="${x.x}">${x.pic || h`<span class="ric" data-f="${x.f}">${ico(x.i)}</span>`}<span><b>${x.title}</b>${x.v && h`<small>${x.v}</small>`}</span></button></li>`)}</ol>`)}
    ${B.week(D, s, now.date, now).low && h`<div class="note">${ico('heart')}<div><b>Varios días comiendo muy poco</b></div></div>`}
    ${T.kcal != null && A.need && sec('Comido y gastado', h`<div class="pts eb">${[['Comido', T.kcal, 'c'], ['Gastado', A.need, 'g']].map(([n, v, k]) => h`<div class="pt ${k}"><span>${n}</span><small>${num(v, 0)} kcal</small><i><u style="width:${(v / Math.max(T.kcal, A.need) * 100).toFixed(0)}%"></u></i></div>`)}</div>`, more('Detalle', 'diahow', d))}
    ${items.length > 0 && h`<div class="btns" style="margin-top:22px">${btn(S.own ? 'Preguntar a una IA' : 'Preguntar a Claude', 'diaai', d, 'soft wide', 'spark')}</div>`}`;
  return { hero, body };
}
/** La media de unos días, con el mismo anillo que un día. */
const mean = (P, dif, than) => { const none = P.total == null, X = { closed: !none, total: P.total, c: { v: P.c }, t: { v: P.t }, s: { v: P.s } }, x = dif && Math.round(dif.total);
  return h`<div class="avh">${none ? rings(X) : rings(X)}<div><h2>${none ? 'Sin notas' : Q.WORD[Q.band(P.total)]}</h2><p>${P.of ? `${P.ok} de ${plural(P.of, 'día', 'días')} con nota` : 'Aún sin días terminados'}</p>${dif && h`<span class="dlt">${x ? `${x > 0 ? '+' : '−'}${Math.abs(x)} que ${than}` : `Igual que ${than}`}</span>`}</div></div>`; };
/** Las notas del mes en una línea. Solo se unen días seguidos: los huecos se quedan huecos. */
function curve(all) {
  const on = all.map((x, i) => x.total != null ? i : -1).filter(i => i >= 0), L = all.slice(on[0] ?? 0, (on.at(-1) ?? 0) + 1);
  const n = L.length, X = i => 8 + i * 344 / Math.max(1, n - 1), Y = v => 96 - (Math.max(30, v) - 30) * 80 / 70, P = L.map((x, i) => x.total != null && { x: X(i), y: Y(x.total), d: x.d, v: sh(x.total) }), top = P.filter(Boolean).sort((a, b) => b.v - a.v)[0]; if (P.filter(Boolean).length < 3) return ''; let d = '', a = '', run = [];
  const end = () => { if (run.length > 1) { let s = `M${run[0].x.toFixed(1)} ${run[0].y.toFixed(1)}`; for (let i = 1; i < run.length; i++) { const p = run[i - 1], q = run[i], m = ((p.x + q.x) / 2).toFixed(1); s += `C${m} ${p.y.toFixed(1)} ${m} ${q.y.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`; } d += s; a += `${s}L${run.at(-1).x.toFixed(1)} 112L${run[0].x.toFixed(1)} 112Z`; } run = []; }; for (const p of P) p ? run.push(p) : end(); end();
  return new Safe(`<svg class="crv" viewBox="0 0 360 118" role="img" aria-label="Notas del mes, la mejor ${top.v}"><defs><linearGradient id="crg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path class="ca" d="${a}"/><path class="cl" d="${d}"/>${P.filter(Boolean).map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p === top ? 6 : 3}" class="${p === top ? 'tp' : ''}"/>`).join('')}<text x="${Math.min(344, Math.max(14, top.x)).toFixed(1)}" y="${(top.y - 12).toFixed(1)}">${top.v}</text></svg>`);
}
const dims = (P, dif) => h`<div class="dims mini">${DIM.map(([k, n, icon]) => h`<div class="dimc d-${k}"><header><span class="ric">${ico(icon)}</span><span><b>${n}</b>${dif && h`<small>${Math.abs(dif[k]) < .5 ? 'Igual que antes' : `${dif[k] > 0 ? '+' : '−'}${num(Math.abs(dif[k]), 0)} ${Math.round(Math.abs(dif[k])) === 1 ? 'punto' : 'puntos'}`}</small>`}</span><strong>${sh(P[k])}</strong></header><div class="fx"><span><i><u style="width:${P[k] ?? 0}%"></u></i></span></div></div>`)}</div>`;
const facts = (P, run) => (P.sessions > 0 || P.rests > 0 || run > 1) && h`<div class="stats fx${(run > 1) + (P.quality != null) + 2}">${run > 1 && h`<div><small>Días seguidos</small><b>${run}</b></div>`}<div><small>Entrenos</small><b>${P.sessions}</b></div><div><small>Descansos</small><b>${P.rests}</b></div>${P.quality != null && h`<div><small>Nota de entrenos</small><b>${sh(P.quality)}</b></div>`}</div>`;
function week(D, s, now) {
  const a = addDays(weekStart(now.date), wk * 7), b = addDays(a, 6), P = Q.period(D, s, a, b, now), n = wk ? 7 : Math.max(1, P.of), R = Q.period(D, s, addDays(a, -7), addDays(a, n - 8), now), dif = Q.versus(P, R), todo = P.days.filter(x => !x.fut && x.total == null && x.any && x.d < now.date), m = x => monthName(x).slice(0, 3);
  const hero = h`${nav(wk ? `${+a.slice(8)}${ym(a) === ym(b) ? '' : ' ' + m(a)} – ${+b.slice(8)} ${m(b)}` : 'Esta semana', 'diawk', 1, wk < 0, 'Semana anterior', 'Semana siguiente')}${mean(P, dif, 'la anterior')}${stack(P.days, now)}`;
  return { hero, body: h`${dims(P, dif)}${facts(P, P.running && inRow(D, now))}${todo.length > 0 && sec('Por completar', h`<div class="chips">${todo.map(x => h`<button data-a="diago" data-x="${x.d}">${cap(DAYS[dow(x.d)])}</button>`)}</div>`)}` };
}
/* ---------- El mes: nota, qué mejorar y comparar ---------- */
let vs = ''; const kept = new Map(); S.onChange(() => kept.clear());
/** Cada mes se calcula una vez; cambia si cambia algún dato. */
function look(D, s, m, now) { const k = [m, now.date, m === ym(now.date) ? Math.floor(now.min / 10) : '', D.daily.length, D.workouts.length].join(), L = kept.get(k); if (L) return L; if (kept.size > 40) kept.clear(); const x = MO.look(D, s, m, now); kept.set(k, x); return x; }
const short = m => cap(monthName(m + '-01').slice(0, 3)), full = m => monthName(m + '-01').split(' ')[0], named = (m, now) => m.slice(0, 4) === now.date.slice(0, 4) ? full(m) : monthName(m + '-01');
act.monthgo = m => { tab = 'mes'; wk = 0; vs = ''; const n = ym(today()); cm = m ? (+m.slice(0, 4) - +n.slice(0, 4)) * 12 + +m.slice(5) - +n.slice(5) : 0; location.hash === '#dia' ? rerender() : go('dia'); };
act.monthvs = m => { vs = m; rerender(); };
/** Seis meses en barras: lo que aporta cada pilar. */
const strip = (L, m) => h`<div class="wks mos">${L.map(x => { const v = x.v.total; return h`<button data-a="monthgo" data-x="${x.m}" aria-current="${x.m === m}" aria-label="${cap(full(x.m))}: ${v != null ? sh(v) : 'sin nota'}"><small>${v != null ? sh(v) : ''}</small><span class="wbar ${v == null && 'nil'}">${v != null && DIM.map(([k]) => h`<i class="d-${k}" style="height:${((x.P[k] ?? v) * Q.PART[k] / 100).toFixed(1)}%"></i>`)}</span><em>${short(x.m)}</em></button>`; })}</div>`;
/** Los días del mes en fila: cuanto más alta la barra, más puntos se fueron por ahí. */
const sky = (f, X) => { const M = new Map(f.days.map(y => [y.d, y.pts])), top = Math.max(f.days[0].pts, 4); return h`<span class="skl" aria-hidden="true">${X.P.days.map(x => { const p = M.get(x.d) || 0; return h`<i class="${x.fut && 'fut'} ${p >= 1 && 'on'}" style="height:${p >= 1 ? Math.max(18, p / top * 100).toFixed(0) : 10}%"></i>`; })}</span>`; };
const better = X => { const [a, ...R] = X.fix; if (!a) return ''; const gi = f => ico(f.icon);
  return sec('Qué mejorar', h`<button class="mfa d-${a.k}" data-a="monthfix" data-x="${X.m}|${a.id}"><span class="mfh1"><span class="ric">${gi(a)}</span><b>${a.title}</b><em>+${num(Math.max(1, a.pts), 0)}</em></span><span class="mfn"><strong>${a.big}</strong><span>${a.unit}${a.sub && h`<small>${a.sub}</small>`}</span></span>${sky(a, X)}</button>
  ${R.length > 0 && h`<div class="gns mfl">${R.slice(0, 4).map(f => h`<button data-a="monthfix" data-x="${X.m}|${f.id}" class="d-${f.k}"><span class="ric">${gi(f)}</span><span><b>${f.title}</b><small>${f.big} ${f.unit}</small><u style="--w:${(f.pts / a.pts * 100).toFixed(0)}%"></u></span><strong>+${num(Math.max(1, f.pts), 0)}</strong></button>`)}</div>`}`, h`<b class="gnt">puntos</b>`); };
act.monthfix = x => {
  const [m, id] = x.split('|'), now = stamp(), X = look(db(), st(), m, now), f = X.fix.find(y => y.id === id); if (!f) return;
  sheet(f.title, h`<div class="mfs d-${f.k}"><div class="mfn"><strong>${f.big}</strong><span>${f.unit}${f.sub && h`<small>${f.sub}</small>`}</span></div>${sky(f, X)}</div><h3 class="mfd">Los días que más restan</h3><div class="gns">${f.days.slice(0, 7).map(y => h`<button class="d-${f.k}" data-a="monthday" data-x="${y.d}"><span><b>${cap(longDate(y.d))}</b>${y.text && h`<small>${y.text}</small>`}</span><strong>−${num(Math.max(1, y.pts), 0)}</strong></button>`)}</div>`, { sec: 'dia' });
};
act.monthday = d => { closeSheet(true); act.diago(d); };
/** Dos meses cara a cara. */
function versus(D, s, X, L, now) {
  const O = L.filter(m => m !== X.m); if (!O.length) return ''; const prev = ym(addMonths(X.a, -1)), o = O.includes(vs) ? vs : O.includes(prev) ? prev : O.find(m => m < X.m) || O[0], Y = look(D, s, o, now), R = MO.duel(X, Y), d = MO.gap(X, Y), r = d == null ? null : Math.round(d), g = R.filter(x => x.ok > 0).length, b = R.filter(x => x.ok < 0).length;
  const side = (Z, c) => h`<div class="${c}">${rings({ closed: Z.v.total != null, total: Z.v.total, c: { v: Z.v.c }, t: { v: Z.v.t }, s: { v: Z.v.s } })}<b>${cap(named(Z.m, now))}</b><small>${Z.P.ok ? `${plural(Z.P.ok, 'nota', 'notas')}` : 'Sin notas'}</small></div>`;
  return sec('Comparar', h`${O.length > 1 && h`<div class="chips mvc" role="radiogroup" aria-label="Comparar con">${O.map(m => h`<button role="radio" aria-checked="${m === o}" data-a="monthvs" data-x="${m}">${cap(named(m, now))}</button>`)}</div>`}
  <div class="mvb"><div class="mvt">${side(Y, 'old')}<span class="mvd ${r > 0 ? 'g' : r < 0 ? 'b' : ''}">${r == null ? 'vs' : r ? `${r > 0 ? '+' : '−'}${Math.abs(r)}` : '='}</span>${side(X, '')}</div>
  ${g + b > 0 && h`<div class="mvk"><span class="g">${ico('up')}${plural(g, 'mejora', 'mejoras')}</span><span class="b">${ico('down')}${plural(b, 'baja', 'bajan')}</span></div>`}</div>
  ${R.length ? DIM.map(([k, n, icon]) => { const Z = R.filter(x => x.k === k); return Z.length > 0 && h`<div class="mvg d-${k}"><header><span class="ric">${ico(icon)}</span><b>${n}</b></header>${Z.map(x => h`<div class="mvr"><span>${x.id === k ? 'Nota' : x.name}</span><i class="${x.ok > 0 ? 'g' : x.ok < 0 ? 'b' : ''}" role="img" aria-label="${x.ok > 0 ? 'Mejor' : x.ok < 0 ? 'Peor' : 'Igual'}">${ico(x.ok ? x.up ? 'up' : 'down' : 'minus')}</i><div><u class="old" style="width:${x.pw.toFixed(0)}%"></u><em>${x.was}</em></div><div><u style="width:${x.pn.toFixed(0)}%"></u><em>${x.now}</em></div></div>`)}</div>`; }) : h`<p class="mvn">${WL.asking().busy ? 'Leyendo WHOOP' : 'Aún sin datos en los dos meses'}</p>`}`);
}
function month(D, s, now) {
  const n0 = ym(now.date), m = ym(addMonths(n0 + '-01', cm)), a = m + '-01'; WL.reach([ym(addMonths(a, -1)) + '-01', vs ? vs + '-01' : '9999'].sort()[0], now.date);
  const X = look(D, s, m, now), P = X.P, M = MO.months(D, now.date), end = cm < -5 ? ym(addMonths(a, 0)) : n0, six = Array.from({ length: 6 }, (_, i) => ym(addMonths(end + '-01', i - 5))).filter(x => x >= M.at(-1)), L = six.length > 1 ? six.map(x => look(D, s, x, now)) : [], pv = M.includes(ym(addMonths(a, -1))) ? look(D, s, ym(addMonths(a, -1)), now) : null, d = pv && MO.gap(X, pv), many = L.filter(x => x.v.total != null).length > 1;
  const hero = h`${nav(cap(monthName(a)), 'diamon', 1, cm < 0, 'Mes anterior', 'Mes siguiente')}${mean(P, d != null && { total: d }, full(pv?.m || m))}${many ? strip(L, m) : curve(P.days)}`;
  const ok = P.days.filter(x => x.total != null).sort((p, q) => q.total - p.total), ends = ok.length > 2 ? [['El mejor día', ok[0]], ['El peor día', ok.at(-1)]] : ok.length ? [['El mejor día', ok[0]]] : [];
  const body = h`${(X.v.c ?? X.v.t ?? X.v.s) != null && dims(X.v, d != null && Object.fromEntries(['c', 't', 's'].map(k => [k, P[k] != null && pv.P[k] != null ? sh(P[k]) - sh(pv.P[k]) : 0])))}${better(X)}${versus(D, s, X, M, now)}
    ${sec('Día a día', h`<div class="dcal"><header>${DAY1.map(x => h`<span>${x}</span>`)}</header><div>${Array.from({ length: dow(a) }, () => h`<i></i>`)}${coins(P.days, '', now)}</div></div>${ends.length > 0 && h`<div class="mbw">${ends.map(([t, x]) => h`<button data-a="diago" data-x="${x.d}">${rings(x, 'sm')}<span><small>${t}</small><b>${cap(DAYS[dow(x.d)])} ${+x.d.slice(8)}</b></span></button>`)}</div>`}${facts(P, P.running && inRow(D, now))}`)}`;
  return { hero, body };
}
/** El mes en una fila, para llegar desde el resumen del día. */
function monthRow(D, s, d, now) { const X = look(D, s, ym(d), now), v = X.v.total; return v != null && h`<button class="strip mrow" data-a="monthgo" data-x="${X.m}">${rings({ closed: true, total: v, c: { v: X.P.c }, t: { v: X.P.t }, s: { v: X.P.s } }, 'sm')}<span class="dstx"><small>Nota de ${full(X.m)}</small><b>${X.fix[0] ? X.fix[0].title : Q.WORD[Q.band(v)]}</b></span>${ico('next')}</button>`; }

/* ================= Poner la nota ================= */
let Z = null;
const zday = () => { const D = db(), r = { ...Z.rec, id: Z.d, closed: 0 }; return Q.score(D, st(), Z.d, stamp(), r); };
act.diaset = x => {
  const [d, k] = x.split('|'), old = S.get('scores', d); Z = { d, old, rec: { f: { ...(old?.f || {}) }, w: structuredClone(old?.w || {}), rest: old?.rest || '', why: old?.why || '' } };
  const el = Z.el = sheet(d === today() ? 'Tu nota de hoy' : `Nota, ${longDate(d)}`, h`<div class="cztop"><div id="czr"></div><div id="czl"></div></div><div id="cz"></div>`, { cls: 'full', foot: h`<button class="btn hot wide" data-a="czsave" id="czs"></button>` });
  const X = zday(); $('#czr', el).innerHTML = String(rings(X)); czdraw(); if (k) setTimeout(() => $('#cz-' + k, el)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 260);
};
const close = v => Q.LEVEL.reduce((a, l) => Math.abs(l - v) < Math.abs(a - v) ? l : a);
const pick = (k, [id, name, , W], v, mine, text, wid = '') => h`<div class="fq ${v == null && 'no'}"><div><b>${name}</b><small>${joinS([text, v != null && !Q.LEVEL.includes(v) && String(sh(v))])}</small></div><div class="lv" role="radiogroup" aria-label="${name}">${Q.LEVEL.map((l, i) => h`<button data-a="czset" data-x="${id}|${l}|${wid}" role="radio" aria-checked="${v != null && close(v) === l}" class="${v != null && mine == null && close(v) === l && 'auto'}">${W[i]}</button>`)}</div></div>`;
const WHY = ['Cansancio', 'Molestias', 'Sin tiempo', 'Viaje', 'Otro plan'];
/** Lleva el anillo a otra nota sin volver a dibujarlo. */
export function paint(svg, X) { for (const [k] of DIM) { const c = $(`[data-k=${k}]`, svg), v = val(X[k]) ?? X[k].part; c.setAttribute('stroke-dasharray', dash(k, v)); c.classList.toggle('nil', !(v > 0)); } }
/** Guarda la nota y deja deshacer. */
export function keep(d, old, rec, X) {
  S.put('scores', d, Q.seal(X, rec, Date.now())); closeSheet(true); if (X.ready != null) navigator.vibrate?.([20, 60, 30]);
  toast(!X.pend && (shown(X) ?? X.ready) != null ? `${sh(X.ready ?? shown(X))}. ${Q.WORD[Q.band(X.ready ?? shown(X))]}` : 'Guardado', 'Deshacer', () => old ? S.put('scores', d, old) : S.del('scores', d));
}
function czdraw() {
  const X = zday(), { el, rec } = Z, box = (k, n, body) => h`<section class="czb d-${k}" id="cz-${k}"><header><i></i><h3>${n}</h3><b>${lab(X[k])}</b></header>${body}</section>`, T = X.t;
  const train = h`${T.list.map(x => h`${(T.list.length > 1 || x.extra) && h`<h4>${x.w.title}${x.extra ? ', extra' : ''}</h4>`}${Q.FACT.t.map(f => pick('t', f, x.v[f[0]], x.mine[f[0]], x.text[f[0]], x.w.id))}`)}${(!T.n || T.skip.length > 0) && h`<div class="fq ${!T.rest && !rec.rest && 'no'}"><div><b>${T.n ? `${T.skip.map(p => p.title).join(', ')}, sin hacer` : T.planned.length ? T.planned.map(p => p.title).join(', ') : 'Sin entrenos anotados'}</b></div><div class="lv two" role="radiogroup" aria-label="Entreno">${[[T.rest === 'plan' ? 'plan' : 'adapt', 'Tocaba descansar'], ['no', 'No entrené']].map(([v, n]) => h`<button data-a="czrest" data-x="${v}" role="radio" aria-checked="${(rec.rest || T.rest) === v}">${n}</button>`)}</div></div>${T.planned.length > 0 && rec.rest && h`<div class="chips" role="radiogroup" aria-label="Motivo" style="margin-top:10px">${WHY.map(y => h`<button data-a="czwhy" data-x="${y}" role="radio" aria-checked="${rec.why === y}">${y}</button>`)}</div>`}`}`;
  $('#cz', el).innerHTML = String(h`${box('c', 'Comida', Q.FACT.c.map(f => pick('c', f, X.c.f[f[0]], rec.f[f[0]], X.c.text[f[0]])))}${box('t', tName(X), train)}${box('s', 'Sueño y descanso', Q.FACT.s.map(f => pick('s', f, X.s.f[f[0]], rec.f[f[0]], X.s.text[f[0]])))}`);
  $('#czl', el).innerHTML = String(lines(X)); const svg = $('.rings', el), m = mid(X); svg.classList.toggle('soft', shown(X) == null);
  paint(svg, X); const t = $('text', svg); t.textContent = m; t.setAttribute('class', m.length > 2 ? 'sm' : '');
  const no = $$('.fq.no', el).length; $('#czs', el).textContent = !X.pend && (X.ready ?? shown(X)) != null ? `Guardar un ${sh(X.ready ?? shown(X))}` : no ? `Guardar, ${no === 1 ? 'falta 1' : `faltan ${no}`}` : 'Guardar'; $('#czs', el).classList.toggle('soft', !!X.pend || (X.ready ?? shown(X)) == null);
}
act.czset = x => { const [id, l, w] = x.split('|'), o = w ? Z.rec.w[w] ||= {} : Z.rec.f; o[id] = o[id] === +l ? undefined : +l; if (o[id] === undefined) delete o[id]; navigator.vibrate?.(8); czdraw(); };
act.czwhy = y => { Z.rec.why = Z.rec.why === y ? '' : y; czdraw(); };
act.czrest = v => { Z.rec.rest = Z.rec.rest === v ? '' : v; navigator.vibrate?.(8); czdraw(); };
act.czsave = () => { const { d, old, rec } = Z; keep(d, old, rec, zday()); };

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
  const now = stamp(), W = Array.from({ length: 7 }, (_, i) => Q.score(D, s, addDays(now.date, i - 6), now)), X = W[6], Y = W[5], late = now.min < 840 && Y.total == null && Y.any, on = !X.closed && (now.min >= 1200 || X.ready != null), mv = look(D, s, ym(now.date), now).v.total;
  return h`<section class="scard dcard" data-f="dia" aria-label="Mis días">${land('dia')}<button class="dch" data-a="diago" data-x="${now.date}"><strong>Mis días</strong><span>${mv == null && 'Resumen y nota'}</span>${ico('next')}</button>${mv != null && h`<button class="dcm" data-a="monthgo" data-x="" aria-label="Nota del mes, ${sh(mv)}">${short(ym(now.date))}<b>${sh(mv)}</b></button>`}<div class="dw7">${coins(W, now.date, now)}</div>${(late || on || X.newer) && h`<div class="btns">${btn(late ? 'Completar ayer' : X.newer ? 'Revisar la nota' : 'Cerrar el día', late ? 'diago' : 'dianota', late ? Y.d : now.date, 'inv wide', 'check')}</div>`}</section>`;
}
export function dayStrip(D, s, d, always) {
  const X = Q.score(D, s, d, stamp()); if (!X.any && !always) return '';
  return h`<button class="strip" data-a="diago" data-x="${d}">${rings(X, 'sm')}<span class="dstx"><b>${shown(X) == null ? 'Nota pendiente' : X.pend ? 'Falta el entreno' : X.open && !X.closed ? 'De momento' : Q.WORD[Q.band(shown(X))]}</b><small>${joinS(DIM.filter(([k]) => X[k].off || val(X[k]) != null).map(([k, n]) => X[k].off ? 'Descanso' : `${n} ${sh(val(X[k]))}`)) || 'Sin anotar'}</small></span>${ico('next')}</button>`;
}
