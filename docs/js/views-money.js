// Gastos: el mes, las suscripciones y el año.
import { logo, logoOr } from './brand.js';
import { travel } from './path.js';
import { h, Safe, ico, today, addDays, addMonths, diffDays, weekStart, monthEnd, ym, stamp, longDate, shortDate, relDate, inDays, monthName, DAY1, eur, num, readNum, plural, cap, by, sum, plain } from './util.js';
import { ACCK, EVERY } from './schema.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as M from './money.js';
import * as F from './fund.js';
import * as Mail from './mail.js';
import { act, $, $$, sheet, closeSheet, sheetOpen, toast, openForm, btn, row, lineChart, link, ask, allCats } from './ui.js';
import { db, st, go, save, fhero, tabs, ibtn, sec, more, base } from './core.js';
import { V, rerender } from './views-main.js';
import { fundCard } from './views-fund.js';


const joinS = a => a.filter(Boolean).join(' · ');
export const mono = (t, c = '', cat = '') => logo(t, c, cat);
let fv = { m: null, tab: 'mes', day: null };
const TABS = [['mes', 'Mes'], ['fijos', 'Fijos'], ['ano', 'Año']];
const page = () => {
  const D = db(), ref = today(), m = fv.m || ym(ref), X = { mes: fMonth, fijos: fSubs, ano: fYear }[fv.tab](D, ref, m);
  return h`${fhero(fv.tab === 'fijos' ? casa ? 'Casa' : 'Suscripciones' : 'Gastos', ibtn('plus', fv.tab === 'fijos' ? 'subnew' : 'gasto', '', 'Añadir'), h`${tabs(fv.tab, 'ftab', TABS)}${X.hero}`, fv.tab === 'fijos' ? 'subs' : 'gastos')}${X.body}`;
};
V.gastos = () => { if (fv.tab === 'fijos') fv.tab = 'mes'; return page(); };
V.suscripciones = () => { fv.tab = 'fijos'; return page(); };
act.ftab = k => { if (k === 'fijos') return go('suscripciones'); fv.tab = k; go('gastos'); };
act.fm = n => { fv.m = ym(addMonths((fv.m || ym(today())) + '-01', +n)); fv.day = null; rerender(); };
// La lista guarda su alto para que la gráfica no salte bajo el dedo.
act.fday2 = d => { fv.hh = Math.max(fv.day ? fv.hh || 0 : 0, Math.min($('.dayls')?.offsetHeight || 0, innerHeight)); fv.day = fv.day === d ? null : d; rerender(); };
const huge = (n, under) => h`<div class="huge" data-rv>${n}</div>${under && h`<p class="under" data-ru>${under}</p>`}`;

/* ================= Mes ================= */
function fMonth(D, ref, m) {
  const now = m === ym(ref), f = L.monthFlow(D, m), pm = ym(addMonths(m + '-01', -1)), days = M.spendDays(D.tx, m), prev = M.spendDays(D.tx, pm), upto = now ? +ref.slice(8) : days.length, had = sum(prev.slice(0, upto)), B = M.budget(D, st(), m, ref), tx = D.tx.filter(t => ym(t.date || '') === m).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt);
  const all = tx.filter(t => t.type === 'gasto'), over = B.total && B.left < 0, day = B.total && now && !over, diff = had > 0 && `${eur(Math.abs(f.exp - had), false)} ${f.exp > had ? 'más' : 'menos'} que en ${monthName(pm + '-01').split(' ')[0]}`;
  const under = over ? `por encima de ${eur(B.total, false)}` : day && B.free < 0 ? `Faltan ${eur(-B.free, false)} para lo fijo` : day ? `Quedan ${eur(B.free, false)} en ${plural(B.days, 'día', 'días')}` : B.total ? `de ${eur(B.total, false)}` : diff || '', n0 = day ? B.hoy : over ? -B.left : B.total ? B.total - B.left - B.fund : f.exp;
  // Lo fijo va aparte: ni dispara la gráfica ni tapa los demás días.
  const own = M.spendDays(F.net(D, F.flow(D, st(), ref)).tx.filter(t => !L.isFixed(t)), m), top = Math.max(...own, 1), P = M.pace(B.total ? own : days, upto), Q = B.total ? B.room > 0 ? [{ x: 1, y: B.room / days.length }, { x: days.length, y: B.room }] : [] : M.pace(prev);
  const chart = P.length > 1 && (B.total ? B.vari > 0 && B.room > 0 : f.exp > 0) && (B.total || had > 0) && h`${lineChart({ pts: P, alt: Q, fmt: v => eur(v, false), fx: d => `día ${d}`, h: 150, label: 'Gasto acumulado del mes' })}<div class="key"><span class="k1">${B.total && B.fix > 0 ? 'Gastado, sin lo fijo' : cap(monthName(m + '-01').split(' ')[0])}</span><span class="k2">${B.total ? 'Presupuesto' : cap(monthName(pm + '-01').split(' ')[0])}</span></div>`;
  const hero = h`<div class="mnav">${ibtn('back', 'fm', '-1', 'Mes anterior')}<b>${cap(monthName(m + '-01'))}</b>${now ? h`<span class="ib"></span>` : ibtn('next', 'fm', '1', 'Mes siguiente')}</div><p class="kick">${day ? B.hoy < 0 ? 'Hoy te has pasado' : 'Hoy puedes gastar' : over ? 'Te has pasado' : 'Gastado'}</p>${huge(eur(Math.abs(n0), Math.abs(n0) < 100 && n0 % 1 !== 0), under)}${B.total && bline(B, now)}${chart}`;
  const daily = B.vari > .005 && h`<div class="rdo"><span data-rl>${fv.day ? cap(longDate(fv.day)) : B.fix > 0 ? 'Media al día, sin lo fijo' : 'Media al día'}</span><b data-rv>${eur(fv.day ? days[+fv.day.slice(8) - 1] : B.vari / upto)}</b></div><div class="cols ink dly" data-rd role="group" aria-label="Gasto por día">${days.map((v, i) => { const d = `${m}-${String(i + 1).padStart(2, '0')}`; return h`<button data-a="fday2" data-x="${d}" data-l="${cap(longDate(d))}" data-v="${eur(v)}" data-n="${v ? 1 : 0}" class="${d === ref && 'now'} ${d > ref && 'fut'}" aria-pressed="${fv.day === d}" aria-label="${longDate(d)}: ${eur(v)}" ${d > ref && new Safe('disabled')}>${v - own[i] > .005 && h`<s></s>`}<i style="height:${own[i] ? Math.max(5, own[i] / top * (v - own[i] > .005 ? 86 : 100)).toFixed(1) : 0}%"></i></button>`; })}</div><div class="axis"><span>1</span><span>${Math.round(days.length / 2)}</span><span>${days.length}</span></div>`;
  const list = fv.day ? all.filter(t => t.date === fv.day) : all, by2 = []; for (const t of list.slice(0, fv.day ? 80 : 8)) { const l = by2.at(-1); l && l[0] === t.date ? l[1].push(t) : by2.push([t.date, [t]]); }
  const body = h`<div class="btns lead-btns">${btn('Añadir gasto', 'gasto', '', 'hot', 'plus')}${now && btn('Presupuesto', 'budgets', '', 'soft', 'target')}<label class="btn soft">Banco<input type="file" id="i-bank" accept=".csv,text/csv,.txt" hidden></label></div>
    ${now && (B.total || F.started(st())) && fundCard(D, ref)}${now && repAsk(D, ref)}${split(B, m, now, D)}
    ${now && fixCard(D, ref)}${now && subTeaser(of(D, false), ref)}
    ${all.length > 0 && sec('Gastos', h`${daily}<div class="dayls" style="min-height:${fv.day ? fv.hh || 0 : 0}px">${list.length > 0 && h`<div class="dgs">${by2.map(([d, l]) => h`<div class="dgrp">${!fv.day && h`<p><b>${cap(relDate(d))}</b><span>${eur(sum(l.filter(t => t.type === 'gasto'), t => t.amount))}</span></p>`}${l.map(txRow)}</div>`)}</div>`}</div>`, fv.day ? more('Ver todo', 'fday2', fv.day) : list.length > 8 && more(`Ver ${list.length}`, 'txall', m))}`;
  return { hero, body };
}
const txRow = t => h`<button class="row tx" data-a="edit" data-x="tx|${t.id}">${logoOr(t.type === 'gasto' ? t.title : '', M.catIco(t), 'sm', M.hue(t.cat || 'Otros'))}<span class="rt"><b>${t.title || t.cat || 'Sin concepto'}</b>${(t.sub || t.fund || t.cat && t.title) && h`<small>${joinS([t.cat, t.sub ? t.cat !== 'Suscripciones' && (M.isHome(t) ? 'Cada mes' : 'Suscripción') : '', t.fund && 'Del fondo'])}</small>`}</span><span class="rr"><strong class="${t.type === 'ingreso' && 'inc'}">${t.type === 'ingreso' ? '+' : ''}${eur(t.amount)}</strong></span></button>`;
act.txall = m => sheet(cap(monthName(m + '-01')), h`${S.all('tx').filter(t => t.type === 'gasto' && ym(t.date) === m).sort(by(t => t.date, -1)).map(txRow)}`);
act.catmov = x => {
  const i = x.indexOf('|'), m = x.slice(0, i), c = x.slice(i + 1), ref = today(), D = db(), B = M.budget(D, st(), m, ref), k = B.cats.find(y => y.cat === c) || { v: 0, b: null, due: 0 }, T = D.tx.filter(t => t.type === 'gasto' && ym(t.date) === m && (t.cat || 'Sin categoría') === c).sort(by(t => t.date, -1)), now = m === ym(ref), H = Array.from({ length: 6 }, (_, j) => ym(addMonths(m + '-01', j - 5))).map(q => [q, sum(D.tx.filter(t => t.type === 'gasto' && ym(t.date) === q && (t.cat || 'Sin categoría') === c), t => t.amount)]), mx = Math.max(...H.map(y => y[1]), k.b || 0, 1), mine = (st().myCats || []).includes(c), none = c === 'Sin categoría';
  sheet(c, h`<div class="big">${eur(k.b != null ? Math.abs(k.left) : k.v + (k.fund || 0))}</div><p class="lead">${k.b == null ? 'gastados' : k.left < 0 ? `por encima de ${eur(k.b, false)}` : `quedan de ${eur(k.b, false)}`}</p>${k.b != null && h`<i class="gauge ${k.state}"><u style="width:${Math.min(100, k.p * 100).toFixed(1)}%"></u></i>`}
    ${(k.due > 0 || k.fund > 0 || (k.b != null && now && k.left > 0)) && h`<div class="stats">${k.b != null && h`<div><small>Gastado</small><b>${eur(k.v)}</b></div>`}${k.fund > 0 && h`<div><small>Del fondo</small><b>${eur(k.fund)}</b></div>`}${k.due > 0 && h`<div><small>Por cobrarse</small><b>${eur(k.due)}</b></div>`}${k.b != null && now && k.left - k.due > 0 && !L.HOUSE.includes(c) && h`<div><small>Al día</small><b>${eur((k.left - k.due) / B.days, false)}</b></div>`}</div>`}
    ${now && k.left < 0 && B.cats.some(y => y.left > 0) && h`<h3 style="margin-top:20px">Cubrir con</h3><div class="chips" style="margin-top:8px">${B.cats.filter(y => y.left > 0).sort(by(y => y.left - y.due, -1)).slice(0, 5).map(y => h`<button data-a="cover" data-x="${y.cat}|${c}">${y.cat} · ${eur(Math.min(y.left, -k.left), false)}</button>`)}</div>`}
    ${H.filter(y => y[1]).length > 1 && h`<div class="cols ink m6" aria-hidden="true">${H.map(([q, v]) => h`<button tabindex="-1" class="${q === m && 'now'}"><i style="height:${v ? Math.max(4, v / mx * 100).toFixed(0) : 0}%"></i></button>`)}</div><div class="axis m12">${H.map(([q, v]) => h`<span>${monthName(q + '-01').slice(0, 3)}<br>${v ? num(v, 0) : ''}</span>`)}</div>`}
    <div style="margin-top:14px">${T.map(t => h`<button class="row tx" data-a="txopen" data-x="${t.id}"><span class="rt"><b>${t.title || c}</b><small>${cap(relDate(t.date))}</small></span><span class="rr"><strong>${eur(t.amount)}</strong></span></button>`)}</div>${mine && !none && h`<div class="btns">${btn('Quitar categoría', 'catdel', c, 'sm soft', 'trash')}</div>`}`,
    { foot: none ? btn('Poner categorías', 'catsortsw', '', 'hot wide') : now ? h`${btn('Presupuesto', 'budgetsw', '', 'soft')}${btn('Añadir gasto', 'gastosw', c, 'hot wide', 'plus')}` : '' });
};
act.cover = x => { const [a, c] = x.split('|'), m = ym(today()), B = M.budget(db(), st(), m, today()), A = B.cats.find(y => y.cat === a), k = B.cats.find(y => y.cat === c), v = Math.min(A?.left || 0, -(k?.left || 0)), old = { budgetLog: st().budgetLog || [] }, log = M.cover(st(), m, a, c, v); if (!log) return; S.setSettings({ budgetLog: log }); closeSheet(true); toast(`${eur(v, false)} de ${a} a ${c}`, 'Deshacer', () => S.setSettings(old)); };
act.gomes = () => { fv = { m: null, tab: 'mes', day: null }; location.hash === '#gastos' ? rerender() : go('gastos'); };
act.budgetsw = () => { closeSheet(true); act.budgets(); }; act.catsortsw = () => { closeSheet(true); act.catsort(); }; act.gastosw = c => { closeSheet(true); act.gasto(JSON.stringify({ cat: c, set: true })); };
act.catdel = c => { const o = st().myCats || []; closeSheet(true); S.setSettings({ myCats: o.filter(x => x !== c) }); toast('Categoría quitada', 'Deshacer', () => S.setSettings({ myCats: o })); };
act.txopen = id => { closeSheet(true); openForm('tx', id); };

/* ================= Presupuesto ================= */
/** El presupuesto de un vistazo: primero lo fijo, pagado y por llegar, después lo gastado y lo libre. La marca de hoy solo recorre lo que se reparte por días. */
const bline = (B, now) => {
  const w = v => Math.min(100, v / B.total * 100), a = w(B.fix), d = B.left > 0 ? Math.min(100 - a, w(B.wait)) : 0, q = B.fund > 0 ? Math.min(100 - a - d, w(B.fund)) : 0, u = Math.min(100 - a - d - q, w(B.vari)), all = B.fix + B.wait, leg = (c, n, v) => h`<li class="${c}"><span>${n}</span><b>${eur(v, false)}</b></li>`;
  return h`<div class="bline ${B.left < 0 && 'over'}" role="img" aria-label="${num(B.p * 100, 0)} % del presupuesto gastado">${a > 0 && h`<b style="width:${a.toFixed(1)}%"></b>`}${d > 0 && h`<s style="width:${d.toFixed(1)}%"></s>`}${q > 0 && h`<i style="width:${q.toFixed(1)}%"></i>`}${u > 0 && h`<u style="width:${u.toFixed(1)}%"></u>`}${now && B.room > 0 && h`<em style="left:${(a + d + q + (100 - a - d - q) * B.today / B.n).toFixed(1)}%"></em>`}</div><ul class="blk ${q > 0 && 'four'}">${all > 0 && leg('f', 'Fijo', all)}${q > 0 && leg('o', 'Fondo', B.fund)}${leg('g', 'Gastado', B.vari)}${B.free >= 0 && leg('l', 'Libre', B.free)}</ul>`;
};
const env = (x, m) => h`<button class="${x.state}" data-a="catmov" data-x="${m}|${x.cat}" aria-label="${x.cat}: ${eur(x.v)} de ${eur(x.b)}"><span class="eh"><span class="ric s" style="--tc:${M.hue(x.cat)}">${ico(M.CAT_ICO[x.cat] || 'star')}</span><small>${x.cat}</small></span><b>${L.HOUSE.includes(x.cat) && x.v > 0 && !x.due && Math.abs(x.left) < 1 ? eur(x.v, false) : eur(Math.abs(x.left), Math.abs(x.left) < 10 && x.left % 1 !== 0)}</b><span>${L.HOUSE.includes(x.cat) && x.v > 0 && !x.due && Math.abs(x.left) < 1 ? 'pagado de' : x.left < 0 ? 'de más, tope' : 'quedan de'} ${eur(x.b, false)}</span><i><u style="width:${Math.min(100, x.p * 100).toFixed(1)}%"></u></i></button>`;
const catRow = (x, m, cm, share) => h`<button data-a="catmov" data-x="${m}|${x.cat}"><span class="ric" style="--tc:${M.hue(x.cat)}">${ico(M.CAT_ICO[x.cat] || (x.cat === 'Sin categoría' ? 'dots' : 'star'))}</span><span><b>${x.cat}</b><i><u style="width:${(x.v / cm * 100).toFixed(1)}%"></u></i></span><span class="amt"><b>${eur(x.v, false)}</b><small>${num(x.v / share * 100, 0)} %</small></span></button>`;
function split(B, m, now, D) {
  const E = B.cats.filter(c => c.b != null), O = [...B.cats.filter(c => c.b == null && c.v + c.fund > 0).map(c => ({ ...c, v: c.v + c.fund })), ...(now ? (st().budShow || []).filter(c => !B.cats.some(x => x.cat === c && (x.v > 0 || x.b != null))).map(cat => ({ cat, v: 0, b: null })) : [])], cm = Math.max(...O.map(c => c.v), 1), L0 = M.loose(D.tx.filter(t => t.date > addDays(today(), -120))), nl = sum(L0, x => x.ids.length);
  return h`${!B.total && now && h`<button class="strip ask" data-a="budgets"><span class="ric">${ico('target')}</span><span><b>Crear presupuesto</b></span>${ico('next')}</button>`}
    ${B.total && h`<div class="stats">${B.end != null && h`<div><small>A fin de mes</small><b class="${B.end > B.total - Math.max(0, B.fund) && 'late'}">${eur(B.end, false)}</b></div>`}${B.due > 0 && h`<div><small>Por cobrarse</small><b>${eur(B.due, false)}</b></div>`}${E.length > 0 && Math.abs(B.rest) >= 1 && h`<div><small>Sin repartir</small><b>${eur(B.rest, false)}</b></div>`}</div>`}
    ${E.length > 0 && sec('Categorías', h`<div class="envs">${E.map(x => env(x, m))}</div>`, now && more('Editar', 'budgets'))}
    ${nl > 0 && now && h`<button class="strip" data-a="catsort"><span class="ric">${ico('grid')}</span><span><b>${plural(nl, 'gasto sin categoría', 'gastos sin categoría')}</b></span>${ico('next')}</button>`}
    ${O.length > 0 && sec(E.length ? 'Sin límite' : 'Categorías', h`<div class="cats">${O.map(x => catRow(x, m, cm, B.f.exp || 1))}</div>`, B.total && !E.length && now && more('Repartir', 'budgets'))}`;
}
let BD = null;
const val = x => x == null || x === '' ? '' : String(x).replace('.', ',');
act.budgets = () => {
  const s = st(), ref = today(), m = ym(ref), D = db(), B = M.budget(D, s, m, ref), X = F.flow(D, s, ref), A = M.averages(F.net(D, X).tx, ref), subs = {}; for (const x of M.subMonth(D, m)) { const c = x.s.cat || 'Suscripciones'; subs[c] = (subs[c] || 0) + x.amount; }
  const v = Object.fromEntries(B.parts.map(p => [p.cat, p.v])), used = c => B.cats.find(x => x.cat === c)?.v || 0, w = c => (v[c] ? 1e6 : 0) + (A.by[c] || 0) + used(c) + (subs[c] || 0), all = [...new Set([...allCats(), ...Object.keys(v)])], hid = new Set(s.budHide || []), kept = new Set(s.budShow || []), order = all.map((c, i) => [c, w(c), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]);
  BD = { fund: F.monthly(s, m), v, only: B.only, base: B.total || 0, hid, show: order.filter(x => kept.has(x[0]) || x[1] > 0 && (v[x[0]] || !hid.has(x[0]))).map(x => x[0]), rest: order.filter(x => !kept.has(x[0]) && (!x[1] || (hid.has(x[0]) && !v[x[0]]))).map(x => x[0]) }; if (!BD.show.length) BD.show = BD.rest.splice(0, 5);
  const given = () => BD.fund + sum(Object.values(BD.v)), tot = () => BD.base > 0 || given() > BD.fund ? Math.max(BD.base, given()) : 0, rnd = x => Math.round(x * 100) / 100, step = x => x < 300 ? 10 : x < 1000 ? 25 : 50;
  const el = sheet(cap(monthName(m + '-01').split(' ')[0]), h`<div class="bhead"><div class="btot2"><button class="ib" data-a="budstep" data-x="-50" aria-label="Quitar 50 euros">${ico('minus')}</button><label><input id="b-all" inputmode="decimal" aria-label="Total del mes"><span>€ al mes</span></label><button class="ib" data-a="budstep" data-x="50" aria-label="Añadir 50 euros">${ico('plus')}</button></div><div class="bstack" id="b-st"></div><div id="b-sum" aria-live="polite"></div></div>
    ${Object.keys(A.by).length > 0 && h`<div class="chips bauto">${btn('Mi media', 'budavg', '1', 'sm soft', 'spark')}${btn('Un 10 % menos', 'budavg', '.9', 'sm soft', 'down')}</div>`}<div id="b-fund"></div><div id="b-list" class="blist"></div><div id="b-more"></div>
    <div class="field"><div class="seg" role="radiogroup" aria-label="Duración">${[['', 'Todos los meses'], ['1', 'Solo este']].map(([k, n]) => h`<button data-a="budonly" data-x="${k}" role="radio" aria-checked="${!!k === !!B.only}">${n}</button>`)}</div></div>`, { sec: 'gastos', foot: btn('Guardar', 'budsave', '', 'hot wide') });
  /** Una categoría: cerrada enseña su tope y lo gastado; al tocarla se cambia. */
  const line = c => { const x = BD.v[c] || 0, g = used(c), o = x > 0 && g > x + .5, md = A.by[c]; return h`<button class="bch" data-a="budopen" data-x="${c}" aria-expanded="${BD.open === c}"><span class="ric" style="--tc:${M.hue(c)}">${ico(M.CAT_ICO[c] || 'star')}</span><span><b>${c}</b><small>${o ? `${eur(g - x, false)} de más` : g > 0 ? `Llevas ${eur(g, false)}` : md > 0 ? `Media ${eur(md, false)}` : 'Sin gastos'}</small></span><strong class="${!x && 'no'}">${x ? eur(x, false) : 'Sin límite'}</strong></button>${x > 0 && h`<i class="bcb"><u style="width:${Math.min(100, g / x * 100).toFixed(1)}%"></u></i>`}`; };
  const quick = c => { const x = BD.v[c] || 0, d = rnd(tot() - given()), L = [used(c) > 0 && ['Lo gastado', M.roundUp(used(c))], A.by[c] >= 1 && ['Tu media', M.roundUp(A.by[c])], d >= 1 && ['Lo que sobra', rnd(x + d)]].filter(q => q && q[1] !== x); return h`${L.map(([n, v]) => h`<button data-a="budput" data-x="${v}"><small>${n}</small><b>${eur(v, false)}</b></button>`)}<button data-a="buddel" data-x="${c}" class="off">${ico('trash')}<b>Quitar</b></button>`; };
  const cls = c => `bc ${BD.open === c ? 'open' : ''} ${BD.v[c] > 0 && used(c) > BD.v[c] + .5 ? 'over' : ''}`;
  const list = () => {
    $('#b-list', el).innerHTML = String(h`${BD.show.map(c => h`<section class="${cls(c)}" data-b="${c}" style="--h:${M.hue(c)}"><div class="bcl">${line(c)}</div>${BD.open === c && h`<div class="bce"><button data-a="budadj" data-x="-1" aria-label="Menos">${ico('minus')}</button><label><input data-c="${c}" inputmode="decimal" value="${val(BD.v[c])}" placeholder="0" aria-label="${c}, euros" enterkeyhint="done"><em>€</em></label><button data-a="budadj" data-x="1" aria-label="Más">${ico('plus')}</button></div><div class="bcq">${quick(c)}</div>`}</section>`)}`);
    $('#b-more', el).innerHTML = String(h`<h3 class="bmh">Añadir</h3><div class="bmore">${BD.rest.map(c => h`<button data-a="budadd" data-x="${c}"><span class="ric s" style="--tc:${M.hue(c)}">${ico(M.CAT_ICO[c] || 'star')}</span>${c}</button>`)}<label><button class="ric s" data-a="budnew" aria-label="Añadir la categoría escrita">${ico('plus')}</button><input id="b-new" placeholder="Otra" aria-label="Nueva categoría" maxlength="24" enterkeyhint="done"></label></div>`);
    $('#b-new', el).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); act.budnew(); } };
    // En muchos teclados «Listo» solo cierra: lo escrito se añade igual.
    $('#b-new', el).onchange = () => act.budnew();
  };
  const box = c => $$('[data-b]', el).find(x => x.dataset.b === c);
  /** Cambia una cifra sin rehacer la lista, para no perder el teclado. */
  const put = (c, n, from) => { n > 0 ? BD.v[c] = rnd(n) : delete BD.v[c]; const x = box(c); if (x) { x.className = cls(c); $('.bcl', x).innerHTML = String(line(c)); if (!from) $('[data-c]', x).value = val(BD.v[c]); $('.bcq', x).innerHTML = String(quick(c)); } draw(); };
  const draw = keep => { const t = tot(), d = rnd(t - given()); if (!keep) $('#b-all', el).value = val(rnd(t)) || '0'; $('#b-fund', el).innerHTML = String(h`<section class="fnl2"><span class="ric" style="--tc:#b9791a">${ico('coins')}</span><span><b>Fondo</b><small>${X.bal > 0 ? `Hay ${eur(X.bal, false)}` : 'Vacío'}</small></span><button data-a="budfund" data-x="-1" aria-label="Menos al fondo">${ico('minus')}</button><strong class="${!BD.fund && 'no'}">${eur(BD.fund, false)}</strong><button data-a="budfund" data-x="1" aria-label="Más al fondo">${ico('plus')}</button></section>`); $('#b-st', el).innerHTML = String(h`${BD.fund > 0 && h`<i style="width:${(BD.fund / (t || 1) * 100).toFixed(2)}%;background:#f0b64a"></i>`}${Object.entries(BD.v).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(([c, x]) => h`<i class="${BD.open === c && 'on'}" style="width:${(x / (t || 1) * 100).toFixed(2)}%;background:${M.hue(c)}"></i>`)}`); $('#b-st', el).classList.toggle('sel', BD.v[BD.open] > 0); $('#b-sum', el).innerHTML = String(!t ? '' : d < .005 ? h`<span>${ico('check')}Todo repartido</span>` : h`<span>Sin repartir <b>${eur(d, false)}</b></span>${given() > 0 && h`<button data-a="budfit">Ajustar el total</button>`}`); };
  act.budstep = x => { BD.base = Math.max(given(), Math.round((tot() + +x) / 10) * 10, 0); navigator.vibrate?.(8); draw(); };
  act.budfund = s => { const x = BD.fund, k = step(s < 0 ? x - 1 : x); navigator.vibrate?.(8); BD.fund = Math.max(0, s > 0 ? Math.floor(x / k + 1.0001) * k : Math.ceil(x / k - 1.0001) * k); draw(); };
  act.budfit = () => { BD.base = given(); draw(); };
  act.budopen = c => { BD.open = BD.open === c ? null : c; list(); draw(); if (BD.open) box(c)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  act.budadj = s => { const c = BD.open, x = BD.v[c] || 0, k = step(s < 0 ? x - 1 : x); navigator.vibrate?.(8); put(c, Math.max(0, s > 0 ? Math.floor(x / k + 1.0001) * k : Math.ceil(x / k - 1.0001) * k)); };
  act.budput = v => { navigator.vibrate?.(8); put(BD.open, +v); };
  /** Fuera del presupuesto: su dinero queda sin repartir y la fila vuelve a «Añadir». Los gastos no se tocan. */
  act.buddel = c => { const x = BD.v[c], i = BD.show.indexOf(c), base = tot(), again = () => { if (!BD || !el.isConnected) return; if (x > 0) BD.v[c] = x; BD.hid.delete(c); BD.rest = BD.rest.filter(y => y !== c); if (!BD.show.includes(c)) BD.show.splice(i, 0, c); list(); draw(); }; BD.base = base; delete BD.v[c]; BD.hid.add(c); BD.show = BD.show.filter(y => y !== c); BD.rest = [c, ...BD.rest.filter(y => y !== c)]; BD.open = null; navigator.vibrate?.(8); list(); draw(); toast(`${c}, quitada`, 'Deshacer', again); };
  act.budavg = k => { for (const [c, x] of Object.entries(A.by)) if (x >= 1 && all.includes(c) && !BD.hid.has(c)) { BD.v[c] = M.roundUp(x * +k); if (!BD.show.includes(c)) { BD.show.push(c); BD.rest = BD.rest.filter(y => y !== c); } } BD.base = given(); BD.open = null; list(); draw(); };
  act.budadd = c => { BD.hid.delete(c); kept.add(c); BD.rest = BD.rest.filter(x => x !== c); if (!BD.show.includes(c)) BD.show.push(c); BD.open = c; list(); draw(); const x = box(c); x.scrollIntoView({ block: 'center', behavior: 'smooth' }); x.classList.add('new'); };
  act.budonly = (k, b) => { BD.only = !!k; $$('[data-a=budonly]', el).forEach(x => x.setAttribute('aria-checked', x === b)); };
  act.budnew = () => { const i = $('#b-new', el), n = cap(i.value.trim().replace(/[|<>]/g, '')); if (!n) return i.focus(); i.onchange = null; i.value = ''; const old = [...BD.show, ...BD.rest].find(c => plain(c) === plain(n)); if (!old) S.setSettings({ myCats: [...(st().myCats || []), n] }); act.budadd(old || n); };
  act.budsave = () => { if ($('#b-new', el).value.trim()) act.budnew(); const t = tot(), parts = [...BD.show, ...BD.rest].filter(c => BD.v[c] > 0).map(c => ({ cat: c, v: BD.v[c] })), old = { budgetLog: s.budgetLog || [], budHide: s.budHide || [], budShow: s.budShow || [], fundLog: s.fundLog || [] }; S.setSettings({ ...(BD.fund !== F.monthly(s, m) ? { fundLog: F.setMonthly(s, m, BD.fund, BD.only) } : {}), budShow: BD.show.filter(c => !(BD.v[c] > 0) && kept.has(c)), budHide: [...BD.hid], budgetLog: M.setBudget(st(), m, { total: t > 0 ? t : null, parts }, BD.only) }); closeSheet(true); toast(t > 0 ? 'Presupuesto guardado' : 'Sin presupuesto', 'Deshacer', () => S.setSettings(old)); };
  el.addEventListener('input', e => { const t = e.target; if (t.id === 'b-all') { BD.base = readNum(t.value) || 0; return draw(true); } if (t.dataset.c) put(t.dataset.c, readNum(t.value) || 0, true); });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.dataset?.c || e.target.id === 'b-all')) { e.preventDefault(); e.target.blur(); } });
  $('#b-all', el).onblur = () => draw(); list(); draw();
};
/** Reparte de una vez los gastos que no tienen categoría. Propone; se guarda solo lo elegido. */
act.catsort = () => {
  const G = M.loose(S.all('tx').filter(t => t.date > addDays(today(), -120))).slice(0, 30); if (!G.length) return toast('Todos tienen categoría');
  const all = S.all('tx'), C = allCats(), el = sheet('Sin categoría', h`<div class="rows">${G.map((g, i) => { const q = M.catFor(g.title, all); return h`<div class="srow"><span class="rt"><b>${g.title}</b><small>${joinS([eur(g.sum), g.ids.length > 1 && `${g.ids.length} veces`])}</small></span><select data-g="${i}" aria-label="Categoría de ${g.title}"><option value="">Elegir</option>${C.map(c => h`<option ${c === q && new Safe('selected')}>${c}</option>`)}</select></div>`; })}</div>`, { sec: 'gastos', foot: btn('Guardar', 'catsave', '', 'hot wide') });
  act.catsave = () => { const P = $$('[data-g]', el).filter(x => x.value).flatMap(x => G[+x.dataset.g].ids.map(id => [id, x.value])); if (!P.length) return toast('Elige al menos una'); const put = f => S.putMany(P.map(([id, c]) => ['tx', id, { ...S.get('tx', id), cat: f(c) }]).filter(x => x[2].id)); put(c => c); closeSheet(true); toast(plural(P.length, 'gasto ordenado', 'gastos ordenados'), 'Deshacer', () => put(() => '')); };
};

/* ================= Teclado de gasto ================= */
let K = null;
act.gasto = x => {
  const p = x && x[0] === '{' ? JSON.parse(x) : {}, tx = S.all('tx'), ref = today(), trip = travel(db(), st(), ref);
  K = { t: 'gasto', a: '', cat: '', title: '', date: ref, all: false, ...(trip && !x ? { trip: trip.id } : {}), ...p };
  const H = M.habits(tx, 6), el = K.el = sheet(K.trip && S.get('trips', K.trip) ? `Gasto · ${S.get('trips', K.trip).title}` : 'Gasto', h`<div class="kp"><output class="kamt" id="ka" aria-live="polite"></output><div class="klive" id="kl"></div><div class="kmeta"><input id="kc" placeholder="Concepto" aria-label="Concepto" autocomplete="off" value="${K.title}" enterkeyhint="done"><div class="kdate" id="kd"></div></div>
    <div class="hs" id="kp" hidden></div>${H.length > 0 && h`<div class="hs" id="kh">${H.map((q, i) => h`<button data-a="khab" data-x="${i}"><b>${q.title}</b><small>${eur(q.amount)}</small></button>`)}</div>`}<div class="kcats" id="kg"></div>
    <div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'].map(k => h`<button data-a="kkey" data-x="${k}" aria-label="${k === 'del' ? 'Borrar' : k === ',' ? 'Coma' : k}">${k === 'del' ? ico('del') : k}</button>`)}</div></div>`, { sec: 'gastos', cls: 'kpad', foot: btn('Guardar', 'ksave', '', 'hot wide'), onClose: () => { K = null; } });
  act.khab = i => { const q = H[i]; Object.assign(K, { a: String(q.amount).replace('.', ','), title: q.title, cat: q.cat }); $('#kc', el).value = q.title; kdraw(); };
  $('#kc', el).oninput = e => { K.title = e.target.value; if (!K.set) { K.cat = M.catFor(K.title, tx); kdraw(); } };
  $('#kc', el).onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); if (readNum(K.a)) act.ksave(); } };
  kdraw();
};
const kdraw = () => {
  if (!K) return; const el = K.el, ref = today(), C = M.topCats(S.all('tx'), ref, allCats()), show = K.all ? C : [...new Set([K.cat, ...C].filter(Boolean))].slice(0, 7);
  $('#ka', el).innerHTML = String(h`<span class="${!K.a && 'zero'}">${K.a || '0'}</span><small>€</small>`);
  const B = K.B ||= M.budget(db(), st(), ym(ref), ref), n = readNum(K.a) || 0, b = B.cats.find(x => x.cat === K.cat && x.b != null), mine = K.t === 'gasto' && ym(K.date) === ym(ref), chip = (t, v, c) => h`<span class="${v < 0 && 'over'} ${c}">${t} <b>${eur(v, false)}</b></span>`;
  const sv = K.t === 'gasto' && B.saved > 0, P = sv ? K.P ||= F.plans(db(), st(), ref) : []; if (sv && !K.fset) { K.plan = F.planFor(P, K); K.fund = !!(K.trip && P.some(p => p.trip === K.trip)); }
  const pay = sv && K.fund, rest = pay ? Math.max(0, n - B.saved) : n, fb = sv && h`<button class="krep" data-a="kfund" aria-pressed="${!!K.fund}">${ico(K.fund ? 'check' : 'coins')}Del fondo</button>`;
  const fixed = L.HOUSE.includes(K.cat), rep = fixed && K.t === 'gasto' && !S.all('subs').some(s => M.isCharge(s, { title: K.title, cat: K.cat, amount: s.amount })) && h`<button class="krep" data-a="krep" aria-pressed="${!!K.rep}">${ico(K.rep ? 'check' : 'loop')}Cada mes</button>`; if (!fixed) K.rep = false;
  $('#kl', el).innerHTML = String(pay ? h`${chip('Fondo', B.saved - (n - rest))}${rest > 0 && mine && B.total ? chip('Mes', B.free - rest) : ''}${fb}` : mine && B.total ? h`${K.date === ref && !fixed ? chip('Hoy', B.hoy - n, fb && b && 'hd') : ''}${b ? chip(K.cat, b.left - n) : ''}${!(fb && b) || fixed ? chip('Mes', B.free - n) : ''}${rep || fb}` : h`${rep || fb}`);
  // Al pagar del fondo, los planes ocupan el sitio de los gastos repetidos: el teclado no se mueve.
  const pl = pay && P.length > 0; $('#kp', el).hidden = !pl; if ($('#kh', el)) $('#kh', el).hidden = pl; if (pl) $('#kp', el).innerHTML = String(h`${P.map(p => h`<button class="kpl" data-a="kplan" data-x="${p.id}" aria-pressed="${K.plan === p.id}"><b>${p.title}</b><small>${p.need > 0 ? `Por pagar ${eur(p.need, false)}` : 'Pagado'}</small></button>`)}`);
  $('#kd', el).innerHTML = String(h`${[[ref, 'Hoy'], [addDays(ref, -1), 'Ayer']].map(([d, n]) => h`<button data-a="kdate" data-x="${d}" aria-pressed="${K.date === d}">${n}</button>`)}<label class="${![ref, addDays(ref, -1)].includes(K.date) && 'on'}">${[ref, addDays(ref, -1)].includes(K.date) ? ico('cal') : shortDate(K.date)}<input type="date" id="kdi" required value="${K.date}" max="${ref}" aria-label="Otra fecha"></label>`);
  $('#kdi', el).onchange = e => { if (e.target.value) { K.date = e.target.value; kdraw(); } };
  $('#kg', el).innerHTML = String(h`${show.map(c => h`<button data-a="kcat" data-x="${c}" aria-pressed="${K.cat === c}" style="--tc:${M.hue(c)}"><i class="ric s">${ico(M.CAT_ICO[c] || 'star')}</i><span>${c}</span></button>`)}${!K.all && h`<button data-a="kall">${ico('grid')}<span>Más</span></button>`}`);
};
act.kfund = () => { if (!K.fset) K.plan ||= F.planFor(K.P || [], K); K.fund = !K.fund; K.fset = true; navigator.vibrate?.(8); kdraw(); }; act.kplan = id => { K.plan = K.plan === id ? '' : id; K.fset = true; kdraw(); };
act.krep = () => { K.rep = !K.rep; navigator.vibrate?.(8); kdraw(); };
act.kcat = c => { K.cat = K.cat === c ? '' : c; K.set = true; kdraw(); }; act.kall = () => { K.all = true; kdraw(); }; act.kdate = d => { K.date = d; kdraw(); };
act.kkey = k => { let a = K.a; if (k === 'del') a = a.slice(0, -1); else if (k === ',') a = a.includes(',') ? a : (a || '0') + ','; else if (a.includes(',') ? a.split(',')[1].length < 2 : a.length < 7) a = a === '0' ? k : a + k; K.a = a; navigator.vibrate?.(8); kdraw(); };
document.addEventListener('keydown', e => { if (!K || !sheetOpen() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.key === 'Backspace' ? 'del' : e.key === '.' ? ',' : /^[\d,]$/.test(e.key) ? e.key : ''; if (k) { e.preventDefault(); act.kkey(k); } else if (e.key === 'Enter' && !e.target.closest('button')) act.ksave(); });
act.ksave = () => {
  const n = readNum(K.a); if (!n) { $('#ka', K.el).classList.remove('no'); void K.el.offsetWidth; $('#ka', K.el).classList.add('no'); return; }
  const { t, cat, title, date, trip, rep } = K, own = t === 'gasto' && K.fund && K.B?.saved > 0, d = save('tx', null, { type: t, amount: n, cat, title: cap(title.trim()), date, ...(trip ? { trip } : {}), ...(own ? { fund: true, plan: K.plan || '' } : {}) }, true); K = null; closeSheet(true);
  if (own) return toast(`En el fondo quedan ${eur(F.flow(db(), st(), today()).bal, false)}`, 'Deshacer', () => S.del('tx', d.id));
  if (rep) return act.txrep(d.id);
  const B = t === 'gasto' && ym(date) === ym(today()) ? M.budget(db(), st(), ym(date), today()) : null, b = B?.cats.find(x => x.cat === cat && x.b != null);
  toast(b && b.left < 0 ? `${cat}: ${eur(-b.left)} de más` : B?.total ? date === today() && B.hoy >= 0 && !L.isFixed(d) ? `Hoy quedan ${eur(B.hoy, false)}` : `Este mes quedan ${eur(Math.max(0, B.free), false)}` : `${eur(n)} anotados`, 'Deshacer', () => S.del('tx', d.id));
};

/* ================= Suscripciones ================= */
/** Cada periodo con su color: k1 cada mes, k2 trimestre, k3 semestre, k4 año. */
const KIND = [['yearly', 'k4', 'Anuales'], ['semiannual', 'k3', 'Semestrales'], ['quarterly', 'k2', 'Trimestrales'], ['monthly', 'k1', 'Mensuales']], kind = s => KIND.some(k => k[0] === s.every) ? s.every : 'monthly';
const DOCE = (D, ref) => Array.from({ length: 12 }, (_, i) => { const m = ym(addMonths(ym(ref) + '-01', i)), l = M.subMonth(D, m); return { m, l, v: sum(l, x => x.amount) }; });
/** Una columna por mes con lo que se cobra, partida por periodos. */
const pile = (x, mx) => h`<i style="height:${x.v ? Math.max(5, x.v / mx * 100).toFixed(1) : 0}%">${KIND.map(([k, c]) => { const v = sum(x.l.filter(y => kind(y.s) === k), y => y.amount); return v > 0 && h`<b class="${c}" style="flex:${(v / x.v * 100).toFixed(1)}"></b>`; })}</i>`;
/** Casa o suscripciones: la misma pantalla con lo suyo. */
let casa = false;
const of = (D, home) => { const ids = new Map(D.subs.map(s => [s.id, M.isHome(s)])); return { ...D, subs: D.subs.filter(s => M.isHome(s) === home), tx: D.tx.filter(t => !t.sub || (ids.has(t.sub) ? ids.get(t.sub) : M.isHome(t)) === home) }; };
act.fxk = k => { casa = k === '1'; sm = 0; location.hash === '#suscripciones' ? rerender() : go('suscripciones'); };
const fxSeg = D => h`<div class="fxs" role="radiogroup" aria-label="Qué gastos fijos">${[['', 'loop', 'Suscripciones'], ['1', 'home', 'Casa']].map(([k, i, n]) => { const v = sum(D.subs.filter(s => !s.off && M.isHome(s) === !!k), L.subMonthly); return h`<button data-a="fxk" data-x="${k}" role="radio" aria-checked="${casa === !!k}">${ico(i)}<span><b>${n}</b>${v > 0 && h`<small>${eur(v, false)} al mes</small>`}</span></button>`; })}</div>`;
/** Recibos apuntados a mano que pueden ir solos. */
const asks = (D, ref) => M.toRepeat(D.tx, D.subs, ref).slice(0, 2);
const repAsk = (D, ref) => asks(D, ref).map(t => h`<div class="fxr">${logo(t.title || t.cat, '', t.cat)}<span class="rt"><b>${t.title || t.cat}</b><small>¿Anotarlo solo cada mes?</small></span>${btn('Sí', 'txrep', t.id, 'sm hot')}${ibtn('x', 'txonce', t.id, `No repetir ${t.title || t.cat}`)}</div>`);
/** Los recibos de la casa de este mes, pagados y por llegar. */
function fixCard(D, ref) {
  const H = of(D, true), l = M.subMonth(H, ym(ref)), has = H.subs.some(s => !s.off), v = sum(l, x => x.amount), paid = sum(l.filter(x => x.done), x => x.amount);
  return h`${has ? h`<section class="fxc"><button class="fxh" data-a="fxk" data-x="1"><b>Casa</b><strong>${eur(v, false)}</strong>${ico('next')}</button>${v > 0 && h`<i class="fxb" aria-hidden="true"><u style="width:${(paid / v * 100).toFixed(1)}%"></u></i>`}${l.slice(0, 5).map(x => h`<button class="fxd ${x.done && 'ok'}" data-a="${x.s.id ? 'subopen' : 'fxk'}" data-x="${x.s.id || '1'}">${mono(x.s.title, 'sm', x.s.cat)}<span>${x.s.title}</span><small>${x.done ? 'Pagado' : x.date < ref ? 'Sin anotar' : diffDays(ref, x.date) < 2 ? soon(x.date, ref) : `Día ${+x.date.slice(8)}`}</small><b>${eur(x.amount)}</b>${x.done && h`<u>${ico('check')}</u>`}</button>`)}${l.length > 5 && h`<button class="fxm" data-a="fxk" data-x="1">${l.length - 5} más</button>`}</section>`
    : !asks(D, ref).length && h`<button class="strip" data-a="fxk" data-x="1"><span class="ric">${ico('home')}</span><span><b>Recibos de casa</b></span>${ico('next')}</button>`}`;
}
/** Convierte un gasto ya apuntado en un recibo que se anota solo cada mes. */
act.txrep = id => {
  const t = S.get('tx', id); if (!t) return; const title = t.title || t.cat, day = +t.date.slice(8); let s; busy = true;
  try { s = save('sub', null, { ...base('sub'), title, amount: t.amount, cat: t.cat, every: 'monthly', next: t.date, day, warn: 0, auto: true }, true); S.patch('tx', id, { sub: s.id, fixed: true }); } finally { busy = false; }
  autoCharge(); toast(`${title}: cada día ${day}`, 'Deshacer', () => { busy = true; try { S.del('subs', s.id); for (const x of S.all('tx')) if (x.sub === s.id) x.id === id ? S.patch('tx', id, { sub: '', fixed: !!t.fixed }) : S.del('tx', x.id); } finally { busy = false; } });
};
act.txonce = id => { S.patch('tx', id, { once: true }); toast('No se repetirá', 'Deshacer', () => S.patch('tx', id, { once: false })); };
function subTeaser(D, ref) {
  const A = D.subs.filter(s => !s.off); if (!A.length) return h`<button class="strip" data-a="fxk" data-x=""><span class="ric">${ico('loop')}</span><span><b>Suscripciones</b></span>${ico('next')}</button>`;
  const Y = DOCE(D, ref), avg = sum(A, L.subMonthly), mx = Math.max(...Y.map(x => x.v), 1), k = M.missed(D, ref).length + A.filter(s => s.next && s.next <= ref && !s.auto).length;
  return h`<button class="sbt" data-a="fxk" data-x="" data-f="subs"><span class="sbh"><b>Suscripciones</b>${ico('next')}</span><span class="sbv"><strong>${eur(avg)}</strong><small>al mes</small></span><span class="sbg" aria-hidden="true">${Y.map((x, i) => h`<span class="${!i && 'now'}">${pile(x, mx)}</span>`)}</span><span class="sbf"><span class="monos">${[...A].sort(by(L.subMonthly, -1)).slice(0, 3).map(s => mono(s.title, 'xs', s.cat))}</span><small>${k ? `${k} sin anotar` : ''}</small><em>Este mes ${eur(Y[0].v)}</em></span></button>`;
}
const found = D => { const T = M.findSubs(D.tx, D.subs, today()); return [...T, ...M.mailSubs(receipts, [...D.subs, ...T])].filter(x => !skipped.has(plain(x.title)) && M.isHome(x) === casa); };
let receipts = [], skipped = new Set();
let sm = 0;                                                       // meses hacia delante
act.smon = v => { sm = Math.min(11, Math.max(0, sm + +v)); rerender(); }; act.smgo = i => { sm = +i; rerender(); };
const UNIT = { weekly: 'a la semana', monthly: 'al mes', quarterly: 'al trimestre', semiannual: 'al semestre', yearly: 'al año' };
const tone = s => `--c:${M.shade(s.title)}`, soon = (d, ref) => { const n = diffDays(ref, d); return n <= 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`; };
/** Los próximos cobros, uno por tarjeta y con el color de cada servicio. */
const nextUp = (A, ref) => { const l = M.charges(A, ref, addDays(ref, 45)).slice(0, 8); return l.length > 0 && sec('Lo próximo', h`<div class="nxs">${l.map(({ s, date }) => h`<button data-a="subopen" data-x="${s.id}" style="${tone(s)}">${mono(s.title, '', s.cat)}<b>${eur(s.amount)}</b><span>${s.title}</span><em>${soon(date, ref)}</em></button>`)}</div>`); };
/** El mes en un calendario, con el logotipo en el día del cobro. */
function calendar(l, m, ref) {
  const a = m + '-01', n = +monthEnd(a).slice(8), by1 = new Map(); for (const x of l) by1.set(x.date, [...(by1.get(x.date) || []), x]);
  return h`<div class="sdc"><header>${DAY1.map(x => h`<span>${x}</span>`)}</header><div>${Array.from({ length: diffDays(weekStart(a), a) }, () => h`<i></i>`)}${Array.from({ length: n }, (_, i) => { const d = addDays(a, i), X = by1.get(d); return X ? h`<button data-a="subday" data-x="${d}" class="${X.every(x => x.done) && 'ok'} ${d === ref && 'now'}" aria-label="${longDate(d)}: ${X.map(x => `${x.s.title}, ${eur(x.amount)}${x.done ? ', pagado' : ''}`).join('; ')}"><small>${i + 1}</small>${mono(X[0].s.title, '', X[0].s.cat)}${X.length > 1 && h`<em>+${X.length - 1}</em>`}${X.every(x => x.done) && h`<u>${ico('check')}</u>`}</button>` : h`<span class="${d === ref && 'now'} ${d < ref && 'gone'}"><small>${i + 1}</small></span>`; })}</div></div>`;
}
/** Lo que pesa cada una al mes: a más dinero, más sitio. Las pequeñas se juntan. */
let per = 1;
function weight(A) {
  const l = A.map(s => ({ s, v: L.subMonthly(s) })).filter(x => x.v > 0).sort(by(x => x.v, -1)); if (l.length < 2) return ''; const T = sum(l, x => x.v), big = l.filter((x, i) => i < 6 && x.v / T >= .06), use = big.length < 2 ? l.slice(0, 2) : big, few = l.slice(use.length);
  const P = [...use, ...(few.length === 1 ? few : few.length ? [{ few, v: sum(few, x => x.v) }] : [])], vs = P.map(x => Math.max(x.v, T * .09)), R = M.patch(vs, 1.3), full = v => eur(v * per, v * per < 100 ? undefined : false);
  return sec('Lo que pesa', h`<div class="tmp">${P.map((x, i) => { const r = R[i], sm = r.w < 30 || r.h < 34; return h`<button data-a="${x.few ? 'subfew' : 'subopen'}" data-x="${x.few ? '' : x.s.id}" class="${sm && 'sm'} ${x.few && 'few'}" style="left:${r.x.toFixed(2)}%;top:${r.y.toFixed(2)}%;width:${r.w.toFixed(2)}%;height:${r.h.toFixed(2)}%;${x.few ? '' : tone(x.s)}" aria-label="${x.few ? `Otras ${x.few.length}` : x.s.title}: ${full(x.v)} ${per === 12 ? 'al año' : 'al mes'}"><span>${x.few ? h`<span class="monos">${x.few.slice(0, 3).map(y => mono(y.s.title, 'xs', y.s.cat))}</span>` : mono(x.s.title, '', x.s.cat)}<b>${full(x.v)}</b><small>${x.few ? `Otras ${x.few.length}` : x.s.title}</small></span></button>`; })}</div>`, h`<span class="mini2" role="radiogroup" aria-label="Al mes o al año">${[[1, 'Mes'], [12, 'Año']].map(([k, n]) => h`<button data-a="subper" data-x="${k}" role="radio" aria-checked="${per === k}">${n}</button>`)}</span>`);
}
act.subper = k => { per = +k; rerender(); };
act.subfew = () => $('#sls')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
act.subday = d => {
  const X = M.subMonth(db(), ym(d)).filter(x => x.date === d); if (X.length === 1 && X[0].s.id) return act.subopen(X[0].s.id);
  sheet(cap(longDate(d)), h`<div class="rows">${X.map(x => { const c = h`${mono(x.s.title, '', x.s.cat)}<span class="rt"><b>${x.s.title}</b><small>${x.done ? 'Pagado' : soon(d, today())}</small></span><strong>${eur(x.amount)}</strong>`; return x.s.id ? h`<button class="srow" data-a="subsw" data-x="${x.s.id}">${c}</button>` : h`<div class="srow">${c}</div>`; })}</div>`, { sec: 'subs' });
};
act.subprice = id => { const s = S.get('subs', id), x = M.shift(s, S.all('tx'), today()); if (!x) return; closeSheet(true); S.patch('subs', id, { amount: x.to }); toast(`${s.title}: ${eur(x.to)}`, 'Deshacer', () => S.patch('subs', id, { amount: x.from })); };
act.subsame = id => { const s = S.get('subs', id), x = M.shift(s, S.all('tx'), today()); if (x) S.patch('subs', id, { seen: x.to }); };
const dday = d => `${+d.slice(8)} ${monthName(d).slice(0, 3)}`;
function fSubs(D0, ref) {
  const D = of(D0, casa), A = D.subs.filter(s => !s.off), off = D.subs.filter(s => s.off), avg = sum(A, L.subMonthly), F = found(D0), due = A.filter(s => s.next && s.next <= ref && !s.auto), miss = M.missed(D, ref), up = A.map(s => ({ s, x: M.shift(s, D.tx, ref) })).filter(y => y.x);
  const Y = DOCE(D, ref), X = Y[sm], mx = Math.max(...Y.map(x => x.v), 1), wait = sum(X.l.filter(x => !x.done), x => x.amount), name = monthName(X.m + '-01').split(' ')[0];
  const parts = KIND.map(([k, c, n]) => { const l = A.filter(s => kind(s) === k); return { k, c, n, v: sum(l, L.subMonthly), all: sum(l, s => s.amount) }; }).filter(x => x.v > 0).reverse();
  const hero = h`${fxSeg(D0)}<p class="kick">Gasto al mes</p><div class="huge">${eur(avg)}</div>
    ${parts.length > 1 && h`<div class="spr"><i aria-hidden="true">${parts.map(x => h`<u class="${x.c}" style="flex:${(x.v / avg * 100).toFixed(1)}"></u>`)}</i><ul>${parts.map(x => h`<li class="${x.c}"><span>${x.n}</span><b>${eur(x.v)}</b>${x.k !== 'monthly' && h`<small>${eur(x.all)} ${UNIT[x.k]}</small>`}</li>`)}</ul></div>`}
    ${A.length > 0 && h`<div class="syp"><div class="mnav">${sm > 0 ? ibtn('back', 'smon', '-1', 'Mes anterior') : h`<span class="ib"></span>`}<b data-rl>${cap(monthName(X.m + '-01'))}</b>${sm < 11 ? ibtn('next', 'smon', '1', 'Mes siguiente') : h`<span class="ib"></span>`}</div>
    <div class="shm"><span>${X.l.length > 0 && h`<span class="monos">${[...X.l].sort(by(x => x.amount, -1)).slice(0, 3).map(x => mono(x.s.title, 'xs', x.s.cat))}</span>`}<span data-ru>${sm === 0 && wait > 0 && wait < X.v ? `Faltan ${eur(wait)}` : plural(X.l.length, 'cobro', 'cobros')}</span></span><strong data-rv>${eur(X.v)}</strong></div>
    <div class="cols w8 sy" data-rd role="group" aria-label="Lo que se cobra en los próximos doce meses">${Y.map((x, i) => h`<button data-a="smgo" data-x="${i}" data-l="${cap(monthName(x.m + '-01'))}" data-v="${eur(x.v)}" data-u="${plural(x.l.length, 'cobro', 'cobros')}" aria-pressed="${i === sm}" class="${i === sm && 'now'}" aria-label="${monthName(x.m + '-01')}: ${eur(x.v)}">${pile(x, mx)}</button>`)}</div><div class="axis w8 sya" aria-hidden="true">${Y.map((x, i) => h`<span class="${i === sm && 'now'}">${monthName(x.m + '-01').slice(0, 1).toUpperCase()}</span>`)}</div></div>`}`;
  const line = (s, sub, late) => { const c = M.cycle(s, ref), k = s.every || 'monthly'; return h`<button class="srow scy" data-a="subopen" data-x="${s.id}" style="${tone(s)}">${mono(s.title, '', s.cat)}<span class="rt"><b>${s.title}</b><small class="${late && 'late'}">${sub}</small>${c != null && h`<i aria-hidden="true"><u style="width:${Math.max(4, c * 100).toFixed(0)}%"></u></i>`}</span><span class="amt"><strong>${eur(s.amount)}</strong>${!['monthly'].includes(k) && h`<small>${eur(L.subMonthly(s))} al mes</small>`}</span></button>`; };
  const none = !D.subs.length && sec('¿Cuáles tienes?', h`<div class="svc">${M.SERVICES.filter(x => casa ? x[3] === 'Casa' && M.SERVICES.filter(y => y[3] === 'Casa').indexOf(x) < 8 : ['Netflix', 'Spotify', 'YouTube', 'Prime', 'Disney+', 'Max', 'ChatGPT', 'iCloud', 'Gimnasio'].includes(x[0])).map(x => h`<button data-a="subone" data-x="${x[0]}">${mono(x[0], '', x[2])}<span>${x[0]}</span></button>`)}</div>`, more('Ver todas', 'subnew'));
  const body = h`<div class="btns lead-btns">${btn('Añadir', 'subnew', '', 'hot', 'plus')}${S.sync.mode !== 'local' && btn('Gmail', 'submail', '', 'soft', 'mail')}${A.some(s => s.next) && btn('Avisos', 'subics', '', 'soft', 'bell')}</div>${none}
    ${sm === 0 && nextUp(A, ref)}
    ${due.length + miss.length > 0 && sec('Por anotar', h`<div class="rows">${due.map(s => h`<div class="srow">${mono(s.title, '', s.cat)}<span class="rt"><b>${s.title}</b><small>${cap(relDate(s.next))}</small></span><strong>${eur(s.amount)}</strong>${btn('Anotar', 'charge', s.id, 'sm')}</div>`)}${miss.map(({ s, date }) => h`<div class="srow">${mono(s.title, '', s.cat)}<span class="rt"><b>${s.title}</b><small>${joinS([dday(date), eur(s.amount)])}</small></span>${btn('Anotar', 'submiss', s.id, 'sm')}${ibtn('x', 'subno', s.id, `Descartar ${s.title}`)}</div>`)}</div>`, miss.length > 1 && more('Anotar todos', 'submiss', ''))}
    ${up.length > 0 && sec('Ha cambiado el precio', h`<div class="rows">${up.map(({ s, x }) => h`<div class="srow">${mono(s.title, '', s.cat)}<span class="rt"><b>${s.title}</b><small><s>${eur(x.from)}</s> ${eur(x.to)}</small></span>${btn('Actualizar', 'subprice', s.id, 'sm')}${ibtn('x', 'subsame', s.id, `Dejar ${s.title} como está`)}</div>`)}</div>`)}
    ${F.length > 0 && sec(casa ? '¿Se repiten?' : '¿Son suscripciones?', h`<div class="rows">${F.slice(0, 8).map((x, i) => h`<div class="srow">${mono(x.title)}<span class="rt"><b>${x.title}</b><small>${joinS([x.amount ? eur(x.amount) : x.other, x.from === 'mail' ? `correo ${relDate(x.date)}` : !x.next && `${x.n} cobros`, x.every && x.every !== 'monthly' && EVERY[x.every].toLowerCase(), x.next && shortDate(x.next)])}</small></span>${btn('Añadir', 'subtake', i, 'sm')}${ibtn('x', 'subskip', x.title, 'Descartar')}</div>`)}</div>`)}
    ${X.l.length > 0 && sec(cap(name), calendar(X.l, X.m, ref), h`<span class="mute">${plural(X.l.length, 'cobro', 'cobros')}</span>`)}
    ${weight(A)}
    <div id="sls"></div>
    ${[['monthly', 'Mensuales'], ['quarterly', 'Trimestrales'], ['semiannual', 'Semestrales'], ['yearly', 'Anuales'], ['weekly', 'Semanales']].map(([k, n]) => { const l = A.filter(s => (s.every || 'monthly') === k).sort(by(s => s.amount, -1)); return l.length > 0 && sec(n, h`<div class="rows">${l.map(s => { const cut = s.cancelBy && s.cancelBy >= ref; return line(s, !s.next ? 'Falta la fecha' : cut ? `Cancelar antes del ${shortDate(s.cancelBy)}` : s.next < ref ? 'Sin anotar' : diffDays(ref, s.next) > 31 ? cap(shortDate(s.next)) : soon(s.next, ref), !s.next || (cut && diffDays(ref, s.cancelBy) <= 7)); })}</div>`, h`<span class="mute">${eur(sum(l, s => s.amount))} ${UNIT[k]}</span>`); })}
    ${off.length > 0 && sec('Bajas', h`<div class="rows">${off.map(s => h`<button class="srow offd" data-a="subopen" data-x="${s.id}">${mono(s.title, '', s.cat)}<span class="rt"><b>${s.title}</b></span><small>${eur(L.subMonthly({ ...s, off: false }) * 12, false)} al año</small></button>`)}</div>`, h`<span class="mute">${eur(sum(off, s => L.subMonthly({ ...s, off: false }) * 12), false)} al año menos</span>`)}`;
  return { hero, body };
}
act.subsw = id => { closeSheet(true); act.subopen(id); };
act.subopen = id => {
  const s = S.get('subs', id), ref = today(); if (!s) return; const T = S.all('tx').filter(t => t.sub === id && t.type === 'gasto').sort(by(t => t.date, -1)), m = L.subMonthly({ ...s, off: false }), c = M.cycle(s, ref), x = M.shift(s, T, ref), nx = s.off || !s.next ? [] : M.charges([s], s.next, addDays(ref, 800)).slice(0, 4), P = T.slice(0, 8).reverse(), mx = Math.max(...P.map(t => t.amount), .01);
  sheet(s.title, h`<div class="sbc" style="${tone(s)}">${mono(s.title, 'xl', s.cat)}<strong>${eur(s.amount)}</strong><span>${s.off ? 'Dada de baja' : EVERY[s.every] || 'Mensual'}</span>${!s.off && s.next && h`<i aria-hidden="true"><u style="width:${Math.max(3, c * 100).toFixed(0)}%"></u></i><p><b>${s.next < ref ? 'Sin anotar' : soon(s.next, ref)}</b><span>${cap(longDate(s.next))}</span></p>`}</div>
    ${x && h`<div class="note">${ico('loop')}<div><b>El último cobro fue de ${eur(x.to)}</b><div class="btns" style="margin-top:10px">${btn('Actualizar', 'subprice', id, 'sm')}</div></div></div>`}
    <div class="stats"><div><small>Al mes</small><b>${eur(m)}</b></div><div><small>Al año</small><b>${eur(m * 12, false)}</b></div>${T.length > 0 && h`<div><small>Pagado</small><b>${eur(sum(T, t => t.amount), false)}</b></div>`}</div>
    ${nx.length > 1 && h`<h3 style="margin-top:22px">Próximos cobros</h3><ol class="snx">${nx.map(y => h`<li><b>${+y.date.slice(8)}</b><span>${cap(monthName(y.date).slice(0, 3))}</span><small>${y.date.slice(0, 4)}</small></li>`)}</ol>`}
    <div class="rows" style="margin-top:18px">${!s.off && row({ a: 'subcharge', x: id, icon: 'check', title: 'Anotar cobro ahora' })}${s.url && h`<div class="row"><span class="ric">${ico('link')}</span>${link(s.url)}</div>`}${row({ a: 'suboff', x: id, icon: s.off ? 'loop' : 'x', title: s.off ? 'Volver a activar' : 'Marcar como baja' })}</div>
    ${T.length > 0 && h`<h3 style="margin-top:22px">Pagos</h3>${P.length > 2 && h`<div class="spb" style="${tone(s)}" aria-hidden="true">${P.map(t => h`<span><i style="height:${(t.amount / mx * 76).toFixed(0)}%"></i><small>${cap(monthName(t.date).slice(0, 3))}</small></span>`)}</div>`}${T.slice(0, 12).map(t => h`<button class="row tx" data-a="txopen" data-x="${t.id}"><span class="rt"><b>${cap(relDate(t.date))}</b></span><span class="rr"><strong>${eur(t.amount)}</strong></span></button>`)}`}`, { sec: 'subs', foot: btn('Editar', 'subedit', id, 'hot wide') });
};
act.subedit = id => { closeSheet(true); openForm('sub', id); };
act.subcharge = id => { closeSheet(true); act.charge(id); };
act.suboff = id => { const s = S.get('subs', id); closeSheet(true); S.patch('subs', id, { off: !s.off }); toast(s.off ? `${s.title} activa` : `Baja anotada. Cancélala también en ${s.title}`, 'Deshacer', () => S.patch('subs', id, { off: !!s.off })); };
/** Alta de varias a la vez: primero se marcan y después se completa importe, periodo y fecha de cada una. */
act.subnew = () => {
  const have = new Set(S.all('subs').map(s => plain(s.title))), P = new Map(), known = new Set(M.SERVICES.map(x => x[0])); let q = '';
  const el = sheet(casa ? '¿Qué pagas?' : '¿Cuáles tienes?', h`<input id="sq" type="search" placeholder="Buscar o escribir otra" aria-label="Nombre de la suscripción" autocomplete="off" enterkeyhint="done"><div id="sg"></div>`, { sec: 'subs', foot: btn('Seguir', 'subnext', '', 'hot wide') });
  const draw = () => {
    const hit = n => plain(n).includes(plain(q)), free = M.SERVICES.filter(([n]) => !have.has(plain(n)) && hit(n)), own = [...P.keys()].filter(n => !known.has(n) && hit(n)), extra = q && ![...own, ...free.map(x => x[0])].some(n => plain(n) === plain(q));
    const one = (n, cat) => h`<button data-a="subpick" data-x="${n}" aria-pressed="${P.has(n)}">${mono(n, '', cat)}<span>${n}</span></button>`, grid = (t, l) => l.length > 0 && h`${t && h`<h3 class="svh">${t}</h3>`}<div class="svc">${l}</div>`;
    $('#sg', el).innerHTML = String(q ? grid('', [extra && one(cap(q)), ...own.map(n => one(n)), ...free.map(x => one(x[0], x[2]))].filter(Boolean)) : h`${grid('Tuyas', own.map(n => one(n)))}${[...new Set(free.map(x => x[3]))].filter(g => (g === 'Casa') === casa).map(g => grid(casa ? '' : g, free.filter(x => x[3] === g).map(x => one(x[0], x[2]))))}`);
    const b = $('[data-a=subnext]', el); b.disabled = !P.size; b.textContent = P.size ? `Seguir con ${P.size}` : 'Seguir';
  };
  act.subpick = n => { P.has(n) ? P.delete(n) : P.set(n, { every: 'monthly' }); if (q) { q = ''; $('#sq', el).value = ''; } draw(); };
  act.subnext = () => { if (P.size) { closeSheet(true); subfill([...P.keys()]); } };
  $('#sq', el).oninput = e => { q = e.target.value.trim(); draw(); }; $('#sq', el).onkeydown = e => { if (e.key === 'Enter' && q) { e.preventDefault(); act.subpick([...M.SERVICES.map(x => x[0])].find(n => plain(n) === plain(q)) || cap(q)); } };
  draw();
};
act.subone = n => subfill([n]);
function subfill(names) {
  const Z = names.map(title => ({ title, every: 'monthly', cat: M.SERVICES.find(x => x[0] === title)?.[2] || (casa ? 'Vivienda' : 'Suscripciones') })), el = sheet(names.length > 1 ? casa ? `${names.length} recibos` : `${names.length} suscripciones` : names[0], h`<div class="sfs">${Z.map((z, i) => h`<div class="sf" data-i="${i}"><div class="sfh">${mono(z.title, '', z.cat)}<b>${z.title}</b><label><input inputmode="decimal" data-f="amount" placeholder="0,00" aria-label="Importe de ${z.title}"><span>€</span></label></div><div class="seg s4" role="radiogroup" aria-label="Cada cuánto">${[['monthly', 'Mensual'], ['quarterly', 'Trimestral'], ['semiannual', 'Semestral'], ['yearly', 'Anual']].map(([k, n]) => h`<button data-a="sfev" data-x="${i}|${k}" role="radio" aria-checked="${z.every === k}">${n}</button>`)}</div><p class="sfm" hidden></p><label class="sfd"><span>Próximo cobro</span><input type="date" data-f="next" aria-label="Próximo cobro de ${z.title}"></label><label class="switch" hidden><input type="checkbox" data-f="paid" checked><i></i><span></span></label></div>`)}</div>`, { sec: 'subs', foot: btn('Guardar', 'subsaveall', '', 'hot wide') });
  // Si el cobro anterior cayó este mes, también va a Gastos.
  const prev = (z, next) => { const p = next > today() && M.prevCharge(z, next); return p && ym(p) === ym(today()) && p <= today() ? p : ''; };
  const ask1 = i => { const box = $(`.sf[data-i="${i}"]`, el), d = $('[data-f=next]', box).value, p = d && prev(Z[i], d), w = $('.switch', box); w.hidden = !p; if (p) $('span', w).textContent = `Ya cobrada el ${dday(p)}`; };
  const per = i => { const box = $(`.sf[data-i="${i}"]`, el), a = readNum($('[data-f=amount]', box).value), p = $('.sfm', box); p.hidden = !(a > 0) || Z[i].every === 'monthly'; if (!p.hidden) p.textContent = `Son ${eur(L.subMonthly({ ...Z[i], amount: a }))} al mes`; };
  $$('[data-f=amount]', el).forEach(x => { x.oninput = () => per(x.closest('.sf').dataset.i); });
  $$('[data-f=next]', el).forEach(x => { x.onchange = () => ask1(x.closest('.sf').dataset.i); });
  act.sfev = (x, b) => { const [i, k] = x.split('|'); Z[i].every = k; ask1(i); per(i); $$('button', b.parentNode).forEach(y => y.setAttribute('aria-checked', y === b)); };
  act.subsaveall = () => {
    for (const box of $$('.sf', el)) { const z = Z[box.dataset.i], a = $('[data-f=amount]', box), d = $('[data-f=next]', box); z.amount = readNum(a.value); z.next = d.value; const bad = !(z.amount > 0) ? a : !z.next ? d : null; if (bad) { box.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.focus({ preventScroll: true }); return toast(bad === a ? `Falta el importe de ${z.title}` : `Falta la fecha de ${z.title}`); } }
    busy = true; try { Z.forEach((z, i) => { const p = prev(z, z.next), yes = $(`.sf[data-i="${i}"] [data-f=paid]`, el).checked; save('sub', null, { ...base('sub'), ...z, ...(p && yes ? { next: p, day: +z.next.slice(8) } : p ? { skip: ym(today()) } : {}) }, true); }); } finally { busy = false; }
    closeSheet(true); act.fxk(Z.every(M.isHome) ? '1' : ''); toast(plural(Z.length, ...(casa ? ['recibo añadido', 'recibos añadidos'] : ['suscripción añadida', 'suscripciones añadidas']))); autoCharge();
  };
}
act.subform = v => openForm('sub', null, { ...base('sub'), ...v }, { kb: true });
act.subtake = i => { const x = found(db())[i]; if (x) act.subform({ title: x.title, amount: x.amount || null, every: x.every, next: x.next || '', cat: x.cat || (casa ? 'Vivienda' : 'Suscripciones') }); };
act.subskip = t => { skipped.add(plain(t)); rerender(); };
act.submail = async (x, b = {}) => {
  if (!Mail.conf().on) return act.mcon('subs'); b.disabled = true; b.textContent = 'Buscando…';
  try { receipts = await Mail.receipts(); const n = found(db()).filter(x => x.from === 'mail').length; toast(n ? `${plural(n, 'posible suscripción', 'posibles suscripciones')}` : 'No he encontrado ninguna nueva'); } catch (e) { console.error('Recibos', e); toast(Mail.explain(e?.code)); } rerender();
};
act.subics = () => { const E = S.all('subs').filter(s => !s.off && s.next).map(s => ({ id: 'sub-' + s.id, title: `${s.title}: ${eur(s.amount)}`, date: s.next, repeat: s.every, before: s.warn || 1 })); act.icssave(E, 'norte-suscripciones.ics'); };
/** Mantiene Suscripciones y Gastos cuadrados: anota los cobros que vencen y reconoce los que ya estaban apuntados o llegan del banco. */
let ran = '', busy = false; const OLD = Date.UTC(2026, 11, 30);
export function autoCharge() {
  if (busy || !S.ready()) return; const ref = today(), all = S.all('subs'); if (!all.length) return;
  const tx = S.all('tx'), sig = [ref, all.length, tx.length, Math.max(0, ...all.map(s => s.updatedAt || 0)), tx.reduce((m, t) => Math.max(m, t.updatedAt || 0), 0)].join('|'); if (sig === ran) return; ran = sig; busy = true;
  try {
    // Una sola vez: las que se dieron de alta antes pasan a anotarse solas. Después manda lo que se elija en cada una.
    if (!st().subAuto) { S.setSettings({ subAuto: true }); for (const s of all) if (!s.auto && (s.createdAt || 0) < OLD) S.patch('subs', s.id, { auto: true }); }
    const P = M.planSubs({ subs: S.all('subs'), tx }, ref), back = [];
    for (const l of P.link) { const t = S.get('tx', l.tx), s = S.get('subs', l.sub); back.push(() => S.patch('tx', t.id, { sub: '', fixed: !!t.fixed, cat: t.cat || '', solo: true })); S.patch('tx', t.id, { sub: s.id, fixed: true, cat: t.cat || s.cat || 'Suscripciones' }); }
    for (const id of P.drop) { const t = S.get('tx', id); back.push(() => S.put('tx', id, t)); S.del('tx', id); }
    for (const a of P.add) { const s = S.get('subs', a.sub); S.put('tx', a.id, { type: 'gasto', amount: s.amount, title: s.title, cat: s.cat || 'Suscripciones', date: a.date, fixed: true, sub: s.id }); }
    for (const id in P.next) { const o = S.get('subs', id).next; if (!P.add.some(a => a.sub === id)) back.push(() => S.patch('subs', id, { next: o })); S.patch('subs', id, { next: P.next[id] }); }
    const n = P.add.length, k = P.link.length, one = k === 1 && S.get('subs', P.link[0].sub)?.title;
    if (n) toast(n === 1 ? `${S.get('subs', P.add[0].sub).title}: cobro anotado` : `${n} cobros anotados`, 'Ver', () => act.fxk(P.add.every(a => M.isHome(S.get('subs', a.sub) || {})) ? '1' : ''));
    else if (k) toast(one ? `Enlazado con ${one}` : `${k} gastos enlazados`, 'Deshacer', () => { busy = true; try { back.forEach(f => f()); } finally { busy = false; } autoCharge(); });
  } finally { busy = false; }
}
S.onChange(autoCharge);
const noteCharge = ({ s, date }) => S.put('tx', `s${s.id}-${date}`, { type: 'gasto', amount: s.amount, title: s.title, cat: s.cat || 'Suscripciones', date, fixed: true, sub: s.id });
const late = () => { const D = db(), ref = today(); return M.missed(D, ref); }, side = l => l.filter(x => M.isHome(x.s) === casa);
act.submiss = id => { const l = id ? late().filter(x => x.s.id === id) : side(late()); if (!l.length) return; const T = l.map(noteCharge); toast(l.length === 1 ? `${l[0].s.title}: ${eur(l[0].s.amount)} anotado` : `${l.length} cobros anotados`, 'Deshacer', () => T.forEach(t => S.del('tx', t.id))); };
act.subno = id => { S.patch('subs', id, { skip: ym(today()) }); toast('Descartado este mes', 'Deshacer', () => S.patch('subs', id, { skip: '' })); };

/* ================= Año ================= */
function fYear(D, ref) {
  const y = +ref.slice(0, 4), a = L.flow(D, t => t.date.startsWith(y)), b = L.flow(D, t => t.date.startsWith(y - 1)), Mo = Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`).map(m => [m, L.monthFlow(D, m).exp]), mx = Math.max(...Mo.map(x => x[1]), 1);
  return { hero: h`${huge(eur(a.exp, false), `gastados en ${y}`)}<div class="cols m12" data-rd role="group" aria-label="Gasto por mes">${Mo.map(([m, v]) => h`<button data-a="fgom" data-x="${m}" data-v="${eur(v, false)}" data-u="gastados en ${monthName(m + '-01')}" ${m > ym(ref) && new Safe('disabled')} class="${m === ym(ref) && 'now'} ${m > ym(ref) && 'fut'}" aria-label="${monthName(m + '-01')}: ${eur(v)}"><i style="height:${v ? Math.max(4, v / mx * 100).toFixed(1) : 0}%"></i></button>`)}</div><div class="axis m12">${Mo.map(([m]) => h`<span>${monthName(m + '-01')[0].toUpperCase()}</span>`)}</div>`,
    body: h`${a.exp > 0 && h`<div class="stats"><div><small>Media al mes</small><b>${eur(a.exp / +ref.slice(5, 7), false)}</b></div><div><small>Mes más alto</small><b>${cap(monthName(Mo.find(x => x[1] === mx)[0] + '-01').split(' ')[0])}</b></div>${b.exp > 0 && h`<div><small>En ${y - 1}</small><b>${eur(b.exp, false)}</b></div>`}</div>`}${a.cats.length > 0 && sec('Categorías', h`<div class="cats">${a.cats.slice(0, 12).map(([c, v]) => h`<div class="crow"><span class="ric" style="--tc:${M.hue(c)}">${ico(M.CAT_ICO[c] || (c === 'Sin categoría' ? 'dots' : 'star'))}</span><span><b>${c}</b><i><u style="width:${(v / a.cats[0][1] * 100).toFixed(1)}%"></u></i></span><span class="amt"><b>${eur(v, false)}</b><small>${num(v / a.exp * 100, 0)} %</small></span></div>`)}</div>`)}` };
}
act.fgom = m => { fv.m = m; fv.tab = 'mes'; fv.day = null; rerender(); scrollTo(0, 0); };
/** Los siete últimos días, para el resumen de Hoy. */
export const last7 = (tx, ref) => Array.from({ length: 7 }, (_, i) => { const d = addDays(ref, i - 6); return sum(tx.filter(t => t.type === 'gasto' && t.date === d), t => t.amount); });
export { monthEnd, stamp, ask, joinS };
