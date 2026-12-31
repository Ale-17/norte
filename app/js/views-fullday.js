// Todo lo comido en el día, en un mensaje, y su edición. Lo calcula la IA del servidor propio; sin ella, las tablas del móvil.
import { h, ico, num, cap, plain, today, relDate, stamp, sum, plural } from './util.js';
import * as S from './store.js';
import * as F from './food.js';
import * as B from './balance.js';
import { WHY, ready, call } from './myai.js';
import { foodPic } from './dish.js';
import { protRef } from './balance.js';
import { act, $, sheet, closeSheet, toast, btn, tag } from './ui.js';
import { db, save, st } from './core.js';
import { rows, edit } from './fooded.js';
import { suggest, settled } from './foodsug.js';
import { plate, dayQ, stars } from './views-food.js';

const ICO = { desayuno: 'sun', comida: 'food', snack: 'heart', cena: 'moon' };
async function ask(texto, signal) { const o = await call('/comida', { texto }, signal), list = F.readDay(o); if (!list.length) throw { code: 'ia' }; return list; }

let W = null;
const start = (day, o, title) => {
  W = { day, text: '', list: null, src: '', note: '', swap: false, stop: null, olds: null, type: '', ...o }; const me = W;
  me.el = sheet(title || (me.olds ? me.olds.length === 1 ? 'Editar comida' : 'Editar el día' : day === today() ? '¿Qué has comido hoy?' : cap(relDate(day))), h`<div id="fd" aria-live="polite"></div>`, { sec: 'comida', cls: 'fday', foot: h`<div id="fdf" class="fdf"></div>`, onClose: () => {
    me.stop?.abort(); const lost = !me.done && (me.olds ? me.list?.some(m => m.touched) : me.text.trim()); if (W === me) W = null; if (!lost) return;
    toast(me.olds ? 'Cambios sin guardar' : 'Día sin guardar', 'Recuperar', () => { const { text, list, src, swap, olds, type, note } = me; start(day, { text, list, src, swap, olds, type, note }, title); });
  } });
  me.list ? result() : write();
};
act.fullday = (d, text, type) => start(/^\d{4}-\d\d-\d\d$/.test(d || '') ? d : today(), { text: typeof text === 'string' ? text : '', type: F.MTYPE[type] ? type : '' });
/** Lo ya anotado, listo para editar. Una comida escrita a mano, sin alimentos, entra como una sola ración. */
const open = m => ({ id: m.id, type: m.type, title: m.title, tags: m.tags || [], unknown: [...(m.miss || [])], items: m.items?.length ? m.items.map(i => ({ ...i, tags: F.tagFor(i.n) })) : m.kcal != null ? [{ n: m.title, g: null, ud: 1, kcal: m.kcal, p: m.prot || 0, c: m.carb || 0, f: m.fat || 0, tags: m.tags || [] }] : [] });
const editing = M => M.length && start(M[0].date, { olds: M, list: M.map(m => { const x = open(m); if (!x.items.length && !x.unknown.length) x.unknown = [m.title]; return x; }), src: M[0].src || 'estimado' });
const ORD = Object.keys(F.MTYPE), sorted = L => [...L].sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : 1).sort((a, b) => ORD.indexOf(a.type) - ORD.indexOf(b.type));
act.dayedit = d => editing(sorted(S.all('meals').filter(m => m.date === d)));
act.mealfix = id => { const m = S.get('meals', id); if (m) { closeSheet(true); editing([m]); } };

const paint = (x, f) => { const a = $('#fd'), b = $('#fdf'); if (a) a.innerHTML = String(x); if (b) b.innerHTML = String(f || ''); };
/* ---------- Escribir: lo reconocido se dibuja según se escribe ---------- */
function write() {
  paint(h`<div class="capt fdw"><textarea id="fdt" rows="5" maxlength="2000" placeholder="Café con leche y tostada con tomate. Lentejas y una manzana a mediodía. Para cenar, tortilla y ensalada." aria-label="Todo lo que has comido"></textarea></div><div id="fds" class="sugs"></div><div id="fdv" class="fdv"></div>`, h`${W.olds && W.list && btn('Volver', 'fdres', '', 'ghost')}${btn(W.olds ? 'Recalcular' : 'Calcular', 'fdgo', '', 'hot wide', 'spark')}`);
  const t = $('#fdt'); let clock; t.value = W.text; t.oninput = () => { W.text = t.value; clearTimeout(clock); clock = setTimeout(() => { live(); if (W && t.isConnected) suggest(t, 'fds'); }, 140); }; t.focus(); live();
}
const split = () => (F.remember(S.all('meals')), F.splitDay(W.text, W.type || F.typeAt(stamp().min)).map(m => F.again(m, S.all('meals'), W.day)));
function live() { const v = $('#fdv'); if (!v || !W) return; v.innerHTML = String(h`${W.text.trim().length > 2 ? split().map(m => h`<section><small>${ico(ICO[m.type])}${F.MTYPE[m.type]}</small><div>${m.items.map(x => h`<span>${foodPic(x.n, '', 1)}${cap(x.n)}</span>`)}${settled(W.text, m.unknown).map(u => h`<span class="q">${cap(u)}</span>`)}</div></section>`) : ''}`); }
act.fdgo = () => {
  if (!W || W.text.trim().length < 3) return $('#fdt')?.focus(); const ai = st().foodAi;
  if (ready() && ai == null) return paint(h`<div class="askai"><span class="orbit">${ico('spark')}</span><h2>Calcular con IA</h2><p>Se envía a tu Cloudflare.</p></div>`, h`${btn('Solo en el móvil', 'fdai', '0', 'ghost')}${btn('Usar IA', 'fdai', '1', 'hot wide')}`);
  run(ready() && ai);
};
act.fdai = v => { S.setSettings({ foodAi: v === '1' }); if (W) run(v === '1'); };
async function run(ai) {
  const me = W; if (!me) return; me.note = ''; const mine = split();
  if (ai) {
    const pics = [...new Set(mine.flatMap(m => m.items.map(x => x.n)))].slice(0, 6);
    me.stop = new AbortController(); paint(h`<div class="askai busy"><span class="orbit">${ico('food')}${pics.length > 1 && h`<span class="sats">${pics.map((n, i) => h`<i style="--a:${Math.round(i * 360 / pics.length)}deg">${foodPic(n, '', 1)}</i>`)}</span>`}</span><h2>Calculando</h2></div>`, btn('Cancelar', 'fdback', '', 'ghost'));
    try { const list = F.refine(await ask(me.text.trim(), me.stop.signal), mine); if (W !== me) return; Object.assign(me, { list, src: 'ia' }); return result(); }
    catch (e) { if (W !== me || e?.code === 'fuera') return; if (!e?.code) console.error('Comida', e); me.note = WHY[e?.code] || WHY.ia; }
  }
  if (!mine.length) { write(); return toast('No he reconocido ninguna comida'); } me.list = mine; me.src = 'estimado'; result();
}
act.fdback = () => { W.stop?.abort(); write(); };
act.fdtry = () => run(true);
act.fdres = () => { if (W.list) result(); };
act.fdredo = () => { const I = new Set(W.olds.map(m => m.id)); W.text = W.list.some(m => m.touched) || W.gone ? F.dayText(W.list) : F.saidOf(W.olds, S.all('meals').filter(m => m.date === W.day || I.has(m.id))); write(); };
/** Recalcular directo: se abre lo que se escribió, listo para corregir y volver a calcular. */
const redo = M => { if (!M.length) return; start(M[0].date, { olds: M, text: F.saidOf(M, S.all('meals').filter(m => m.date === M[0].date)) }, 'Recalcular'); };
act.dayredo = d => redo(sorted(S.all('meals').filter(m => m.date === d)));
act.mealredo = id => { const m = S.get('meals', id); if (m) { closeSheet(true); redo([m]); } };
/** Borrar pide confirmación y se puede deshacer. */
const wipe = (M, title) => { if (!M.length) return; sheet(title, h`<div class="rows">${M.map(m => h`<div class="row">${foodPic(m.title)}<span class="rt"><b>${F.MTYPE[m.type]}</b><small>${m.title}</small></span><span class="rr">${m.kcal != null ? `${num(m.kcal, 0)} kcal` : ''}</span></div>`)}</div>`, { sec: 'comida', cls: 'small', foot: h`${btn('Cancelar', 'close', '', 'ghost')}${btn('Borrar', 'wipego', '', 'danger wide', 'trash')}` }); act.wipego = () => { closeSheet(true); M.forEach(m => S.del('meals', m.id)); toast(M.length > 1 ? 'Comidas borradas' : 'Comida borrada', 'Deshacer', () => M.forEach(m => S.put('meals', m.id, m))); }; };
act.daywipe = d => wipe(sorted(S.all('meals').filter(m => m.date === d)), d === today() ? '¿Borrar lo de hoy?' : '¿Borrar lo de ese día?');
act.mealwipe = id => { const m = S.get('meals', id); if (m) { closeSheet(true); wipe([m], '¿Borrar esta comida?'); } };

/* ---------- Resultado: el día arriba y cada comida con sus alimentos ---------- */
const tags = m => m.tags || (m.tags = F.tagsOf(m.items)), doc = m => ({ ...m, tags: tags(m), ...(m.items.length ? F.total(m.items) : { kcal: null, prot: null, carb: null, fat: null }) });
const others = () => { const no = new Set((W.olds || []).map(m => m.id)); return S.all('meals').filter(m => m.date === W.day && !no.has(m.id)); };
const lack = () => sum(W.list, m => m.unknown.length);
const top = () => {
  const L = W.list.map(doc), base = W.swap ? [] : others(), T = F.day([...base, ...L].map(m => ({ ...m, date: W.day })), W.day), s = st(), A = B.analyse(db(), s, W.day, stamp()), K = A.target, pr = protRef(s, A.kg), G = F.macros(K, pr, A.kg, s.bAim) || (pr ? { prot: pr } : {}), n = lack();
  return h`<div class="fdtop">${plate(T, { kcalGoal: K })}<div class="mm">${[['Proteína', T.prot, G.prot], ['Hidratos', T.carb, G.carb], ['Grasa', T.fat, G.fat]].map(([t, v, g], i) => h`<div class="m${i}"><small>${t}</small><b>${num(v || 0, 0)}<em>${g ? ` / ${num(g, 0)}` : ''} g</em></b><i><u style="width:${Math.min(100, (v || 0) / (g || Math.max(T.prot, T.carb, T.fat, 1)) * 100).toFixed(0)}%"></u></i></div>`)}</div></div>${n > 0 && h`<p class="fdx">${n === 1 ? 'Falta 1 alimento' : `Faltan ${n} alimentos`} por contar</p>`}${dayQ([...base, ...L])}`;
};
const head = m => { const q = F.mealQ({ ...m, tags: tags(m) }); return h`${q ? h`${stars(q)}${q.label}` : ''}`; };
function result() {
  const n = others().length; edit({ get list() { return W?.list || []; }, draw: (i, full) => { if (!W) return; if (full) { $('#fdr-' + i).innerHTML = String(rows(W.list[i], i)); } heads(i); } });
  paint(h`<div id="fdh">${top()}</div>${W.note && h`<div class="fderr">${ico('spark')}<b>${W.note}</b>${btn('Reintentar', 'fdtry', '', 'sm soft', 'loop')}</div>`}
    ${n > 0 && !W.olds && h`<div class="seg" role="radiogroup" aria-label="Lo ya anotado" style="margin-top:12px">${[['', `Sumar a lo anotado (${n})`], ['1', 'Sustituirlo']].map(([k, t]) => h`<button data-a="fdswap" data-x="${k}" role="radio" aria-checked="${!!k === W.swap}">${t}</button>`)}</div>`}
    <div class="fdl">${W.list.map((m, i) => h`<section class="fdm"><header><span class="ric m-${m.type}">${ico(ICO[m.type])}</span><span><b>${F.MTYPE[m.type]}</b><em id="fdq-${i}">${head(m)}</em></span><strong id="fdk-${i}">${m.items.length ? num(F.total(m.items).kcal, 0) : '—'}</strong><button class="ib" data-a="fdmore" data-x="${i}" aria-expanded="${W.open === i}" aria-label="Opciones de ${F.MTYPE[m.type]}">${ico('dots')}</button></header>
      ${W.open === i && h`<div class="fdo">${Object.entries(F.MTYPE).filter(([k]) => k !== m.type).map(([k, t]) => btn(t, 'fdtype', i + '|' + k, 'sm soft', ICO[k]))}${btn('Quitar', 'fddel', i, 'sm danger', 'trash')}</div>`}
      <div id="fdr-${i}">${rows(m, i)}</div><button class="fadd" data-a="fipick" data-x="${i}|new">${ico('plus')}Añadir alimento</button></section>`)}</div><p class="fde">${tag('est')}</p>`,
  h`${W.olds ? btn('Recalcular', 'fdredo', '', 'soft', 'spark') : btn('Cambiar texto', 'fdback', '', 'ghost')}${btn('Guardar', 'fdsave', '', 'hot wide')}`);
}
function heads(i) { const m = W.list[i]; $('#fdk-' + i).textContent = m.items.length ? num(F.total(m.items).kcal, 0) : '—'; $('#fdq-' + i).innerHTML = String(head(m)); $('#fdh').innerHTML = String(top()); }
act.fdmore = i => { W.open = W.open === +i ? null : +i; result(); }; act.fdswap = k => { W.swap = !!k; result(); };
act.fddel = i => { W.list.splice(+i, 1); W.open = null; if (W.olds) W.gone = true; W.list.length || W.olds ? result() : act.fdback(); };
act.fdtype = x => { const [i, k] = x.split('|'); W.list[i].type = k; W.list[i].touched = true; W.open = null; result(); };

const lean = ({ n, g, kcal, p, c, f, ud, ug, fix }) => ({ n, g, kcal, p, c, f, ...(fix ? { fix } : {}), ...(ud != null ? { ud } : {}), ...(ug ? { ug } : {}) });
/** Al recalcular o sustituir, cada comida ocupa el sitio de la que había en ese momento del día y conserva su hora. */
act.fdsave = () => {
  const me = W; if (!me?.list) return; const list = me.list.filter(m => m.items.length || m.unknown.length), olds = me.olds || (me.swap ? others() : []), free = [...olds], took = [], made = [], same = [];
  for (const m of list) {
    const k = m.id ? free.findIndex(o => o.id === m.id) : -1, o = m.id && k >= 0 ? free.splice(k, 1)[0] : null; if (o && !m.touched) { same.push(o); continue; }
    took.push([m, o]);
  }
  for (const t of took) if (!t[1]) { const k = free.findIndex(o => o.type === t[0].type); if (k >= 0) t[1] = free.splice(k, 1)[0]; }
  for (const [m, o] of took) { const raw = m.items.length === 1 && m.items[0].g == null; made.push(save('meal', o?.id || null, { title: (o && raw && plain(m.items[0].n) === plain(o.title) ? o.title : F.nameOf([...m.items, ...m.unknown.map(n => ({ n }))])).slice(0, 300), type: m.type, date: me.day, time: o?.time || '', tags: tags(m), src: me.src, said: m.id ? '' : me.text.trim(), items: m.items.map(lean), miss: m.unknown, lo: null, hi: null, out: false, ...(m.items.length ? F.total(m.items) : { kcal: null, prot: null, carb: null, fat: null }) }, true)); }
  free.forEach(o => S.del('meals', o.id)); me.done = true; closeSheet(true); if (!made.length && !free.length) return;
  const back = new Set(olds.map(o => o.id)); toast(made.length ? `${me.olds ? 'Guardado' : plural(made.length, 'comida', 'comidas')}, ${num(sum([...made, ...same], m => m.kcal || 0), 0)} kcal aprox.` : 'Comida quitada', 'Deshacer', () => { made.forEach(m => back.has(m.id) || S.del('meals', m.id)); olds.forEach(o => S.put('meals', o.id, o)); });
};
