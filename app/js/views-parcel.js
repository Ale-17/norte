// Vista previa de lo que hay en el correo. Vive en memoria: solo se guarda lo que la persona acepta.
import { h, ico, today, cap, relDate, shortDate, eur } from './util.js';
import { ORDERS } from './schema.js';
import * as S from './store.js';
import * as M from './mail.js';
import * as P from './parcel.js';
import { act, $, sheet, closeSheet, toast, btn, openForm, link } from './ui.js';
import { db, save, base, go } from './core.js';
import { book } from './views-trip.js';

const joinS = a => a.filter(Boolean).join(' · '), off = () => S.get('meta', 'parcel')?.off || [], QO = 'newer_than:60d {pedido paquete envío order shipped delivery} -category:promotions -category:social', QB = 'newer_than:180d {reserva vuelo billete localizador booking hotel "check-in"} -category:promotions -category:social';
let L = [], trip = '', el = null;
const bring = (k, id) => async (x, b) => {
  if (!M.conf().on) return act.mcon(k === 'order' ? 'pedidos' : 'viaje-' + id); if (!navigator.onLine) return toast('Sin conexión'); const was = b?.innerHTML; if (b) { b.disabled = true; b.textContent = 'Buscando…'; }
  try { const r = P.gather(await M.search(k === 'order' ? QO : QB)).filter(q => q.type === k); L = k === 'order' ? r : r.filter(q => P.fits(q, S.get('trips', id)) || !q.date); trip = id || ''; if (!todo().length) return toast('Nada nuevo en tu correo'); show(k); }
  catch (e) { if (!e?.code) console.error('Correo', e); toast(M.explain(e?.code)); } finally { if (b?.isConnected) { b.disabled = false; b.innerHTML = was; } }
};
act.ofind = (x, b) => bring('order', '')(x, b); act.bfind = (id, b) => bring('booking', id)(id, b);
const todo = () => { const D = db(), no = new Set(off()); return L.map((x, i) => ({ x, i, a: x.type === 'order' ? P.against(x, D.orders) : { k: P.booked(x, D.trips) ? 'has' : 'new' } })).filter(q => q.a.k !== 'has' && !q.x.mail.some(m => no.has(m))); };
const fact = (n, v) => v && h`<div><dt>${n}</dt><dd>${v}</dd></div>`, day = d => d && [...new Set([cap(relDate(d)), shortDate(d)])].join(', ');
function card({ x, i, a }) {
  const sure = x.sure, T = x.type === 'booking', upd = a.k === 'upd', C = a.c || {}, was = a.o || {};
  const F = upd ? h`${fact('Estado', C.status && `${ORDERS[was.status]} → ${ORDERS[C.status]}`)}${fact('Entrega', C.eta && `${was.eta ? shortDate(was.eta) + ' → ' : ''}${shortDate(C.eta)}`)}${fact('Importe', C.amount != null && eur(C.amount))}${fact('Número', C.num)}`
    : T ? h`${fact('Día', day(x.date) || 'Sin fecha')}${fact('Hora', x.time)}${fact('Localizador', x.num)}${fact('Coste', x.amount != null && eur(x.amount))}` : h`${fact('Estado', x.sure ? ORDERS[x.status] : 'No consta')}${fact('Entrega', day(x.eta) || (['pedido', 'camino'].includes(x.status) ? 'Sin fecha' : ''))}${fact('Importe', x.amount != null && eur(x.amount))}${fact('Número', x.num)}`;
  return h`<section class="pcl ${!sure && 'maybe'}"><header><b>${upd ? was.title : x.t}</b>${!sure ? h`<em>Dudoso</em>` : upd && h`<em class="ok">Cambia</em>`}<button class="ib" data-a="pclno" data-x="${i}" aria-label="Descartar ${upd ? was.title : x.t}">${ico('x')}</button></header><dl>${F}</dl><small>${x.from}: ${x.subject}</small>
    <div class="btns">${a.k === 'like' ? h`${Object.keys(a.c).length > 0 && sure && btn(`Es «${was.title.slice(0, 24)}»`, 'pclsame', i, 'sm', 'check')}${btn('Es otro', 'pcled', i, 'sm soft')}` : h`${sure && btn(upd ? 'Actualizar' : 'Añadir', 'pclok', i, 'sm', 'check')}${!upd && btn('Revisar', 'pcled', i, 'sm soft')}`}${x.url && link(x.url, 'Ver', 'btn sm soft')}</div></section>`;
}
const body = () => { const T = todo(); return T.length ? h`<div class="hcards">${T.map(card)}</div>` : h`<p class="lead">Todo revisado.</p>`; };
const show = k => { el = sheet(k === 'order' ? 'Pedidos en tu correo' : 'Reservas en tu correo', h`<div id="pcl">${body()}</div>`, { sec: 'pedidos' }); }, draw = () => { const q = $('#pcl', el); if (q) q.innerHTML = String(body()); };
const vals = x => ({ title: x.t, shop: x.shop, amount: x.amount, date: x.date, eta: x.eta, status: x.status, num: x.num, mail: x.mail }), bvals = x => ({ k: x.k, idea: x.idea, t: x.t, date: x.date, time: x.time, end: '', place: '', ref: x.num, u: '', v: x.amount, mail: x.mail });
const change = (x, a) => { const o = a.o, c = { ...a.c, mail: [...new Set([...(o.mail || []), ...x.mail])], ...(a.c.status === 'recibido' ? { got: today(), issue: false } : {}) }, g = o.gift && S.get('gifts', o.gift); S.patch('orders', o.id, c); if (g && c.status === 'recibido' && g.status === 'pedido') S.patch('gifts', g.id, { status: 'recibido' }); draw(); toast('Pedido actualizado', 'Deshacer', () => { S.put('orders', o.id, o); if (g) S.put('gifts', g.id, g); draw(); }); };
const at = i => todo().find(q => q.i === +i);
act.pclok = i => {
  const q = at(i); if (!q) return; const { x, a } = q; if (a.k === 'upd') return change(x, a);
  if (x.type === 'order') { const o = S.put('orders', null, { ...base('order'), ...vals(x) }); draw(); return toast('Pedido añadido', 'Deshacer', () => { S.del('orders', o.id); draw(); }); }
  const t = S.get('trips', trip), old = t.bookings || []; S.patch('trips', trip, { bookings: [...old, bvals(x)] }); draw(); toast('Reserva añadida', 'Deshacer', () => { S.patch('trips', trip, { bookings: old }); draw(); });
};
act.pclsame = i => { const q = at(i); if (q) change(q.x, q.a); };
act.pcled = i => { const q = at(i); if (!q) return; const { x } = q; x.type === 'order' ? openForm('order', null, { ...base('order'), ...vals(x) }, { more: true, onSave: (k, id, v) => { save(k, id, v); draw(); } }) : book(trip, '', bvals(x), draw); };
act.pclno = i => { const q = at(i), old = off(); if (!q) return; S.put('meta', 'parcel', { off: [...old, ...q.x.mail].slice(-400) }); draw(); toast('Descartado', 'Deshacer', () => { S.put('meta', 'parcel', { off: old }); draw(); }); };
