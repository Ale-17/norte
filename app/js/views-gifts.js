// Cumpleaños y regalos: cada fecha con lo suyo, repartido por persona.
import { h, ico, today, addDays, addMonths, diffDays, ym, longDate, relDate, monthName, eur, cap, by, plural, plain, shortDate } from './util.js';
import { GIFTS } from './schema.js';
import { shade } from './money.js';
import { starts } from './starts.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as G from './gifts.js';
import { act, $, sheet, closeSheet, toast, btn, link } from './ui.js';
import { db, fhero, ibtn, sec, fold, steps } from './core.js';
import { V } from './views-main.js';

const J = JSON.stringify, price = g => g.cost ?? g.budget, money = v => eur(v, v % 1 !== 0), NEW = J({ type: 'cumple', repeat: 'yearly', area: 'vida', date: '' });
const who1 = t => t.replace(/^(cumple(años)?|aniversario|santo)\s+(de\s+|del\s+)?/i, ''), face = n => h`<span class="gav" style="--c:${shade(n)}">${n.trim().charAt(0).toUpperCase()}</span>`;
const STEP = { idea: 'spark', pedido: 'box', recibido: 'check', entregado: 'gift' };
const say = g => g.status === 'pedido' && g.eta ? cap(relDate(g.eta)) : GIFTS[g.status] || GIFTS.idea;
let PL = new Map(); const paint = () => { PL = G.plates(S.all('gifts')); };
const cell = g => h`<button class="gt gp${PL.get(g.id) || 0}" data-a="giftopen" data-x="${g.id}"><span class="gtp">${G.giftPic(g.title)}<i class="s-${g.status}">${ico(STEP[g.status] || 'spark')}${say(g)}</i></span><b>${g.title}</b>${price(g) != null && h`<strong>${g.cost == null && h`<small>hasta </small>`}${money(price(g))}</strong>`}</button>`;
const shelf = P => h`${P.who && h`<header class="gwh">${face(P.who)}<b>${P.who}</b><small>${[P.n > 1 && plural(P.n, 'regalo', 'regalos'), P.n > 1 && P.priced && money(P.total)].filter(Boolean).join(' · ')}</small></header>`}<div class="gts ${P.gifts.length % 2 && 'odd'}">${P.gifts.map(cell)}</div>`;
const when = n => n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n < 0 ? 'Pasado' : h`${n}<small>días</small>`;
const card = x => {
  const bd = x.type === 'cumple', p = bd ? who1(x.name) : '', name = x.name || (x.d ? cap(longDate(x.d)) : 'Sin fecha'), open = x.e ? ['edit', 'event|' + x.e.id] : x.d ? ['add', 'event|' + J({ title: x.name, date: x.d, type: 'fecha', area: 'vida' })] : null;
  const head = h`<span class="occ-p gp${bd ? 5 : G.plate(name)}">${G.occPic(x.name, x.type)}</span><span class="rt"><b>${name}</b>${x.d && x.name && h`<small>${cap(longDate(x.d))}${G.turns(x.e, x.d) > 0 && ` · ${plural(G.turns(x.e, x.d), 'año', 'años')}`}</small>`}</span>${x.left != null && h`<strong>${when(x.left)}</strong>`}`;
  const add = J({ ...(p ? { who: p } : {}), ...(x.d ? { date: x.d } : {}) });
  return h`<article class="occ ${x.n && 'full'}">${open ? h`<button class="occ-h" data-a="${open[0]}" data-x="${open[1]}">${head}</button>` : h`<div class="occ-h">${head}</div>`}
    ${x.n > 0 && h`<div class="occ-m"><div class="occ-b" aria-hidden="true">${[...x.gifts].sort(by(g => -Object.keys(GIFTS).indexOf(g.status))).map(g => h`<i class="s-${g.status}"></i>`)}</div><span><b>${x.ready} de ${x.n}</b> en casa</span>${x.priced && h`<strong>${money(x.total)}</strong>`}</div>${x.people.map(shelf)}`}
    ${(x.n > 0 || bd || x.type === 'fecha') && h`<button class="occ-a" data-a="add" data-x="gift|${add}">${ico('plus')}${x.n ? 'Añadir regalo' : 'Idea de regalo'}</button>`}</article>`;
};
V.personas = () => {
  paint();
  const D = db(), ref = today(), C = D.events.filter(e => ['cumple', 'fecha'].includes(e.type)).map(e => ({ e, d: L.occurs({ ...e, repeat: e.type === 'cumple' ? 'yearly' : e.repeat }, ref, addDays(ref, 366))[0] })).filter(x => x.d).sort(by(x => x.d));
  const O = G.occasions(C, D.gifts.filter(g => g.status !== 'entregado'), ref), old = D.gifts.filter(g => g.status === 'entregado').sort(by(g => g.date || '', -1)), n = O.find(x => x.left != null && x.left >= 0 && x.name), M12 = Array.from({ length: 12 }, (_, i) => ym(addMonths(ym(ref) + '-01', i)));
  const hero = h`<div class="ghero"><div>${n ? h`<div class="huge">${n.left === 0 ? 'Hoy' : n.left}</div>` : h`<div class="say">¿Quién cumple años?</div>`}<p class="under">${!n ? '' : n.left === 0 ? n.name : `${n.left === 1 ? 'día' : 'días'} para ${n.name}`}</p></div>${n && G.occPic(n.name, n.type)}</div>
    ${O.some(x => x.d) && h`<div class="yr gyr" aria-hidden="true">${M12.map(m => { const c = O.filter(x => x.d && ym(x.d) === m); return h`<span class="${c.length && 'on'}"><i>${c.length > 0 && G.occPic(c[0].name, c[0].type)}</i>${monthName(m + '-01').slice(0, 1).toUpperCase()}</span>`; })}</div>`}`;
  return h`${fhero('Cumpleaños', ibtn('plus', 'add', 'event|' + NEW, 'Añadir fecha'), hero, 'personas')}
    <div class="btns lead-btns">${btn('Añadir fecha', 'add', 'event|' + NEW, 'hot', 'cake')}${btn('Añadir regalo', 'add', 'gift', 'soft', 'gift')}</div>${!C.length && starts('personas')}
    ${O.length > 0 && h`<div class="occs">${O.map(card)}</div>`}
    ${old.length > 0 && fold(`Entregados, ${old.length}`, h`<div class="gts sm">${old.map(g => h`<button class="gt gp${PL.get(g.id) || 0}" data-a="giftopen" data-x="${g.id}"><span class="gtp">${G.giftPic(g.title)}</span><b>${g.title}</b><small>${[g.who, g.date && shortDate(g.date)].filter(Boolean).join(' · ')}</small></button>`)}</div>`)}`;
};
/* ================= Un regalo ================= */
act.giftopen = id => {
  paint();
  const g0 = S.get('gifts', id); if (!g0) return; const el = sheet(g0.title, h`<div id="gob"></div>`, { sec: 'personas', cls: 'gsh', foot: h`${btn('Editar', 'giftedit', id, 'soft', 'edit')}${g0.url ? link(g0.url, 'Ver', 'btn hot wide') : btn('Listo', 'close', '', 'hot wide')}` });
  const draw = () => {
    const g = S.get('gifts', id), f = (t, v) => v && h`<div><small>${t}</small><b>${v}</b></div>`, over = g.cost != null && g.budget != null ? g.budget - g.cost : null;
    $('#gob', el).innerHTML = String(h`<div class="gbig gp${PL.get(g.id) || 0}">${G.giftPic(g.title)}${g.who && h`<span>${face(g.who)}${g.who}</span>`}</div>${steps(GIFTS, [], g.status || 'idea', 'gstat', id)}
      <div class="gfx">${f(g.cost != null ? 'Precio' : 'Presupuesto', price(g) != null && money(price(g)))}${f(over < 0 ? 'De más' : 'De margen', over && money(Math.abs(over)))}${f('Para', g.date && cap(relDate(g.date)))}${f('Llega', g.status === 'pedido' && g.eta && cap(relDate(g.eta)))}</div>${g.notes && h`<p style="white-space:pre-line;margin-top:14px">${g.notes}</p>`}`);
  }; draw();
  act.gstat = v => { const [i, k] = v.split('|'), old = S.get('gifts', i).status; if (old === k) return; navigator.vibrate?.(8); S.patch('gifts', i, { status: k }); draw(); };
};
act.giftedit = id => { closeSheet(true); act.edit('gift|' + id); };
