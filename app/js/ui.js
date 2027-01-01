// Piezas de interfaz: acciones, hojas inferiores, formularios generados, avisos breves y gráficos.
import { FIELDS } from './path.js';
import { h, Safe, ico, esc, today, addDays, weekStart, readNum, num, shortDate, relDate, cap, by, toMin, plain, safeUrl } from './util.js';
import { ENT, CATS, INCATS } from './schema.js';
import * as S from './store.js';
import { land } from './land.js';
import { exNames } from './logic.js';
import { live } from './cover.js';
import { siteOf, tile } from './brand.js';

/** Categorías de gasto: las de siempre y las que añada el usuario. */
export const allCats = () => [...CATS, ...(S.settings().myCats || []).filter(c => !CATS.includes(c))];

/* ---------- Acciones por delegación: <button data-a="nombre" data-x="arg"> ---------- */
export const act = {};
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = act[b.dataset.a]; if (f) { e.preventDefault(); f(b.dataset.x, b, e); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) closeSheet(); });

/* ---------- Avisos breves ---------- */
let toastT;
export function toast(msg, label, fn, ms = 5200) {
  const t = $('#toast'); clearTimeout(toastT);
  t.innerHTML = String(h`<span>${msg}</span>${label && h`<button id="toast-act">${label}</button>`}`);
  t.classList.add('on');
  const hide = () => t.classList.remove('on');
  if (label) $('#toast-act').onclick = () => { hide(); fn(); };
  toastT = setTimeout(hide, ms);
}

toast.hide = () => { clearTimeout(toastT); $('#toast').classList.remove('on'); $('#toast').innerHTML = ''; };

/* ---------- Hojas inferiores ---------- */
const stack = [];
export const sheetOpen = () => stack.length;
export function sheet(title, body, o = {}) {
  // Cada hoja lleva el color de su sección: la suya, la de la hoja que tiene debajo o la de la pantalla. Las de confirmar van lisas.
  const own = /\b(fsx|small)\b/.test(o.cls || '') || !!o.art, page = document.documentElement.dataset.sec, k = o.sec ?? (own ? null : stack.at(-1)?.k ?? (page === 'norte' ? null : page)), tint = !own && k;
  const el = document.createElement('div'); el.className = `layer ${o.cls || ''} ${tint ? 'tint' : ''} ${o.art ? 'arted' : ''}`;
  el.innerHTML = String(h`<div class="scrim" data-a="close"></div><section class="sheet" ${k && new Safe(`data-sec="${k}" data-f="${k}"`)} role="dialog" aria-modal="true" aria-label="${title || 'Panel'}"><header>${o.art}${tint && land(k)}
    <h2>${title}</h2><button class="ib" data-a="close" aria-label="Cerrar">${ico('x')}</button></header><div class="sbody">${body}</div>${o.foot && h`<footer>${o.foot}</footer>`}</section>`);
  $('#sheets').append(el); document.body.classList.add('lock');
  const it = { el, o, k, back: document.activeElement }; stack.push(it);
  // En la app propia, el gesto de volver de Android cierra la hoja en lugar de cambiar de pantalla.
  if (window.CloseWatcher && document.documentElement.dataset.own) try { it.cw = new CloseWatcher(); it.cw.onclose = () => { it.cw = null; if (stack.at(-1) === it) closeSheet(); }; } catch { /* sin gesto */ }
  hydrate(el); requestAnimationFrame(() => el.classList.add('on'));
  if (o.focus) setTimeout(() => $(o.focus, el)?.focus(), 60); else $('.sheet', el).tabIndex = -1, $('.sheet', el).focus({ preventScroll: true });
  return el;
}
export function closeSheet(silent) {
  const it = stack.pop(); if (!it) return; it.cw?.destroy();
  it.el.classList.remove('on'); setTimeout(() => it.el.remove(), 220);
  if (!stack.length) document.body.classList.remove('lock');
  if (silent !== true) it.o.onClose?.();
  it.back?.isConnected && it.back.focus?.({ preventScroll: true });
  document.dispatchEvent(new Event('sheetclosed'));
}
export const closeAll = () => { while (stack.length) closeSheet(true); };
act.close = () => closeSheet();
export const ask = (title, text, yes, fn, danger) => {
  sheet(title, h`<p class="lead">${text}</p>`, { cls: 'small', foot: h`<button class="btn ghost" data-a="close">Cancelar</button><button class="btn ${danger ? 'danger' : ''}" data-a="askyes">${yes}</button>` });
  act.askyes = () => { closeSheet(true); fn(); };
};

/* ---------- Formularios generados desde el esquema ---------- */
const PICK = { fields: FIELDS };
/** Color y paisaje de cada formulario: los de su sección. */
const FSEC = { task: 'tareas', event: 'agenda', goal: 'metas', project: 'proyectos', routine: 'entrenos', session: 'entrenos', workout: 'entrenos', meal: 'comida', daily: 'dia', tx: 'gastos', account: 'zona', sub: 'subs', home: 'casa', trip: 'viaje', wish: 'planes', media: 'ocio', gift: 'personas', order: 'pedidos', cert: 'carrera', win: 'carrera', memory: 'ias' };
const ROWT = ['text', 'url', 'num', 'money', 'date', 'time', 'select', 'cat', 'ref', 'check'];
const FICO = { date: 'cal', time: 'timer', money: 'money', url: 'link', ref: 'link', check: 'check', num: 'edit', select: 'list', cat: 'grid', text: 'edit' };
const KICO = { fund: 'coins', project: 'folder', goal: 'target', parent: 'target', trip: 'plane', gift: 'gift', routine: 'gym', place: 'pin', dest: 'pin', city: 'pin', zone: 'pin', shop: 'cart', repeat: 'loop', dur: 'timer', min: 'timer', km: 'run', who: 'heart', tz: 'cloud', conf: 'lock', blocked: 'lock', wait: 'timer', review: 'search', important: 'bell', remind: 'bell', next: 'next', eta: 'box', need: 'bell', back: 'loop', exam: 'target', kcal: 'bolt', weight: 'heart', sleep: 'moon', off: 'x', auto: 'loop', rooms: 'home', m2: 'home', rpe: 'bolt', extra: 'star', fixed: 'pin', issuer: 'bank', done: 'check', liquid: 'money' };
const OICO = { trabajo: 'work', cuerpo: 'gym', dinero: 'money', proyectos: 'folder', vida: 'heart', crecer: 'book', evento: 'cal', cita: 'heart', competicion: 'run', plan: 'star', cumple: 'cake', fecha: 'bell', fuerza: 'gym', carrera: 'run', hibrido: 'bolt', core: 'heart', descanso: 'moon', otro: 'dots', pedido: 'box', camino: 'bus', recibido: 'check', devuelto: 'loop', cancelado: 'x', hitos: 'list', num: 'up', tareas: 'check', auto: 'spark' };
const isRow = f => ROWT.includes(f[2]) && !f[3]?.big;
/** Atajos de fecha: hoy, mañana y el siguiente día señalado. */
const quickDays = k => { const t = today(); return F.kind === 'task' && k === 'due' ? [['Hoy', t], ['Mañana', addDays(t, 1)], ['Lunes', addDays(weekStart(t), 7)]] : F.kind === 'event' && k === 'date' && !F.bday ? [['Hoy', t], ['Mañana', addDays(t, 1)], ['Sábado', addDays(weekStart(t), addDays(weekStart(t), 5) > addDays(t, 1) ? 5 : 12)]] : null; };
let F = null;                              // formulario activo
export const formState = () => F && { kind: F.kind, id: F.id, v: F.v, more: F.more };
const refName = d => d.title || d.text || d.id;
const openRef = (col, d, cur) => d.id === cur || !(['done', 'terminado', 'conseguido', 'descartado'].includes(d.status));

function control(f) {
  const [k, label, type, x = {}] = f, v = F.v[k], id = 'f-' + k;
  const inp = (t, extra = '') => h`<input id="${id}" data-k="${k}" type="${t}" value="${v ?? ''}" placeholder="${x.ph || (t === 'text' || t === 'url' ? 'Añadir' : '')}" ${new Safe(extra)}>`, when = t => h`<span class="dv"><input id="${id}" data-k="${k}" type="${t}" value="${v ?? ''}" class="${!v && 'none'}"></span>`;
  switch (type) {
    case 'text': return x.big ? h`<input id="${id}" class="big" data-k="${k}" type="text" value="${v ?? ''}" placeholder="${x.ph || label}" aria-label="${label}" autocomplete="off">` : inp('text', 'autocomplete="off"');
    case 'url': return inp('url', 'inputmode="url" autocomplete="off"');
    case 'area': return h`<textarea id="${id}" data-k="${k}" rows="3" placeholder="${x.ph || ''}">${v ?? ''}</textarea>`;
    case 'num': case 'money': return h`<input id="${id}" class="${x.big ? 'big amount' : ''}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${v == null ? '' : String(typeof v === 'number' ? type === 'money' && v % 1 ? v.toFixed(2) : Math.round(v * 100) / 100 : v).replace('.', ',')}" placeholder="${x.ph || (type === 'money' ? x.big ? '0,00' : '0' : 'Añadir')}" aria-label="${label}">`;
    case 'date': { const Q = quickDays(k); return h`${when('date')}${Q && h`<div class="qd">${Q.map(([n, d]) => h`<button type="button" data-a="fset" data-x="${k}|${d}" aria-pressed="${v === d}">${n}</button>`)}</div>`}`; }
    case 'time': return when('time');
    case 'select': return h`<select id="${id}" data-k="${k}">${Object.entries(x.opts).map(([a, b]) => h`<option value="${a}" ${String(v ?? '') === a && new Safe('selected')}>${b}</option>`)}</select>`;
    case 'cat': { const L = F.v.type === 'ingreso' ? INCATS : allCats(); return h`<select id="${id}" data-k="${k}"><option value="">Sin categoría</option>${(v && !L.includes(v) ? [v, ...L] : L).map(c => h`<option ${v === c && new Safe('selected')}>${c}</option>`)}</select>`; }
    case 'ref': { const L = S.all(x.col).filter(d => openRef(x.col, d, v) && d.id !== F.id).sort(by(refName)); return h`<select id="${id}" data-k="${k}" class="${!v && 'none'}"><option value="">Ninguno</option>${L.map(d => h`<option value="${d.id}" ${v === d.id && new Safe('selected')}>${refName(d)}</option>`)}</select>`; }
    case 'pick': { const O = S.settings()[x.from] || PICK[x.from] || []; return h`<div class="chips" role="radiogroup" aria-label="${label}">${(v && !O.includes(v) ? [v, ...O] : O).map(a => h`<button type="button" role="radio" aria-checked="${v === a}" data-a="fset" data-x="${k}|${a}">${a}</button>`)}</div>`; }
    case 'seg': case 'chips': return h`<div class="${type}" role="radiogroup" aria-label="${label}">${Object.entries(x.opts).map(([a, b]) => h`<button type="button" role="radio" aria-checked="${String(v ?? '') === a}" data-a="fset" data-x="${k}|${a}">${type === 'chips' && OICO[a] && Object.keys(x.opts).every(o => OICO[o]) && ico(OICO[a])}${b}</button>`)}</div>`;
    case 'multi': return h`<div class="chips" role="group" aria-label="${label}">${Object.entries(x.opts).map(([a, b]) => h`<button type="button" role="checkbox" aria-checked="${(v || []).includes(a)}" data-a="fmulti" data-x="${k}|${a}">${b}</button>`)}</div>`;
    case 'scale': return h`<div class="seg" role="radiogroup" aria-label="${label}">${[1, 2, 3, 4, 5].map(n => h`<button type="button" role="radio" aria-checked="${v === n}" data-a="fset" data-x="${k}|${n}">${n}</button>`)}</div>`;
    case 'check': return h`<label class="switch"><input type="checkbox" id="${id}" data-k="${k}" ${v && new Safe('checked')}><i></i><span>${label}</span>${ico(KICO[k] || 'check')}</label>`;
    case 'list': return h`<div class="flist">${(v || []).map((it, i) => h`<div><button type="button" class="tick ${it.d && 'on'}" data-a="fltick" data-x="${k}|${i}" aria-label="Marcar" aria-pressed="${!!it.d}">${ico('check')}</button><input value="${it.t}" data-li="${k}|${i}" id="f-${k}-${i}" aria-label="${label} ${i + 1}"><button type="button" class="ib" data-a="fldel" data-x="${k}|${i}" aria-label="Quitar">${ico('x')}</button></div>`)}
      <div class="addrow">${ico('plus')}<input id="f-${k}-new" data-lnew="${k}" placeholder="Añadir" enterkeyhint="next" aria-label="Añadir a ${label}"></div></div>`;
    case 'exlist': return h`<datalist id="exs">${exNames({ workouts: S.all('workouts'), routines: S.all('routines') }).map(n => h`<option value="${n}">`)}</datalist>
      <div class="exl">${(v || []).map((e, i) => h`<div class="exr"><input class="n" list="exs" value="${e.name}" data-ex="${i}|name" id="f-ex-${i}-n" placeholder="Ejercicio" aria-label="Ejercicio ${i + 1}"><button type="button" class="ib" data-a="exdel" data-x="${i}" aria-label="Quitar ejercicio">${ico('x')}</button>
      ${[['sets', 'Series'], ['reps', 'Reps'], ['kg', 'Kg'], ['rest', 'Descanso s']].map(([q, l]) => h`<label>${l}<input inputmode="${q === 'reps' ? 'text' : 'decimal'}" value="${e[q] ?? ''}" data-ex="${i}|${q}" id="f-ex-${i}-${q}"></label>`)}</div>`)}
      <button type="button" class="btn soft" data-a="exadd">${ico('plus')} Añadir ejercicio</button></div>`;
  }
  return '';
}
const visible = f => { const w = f[3]?.when; return !w || w.slice(1).includes(F.v[w[0]]); };
const fieldHtml = f => {
  const [k, l0, type, x = {}] = f, r = isRow(f), unit = /\((€|m²)\)$/.exec(l0)?.[1], label = l0.replace(/ \((€|m²)\)$/, '');
  if (r) return h`<div class="field fr t-${type}" data-f="${k}" ${(!visible(f) || type === 'ref' && !F.v[k] && !S.all(x.col).some(d => openRef(x.col, d) && d.id !== F.id)) && new Safe('hidden')}>${type !== 'check' && h`<label for="f-${k}">${ico(k === 'next' && type === 'date' ? 'cal' : KICO[k] || FICO[type])}<span>${label}</span></label>`}${unit ? h`<span class="un">${control(f)}<i>${unit}</i></span>` : control(f)}<p class="err" id="e-${k}" hidden></p></div>`;
  return h`<div class="field t-${type}" data-f="${k}" ${!visible(f) && new Safe('hidden')}>${!x.big && type !== 'check' && h`<label for="f-${k}">${label}</label>`}${control(f)}<p class="err" id="e-${k}" hidden></p></div>`;
};
function redraw(k) { const f = F.fields.find(f => f[0] === k), el = $(`[data-f="${k}"]`, F.el); if (el) { const at = $('.chips', el)?.scrollLeft; el.outerHTML = String(fieldHtml(f)); const c = at && $(`[data-f="${k}"] .chips`, F.el); if (c) c.scrollLeft = at; } }
/** Una fila de datos fuera de los formularios generados. */
export const frow = (id, label, icon, v, type = 'text', attrs = '') => { const t = ['date', 'time'].includes(type), i = h`<input id="${id}" type="${type === 'num' ? 'text' : type}" ${type === 'num' && new Safe('inputmode="decimal"')} class="${t && !v && 'none'}" value="${v ?? ''}" placeholder="Añadir" autocomplete="off" ${new Safe(attrs)}>`; return h`<div class="field fr"><label for="${id}">${ico(icon)}<span>${label}</span></label>${t ? h`<span class="dv">${i}</span>` : i}</div>`; };
document.addEventListener('input', e => { if (e.target.closest?.('.dv')) e.target.classList.toggle('none', !e.target.value); });
/** Los datos sueltos seguidos comparten tarjeta. */
const grouped = L => { const o = []; for (const f of L) { const r = isRow(f); if (r && o.at(-1)?.r) o.at(-1).l.push(f); else o.push({ r, l: [f] }); } return o.map(g => g.r ? h`<div class="fg">${g.l.map(fieldHtml)}</div>` : g.l.map(fieldHtml)); };

/** Abre el formulario de una entidad. onSave recibe los valores ya validados. */
export function openForm(kind, id, defaults = {}, o = {}) {
  const e = ENT[kind], doc = id ? S.get(e.col, id) : null;
  F = { kind, id, v: structuredClone({ ...defaults, ...(doc || {}), ...(o.v || {}) }), fields: e.fields.filter(f => !(o.omit || []).includes(f[0])), dirty: !!o.v, more: !!o.more, o };
  // Un cumpleaños no es una cita: su paisaje, sin atajos de «mañana» y con la hora y el lugar aparte.
  if (F.bday = kind === 'event' && ['cumple', 'fecha'].includes(F.v.type)) F.fields = F.fields.map(f => ['time', 'endTime', 'place'].includes(f[0]) ? [f[0], f[1], f[2], { ...f[3], adv: 1 }] : f);
  const adv = F.fields.filter(f => f[3]?.adv), main = F.fields.filter(f => !f[3]?.adv);
  const open = F.more || (doc && adv.some(f => doc[f[0]] && !['status'].includes(f[0])));
  const mine = F, sc = F.bday ? 'personas' : FSEC[kind], top = main[0]?.[3]?.big ? main.shift() : null;
  F.el = sheet(o.title || (F.bday ? `${doc ? 'Editar' : 'Nueva'} fecha` : doc ? `Editar ${e.one}` : `${e.art === 'la' ? 'Nueva' : 'Nuevo'} ${e.one}`), h`<form id="form" novalidate>${top && h`<div class="fsc">${land(sc)}${fieldHtml(top)}<div class="flv" aria-hidden="true"></div></div>`}${grouped(main)}
    ${adv.length > 0 && h`<details class="more" ${open && new Safe('open')}><summary>${ico('plus')}Más detalles</summary>${grouped(adv)}</details>`}<button type="submit" hidden></button></form>`, {
    foot: h`${doc && !o.noDelete && h`<button class="ib bad" data-a="fdelete" aria-label="Eliminar ${e.one}">${ico('trash')}</button>`}${o.extra}<button class="btn wide" data-a="fsave">${o.save || 'Guardar'}</button>`,
    cls: 'fsx', sec: sc,
    focus: doc || window.matchMedia('(pointer:coarse)').matches && !o.kb ? null : '#form input',
    onClose: () => { if (mine.dirty) { const s = { ...mine }; toast('Cambios sin guardar', 'Recuperar', () => openForm(s.kind, s.id, {}, { ...s.o, v: s.v })); } F = null; }
  });
  $$('.t-chips .chips', F.el).forEach(c => { const b = $('[aria-checked=true]', c); if (b) c.scrollLeft = b.offsetLeft - c.offsetLeft - 60; });
  look(); $('#form', F.el).onsubmit = ev => { ev.preventDefault(); act.fsave(); };
}
/** El dibujo de la cabecera sigue a lo que se escribe. */
function look() { const b = F && $('.flv', F.el); if (!b) return; const L = live(F.kind, F.v), t = String(L.scene || L.pic || ''); if (b._t === t) return; b._t = t; b.innerHTML = t; b.closest('.sheet').style.setProperty('--top', L.tone || ''); b.closest('.fsc').classList.toggle('scn', !!L.scene); b.closest('.fsc').classList.toggle('pic', !!L.pic); }
const setV = (k, raw) => {
  const f = F.fields.find(f => f[0] === k), x = f[3] || {};
  F.v[k] = x.num || f[2] === 'scale' ? (F.v[k] === +raw && f[2] === 'scale' ? null : +raw) : raw; F.dirty = true;
};
act.fset = x => {
  const i = x.indexOf('|'), k = x.slice(0, i); setV(k, x.slice(i + 1)); redraw(k); look();
  for (const f of F.fields) if (f[3]?.when?.[0] === k) $(`[data-f="${f[0]}"]`, F.el).hidden = !visible(f);
  if (k === 'type' && F.kind === 'tx') { F.v.cat = ''; redraw('cat'); }
};
act.fmulti = x => { const [k, a] = x.split('|'), v = F.v[k] || []; F.v[k] = v.includes(a) ? v.filter(i => i !== a) : [...v, a]; F.dirty = true; redraw(k); };
act.fltick = x => { const [k, i] = x.split('|'); F.v[k][i].d = !F.v[k][i].d; F.dirty = true; redraw(k); };
act.fldel = x => { const [k, i] = x.split('|'); F.v[k].splice(i, 1); F.dirty = true; redraw(k); };
act.exadd = () => { (F.v.ex ||= []).push({ name: '', sets: 3, reps: '10', kg: null, rest: 90 }); F.dirty = true; redraw('ex'); $(`#f-ex-${F.v.ex.length - 1}-n`)?.focus(); };
act.exdel = i => { F.v.ex.splice(i, 1); F.dirty = true; redraw('ex'); };
const addLi = el => { const t = el.value.trim(), k = el.dataset.lnew; if (!t) return false; (F.v[k] ||= []).push({ t, d: false }); F.dirty = true; redraw(k); return k; };
document.addEventListener('input', e => {
  const t = e.target; if (!F || !F.el.contains(t)) return;
  if (t.dataset.k) { F.v[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; F.dirty = true; if (['date', 'time'].includes(t.type) || t.tagName === 'SELECT') t.classList.toggle('none', !t.value); if (quickDays(t.dataset.k)) $$('.qd button', t.closest('.field')).forEach(b => b.setAttribute('aria-pressed', b.dataset.x.endsWith('|' + t.value))); $('#e-' + t.dataset.k, F.el).hidden = true; clearTimeout(F.lk); F.lk = setTimeout(look, 160); }
  if (t.dataset.li) { const [k, i] = t.dataset.li.split('|'); F.v[k][i].t = t.value; F.dirty = true; }
  if (t.dataset.ex) { const [i, q] = t.dataset.ex.split('|'); F.v.ex[i][q] = t.value; F.dirty = true; }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && F && e.target.dataset?.lnew) { e.preventDefault(); const k = addLi(e.target); if (k) $(`#f-${k}-new`, F.el).focus(); } });
act.fsave = () => {
  if (!F) return;
  $$('[data-lnew]', F.el).forEach(addLi);
  const v = {}; let bad = null;
  for (const f of F.fields) {
    const [k, , type, x = {}] = f; let val = F.v[k], err = '';
    if (typeof val === 'string') val = val.trim();
    if (type === 'num' || type === 'money') { if (val == null || val === '') val = null; else { const n = readNum(val); if (n == null) err = 'Escribe un número, por ejemplo 12,50.'; else if (n < 0 && !x.virtual) err = 'Usa un número positivo.'; val = n; } }
    if (type === 'url' && val && !safeUrl(val)) { if (/^[\w-]+(\.[\w-]+)+/.test(val)) val = 'https://' + val; else err = 'El enlace debe empezar por https://'; }
    if (type === 'list') val = (val || []).filter(i => i.t.trim());
    if (type === 'exlist') val = (val || []).filter(i => String(i.name).trim()).map(i => ({ name: i.name.trim(), sets: readNum(i.sets) || 3, reps: String(i.reps ?? ''), kg: readNum(i.kg), rest: readNum(i.rest) || 90 }));
    if (x.req && (val == null || val === '')) err = 'Falta este dato.';
    if (type === 'money' && x.req && val === 0) err = 'El importe no puede ser cero.';
    if (err) { const p = $('#e-' + k, F.el); p.textContent = err; p.hidden = false; bad ||= k; }
    v[k] = val ?? (type === 'check' ? false : type === 'list' || type === 'multi' ? [] : type === 'num' || type === 'money' || type === 'scale' ? null : '');
  }
  for (const [a, b, m] of [['date', 'endDate', 'Termina antes de empezar.'], ['from', 'to', 'Termina antes de empezar.']]) if (v[a] && v[b] && v[b] < v[a]) { const p = $('#e-' + b, F.el); if (p) { p.textContent = m; p.hidden = false; bad ||= b; } }
  if (!v.endDate && v.time && v.endTime && toMin(v.endTime) <= toMin(v.time)) { const p = $('#e-endTime', F.el); p.textContent = 'Termina antes de empezar.'; p.hidden = false; bad ||= 'endTime'; }
  if (bad) { const el = $('#f-' + bad, F.el); const d = el?.closest('details'); if (d) d.open = true; el?.focus(); return; }
  const { kind, id, o } = F; F.dirty = false; F = null; closeSheet(true);
  (o.onSave || saver.save)(kind, id, v);
};
export const saver = { save: () => { }, remove: () => { } };
act.fdelete = () => { const { kind, id } = F, e = ENT[kind], d = S.get(e.col, id); ask(`Eliminar ${e.one}`, `${d.title || d.text || d.date}`, 'Eliminar', () => { if (F) F.dirty = false; F = null; closeSheet(true); saver.remove(kind, id); }, true); };

/* ---------- Gráficos ---------- */
const charts = new Map(); let cn = 0;
/** pts: [{x:'YYYY-MM-DD'|n, y}], proj: serie de proyección discontinua, target: línea objetivo. */
export function lineChart(o) { const id = 'c' + ++cn; charts.set(id, o); return h`<div class="chart" id="${id}" style="height:${o.h || 180}px" role="img" aria-label="${o.label || 'Gráfico'}"></div>`; }
const xv = x => typeof x === 'number' ? x : Date.parse(x) / 864e5;
function draw(el) {
  const o = charts.get(el.id); if (!o) return;
  const cs = getComputedStyle(el), PL = parseFloat(cs.paddingLeft) || 0, W = el.clientWidth - PL - (parseFloat(cs.paddingRight) || 0), H = o.h || 180; if (W < 1) return;
  const all = [...o.pts, ...(o.proj || []), ...(o.alt || [])], fmt = o.fmt || (v => num(v)), fx = o.fx || (x => typeof x === 'number' ? num(x, 0) : shortDate(x));
  let lo = Math.min(...all.map(p => p.y), o.target ?? Infinity), hi = Math.max(...all.map(p => p.y), o.target ?? -Infinity);
  if (lo === hi) { lo -= Math.abs(lo) * .05 || 1; hi += Math.abs(hi) * .05 || 1; }
  const pad = (hi - lo) * .12; lo -= pad; hi += pad;
  const x0 = Math.min(...all.map(p => xv(p.x))), x1 = Math.max(...all.map(p => xv(p.x))), R = 10, T = 12, B = 24, g = [hi - pad, (hi + lo) / 2, lo + pad], G = Math.max(...g.map(v => fmt(v).length)) * 7 + 12;
  const X = x => x1 === x0 ? (G + W) / 2 : G + (xv(x) - x0) / (x1 - x0) * (W - G - R), Y = y => T + (hi - y) / (hi - lo) * (H - T - B);
  const path = P => P.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  const last = o.pts.at(-1);
  el.innerHTML = `<svg width="${W}" height="${H}">${g.map(v => `<line x1="${G - 4}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="0" y="${Y(v) + 4}">${esc(fmt(v))}</text>`).join('')}
    ${o.target != null ? `<line x1="${G - 4}" x2="${W}" y1="${Y(o.target)}" y2="${Y(o.target)}" class="tgt"/>` : ''}
    ${o.alt ? `<path d="${path(o.alt)}" class="line alt"/>` : ''}
    ${o.pts.length > 1 ? `<path d="${path(o.pts)}L${X(last.x)} ${H - B}L${X(o.pts[0].x)} ${H - B}Z" class="fill"/><path d="${path(o.pts)}" class="line"/>` : ''}
    ${o.proj ? `<path d="${path(o.proj)}" class="line dash"/>` : ''}
    ${o.alt ? `<circle cx="${X(last.x)}" cy="${Y(last.y)}" r="4.500" class="pt"/>` : last && o.pts.length < 40 ? o.pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.500" class="pt"/>`).join('') : ''}
    <text x="${G - 4}" y="${H - 5}">${esc(fx(all[0].x))}</text><text x="${W}" y="${H - 5}" text-anchor="end">${x1 !== x0 ? esc(fx(all.reduce((a, b) => xv(b.x) > xv(a.x) ? b : a).x)) : ''}</text><g class="cur" hidden><line y1="${T}" y2="${H - B}"/><circle r="5"/></g></svg><output></output>`;
  const cur = $('.cur', el), tip = $('output', el);
  const move = e => {
    const px = e.clientX - el.getBoundingClientRect().left - PL, p = [...o.pts, ...(o.proj || [])].reduce((a, b) => Math.abs(X(b.x) - px) < Math.abs(X(a.x) - px) ? b : a), x = X(p.x);
    cur.removeAttribute('hidden'); $('line', cur).setAttribute('x1', x); $('line', cur).setAttribute('x2', x); $('circle', cur).setAttribute('cx', x); $('circle', cur).setAttribute('cy', Y(p.y));
    const q = o.alt?.find(z => xv(z.x) === xv(p.x)); tip.textContent = `${fx(p.x)}: ${fmt(p.y)}${q ? `, antes ${fmt(q.y)}` : ''}`; tip.className = 'on'; tip.style.left = Math.min(W - tip.offsetWidth, Math.max(0, x - tip.offsetWidth / 2)) + PL + 'px';
  };
  el.onpointermove = move; el.onpointerdown = move; el.onpointerleave = () => { cur.setAttribute('hidden', ''); tip.className = ''; };
}
/** Barras horizontales: [{t, v, max, note, warn}] */
export const bars = (rows, fmt) => { const m = Math.max(...rows.map(r => r.max || r.v), 1); return h`<div class="bars">${rows.map(r => h`<div class="${r.warn && 'warn'}"><span>${r.t}</span><b>${fmt(r.v)}${r.max && h` <small>de ${fmt(r.max)}</small>`}</b><i><u style="width:${Math.min(100, r.v / (r.max || m) * 100).toFixed(1)}%"></u></i></div>`)}</div>`; };
/** Línea pequeña sin ejes, para tarjetas. Los huecos se saltan. */
export const spark = v => { const P = v.filter(x => x != null); if (P.length < 2) return ''; const lo = Math.min(...P), r = Math.max(...P) - lo, d = 'M' + P.map((y, i) => `${(i / (P.length - 1) * 100).toFixed(1)} ${(r ? 36 - (y - lo) / r * 32 : 20).toFixed(1)}`).join('L'); return new Safe(`<svg viewBox="0 0 100 40" preserveAspectRatio="none" class="trd" aria-hidden="true"><path class="ta" d="${d}L100 40L0 40Z"/><path class="tl" d="${d}"/></svg>`); };
export const meter = (p, c = '') => h`<i class="meter ${c}"><u style="width:${Math.round((p || 0) * 100)}%"></u></i>`;
const extra = [];
export const onHydrate = f => extra.push(f);
export function hydrate(root) { $$('.chart', root).forEach(draw); extra.forEach(f => f(root)); }
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => hydrate(document), 120); });
export const clearCharts = () => { for (const k of charts.keys()) if (!document.getElementById(k)) charts.delete(k); };

/* ---------- Bloques comunes ---------- */
export const empty = (t, p, b) => h`<div class="empty"><h3>${t}</h3><p>${p}</p>${b}</div>`;
export const btn = (label, a, x = '', c = '', i) => h`<button class="btn ${c}" data-a="${a}" data-x="${x}">${i && (typeof i === 'string' ? ico(i) : i)}${label}</button>`;
export const dot = a => h`<i class="dot a-${a || 'sin'}"></i>`;
/** Etiqueta de naturaleza del dato: real, estimado, objetivo o proyección. */
export const tag = k => h`<span class="tag k-${k}">${{ real: 'Real', est: 'Estimado', obj: 'Objetivo', pro: 'Proyección' }[k]}</span>`;
export const link = (u, t, c = 'ext') => safeUrl(u) && h`<a class="${c}" href="${safeUrl(u)}" target="_blank" rel="noopener noreferrer">${siteOf(u) ? tile(siteOf(u), 'xs') : ico('link')}${t || new URL(safeUrl(u)).hostname.replace(/^www\./, '')}</a>`;
const ICOF = { cake: 'personas', edit: 'ias', cloud: 'agenda', drop: 'viaje', bolt: 'comida', pin: 'casa', shield: 'zona', bank: 'gastos', swap: 'ias', down: 'gastos', heart: 'dia', sun: 'dia', moon: 'whoop', box: 'pedidos', lock: 'proyectos', folder: 'proyectos', cal: 'agenda', plane: 'viaje', target: 'metas', gym: 'entrenos', run: 'entrenos', food: 'comida', money: 'gastos', loop: 'subs', work: 'carrera', gift: 'personas', mail: 'correo', star: 'planes', home: 'casa', bell: 'avisos', spark: 'ias' };
/** Icono con el color de su sección, para listas que mezclan varias. */
/** Medidas de 0 a 100 en pequeño: nombre, barra y número. */
export const duo = L => h`<div class="twob">${L.map(([n, v]) => h`<div><span>${n}</span><b>${Math.round(v)}</b><i><u style="width:${Math.round(v)}%"></u></i></div>`)}</div>`;
export const cico = i => h`<span class="ric cic" data-f="${ICOF[i] || 'tareas'}">${ico(i)}</span>`;
export const row = ({ a, x, title, sub, right, icon, area, cls, col, pre }) => h`<button class="row ${cls}" data-a="${a}" data-x="${x}">${pre || icon && (col ? cico(icon) : h`<span class="ric">${ico(icon)}</span>`)}${area !== undefined && dot(area)}<span class="rt"><b>${title}</b>${sub && h`<small>${sub}</small>`}</span>${right != null && right !== false && h`<span class="rr">${right}</span>`}</button>`;
export { relDate, cap, plain };

/* ---------- Columnas que se leen con el dedo: <div class="cols" data-rd> con botones data-l, data-v y data-u ----------
   Tocar cerca de una barra la elige; al deslizar se va leyendo cada una arriba y al soltar queda elegida. */
let drag = null, mute = 0;
const colAt = (c, x, snap) => {
  const B = [...c.querySelectorAll('button:not(:disabled)')].map(b => { const r = b.getBoundingClientRect(); return [b, Math.abs(x - (r.left + r.right) / 2)]; }).sort((a, b) => a[1] - b[1]);
  return (snap && B.find(([b, d]) => d < 18 && b.dataset.n !== '0') || B[0])?.[0];
};
const readCol = b => {
  if (!drag || !b || b === drag.b) return; drag.b?.classList.remove('at'); if (drag.b) navigator.vibrate?.(5); drag.b = b; b.classList.add('at');
  for (const k of ['l', 'v', 'u']) { const e = (drag.c.previousElementSibling?.matches('.rdo') ? drag.c.previousElementSibling : document.querySelector('#view')).querySelector(`[data-r${k}]`); if (e && b.dataset[k] != null) { if (!drag.old.has(e)) drag.old.set(e, e.innerHTML); e.textContent = b.dataset[k]; } }
};
const endCol = keep => {
  const d = drag; if (!d) return; drag = null; d.c.classList.remove('rd'); d.b?.classList.remove('at');
  if (keep && d.b?.isConnected && !(d.moved && d.b.getAttribute('aria-pressed') === 'true')) { mute = 0; d.b.click(); } else d.old.forEach((x, e) => { e.innerHTML = x; });
  mute = Date.now() + 400;
};
document.addEventListener('pointerdown', e => {
  const c = e.target.closest?.('.cols[data-rd]'); if (!c || !e.isPrimary || e.button) return;
  drag = { c, x: e.clientX, old: new Map() }; c.classList.add('rd'); try { c.setPointerCapture(e.pointerId); } catch { /* sin captura también funciona */ } readCol(colAt(c, e.clientX, true));
});
document.addEventListener('pointermove', e => { if (!drag || !e.isPrimary) return; if (!drag.c.isConnected) { drag = null; return; } if (Math.abs(e.clientX - drag.x) > 6) drag.moved = true; if (drag.moved) readCol(colAt(drag.c, e.clientX)); });
document.addEventListener('pointerup', e => { if (e.isPrimary) endCol(true); });
document.addEventListener('pointercancel', () => endCol(false));
// El clic que el navegador manda después del gesto ya está atendido.
document.addEventListener('click', e => { if (e.isTrusted && Date.now() < mute && e.detail && e.target.closest?.('.cols[data-rd]')) { e.stopImmediatePropagation(); e.preventDefault(); } mute = 0; }, true);
