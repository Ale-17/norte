// Revisión semanal, sugerencias, accesos a elegir y lo que llega compartido desde otras apps.
import { h, ico, today, addDays, weekStart, stamp, shortDate, longDate, relDate, num, cap, eur, DAY1 } from './util.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as X from './hints.js';
import * as Q from './score.js';
import { looks } from './notebook.js';
import { readAds } from './homes.js';
import { parse } from './parse.js';
import { act, $, sheet, closeSheet, toast, btn, row, openForm } from './ui.js';
import { db, st, lens, go, save, base, fhero, ibtn, sec } from './core.js';
import { V, rerender, MODS } from './views-main.js';

const joinS = a => a.filter(Boolean).join(' · '), sh = v => v == null ? '—' : Q.show(v), dif = v => v == null ? '' : h`<em class="${v < 0 ? 'dn' : ''}">${v > 0 ? '+' : v < 0 ? '−' : '='}${Math.abs(Math.round(v)) || ''}</em>`;

/* ================= Sugerencias ================= */
export const hintRows = l => h`<div class="rows hrows">${l.map(x => h`<div class="task">${row({ col: 1, a: x.act[1], x: x.act[2], icon: x.icon, title: x.title, sub: x.why })}${ibtn('dots', 'snoozeask', x.id, `Opciones de ${x.title}`)}</div>`)}</div>`;
export const hintCards = l => h`<div class="hcards">${l.map(x => h`<div class="tipc"><span class="ric">${ico(x.icon)}</span><div><b>${x.title}</b><small>${x.why}</small></div><div class="btns">${btn(x.act[0], x.act[1], x.act[2], 'sm hot')}${btn('Luego', 'snooze', x.id + '|3', 'sm soft')}${btn('Ocultar', 'snooze', x.id + '|3650', 'sm ghost')}</div></div>`)}</div>`;
export const ideas = (D, now, s, ln, skip) => { const l = X.suggest(D, now, s, ln, skip).slice(0, 2); return l.length > 0 && sec('Sugerencias', hintRows(l)); };

/* ================= Semana ================= */
export function week(key) {
  const D = db(), s = st(), now = stamp(), ref = now.date, ln = lens(), me = ln !== 'trabajo', W = X.weekly(D, s, key, now, ln), N = W.now, id = 'semana-' + key, r = S.get('reviews', id), cur = key === weekStart(ref), dec = X.decide(D, ref, ln), H = X.suggest(D, now, s, ln).filter(h1 => !dec.some(d => h1.act[2] === d.go)).slice(0, 2), exp = D.tx.filter(t => t.type === 'gasto' && t.date >= key && t.date <= W.b).reduce((a, t) => a + t.amount, 0), min = W.workouts.reduce((a, w) => a + (w.min || 0), 0);
  const bars = h`<div class="wdays">${N.days.map((d, i) => h`<button data-a="diago" data-x="${d.d}" ${d.fut && 'disabled'} aria-label="${longDate(d.d)}: ${d.total == null ? 'sin nota' : sh(d.total)}"><b>${d.total == null ? '' : sh(d.total)}</b><i><u style="height:${d.total == null ? 0 : Math.max(6, d.total).toFixed(0)}%"></u></i><small class="${d.d === ref && 'on'}">${DAY1[i]}</small></button>`)}</div>`;
  const did = [me && W.workouts.length && [W.workouts.length, W.workouts.length === 1 ? 'entreno' : 'entrenos', min ? `${num(min, 0)} min` : '', 'gym', 'entrenos'], W.done.length && [W.done.length, W.done.length === 1 ? 'tarea' : 'tareas', '', 'check', 'tareas'], W.study && [W.study < 60 ? W.study : num(W.study / 60), W.study < 60 ? 'min de estudio' : 'h de estudio', '', 'book', 'carrera'], ln !== 'personal' && W.wins.length && [W.wins.length, W.wins.length === 1 ? 'logro' : 'logros', '', 'star', 'comida'], W.moved.length && [W.moved.length, W.moved.length === 1 ? 'meta avanza' : 'metas avanzan', '', 'target', 'metas'], me && W.lived.length && [W.lived.length, W.lived.length === 1 ? 'plan vivido' : 'planes vividos', '', 'heart', 'personas'], me && exp && [eur(exp, false), 'gastados', '', 'money', 'gastos']].filter(Boolean);
  return h`${fhero('Tu semana', ibtn('cal', 'go', 'revisiones', 'Otras revisiones'), h`<div class="wnav"><button data-a="wgo" data-x="${addDays(key, -7)}" aria-label="Semana anterior">${ico('back')}</button><b>${shortDate(key).replace(/ \d{4}$/, '')} a ${shortDate(W.b).replace(/ \d{4}$/, '')}</b><button data-a="wgo" data-x="${addDays(key, 7)}" ${cur && 'disabled'} aria-label="Semana siguiente">${ico('next')}</button></div>${me ? h`<div class="huge">${sh(N.total)}</div><p class="under">${N.ok ? `media de ${N.ok === 1 ? 'un día' : `${N.ok} días`}` : 'sin días'}</p>` : h`<div class="huge">${W.done.length}</div><p class="under">${W.done.length === 1 ? 'tarea hecha' : 'tareas hechas'}</p>`}`, 'semana')}
    ${me && h`<section class="wkcard">${bars}${N.ok > 0 && h`<div class="wpart">${[['c', 'Comida'], ['t', 'Entreno'], ['s', 'Sueño']].map(([k, n]) => h`<div class="p-${k}"><small>${n}</small><b>${sh(N[k])}</b>${W.vs ? dif(W.vs[k]) : ''}</div>`)}</div>${W.vs && h`<p class="mute" style="margin-top:8px">vs. semana anterior</p>`}`}</section>`}
    ${did.length > 0 && sec('Lo que has hecho', h`<div class="wdid">${did.map(([v, t, x, i, f]) => h`<div data-f="${f}"><span class="ric">${ico(i)}</span><b>${v}</b><small>${t}${x && `, ${x}`}</small></div>`)}</div>${W.reached.length > 0 && h`<p style="margin-top:12px"><b>Conseguido:</b> ${W.reached.map(g => g.title).join(', ')}</p>`}`)}
    ${cur && dec.length > 0 && sec('Necesita una decisión', h`<div class="rows">${dec.slice(0, 6).map(d => row({ col: 1, a: 'go', x: d.go, icon: d.icon, title: d.title, sub: d.why }))}</div>`)}
    ${W.next.length > 0 && (cur || key === addDays(weekStart(ref), -7)) && sec('Lo que viene', h`<div class="rows">${W.next.slice(0, 6).map(x => row({ a: x.type === 'session' ? 'go' : 'open', x: x.type === 'session' ? 'deporte' : `${x.type}|${x.id}`, title: x.title, sub: joinS([cap(relDate(x.date, ref)), x.time]) }))}</div>`)}
    ${cur && H.length > 0 && sec('Siguiente paso', hintCards(H))}
    ${sec(r ? 'Semana cerrada' : 'Cerrar la semana', h`<form id="rv" data-id="${id}">${[['learn', 'Para recordar'], ['next', 'Un ajuste para la próxima']].map(([k, n]) => h`<div class="field"><label for="r-${k}">${n}</label><textarea id="r-${k}" data-r="${k}" rows="2">${r?.[k] || ''}</textarea></div>`)}</form><div class="btns">${btn(r ? 'Guardar cambios' : 'Cerrar la semana', 'rvsave', id, 'hot wide', 'check')}</div>`)}`;
}
act.wgo = k => go('revision-semana-' + k);

/* ================= Accesos ================= */
export const QUICK = { gasto: ['gasto', '', 'money', 'Gasto', 'gastos'], comida: ['meal', '', 'food', 'Comida', 'comida'], entreno: ['train', '', 'gym', 'Entreno', 'entrenos'], estado: ['diahoy', '', 'heart', 'Estado', 'dia'], nota: ['diago', '', 'star', 'Nota', 'semana'], cuaderno: ['notenew', '', 'edit', 'Cuaderno', 'entrenos'], tarea: ['add', 'task', 'check', 'Tarea', 'tareas'], evento: ['add', 'event', 'cal', 'Evento', 'agenda'], pedido: ['add', 'order', 'box', 'Pedido', 'pedidos'], espera: ['waitnew', '', 'timer', 'Espero', 'pedidos'], logro: ['add', 'win', 'work', 'Logro', 'carrera'], ver: ['go', 'ocio', 'tv', 'Ver y leer', 'ocio'], vernew: ['madd', '', 'clap', 'Ver o leer', 'ocio'], foco: ['go', 'foco', 'timer', 'Foco', 'metas'] };
export const QDEF = ['gasto', 'comida', 'entreno', 'estado', 'ver'];
/** Los cinco accesos de Hoy. A quien eligió cuatro antes de que hubiera sitio para cinco se le suma Ver y leer. */
export const quickOf = s => { const q = s.quick || QDEF, l = (s.quick?.length === 4 && !s.quick5 && !q.includes('ver') ? [...q, 'ver'] : q).filter(k => QUICK[k]).slice(0, 5); return l.length ? l : QDEF; };
act.diahoy = () => act.diabody(today());
act.accesos = () => {
  let q = [...quickOf(st())], f = [...(st().favs || [])]; const el = sheet('Accesos', h`<div id="acb"></div>`, { sec: 'ajustes', foot: h`${btn('Los de siempre', 'accreset', '', 'soft', 'loop')}${btn('Guardar', 'accsave', '', 'hot wide')}` });
  const tile = (a, k, n, ic, i) => h`<button data-a="${a}" data-x="${k}" role="checkbox" aria-checked="${i >= 0}">${ico(ic)}<span>${n}</span>${i >= 0 && h`<i>${i + 1}</i>`}</button>`, draw = () => { $('#acb', el).innerHTML = String(h`<h3>Apuntar<small>${q.length} de 5</small></h3><div class="acg">${Object.entries(QUICK).filter(([k]) => k !== 'vernew').map(([k, v]) => tile('accq', k, v[3], v[2], q.indexOf(k)))}</div><h3>Pantallas en Hoy<small>${f.length} de 7</small></h3><div class="acg">${Object.entries(MODS).filter(([k]) => k !== 'ias').map(([k, v]) => tile('accf', k, k === 'personas' ? 'Cumpleaños' : v[0], v[1], f.indexOf(k)))}</div>`); }; draw();
  const flip = (l, k, max) => l.includes(k) ? l.filter(x => x !== k) : l.length >= max ? (toast(`${max} es el máximo: quita uno antes`), l) : [...l, k];
  act.accq = k => { q = flip(q, k, 5); draw(); }; act.accf = k => { f = flip(f, k, 7); draw(); };
  const put = v => { const old = { quick: st().quick, favs: st().favs, quick5: !!st().quick5 }; S.setSettings(v); closeSheet(true); toast('Accesos guardados', 'Deshacer', () => S.setSettings(old)); }; act.accsave = () => put({ quick5: true, quick: q.length ? q : null, favs: f.length ? f : null }); act.accreset = () => put({ quick: null, favs: null });
};

/* ================= Compartido desde otra app ================= */
/** `id` llega si el texto ya estaba en la bandeja: sale de ella al convertirse en otra cosa. */
act.inboxas = id => act.shared(S.get('inbox', id).text, id);
act.shared = (t, id) => {
  const g = X.guess(t, looks, x => readAds(x)), K = { rutina: ['Rutina', 'edit', 'Al cuaderno'], vivienda: ['Vivienda', 'home', 'Al radar'], pedido: ['Pedido', 'box', 'Con su seguimiento'], apunte: ['Tarea, evento o gasto', 'check', 'Norte lo separa'], bandeja: ['Decidir después', 'list', 'A la bandeja'] }, from = typeof id === 'string' && S.get('inbox', id), out = () => from && S.del('inbox', id), order = [g, ...Object.keys(K).filter(k => !from || k !== 'bandeja')].filter((k, i, a) => k && a.indexOf(k) === i); let done = false;
  const el = sheet('¿Qué es esto?', h`<p class="shtx">${t.slice(0, 400)}</p><div class="rows">${order.map(k => h`<button class="row ${k === g && 'best'}" data-a="shas" data-x="${k}"><span class="ric">${ico(K[k][1])}</span><span class="rt"><b>${K[k][0]}</b><small>${k === g ? 'Parece esto' : K[k][2]}</small></span></button>`)}</div>`, { sec: 'tareas', onClose: () => { if (!done && !from) toast('No se ha guardado nada', 'Recuperar', () => act.shared(t)); } });
  act.shas = k => { done = true; closeSheet(true); ({ rutina: () => { const n = act.notenew(t); out(); toast('Guardada en el cuaderno', 'Deshacer', () => { S.del('notes', n.id); if (from) S.put('inbox', id, from); go('deporte'); }); }, vivienda: () => { go('vivienda'); act.hpaste(t); }, pedido: () => { const o = X.readOrder(t, l => parse(l, today()).due), old = o.url && S.all('orders').find(x => x.url === o.url); old ? (go('pedido-' + old.id), toast('Ese pedido ya está')) : openForm('order', null, { ...base('order'), ...o }, { onSave: (k, i, v) => { save(k, i, v); out(); } }); }, apunte: () => act.capture(t.slice(0, 2000)), bandeja: () => { const n = S.put('inbox', null, { text: t.slice(0, 6000) }); toast('En la bandeja', 'Deshacer', () => S.del('inbox', n.id)); } })[k](); };
};
