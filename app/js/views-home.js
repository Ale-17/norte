// Vivienda: radar de oportunidades, ficha con histórico y comparables, alertas pegadas y calculadora.
import { h, ico, today, diffDays, relDate, shortDate, eur, num, readNum, plural, cap, by } from './util.js';
import { HSTATUS, LEGAL, HUSE } from './schema.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as H from './homes.js';
import { act, frow, $, $$, sheet, closeSheet, toast, empty, btn, row, lineChart, link, tag } from './ui.js';
import { st, go, fhero, tabs, ibtn, sec, more, head } from './core.js';
import { V, rerender } from './views-main.js';

const joinS = a => a.filter(Boolean).join(' · '), pct = v => v == null ? '—' : num(v * 100) + ' %', crit = () => st().hCrit || {};
let tab = 'radar';
act.htab = k => { tab = k; rerender(); };
const KIND = { top: ['Destacada', 'star'], look: ['Por comprobar', 'search'], no: ['Fuera', 'x'] };
const card = ({ x, r }) => { const m = H.perM(x), t = r.k === 'no' ? r.no[0] : r.k === 'look' ? r.miss[0] : r.why.at(-1) === 'Dentro de tu presupuesto' ? r.why.at(-2) : r.why.at(-1), cut = x.prices?.length ? x.price - x.prices.at(-1).v : 0; return h`<button class="hcard k-${r.k}" data-a="go" data-x="casa-${x.id}"><header><b>${x.title}</b><strong>${x.price ? eur(x.price, false) : '—'}</strong></header><small>${joinS([x.zone || x.city, x.m2 && `${num(x.m2, 0)} m²`, m && `${eur(m, false)}/m²`])}${cut < 0 && h` <em>−${eur(-cut, false)}</em>`}</small><span>${ico(KIND[r.k][1])}${t}</span></button>`; };
V.vivienda = () => {
  const ref = today(), A = S.all('homes'), R = A.filter(H.OPEN).map(x => ({ x, r: H.verdict(x, A, crit(), ref) })).sort((a, b) => (a.r.S.diff ?? 9) - (b.r.S.diff ?? 9)), G = k => R.filter(o => o.r.k === k), old = A.filter(x => !H.OPEN(x)), c = crit();
  const hero = h`${tabs(tab, 'htab', [['radar', 'Radar'], ['calc', 'Calculadora']])}${tab === 'calc' && h`<div id="hq"></div>`}${tab === 'radar' && h`<div class="huge">${G('top').length}</div><p class="under">${G('top').length === 1 ? 'destacada' : 'destacadas'} de ${plural(R.length, 'vivienda', 'viviendas')}</p><div class="aimw left"><button class="aimp" data-a="hcrit">${ico('target')}<b>${c.max ? `Hasta ${eur(c.max, false)}` : 'Qué busco'}</b>${ico('next')}</button></div>`}`;
  return h`${fhero('Vivienda', ibtn('plus', 'add', 'home', 'Añadir vivienda'), hero, 'casa')}${tab === 'calc' ? calc() : h`<div class="btns lead-btns">${btn('Pegar alertas', 'hpaste', '', 'hot', 'copy')}${btn('Añadir', 'add', 'home', 'soft', 'plus')}</div>
    ${['top', 'look', 'no'].map(k => G(k).length > 0 && sec({ top: 'Destacadas', look: 'Por comprobar', no: 'No encajan' }[k], h`<div class="hcards">${G(k).map(card)}</div>`))}${old.length > 0 && sec('Cerradas', h`<div class="rows">${old.map(x => row({ a: 'go', x: 'casa-' + x.id, title: x.title, sub: HSTATUS[x.status], right: x.price && eur(x.price, false) }))}</div>`)}`}`;
};
/* ---------- Ficha ---------- */
const STEP = ['vista', 'contactada', 'visitada', 'ofertada', 'comprada'];
V.casa = id => {
  const x = S.get('homes', id), ref = today(); if (!x) return h`${head('Vivienda')}${empty('Esta vivienda ya no existe', '', btn('Ir al radar', 'go', 'vivienda'))}`;
  const A = S.all('homes'), r = H.verdict(x, A, crit(), ref), m = H.perM(x), s = st(), y = L.homeYield(x, s.hTax || 0, s.hCosts || 0), Q = H.history(x, ref), first = Q[0]?.y, dif = first && x.price - first, i = STEP.indexOf(x.status || 'vista'), C = r.S, mx = Math.max(m || 0, ...C.list.map(H.perM), 1);
  const li = (ok, t) => h`<li class="${ok}">${ico({ ok: 'check', miss: 'search', no: 'x' }[ok])}<span>${t}</span></li>`;
  return h`${fhero('Vivienda', ibtn('edit', 'edit', 'home|' + id, 'Editar'), h`<h2 class="htitle">${x.title}</h2><div class="huge">${x.price ? eur(x.price, false) : '—'}</div><p class="under">${joinS([KIND[r.k][0], m && `${eur(m, false)}/m²`, x.m2 && `${num(x.m2, 0)} m²`, x.rooms && `${x.rooms} hab.`, x.zone || x.city])}</p>`, 'casa')}
    <div class="btns lead-btns">${x.url && link(x.url, 'Ver anuncio', 'btn hot')}${btn('Comprobar', 'hseen', id, x.url ? 'soft' : 'hot', 'loop')}</div><p class="mute hfresh ${r.age > H.FRESH && 'late'}">${x.avail === 'no' ? `Dejó de aparecer ${relDate(H.seenOf(x), ref)}` : H.seenOf(x) ? `Precio visto ${relDate(H.seenOf(x), ref)}` : 'Anuncio sin comprobar'}</p>
    ${sec('Para decidir', h`<ul class="hwhy">${r.no.map(t => li('no', t))}${r.miss.map(t => li('miss', t))}${r.why.map(t => li('ok', t))}</ul>`)}
    ${sec('Documentación', h`<div class="chips" role="radiogroup" aria-label="Uso residencial">${Object.entries(LEGAL).map(([k, n]) => h`<button data-a="hlegal" data-x="${id}|${k}" role="radio" aria-checked="${(x.legal || 'pendiente') === k}">${n}</button>`)}</div>${x.proof && h`<p style="margin-top:12px">${x.proof}</p>`}`, more(x.proof ? 'Cambiar' : 'Anotar prueba', 'hproof', id))}
    ${sec('Parecidas', h`${C.list.length > 0 && m && h`<div class="hcmp">${[{ ...x, me: 1 }, ...C.list].sort((a, b) => H.perM(a) - H.perM(b)).slice(0, 8).map(a => h`<button data-a="${a.me ? 'edit' : 'go'}" data-x="${a.me ? 'home|' : 'casa-'}${a.id}" class="${a.me && 'me'}"><span>${a.me ? 'Esta' : a.title}</span><i><u style="width:${(H.perM(a) / mx * 100).toFixed(0)}%"></u></i><b>${eur(H.perM(a), false)}</b></button>`)}</div>`}<p class="mute" style="margin-top:10px">${C.med ? `Mediana ${eur(C.med, false)}/m² en tu ${C.scope}, precios pedidos` : `Faltan ${3 - Math.min(3, C.list.length)} parecidas para comparar`}</p>`)}
    ${Q.length > 1 && x.prices?.length > 0 && sec('Precio pedido', lineChart({ pts: Q, fmt: v => eur(v, false), h: 150, label: 'Evolución del precio' }), h`<b>${dif < 0 ? '−' : '+'}${eur(Math.abs(dif), false)}</b>`)}
    ${y && sec('Alquiler', h`<div class="stats"><div><small>Bruta</small><b>${pct(y.gross)}</b></div><div><small>Neta${y.full ? '' : ', faltan gastos'}</small><b>${pct(y.net)}</b></div></div>`, tag('est'))}
    ${sec('En qué punto está', h`<div class="chips" role="radiogroup" aria-label="Estado">${Object.entries(HSTATUS).map(([k, n]) => h`<button data-a="hstep" data-x="${id}|${k}" role="radio" aria-checked="${(x.status || 'vista') === k}">${n}</button>`)}</div><div class="btns">${btn('Espero respuesta', 'waitnew', x.title, 'soft', 'timer')}${x.offer ? h`<span class="mute">Mi oferta: ${eur(x.offer, false)}</span>` : ''}</div>`)}${x.notes && sec('Notas', h`<p style="white-space:pre-line">${x.notes}</p>`)}`;
};
act.hstep = v => { const [id, k] = v.split('|'); S.patch('homes', id, { status: k }); };
act.hlegal = v => { const [id, k] = v.split('|'), x = S.get('homes', id); if (k === 'acreditada' && !x.proof) return act.hproof(id, null, null, k); S.patch('homes', id, { legal: k, ...(k === 'acreditada' ? { use: 'vivienda' } : {}) }); };
act.hproof = (id, _, __, k) => {
  const x = S.get('homes', id); let use = x.use || ''; const el = sheet('Uso residencial', h`<div class="chips" role="radiogroup">${Object.entries(HUSE).map(([v, n]) => h`<button data-a="huse" data-x="${v}" role="radio" aria-checked="${v === use}">${n}</button>`)}</div><div class="field"><label for="hp">En qué te basas</label><textarea id="hp" rows="3" placeholder="Nota simple de marzo, cédula…">${x.proof || ''}</textarea></div>`, { foot: btn('Guardar', 'hpsave', '', 'hot wide') });
  act.huse = v => { use = v; $$('[data-a=huse]', el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === v)); };
  act.hpsave = () => { const proof = $('#hp', el).value.trim(); if (k === 'acreditada' && (!proof || use !== 'vivienda')) return toast(proof ? 'Marca que es vivienda' : 'Anota en qué te basas'); S.patch('homes', id, { proof, use, ...(k ? { legal: k } : {}) }); closeSheet(true); };
};
act.hseen = id => {
  const x = S.get('homes', id), el = sheet('¿Cómo está el anuncio?', h`<div class="field"><label for="hn">Precio ahora (€)</label><input id="hn" inputmode="decimal" autocomplete="off" value="${x.price ?? ''}"></div>`, { cls: 'small', foot: h`${btn('Ya no aparece', 'hgone', '', 'ghost')}${btn('Sigue publicada', 'hok', '', 'hot wide')}` }), set = d => { const undo = { seen: x.seen || '', avail: x.avail || '', price: x.price, prices: x.prices || [] }; S.patch('homes', id, { seen: today(), ...d }); closeSheet(true); toast('Comprobada hoy', 'Deshacer', () => S.patch('homes', id, undo)); };
  act.hgone = () => set({ avail: 'no' }); act.hok = () => { const v = readNum($('#hn', el).value); if (!(v > 0)) return toast('Falta el precio'); set({ avail: '', price: v, ...(x.price && v !== x.price ? { prices: [...(x.prices || []), { d: today(), v: x.price }] } : {}) }); };
};
act.hcrit = () => { const c = crit(), el = sheet('Qué busco', h`<div class="two"><div class="field"><label for="hx">Tope (€)</label><input id="hx" inputmode="decimal" autocomplete="off" value="${c.max ?? ''}"></div><div class="field"><label for="hm">Desde (m²)</label><input id="hm" inputmode="numeric" autocomplete="off" value="${c.m2 ?? ''}"></div></div><div class="field"><label>Margen sobre el tope</label><div class="seg" role="radiogroup">${[0, 5, 10, 20].map(v => h`<button data-a="hflex" data-x="${v}" role="radio" aria-checked="${(c.flex || 0) === v}">${v} %</button>`)}</div></div><div class="field"><label for="hno">No quiero</label><input id="hno" autocomplete="off" value="${c.no || ''}" placeholder="bajo, sin ascensor, interior"></div>`, { foot: btn('Guardar', 'hcsave', '', 'hot wide') }); let flex = c.flex || 0;
  act.hflex = v => { flex = +v; $$('[data-a=hflex]', el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === String(v))); };
  act.hcsave = () => { S.setSettings({ hCrit: { max: readNum($('#hx', el).value), m2: readNum($('#hm', el).value), flex, no: $('#hno', el).value.trim() } }); closeSheet(true); }; };
/* ---------- Pegar alertas ---------- */
act.hpaste = t => {
  let L0 = []; const off = new Set(), el = sheet('Pegar alertas', h`<div class="capt"><textarea id="ht" rows="5" placeholder="Pega aquí el correo o el mensaje con los anuncios" aria-label="Alertas"></textarea></div><div id="hl"></div>`, { focus: '#ht', foot: btn('Guardar', 'hpadd', '', 'hot wide') });
  const T = { new: 'Nueva', price: 'Cambia el precio', same: 'Ya la tienes' }, draw = () => { L0 = H.readAds($('#ht', el).value, S.all('homes')); $('#hl', el).innerHTML = String(h`<div class="rows" style="margin-top:12px">${L0.map((b, i) => h`<div class="task" style="margin-left:0"><button class="tick ${b.state !== 'same' && !off.has(i) && 'on'}" data-a="hpt" data-x="${i}" ${b.state === 'same' && 'disabled'} aria-pressed="${!off.has(i)}" aria-label="${b.title || 'Anuncio'}">${ico('check')}</button><span class="rt"><b>${b.old?.title || b.title || 'Sin título'}</b><small>${joinS([b.price ? b.state === 'price' ? `${eur(b.old.price, false)} → ${eur(b.price, false)}` : eur(b.price, false) : 'sin precio', b.m2 && `${b.m2} m²`, T[b.state], b.use === 'local' && 'parece un local'])}</small></span></div>`)}</div>`); };
  $('#ht', el).oninput = draw; if (typeof t === 'string' && t) { $('#ht', el).value = t; draw(); } act.hpt = i => { off.has(+i) ? off.delete(+i) : off.add(+i); draw(); };
  act.hpadd = () => {
    const U = L0.filter((b, i) => b.state !== 'same' && !off.has(i)); if (!U.length) return toast('Nada nuevo que guardar'); const undo = [];
    for (const b of U) if (b.old) { undo.push(() => S.put('homes', b.old.id, b.old)); S.patch('homes', b.old.id, { price: b.price, seen: today(), avail: '', prices: b.old.price ? [...(b.old.prices || []), { d: today(), v: b.old.price }] : b.old.prices || [] }); } else { const n = S.put('homes', null, { title: b.title || 'Anuncio', url: b.url, price: b.price, m2: b.m2, rooms: b.rooms, use: b.use, legal: 'pendiente', status: 'vista', city: '', zone: '', seen: today(), avail: '' }); undo.push(() => S.del('homes', n.id)); }
    closeSheet(true); toast(`${plural(U.length, 'anuncio guardado', 'anuncios guardados')}`, 'Deshacer', () => undo.forEach(f => f()));
  };
};

/* ---------- Calculadora ---------- */
const CS = [['cPrice', 'Precio', '€', 5000, v => Math.max(500000, v * 1.5)], ['cDown', 'Entrada', '€', 1000, (v, s) => Math.max(s.cPrice || 200000, v)], ['cRate', 'Interés anual', '%', .05, v => Math.max(8, v)], ['cYears', 'Plazo', 'años', 1, v => Math.max(40, v)]];
const show = (k, v) => v == null ? '' : num(v, k === 'cRate' ? 2 : 0), fillR = r => r.style.setProperty('--p', `${(r.value / (r.max || 1) * 100).toFixed(1)}%`);
const calc = () => { const s = st(); return h`<form id="hc">${CS.map(([k, n, u, step, mx]) => { const top = Math.ceil(mx(s[k] || 0, s) / step) * step; return h`<div class="cs"><label for="${k}">${n}</label><small id="${k}-h"></small><span><input id="${k}" data-calc inputmode="decimal" autocomplete="off" value="${show(k, s[k])}" placeholder="0"><em>${u}</em></span><input type="range" data-cr="${k}" min="0" max="${top}" step="${step}" value="${s[k] || 0}" style="--p:${((s[k] || 0) / top * 100).toFixed(1)}%" aria-label="${n}"></div>`; })}
  <div class="fg">${[['hTax', 'ITP o IVA (%)', 'bank'], ['hCosts', 'Notaría y otros (€)', 'edit'], ['cReform', 'Reforma (€)', 'home']].map(([k, n, i]) => frow(k, n, i, s[k] == null ? '' : String(s[k]).replace('.', ','), 'num', 'data-calc'))}</div></form><div id="hr"></div>`; };
const calcRead = () => Object.fromEntries($$('[data-calc]').map(i => [i.id, readNum(i.value)]));
export function calcDraw() {
  const el = $('#hr'), top = $('#hq'); if (!el || !top) return; const v = calcRead(), pc = $('#cDown-h'); if (pc) pc.textContent = v.cPrice && v.cDown != null ? `${num(v.cDown / v.cPrice * 100, 0)} % del precio` : '';
  if (!v.cPrice || v.cDown == null || v.cRate == null || !v.cYears) { top.innerHTML = String(h`<div class="huge">—</div><p class="under">Falta ${[!v.cPrice && 'precio', v.cDown == null && 'entrada', v.cRate == null && 'interés', !v.cYears && 'plazo'].filter(Boolean).join(', ')}</p>`); el.innerHTML = ''; return; }
  const f = r => L.mortgage({ price: v.cPrice, down: v.cDown, rate: r, years: v.cYears, tax: v.hTax || 0, costs: v.hCosts || 0, reform: v.cReform || 0 }), m = f(v.cRate), miss = [v.hTax == null && 'impuestos', v.hCosts == null && 'gastos de notaría'].filter(Boolean), all = m.cash + m.loan + m.interest || 1, W = [['Efectivo', m.cash, ''], ['Préstamo', m.loan, `${num(m.ltv * 100, 0)} %`], ['Intereses', m.interest, '']];
  top.innerHTML = String(h`<div class="huge">${eur(m.pay, m.pay < 1000)}</div><p class="under">al mes ${tag('est')}</p>`);
  el.innerHTML = String(h`${sec('Lo que pagas en total', h`<div class="cpay"><b>${eur(all, false)}</b><i>${W.map(([, x], i) => h`<u class="p${i}" style="flex:${(x / all).toFixed(4)}"></u>`)}</i>${W.map(([n, x, s], i) => h`<p><s class="p${i}"></s><span>${n}${s && h` <small>${s}</small>`}</span><strong>${eur(x, false)}</strong></p>`)}</div>${(miss.length > 0 || m.ltv > .8) && h`<p class="mute" style="margin-top:10px">${joinS([miss.length > 0 && `Sin contar ${miss.join(' ni ')}`, m.ltv > .8 && 'Préstamo por encima del 80 %'])}</p>`}`)}
    ${sec('Si cambia el interés', h`<div class="crs">${[-1, 0, 1, 2].map(d => v.cRate + d).filter(r => r >= 0).map(r => { const p = f(r).pay, d = p - m.pay; return h`<div class="${r === v.cRate && 'on'}"><small>${num(r)} %</small><b>${eur(p, false)}</b><span>${Math.abs(d) < .5 ? 'ahora' : `${d > 0 ? '+' : '−'}${eur(Math.abs(d), false)}`}</span></div>`; })}</div>`)}`);
}
let cT; document.addEventListener('input', e => {
  const t = e.target, k = t.dataset?.cr; if (k) { $('#' + k).value = show(k, +t.value); fillR(t); } else if (t.dataset?.calc == null) return; else { const r = $(`[data-cr="${t.id}"]`), n = readNum(t.value); if (r && n != null) { if (n > +r.max) r.max = n; r.value = n; fillR(r); } }
  if (k === 'cPrice' || t.id === 'cPrice') { const r = $('[data-cr=cDown]'), n = readNum($('#cPrice').value); if (r && n) { r.max = Math.max(n, +r.value); fillR(r); } }
  calcDraw(); clearTimeout(cT); cT = setTimeout(() => S.setSettings(calcRead()), 1200);
});
