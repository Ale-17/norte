// El fondo: lo apartado para viajes y caprichos, sus planes y sus movimientos.
import { h, ico, today, addMonths, ym, uid, shortDate, monthName, eur, readNum, cap, by } from './util.js';
import * as S from './store.js';
import * as M from './money.js';
import * as F from './fund.js';
import { act, $, $$, sheet, closeSheet, toast, btn, ask } from './ui.js';
import { db, st, go, fhero, ibtn, sec, more } from './core.js';
import { V } from './views-main.js';

const mes = m => monthName(m + '-01').split(' ')[0], pic = c => h`<span class="ric" style="--tc:${M.hue(c || 'Otros')}">${ico(M.CAT_ICO[c] || 'star')}</span>`, round = v => eur(v, v % 1 !== 0);
const KEYS = { fundLog: [], fundMoves: [], fundPlans: [], fundSkip: '' };
/** Guarda y deja volver atrás. */
const keep = (d, msg) => { const o = Object.fromEntries(Object.entries(KEYS).map(([k, e]) => [k, st()[k] || e])); S.setSettings(d); toast(msg, 'Deshacer', () => S.setSettings(o)); };
const all = () => { const D = db(), s = st(), ref = today(), X = F.flow(D, s, ref); return { D, s, ref, X, P: F.plans(D, s, ref, X), v: F.monthly(s, ym(ref)) }; };

/* ================= Gastos: la tarjeta ================= */
const shareW = p => Math.min(100, (p.paid + p.have) / p.v * 100).toFixed(1);
export function fundCard(D, ref) {
  const s = st(); if (!F.started(s)) return h`<button class="strip ask" data-a="fundset"><span class="ric">${ico('coins')}</span><span><b>Crear un fondo</b><small>Viajes, cenas, caprichos</small></span>${ico('next')}</button>`;
  const X = F.flow(D, s, ref), P = F.plans(D, s, ref, X), v = F.monthly(s, ym(ref));
  return h`<button class="fnd" data-a="go" data-x="fondo"><span class="fnt"><b>Fondo</b>${ico('next')}</span><strong>${eur(X.bal, false)}</strong>${v > 0 && h`<small>+${round(v)} cada mes</small>`}${P.slice(0, 2).map(p => h`<span class="fnl">${pic(p.cat)}<span><b>${p.title}</b><i><u style="width:${shareW(p)}%"></u></i></span><em>${eur(p.v, false)}${p.date && h`<small>${shortDate(p.date)}</small>`}</em></span>`)}</button>${spare(D, ref)}`;
}
/** Lo que sobró el mes pasado: se ofrece, nunca se mueve solo. */
const over = (D, ref) => { const s = st(), m = ym(addMonths(ym(ref) + '-01', -1)); if (!F.started(s) || s.fundSkip === m || !D.tx.some(t => t.type === 'gasto' && ym(t.date || '') === m)) return null; const B = M.budget(D, s, m, ref), v = Math.floor(B.free || 0); return B.total && v >= 1 ? { m, v } : null; };
const spare = (D, ref) => { const o = over(D, ref); return o && h`<div class="strip fns"><span class="ric">${ico('spark')}</span><span><b>Sobraron ${eur(o.v, false)}</b><small>${cap(mes(o.m))}</small></span><button class="btn sm hot" data-a="fundleft">Al fondo</button>${ibtn('x', 'fundskip', o.m, 'No, gracias')}</div>`; };
act.fundleft = () => { const o = over(db(), today()); if (o) keep({ fundMoves: [...(st().fundMoves || []), { id: uid(), k: 'left', date: today(), m: o.m, v: o.v }] }, `${eur(o.v, false)} al fondo`); };
act.fundskip = m => keep({ fundSkip: m }, 'Se queda como está');

/* ================= Pantalla ================= */
const plan = p => {
  const w = x => (x / p.v * 100).toFixed(1), got = p.paid + p.have, full = got >= p.v - .005;
  return h`<section class="fnp"><button data-a="fundplan" data-x="${p.id}">${pic(p.cat)}<span><b>${p.title}</b>${p.date && h`<small class="${p.past && 'late'}">${shortDate(p.date)}</small>`}</span><strong>${round(p.v)}</strong></button>
    <div class="fnb" role="img" aria-label="${round(got)} de ${round(p.v)}">${got > 0 && h`<u style="width:${w(Math.min(got, p.v))}%"></u>`}${p.add > 0 && h`<s style="width:${w(p.add)}%"></s>`}</div>
    ${full ? h`<p class="fnk"><span class="ok">${ico('check')}${p.paid >= p.v ? 'Pagado' : 'Ya lo tienes'}</span>${(p.past || p.paid >= p.v) && h`<button data-a="funddone" data-x="${p.id}">Terminar</button>`}</p>`
    : h`<ul class="fnk"><li><small>Tienes</small><b>${round(got)}</b></li>${p.add > 0 && h`<li class="in"><small>Entrarán</small><b>${round(p.add)}</b></li>`}${p.miss > 0 ? h`<li class="no"><small>${p.past ? 'Faltan' : 'Te faltarán'}</small><b>${round(p.miss)}</b></li>` : p.eta && h`<li><small>Llegas en</small><b>${mes(p.eta)}</b></li>`}</ul>${p.miss > 0 && (p.past ? h`<button class="btn soft" data-a="funddone" data-x="${p.id}">Terminar</button>` : p.raise > 0 && p.raise <= (cap0() || Infinity) ? h`<button class="btn fnr" data-a="fundup" data-x="${p.raise}">Subir a ${eur(p.raise, false)} al mes</button>` : h`<button class="btn soft" data-a="fundmove" data-x="${p.miss}">Meter ${round(p.miss)}</button>`)}`}</section>`;
};
/** Apartar más de medio presupuesto no es una propuesta útil. */
const cap0 = () => (M.budget(db(), st(), ym(today()), today()).total || 0) / 2;
const moveRow = (e, P) => {
  const [i, c, t, sub, a, x] = e.k === 'tx' ? [M.CAT_ICO[e.t.cat] || 'money', M.hue(e.t.cat || 'Otros'), e.t.title || e.t.cat || 'Sin concepto', [shortDate(e.date), P.get(e.t.plan), -e.v < e.t.amount - .004 && `de ${round(e.t.amount)}`].filter(Boolean).join(' · '), 'edit', 'tx|' + e.id]
    : e.k === 'month' ? ['loop', '#12805f', 'Aportación', cap(mes(e.m)), 'fundset', ''] : e.k === 'left' ? ['spark', '#12805f', 'Lo que sobró', cap(mes(e.m)), 'fundundo', e.id] : e.v < 0 ? ['up', '#6b7280', 'Sacado', shortDate(e.date), 'fundundo', e.id] : ['down', '#12805f', e.k === 'start' ? 'Ya ahorrado' : 'Metido', shortDate(e.date), 'fundundo', e.id];
  return h`<button class="row tx" data-a="${a}" data-x="${x}"><span class="ric" style="--tc:${c}">${ico(i)}</span><span class="rt"><b>${t}</b><small>${sub}</small></span><span class="rr"><strong class="${e.v > 0 && 'inc'}">${e.v > 0 ? '+' : '−'}${round(Math.abs(e.v))}</strong></span></button>`;
};
let long = false;
V.fondo = () => {
  const { D, s, ref, X, P, v } = all(), on = F.started(s), names = new Map((s.fundPlans || []).map(p => [p.id, p.title])), done = (s.fundPlans || []).filter(p => p.done).sort(by(p => p.done, -1)), L = [...X.list].reverse();
  return h`${fhero('Fondo', on && ibtn('swap', 'fundmove', '', 'Meter o sacar'), h`<p class="kick">En el fondo</p><div class="huge" data-rv>${eur(X.bal, false)}</div>${v > 0 && h`<p class="under">+${round(v)} cada mes</p>`}`)}
    <div class="btns lead-btns">${on ? h`${btn('Plan', 'fundplan', '', 'hot', 'plus')}${btn(v > 0 ? `${round(v)} al mes` : 'Cada mes', 'fundset', '', 'soft', 'edit')}` : btn('Crear el fondo', 'fundset', '', 'hot wide', 'plus')}</div>
    ${on && spare(D, ref)}${P.map(plan)}
    ${on && !P.length && h`<div class="fnq">${KIND.slice(0, 4).map(([c, n]) => h`<button data-a="fundplan" data-x="+${c}">${pic(c)}<b>${n}</b></button>`)}</div>`}
    ${L.length > 0 && sec('Movimientos', h`<div class="dgrp fnm">${L.slice(0, long ? 200 : 8).map(e => moveRow(e, names))}</div>`, L.length > 8 && more(long ? 'Ver menos' : `Ver ${L.length}`, 'fundall'))}
    ${done.length > 0 && sec('Hechos', h`<div class="dgrp fnm">${done.map(p => h`<button class="row tx" data-a="fundplan" data-x="${p.id}">${pic(p.cat)}<span class="rt"><b>${p.title}</b><small>${shortDate(p.done)}</small></span><span class="rr"><strong>${round(F.spent(D, p.id))}</strong></span></button>`)}</div>`)}`;
};
act.fundall = () => { long = !long; go('fondo'); };
act.fundup = v => keep({ fundLog: F.setMonthly(st(), ym(today()), +v) }, `${eur(+v, false)} cada mes`);
act.fundundo = id => { const x = (st().fundMoves || []).find(y => y.id === id); if (x) ask('Quitar movimiento', `${x.v < 0 ? 'Sacado' : x.k === 'left' ? 'Lo que sobró' : x.k === 'start' ? 'Ya ahorrado' : 'Metido'}, ${round(Math.abs(x.v))}`, 'Quitar', () => keep({ fundMoves: st().fundMoves.filter(y => y.id !== id) }, 'Movimiento quitado'), true); };

/* ================= Hojas ================= */
const step = x => x < 300 ? 10 : x < 1000 ? 25 : 50, val = v => v ? String(v).replace('.', ',') : '';
/** Cifra con botones a los lados. `data-a="fundadj"` avisa como si se hubiera escrito. */
const amount = (v, label) => h`<div class="bce fna"><button data-a="fundadj" data-x="-1" aria-label="Menos">${ico('minus')}</button><label><input id="fu-v" inputmode="decimal" value="${val(v)}" placeholder="0" aria-label="${label}, euros" enterkeyhint="done"><em>€</em></label><button data-a="fundadj" data-x="1" aria-label="Más">${ico('plus')}</button></div>`;
const put = (i, v) => { i.value = val(v); i.dispatchEvent(new Event('input', { bubbles: true })); };
act.fundadj = (s, b) => { const i = $('#fu-v', b.closest('.sheet')), x = readNum(i.value) || 0, k = step(s < 0 ? x - 1 : x); navigator.vibrate?.(8); put(i, Math.max(0, s > 0 ? Math.floor(x / k + 1.0001) * k : Math.ceil(x / k - 1.0001) * k)); };
act.fundput = (v, b) => { navigator.vibrate?.(8); put($('#fu-v', b.closest('.sheet')), +v); };
const seg = (a, L, on, label) => h`<div class="seg" role="radiogroup" aria-label="${label}">${L.map(([k, n]) => h`<button data-a="${a}" data-x="${k}" role="radio" aria-checked="${k === on}">${n}</button>`)}</div>`;
const pick = (el, a, k) => $$(`[data-a=${a}]`, el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === k));
const shake = i => { i.focus(); const b = i.closest('label') || i; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); };
const done = el => el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.target.blur(); } });

/** Cuánto se aparta al mes. La primera vez, también lo que ya hay ahorrado. */
act.fundset = () => {
  const { D, s, ref, v } = all(), m = ym(ref), first = !F.started(s), B = M.budget(D, s, m, ref), el = sheet(first ? 'Crear el fondo' : 'Cada mes', h`<div class="fnh">${first && h`<h3>Cada mes</h3>`}${amount(v, 'Cada mes')}<div class="bcq fnc">${[50, 100, 150, 200].map(x => h`<button data-a="fundput" data-x="${x}"><b>${x} €</b></button>`)}</div><div class="stats" id="fu-s"></div>${first && h`<h3>Ya ahorrado</h3><label class="fni"><input id="fu-b" inputmode="decimal" placeholder="0" aria-label="Ya ahorrado, euros" enterkeyhint="done"><em>€</em></label>`}</div>`, { sec: 'gastos', foot: btn('Guardar', 'fundsave', '', 'hot wide') });
  const get = () => readNum($('#fu-v', el).value) || 0;
  const draw = () => { const x = get(), N = M.budget(D, { ...s, fundLog: F.setMonthly(s, m, x) }, m, ref); $('#fu-s', el).innerHTML = String(h`${B.total && h`<div><small>Para hoy</small><b class="${N.hoy < 0 && 'late'}">${eur(N.hoy, false)}</b></div><div><small>Libre este mes</small><b class="${N.free < 0 && 'late'}">${eur(N.free, false)}</b></div>`}<div><small>En un año</small><b>${eur(x * 12, false)}</b></div>`); };
  el.addEventListener('input', draw); done(el); draw();
  act.fundsave = () => { const x = get(), b = first ? readNum($('#fu-b', el).value) || 0 : 0; if (first && !x && !b) return shake($('#fu-v', el)); closeSheet(true); keep({ fundLog: F.setMonthly(s, m, x), ...(b > 0 ? { fundMoves: [{ id: uid(), k: 'start', date: ref, v: b }] } : {}) }, x > 0 ? `${round(x)} cada mes` : first ? 'Fondo creado' : 'Sin aportación mensual'); if (first) go('fondo'); };
};
/** Meter o sacar dinero a mano. Dice si sale del mes o de fuera. */
act.fundmove = x => {
  const { ref, X, D, s } = all(), m = ym(ref), B = M.budget(D, s, m, ref); let out = false, mine = !!B.total;
  const el = sheet('Fondo', h`<div class="fnh">${seg('fundway', [['in', 'Meter'], ['out', 'Sacar']], 'in', 'Movimiento')}${amount(+x || 0, 'Cantidad')}<div id="fu-w"></div><div class="stats" id="fu-s"></div></div>`, { sec: 'gastos', foot: btn('Guardar', 'fundmsave', '', 'hot wide') });
  const get = () => readNum($('#fu-v', el).value) || 0, eff = () => out ? -Math.min(X.bal, get()) : get();
  const draw = () => { $('#fu-s', el).innerHTML = String(h`<div><small>En el fondo</small><b>${eur(X.bal + eff(), false)}</b></div>${B.total && h`<div><small>Libre este mes</small><b class="${mine && B.free - eff() < 0 && 'late'}">${eur(B.free - (mine ? eff() : 0), false)}</b></div>`}`); };
  const way = () => { $('#fu-w', el).innerHTML = B.total ? String(seg('fundsrc', [['1', out ? 'A este mes' : 'De este mes'], ['', out ? 'Fuera' : 'Ya ahorrado']], mine ? '1' : '', 'De dónde')) : ''; draw(); };
  act.fundway = k => { out = k === 'out'; pick(el, 'fundway', k); way(); }; act.fundsrc = k => { mine = !!k; pick(el, 'fundsrc', k); draw(); };
  el.addEventListener('input', draw); done(el); way();
  act.fundmsave = () => { const v = eff(); if (!v) return shake($('#fu-v', el)); closeSheet(true); keep({ fundMoves: [...(st().fundMoves || []), { id: uid(), k: out ? 'out' : 'in', date: ref, v, ...(mine ? { m } : {}) }] }, `En el fondo hay ${eur(X.bal + v, false)}`); };
};

const KIND = [['Viajes', 'Viaje'], ['Restaurantes', 'Cena'], ['Ocio', 'Ocio'], ['Regalos', 'Regalo'], ['Tecnología', 'Compra'], ['Otros', 'Otro']];
act.fundplan = x => {
  const { D, s, ref, v } = all(), L = s.fundPlans || [], old = L.find(p => p.id === x), N = { cat: x?.[0] === '+' ? x.slice(1) : 'Viajes', title: '', date: '', ...(old || {}) }, kinds = KIND.some(k => k[0] === N.cat) ? KIND : [[N.cat, N.cat], ...KIND.slice(0, 5)];
  const T = old ? [] : D.trips.filter(t => t.from && t.from >= ref && !L.some(p => p.trip === t.id)).sort(by(t => t.from)).slice(0, 4);
  // Gastos ya pagados con el fondo que aún no son de ningún plan, o son de este.
  const G = old ? D.tx.filter(t => t.fund && t.type === 'gasto' && (t.plan === old.id || !L.some(p => p.id === t.plan))).sort(by(t => t.date, -1)).slice(0, 12) : [], on = new Set(G.filter(t => t.plan === old?.id).map(t => t.id));
  const el = sheet(old ? old.title : 'Nuevo plan', h`<div class="fnh">${T.length > 0 && h`<div class="chips fnv">${T.map(t => h`<button data-a="fundtrip" data-x="${t.id}">${ico('plane')}${t.title}</button>`)}</div>`}
    <div class="fnq six" role="radiogroup" aria-label="Tipo">${kinds.map(([c, n]) => h`<button data-a="fundcat" data-x="${c}" role="radio" aria-checked="${c === N.cat}">${pic(c)}<b>${n}</b></button>`)}</div>
    <label class="fni"><input id="fu-t" value="${N.title}" placeholder="Nombre" aria-label="Nombre" maxlength="40" autocomplete="off" enterkeyhint="done"></label>${amount(N.v, 'Cuánto')}
    <label class="fni">${ico('cal')}<input type="date" id="fu-d" value="${N.date}" aria-label="Fecha"></label><div class="stats" id="fu-s"></div>
    ${G.length > 0 && h`<h3>Gastos</h3><div class="fnt2">${G.map(t => h`<button data-a="fundtx" data-x="${t.id}" aria-pressed="${on.has(t.id)}"><i>${ico('check')}</i><span><b>${t.title || t.cat || 'Sin concepto'}</b><small>${shortDate(t.date)}</small></span><strong>${round(t.amount)}</strong></button>`)}</div>`}
    ${old && h`<div class="btns">${btn(old.done ? 'Reabrir' : 'Terminar', 'funddone', old.id, 'sm soft', old.done ? 'loop' : 'check')}${btn('Borrar', 'fundpdel', old.id, 'sm soft', 'trash')}</div>`}</div>`, { sec: 'gastos', foot: btn('Guardar', 'fundpsave', '', 'hot wide') });
  const get = () => readNum($('#fu-v', el).value) || 0, id = old?.id || uid();
  const now = () => ({ id, at: old?.at || Date.now(), cat: N.cat, title: cap($('#fu-t', el).value.trim()) || kinds.find(k => k[0] === N.cat)[1], v: get(), date: $('#fu-d', el).value, ...(N.trip ? { trip: N.trip } : {}), ...(old?.done ? { done: old.done } : {}) });
  const draw = () => {
    const d = now(), q = d.v > 0 && !d.done && F.plans(D, { ...s, fundPlans: [...L.filter(p => p.id !== id), d] }, ref).find(p => p.id === id);
    $('#fu-s', el).innerHTML = q ? String(h`<div><small>Tienes</small><b>${round(q.paid + q.have)}</b></div>${q.add > 0 && h`<div><small>Entrarán</small><b>${round(q.add)}</b></div>`}${q.miss > 0 ? h`<div><small>Te faltarán</small><b class="late">${round(q.miss)}</b></div>` : q.eta && h`<div><small>Llegas en</small><b>${mes(q.eta)}</b></div>`}`) : '';
  };
  act.fundcat = c => { N.cat = c; pick(el, 'fundcat', c); draw(); };
  act.fundtrip = t => { const q = S.get('trips', t); N.trip = t; act.fundcat('Viajes'); $('#fu-t', el).value = q.title; $('#fu-d', el).value = q.from; if (q.budget > 0) $('#fu-v', el).value = val(q.budget); $$('[data-a=fundtrip]', el).forEach(b => b.classList.toggle('on', b.dataset.x === t)); draw(); };
  act.fundtx = (t, b) => { on.has(t) ? on.delete(t) : on.add(t); b.setAttribute('aria-pressed', on.has(t)); };
  el.addEventListener('input', draw); done(el); draw();
  act.fundpsave = () => { const d = now(); if (!d.v) return shake($('#fu-v', el)); closeSheet(true); for (const t of G) if (on.has(t.id) !== (t.plan === id)) S.patch('tx', t.id, { plan: on.has(t.id) ? id : '' }); keep({ fundPlans: [...L.filter(p => p.id !== id), d] }, `${d.title}: ${round(d.v)}`); };
};
act.funddone = id => { const L = st().fundPlans || [], p = L.find(x => x.id === id); if (!p) return; if ($('.sheet')) closeSheet(true); keep({ fundPlans: L.map(x => x.id === id ? { ...x, done: p.done ? '' : today() } : x) }, p.done ? `${p.title}, abierto` : `${p.title}, hecho`); };
act.fundpdel = id => { const p = (st().fundPlans || []).find(x => x.id === id); if (p) ask('Borrar plan', p.title, 'Borrar', () => { closeSheet(true); keep({ fundPlans: st().fundPlans.filter(x => x.id !== id) }, 'Plan borrado'); }, true); };
