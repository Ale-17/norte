// Ver y leer: lo que está en marcha, lo pendiente y lo terminado.
import { h, Safe, ico, today, addDays, diffDays, plural, num, cap, by, relDate, shortDate } from './util.js';
import * as S from './store.js';
import * as M from './media.js';
import * as C from './catalog.js';
import { PICKS } from './picks.js';
import { poster, pic as art3, glow } from './poster.js';
import { brand, tile } from './brand.js';
import { act, $, $$, sheet, closeSheet, toast, openForm, btn, tag, onHydrate } from './ui.js';
import { lens, sec, fhero, head, ibtn, fold } from './core.js';
import { V, rerender } from './views-main.js';

const joinS = a => a.filter(Boolean).join(' · '), all = () => S.all('media'), of = id => S.get('media', id), P = M.KIND, K = Object.keys(P);
let kf = '';
/** Guarda un cambio y deja volver atrás del todo. */
const put = (id, v, say) => { const old = of(id); S.patch('media', id, v); if (say) toast(say, 'Deshacer', () => S.put('media', id, old)); return of(id); };
const bar = p => p != null && h`<i class="mbar"><u style="width:${Math.max(2, p * 100).toFixed(1)}%"></u></i>`;
const stars = n => n > 0 && h`<span class="mst" aria-label="${n} de 5">${Array.from({ length: n }, () => ico('star'))}</span>`;
const site = x => { const b = x.where && brand(x.where); return b ? tile(b, 'xs') : ''; };

/* ---------- Avanzar con un toque ---------- */
/** El botón grande de cada cosa en marcha: lo que se va a apuntar. */
const quick = (x, big) => {
  const n = M.next(x), [a, t, i] = x.kind === 'serie' ? n ? ['mnext', big ? `Visto ${M.code(n)}` : '', 'check'] : ['mshow', big ? 'Ver capítulos' : '', 'list'] : x.kind === 'peli' ? ['mdone', big ? 'Terminada' : '', 'check'] : ['mpage', big ? 'Apuntar página' : '', 'book'];
  return h`<button class="${big ? 'btn hot' : 'mgo'}" data-a="${a}" data-x="${x.id}" aria-label="${x.kind === 'serie' && n ? `Visto ${M.code(n)} de ${x.title}` : x.kind === 'libro' ? `Página de ${x.title}` : x.title}">${ico(i)}${t}</button>`;
};
act.mnext = id => {
  const x = of(id), v = M.watch(x, today()); if (!v) return act.mshow(id); const last = M.code({ s: v.season, e: v.ep }); navigator.vibrate?.(12); const y = put(id, v);
  if (M.ended(y)) return finish(id, x); toast(M.upToDate(y) ? 'Estás al día' : `${last} visto`, 'Deshacer', () => S.put('media', id, x));
};
act.mdone = id => finish(id, of(id));
/** Terminar: se apunta ya y la valoración es opcional. */
function finish(id, old) {
  const x = put(id, M.finish(of(id), today())); navigator.vibrate?.([12, 60, 20]);
  const el = sheet(x.title, h`<div class="mfin">${poster(x, 'xl')}<h3>${x.kind === 'libro' ? 'Leído' : 'Vista'}</h3>${rate(x)}</div>`, { sec: 'ocio', cls: 'small mfs', foot: h`${btn('Deshacer', 'mundo', '', 'ghost')}${btn('Listo', 'close', '', 'wide')}` });
  act.mundo = () => { closeSheet(true); S.put('media', id, old); }; act.mrate = v => { setRate(id, +v); $('.mrt', el).outerHTML = String(rate(of(id))); };
}
const rate = x => h`<div class="mrt" role="radiogroup" aria-label="Tu nota">${[1, 2, 3, 4, 5].map(n => h`<button data-a="mrate" data-x="${n}" role="radio" aria-checked="${x.rate === n}" aria-label="${n} de 5" class="${x.rate >= n && 'on'}">${ico('star')}</button>`)}</div>`;
const setRate = (id, n) => S.patch('media', id, { rate: of(id).rate === n ? null : n });

/* ---------- Por qué página vas ---------- */
act.mpage = id => {
  const x = of(id), max = x.pages || 0; let p = x.page || 0;
  const el = sheet(x.title, h`<div class="mpg">${poster(x, 'md')}<div><label for="mpi">Voy por la página</label><input id="mpi" class="big" inputmode="numeric" autocomplete="off" value="${p || ''}" placeholder="0">${max > 0 && h`<small id="mpl"></small>`}</div></div><div class="chips mpc">${[5, 10, 20, 30, 50].map(n => h`<button data-a="mpadd" data-x="${n}">+${n}</button>`)}</div>`, { sec: 'ocio', cls: 'small', foot: h`${btn('Terminado', 'mpend', '', 'soft', 'check')}${btn('Guardar', 'mpsave', '', 'hot wide')}` });
  const i = $('#mpi', el), draw = () => { if (max) $('#mpl', el).textContent = p >= max ? 'Última página' : `de ${num(max, 0)}`; }; draw();
  i.oninput = () => { i.value = i.value.replace(/\D/g, '').slice(0, 5); p = +i.value || 0; draw(); }; i.onfocus = () => i.select(); i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); act.mpsave(); } };
  act.mpadd = n => { p = max ? Math.min(max, p + +n) : p + +n; i.value = p; draw(); };
  act.mpend = () => { closeSheet(true); finish(id, x); };
  act.mpsave = () => { if (p === (x.page || 0)) return closeSheet(true); closeSheet(true); const y = put(id, M.read(x, p, today())); if (M.ended(y)) return finish(id, x); const n = y.page - (x.page || 0); toast(n > 0 ? plural(n, 'página más', 'páginas más') : `Página ${num(y.page, 0)}`, 'Deshacer', () => S.put('media', id, x)); };
};

/* ---------- Ficha ---------- */
let sn = 0;
/** Los capítulos de una temporada: se toca hasta dónde se ha visto. */
function chapters(x) {
  const c = M.caps(x), a = M.at(x), T = c ? c.map((n, i) => [i + 1, n]).filter(t => t[1]) : Array.from({ length: Math.max(a.s, x.seasons || 0) + (x.seasons ? 0 : 1) }, (_, i) => [i + 1, i + 1 === a.s ? x.eps || 0 : 0]); if (!T.length) return '';
  if (!T.some(t => t[0] === sn)) sn = (T.find(t => t[0] === (M.next(x)?.s || a.s)) || T.at(-1))[0];
  const n = T.find(t => t[0] === sn)[1] || Math.max(12, sn === a.s ? a.e + 6 : 0), seen = e => sn < a.s || (sn === a.s && e <= a.e), nx = M.next(x);
  return h`<div class="chips mss" role="tablist">${T.map(([s, k]) => h`<button data-a="mseason" data-x="${s}" aria-pressed="${s === sn}">T${s}${(s < a.s || (k > 0 && s === a.s && a.e >= k)) && ico('check')}</button>`)}</div>
    <div class="meps">${Array.from({ length: n }, (_, i) => h`<button data-a="mep" data-x="${i + 1}" class="${seen(i + 1) ? 'on' : ''} ${nx?.s === sn && nx.e === i + 1 && 'nx'}" aria-label="Capítulo ${i + 1}" aria-pressed="${seen(i + 1)}">${i + 1}</button>`)}</div>`;
}
/** Buscador de cada plataforma: se abre ya con el título escrito. */
const OPEN = { netflix: 'https://www.netflix.com/search?q=', prime: 'https://www.primevideo.com/search/?phrase=', appletv: 'https://tv.apple.com/search?term=', crunchyroll: 'https://www.crunchyroll.com/search?q=', youtube: 'https://www.youtube.com/results?search_query=' };
const HOME = { max: 'https://play.hbomax.com', disney: 'https://www.disneyplus.com', movistar: 'https://ver.movistarplus.es', skyshowtime: 'https://www.skyshowtime.com' };
const href = x => { const b = brand(x.where || ''); return OPEN[b] ? OPEN[b] + encodeURIComponent(x.title) : HOME[b] || ''; };
const TVS = { netflix: 'Netflix', prime: 'Prime Video', max: 'HBO Max', disney: 'Disney+', movistar: 'Movistar Plus+', appletv: 'Apple TV', skyshowtime: 'SkyShowtime', crunchyroll: 'Crunchyroll' };
/** Dónde se ve, con un toque. Primero las que se pagan. */
const pickWhere = x => { if (x.where || x.kind === 'libro' || x.state === 'hecho') return ''; const mine = new Set(S.all('subs').map(s => brand(s.title))); return h`<div class="mtv" role="group" aria-label="Dónde se ve">${Object.keys(TVS).sort((a, b) => mine.has(b) - mine.has(a)).slice(0, 6).map(k => h`<button data-a="mtv" data-x="${TVS[k]}" aria-label="${TVS[k]}">${tile(k)}</button>`)}</div>`; };
const body = x => {
  const p = M.progress(x), r = M.pace(x, today()), run = x.state === 'ahora';
  return h`<div class="mhd">${poster(x, 'lg')}<div><p>${joinS([P[x.kind], x.year, x.by])}</p>${x.where && (href(x) ? h`<a class="mwh" href="${href(x)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir en ${x.where}">${site(x)}${x.where}${ico('next')}</a>` : h`<p class="mwh">${site(x)}${x.where}</p>`)}<strong>${x.state === 'hecho' ? 'Terminado' : x.state === 'dejado' ? 'Lo dejaste' : run ? M.where(x, today()) : 'Pendiente'}</strong>${run && h`${bar(p)}<small>${M.upToDate(x) ? '' : M.left(x)}</small>`}${x.state === 'hecho' && x.doneAt && h`<small>${cap(relDate(x.doneAt))}</small>`}</div></div>
    ${run ? h`<div class="btns">${quick(x, true)}</div>` : h`<div class="btns">${btn(x.state === 'hecho' ? x.kind === 'libro' ? 'Leer otra vez' : 'Ver otra vez' : x.state === 'dejado' ? 'Retomar' : 'Empezar', 'mstart', x.id, x.state === 'hecho' ? 'soft' : 'hot', 'play')}</div>`}
    ${pickWhere(x)}
    ${r && h`<div class="mpace"><b>${r.n}</b><span>páginas al día<small>Acabas el ${shortDate(r.at)}</small></span>${tag('est')}</div>`}
    ${x.kind === 'serie' && x.state !== 'hecho' && chapters(x)}
    ${x.state !== 'quiero' && h`<h3 class="mh">Tu nota</h3>${rate(x)}`}${x.notes && h`<p class="mnt">${x.notes}</p>`}
    <div class="tmg mact">${x.state !== 'hecho' && h`<button data-a="mto" data-x="hecho">${ico('check')}<b>${M.SAY[x.kind].hecho}</b></button>`}${run && h`<button data-a="mto" data-x="quiero">${ico('timer')}<b>Para más tarde</b></button><button data-a="mto" data-x="dejado">${ico('x')}<b>Dejarlo</b></button>`}<button data-a="mto" data-x="editar">${ico('edit')}<b>Editar</b></button></div>`;
};
act.mshow = id => {
  let x = of(id); if (!x) return; sn = 0;
  const el = sheet(x.title, h`<div id="mbd">${body(x)}</div>`, { sec: 'ocio', cls: 'msh' }), draw = () => { x = of(id); if (x && el.isConnected) $('#mbd', el).innerHTML = String(body(x)); };
  if (x.kind === 'serie') fresh(true).then(draw);
  const wrap = f => (...a) => { f(...a); draw(); };
  act.mtv = wrap(v => put(id, { where: v }));
  act.mseason = wrap(s => { sn = +s; });
  act.mep = e => { const a = M.at(x), n = a.s === sn && a.e === +e ? +e - 1 : +e, old = x; put(id, M.jump(x, sn, n, today())); draw(); if (M.ended(x)) { closeSheet(true); return finish(id, old); } toast(n ? `Vas por ${M.code({ s: sn, e: n })}` : `Temporada ${sn} sin empezar`, 'Deshacer', () => { S.put('media', id, old); draw(); }); };
  act.mrate = wrap(n => setRate(id, +n));
  act.mstart = () => { const again = x.state === 'hecho', old = x; put(id, { state: 'ahora', from: today(), doneAt: '', seenAt: today(), ...(again ? { season: null, ep: null, page: null, log: [] } : {}) }); draw(); toast('En marcha', 'Deshacer', () => { S.put('media', id, old); draw(); }); fresh(true).then(draw); };
  act.mto = k => { closeSheet(true); if (k === 'editar') return openForm('media', id); if (k === 'hecho') return finish(id, x); put(id, { state: k }, k === 'quiero' ? 'Guardado para más tarde' : 'Lo has dejado'); };
};
/** La ruleta: pasan los carteles pendientes y se para en uno. */
act.mpick = (not, _, __, k0) => {
  let k = typeof k0 === 'string' ? k0 : kf, win = null, t = 0; const A = all().filter(x => x.state === 'quiero'), T = K.filter(q => A.some(x => x.kind === q)); if (!A.length) return; if (k && !T.includes(k)) k = '';
  const el = sheet('¿Qué toca hoy?', h`<div id="mrb"></div>`, { sec: 'ocio', cls: 'mrs2', foot: h`${btn('Otra vez', 'mrspin', '', 'soft', 'loop')}${btn('Esta', 'mrgo', '', 'hot wide', 'play')}`, onClose: () => clearTimeout(t) }), slow = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const spin = () => {
    clearTimeout(t); const L = A.filter(x => !k || x.kind === k), O = L.length > 1 ? L.filter(x => x.id !== win?.id) : L, rnd = Q => Q[Math.floor(Math.random() * Q.length)]; win = rnd(O); const n = slow || L.length < 2 ? 2 : 22, R = []; for (let i = 0; i < n + 3; i++) { const Q = L.filter(x => x !== R[i - 1] && (i !== n - 1 || x !== win)); R.push(i === n ? win : rnd(Q.length ? Q : L)); }
    $('#mrb', el).innerHTML = String(h`${T.length > 1 && h`<div class="chips mrk">${[['', 'Todo'], ...T.map(q => [q, { serie: 'Serie', peli: 'Peli', libro: 'Libro' }[q]])].map(([q, l]) => h`<button data-a="mrkind" data-x="${q}" aria-pressed="${q === k}">${l}</button>`)}</div>`}<div class="mrw"><div class="mrt2">${R.map((x, i) => h`<span class="${i === n && 'win'}">${poster(x)}</span>`)}</div></div><div class="mro"><h3>${win.title}</h3><p>${joinS([P[win.kind], win.year, win.by, win.min && `${win.min} min`])}</p></div>`);
    const tr = $('.mrt2', el), w = $('.win', el), go = $('.mrw', el), x = w.offsetLeft + w.offsetWidth / 2 - go.clientWidth / 2; el.classList.remove('out'); const f = $('footer', el); if (f) f.inert = true;
    if (n < 5) { tr.style.translate = `${-x}px 0`; return done(); } requestAnimationFrame(() => requestAnimationFrame(() => { tr.style.transition = 'translate 2.6s cubic-bezier(.12,.75,.12,1)'; tr.style.translate = `${-x}px 0`; })); t = setTimeout(done, 2650);
  };
  const done = () => { if (!el.isConnected) return; el.classList.add('out'); navigator.vibrate?.([10, 40, 18]); const f = $('footer', el); if (f) f.inert = false; };
  act.mrspin = spin; act.mrkind = q => { k = q; win = null; spin(); };
  act.mrgo = () => { const old = win, d = today(); at = old.id; closeSheet(true); S.patch('media', old.id, { state: 'ahora', from: d, seenAt: d }); fresh(true); toast('En marcha', 'Deshacer', () => S.put('media', old.id, old)); setTimeout(() => act.mshow(old.id), 240); };
  spin();
};

/* ---------- Añadir ---------- */
act.madd = (text = '') => {
  let q = String(text || ''), kind = kf, R = null, open = -1, turn = 0;
  const el = sheet('¿Qué ves o lees?', h`<form id="mq" class="qadd"><input id="mqi" aria-label="Título" placeholder="Título" value="${q}" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="Buscar">${ico('search')}</button></form><div id="mqb"></div>`, { sec: 'ocio', cls: 'full', focus: q ? null : '#mqi' });
  const three = (i, k) => h`<div class="mput">${['ahora', 'quiero', 'hecho'].map(s => h`<button data-a="mput" data-x="${i}|${s}">${ico(s === 'ahora' ? 'play' : s === 'quiero' ? 'timer' : 'check')}${M.SAY[k][s]}</button>`)}</div>`;
  const item = (x, i) => { const t = M.twin(all(), x); return h`<div class="mrs ${open === i && 'on'}"><button data-a="${t ? 'mhave' : 'mopen'}" data-x="${t ? t.id : i}" aria-expanded="${open === i}">${poster(x, 'sm')}<span><b>${x.title}</b><small>${joinS([P[x.kind], x.year, x.by || x.where])}</small></span>${t ? h`<em>${M.STATE[t.state]}</em>` : ico(open === i ? 'x' : 'plus')}</button>${open === i && three(i, x.kind)}</div>`; };
  const draw = () => {
    const t = q.trim();
    $('#mqb', el).innerHTML = String(h`<div class="wks3 mks" role="group" aria-label="Tipo">${K.map(k => h`<button data-a="mkind" data-x="${k}" data-f="ocio" aria-pressed="${kind === k}">${art3(k)}<b>${P[k]}</b></button>`)}</div>
      ${R === 'busy' ? h`<div class="mrl load" aria-label="Buscando">${[1, 2, 3].map(() => h`<i></i>`)}</div>` : R && h`${R.off ? h`<p class="mute mno">Sin conexión con el catálogo.</p>` : !R.list.length && h`<p class="mute mno">Sin resultados.</p>`}<div class="mrl">${R.list.map(item)}</div>`}
      ${t && R !== 'busy' && h`<div class="mown"><h3>${R?.list?.length ? 'No está' : 'Añadir'} «${t}»</h3>${kind ? three('own', kind) : h`<p class="mute">Elige arriba qué es</p>`}</div>`}`);
  };
  const go = async () => { if (!q.trim()) return $('#mqi', el).focus(); $('#mqi', el).blur(); open = -1; if (!C.offered()) return draw(); if (navigator.onLine === false) { R = { off: true, list: [] }; return draw(); } const n = ++turn; R = 'busy'; draw(); const r = await C.search(q, kind); if (n === turn && el.isConnected) { R = r; draw(); } };
  $('#mq', el).onsubmit = e => { e.preventDefault(); go(); }; $('#mqi', el).oninput = e => { q = e.target.value; if (R) { turn++; R = null; } draw(); };
  act.mkind = k => { kind = kind === k ? '' : k; R && q.trim() ? go() : draw(); }; act.mopen = i => { open = open === +i ? -1 : +i; draw(); }; act.mhave = id => { closeSheet(true); act.mshow(id); };
  act.mput = v => {
    const [i, s] = v.split('|'), x = i === 'own' ? { kind, title: q.trim() } : R.list[+i], d = today(), t = M.twin(all(), x); if (t) { closeSheet(true); return act.mshow(t.id); }
    const doc = S.put('media', null, { ...x, state: s, ...(s === 'ahora' ? { from: d, seenAt: d } : {}) }); closeSheet(true); rerender(); fresh(true);
    if (s === 'hecho') { S.patch('media', doc.id, { doneAt: d }); return finish(doc.id, doc); }
    toast(s === 'ahora' ? 'En marcha' : 'En pendientes', 'Deshacer', () => S.del('media', doc.id)); if (s === 'ahora' && x.kind !== 'peli') setTimeout(() => act.mshow(doc.id), 240);
  };
  draw(); if (q.trim()) go();
};
document.addEventListener('submit', e => { if (e.target.id !== 'mqa') return; e.preventDefault(); const i = $('#mqai'), t = i.value.trim(); i.value = ''; i.blur(); act.madd(t); });

/* ---------- Capítulos nuevos ---------- */
let busy = null, bad = 0;
/** Pone al día las series en marcha: cada dos días o, si toca estreno, ese mismo día. */
function fresh(now) {
  if (!C.offered() || navigator.onLine === false || (!now && Date.now() - bad < 6e5)) return Promise.resolve(); const t = today();
  const L = all().filter(x => x.src?.startsWith('tvmaze:') && x.state !== 'hecho' && x.state !== 'dejado' && (!x.chk || diffDays(x.chk, t) >= (x.state === 'ahora' ? 2 : 14) || (x.air?.d && x.air.d <= t && x.chk < t))).slice(0, 6); if (!L.length) return busy || Promise.resolve();
  return busy ||= (async () => { for (const x of L) try { const c = await C.episodes(x.src, t); if (c && of(x.id)) S.patch('media', x.id, { ...c, chk: t }); } catch { bad = Date.now(); } })().finally(() => { busy = null; });
}

/* ---------- Para empezar ---------- */
let pics = {}, asked = false;
/** Títulos conocidos mientras la lista es corta: con un toque se guardan. */
const starters = L => K.filter(k => !kf || k === kf).map(k => {
  if (L.filter(x => x.kind === k).length > 3) return ''; const T = PICKS.map((x, i) => ({ ...x, i, img: x.img || pics[x.wiki] })).filter(x => x.kind === k && !M.twin(L, x)); if (!T.length) return '';
  if (k === 'peli' && !asked && C.offered() && navigator.onLine !== false) { asked = true; setTimeout(() => C.covers(PICKS.map(x => x.wiki).filter(Boolean)).then(r => { pics = r; if (location.hash === '#ocio') rerender(); }).catch(() => {})); }
  return sec({ serie: 'Series para empezar', peli: 'Pelis para empezar', libro: 'Libros para empezar' }[k], h`<div class="msf">${T.map(x => h`<button data-a="midea" data-x="${x.i}" aria-label="${x.title}">${poster(x)}</button>`)}</div>`);
});
act.midea = i => {
  const { wiki, ...p } = PICKS[i], x = { ...p, ...(p.img || pics[wiki] ? { img: p.img || pics[wiki] } : {}) };
  sheet(x.title, h`<div class="mfin mid">${poster(x, 'xl')}<p>${joinS([P[x.kind], x.year, x.by, x.min && `${x.min} min`, x.pages && `${x.pages} páginas`])}</p>${x.where && h`<p class="mwh">${site(x)}${x.where}</p>`}</div><div class="mput">${['ahora', 'quiero', 'hecho'].map(s => h`<button data-a="miput" data-x="${s}">${ico(s === 'ahora' ? 'play' : s === 'quiero' ? 'timer' : 'check')}${M.SAY[x.kind][s]}</button>`)}</div>`, { sec: 'ocio' });
  act.miput = s => { const d = today(), doc = S.put('media', null, { ...x, state: s, ...(s === 'ahora' ? { from: d, seenAt: d } : {}) }); closeSheet(true); if (s === 'ahora') at = doc.id; rerender(); fresh(true); if (s === 'hecho') { S.patch('media', doc.id, { doneAt: d }); return finish(doc.id, doc); } toast(s === 'ahora' ? 'En marcha' : 'En pendientes', 'Deshacer', () => S.del('media', doc.id)); };
};

/* ---------- Pantalla ---------- */
const card = x => { const p = M.progress(x); return h`<article class="mcd k-${x.kind} ${M.upToDate(x) && 'idle'}"><button data-a="mshow" data-x="${x.id}">${poster(x, 'md')}<span><b>${x.title}</b><strong>${M.where(x, today())}</strong><small>${site(x)}<i>${M.left(x) || x.where || x.by}</i></small>${bar(p)}</span></button>${quick(x)}</article>`; };
const pic = x => h`<button data-a="mshow" data-x="${x.id}" aria-label="${x.title}">${poster(x)}${x.state === 'hecho' && stars(x.rate)}</button>`;
let at = '';
/** Cabecera con los carteles en fila: el del centro llena el fondo y trae su botón. */
const stage = (L, ref) => { const i0 = Math.max(0, L.findIndex(x => x.id === at)); return h`<header class="fh mfh ${L.length === 1 && 'one'}" data-f="ocio"><div class="mbk" aria-hidden="true">${L.map((x, i) => h`<div class="${i === i0 && 'on'}">${glow(x)}</div>`)}</div><svg class="mwv" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14C70 30 130 2 210 10s130 18 190 2v14H0z"/></svg>${head('Ver y leer', h`${ibtn('plus', 'madd', '', 'Añadir')}${ibtn('grid', 'go', 'vida', 'Más')}`, false)}
  <div class="mrl2" data-i="${i0}">${L.map(x => h`<button data-a="mfront" data-x="${x.id}" aria-label="${x.title}">${poster(x)}</button>`)}</div>
  <div class="minf">${L.map((x, i) => h`<div class="${i === i0 && 'on'}" ${i !== i0 && new Safe('inert')}><h2>${x.title}</h2><p>${site(x)}${joinS([M.where(x, ref), M.left(x)])}</p>${bar(M.progress(x))}${quick(x, true)}</div>`)}</div></header>`; };
/** Al pasar, cada cartel gira y encoge según lo lejos que está del centro. */
function lay(el) {
  if (!el.isConnected) return;
  const c = el.scrollLeft + el.clientWidth / 2, B = [...el.children]; let n = 0, best = 1e9;
  B.forEach((b, i) => { const d = (b.offsetLeft + b.offsetWidth / 2 - c) / b.offsetWidth, a = Math.min(1, Math.abs(d)), p = b.firstElementChild; p.style.transform = `perspective(700px) translateX(${(-d * 6).toFixed(1)}px) rotateY(${(-Math.max(-1, Math.min(1, d)) * 26).toFixed(1)}deg) scale(${(1 - a * .2).toFixed(3)})`; p.style.filter = a > .02 ? `brightness(${(1 - a * .38).toFixed(2)})` : ''; if (Math.abs(d) < best) { best = Math.abs(d); n = i; } });
  if (+el.dataset.i === n) return; el.dataset.i = n; at = B[n].dataset.x; const H = el.parentNode; [$$('.mbk>div', H), $$('.minf>div', H)].forEach((L, k) => L.forEach((x, i) => { x.classList.toggle('on', i === n); if (k) x.inert = i !== n; }));
}
document.addEventListener('scroll', e => { if (e.target.classList?.contains('mrl2')) lay(e.target); }, { capture: true, passive: true });
onHydrate(r => { const el = $('.mrl2', r); if (!el) return; const b = el.children[+el.dataset.i]; el.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - el.clientWidth / 2; lay(el); });
act.mfront = (id, b) => { const el = b.parentNode, i = [...el.children].indexOf(b); if (+el.dataset.i === i) return act.mshow(id); el.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - el.clientWidth / 2, behavior: 'smooth' }); };
const shelf = (title, L) => sec(title, h`<div class="msf">${L.map(pic)}</div>`, h`<span class="mute">${L.length}</span>`);
const MES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
V.ocio = () => {
  const ref = today(), A = all(), L = A.filter(x => !kf || x.kind === kf), now = M.active(L), todo = L.filter(x => x.state === 'quiero').sort(by(x => x.createdAt || 0, -1)), done = L.filter(x => x.state === 'hecho').sort(by(x => x.doneAt || '', -1)), quit = L.filter(x => x.state === 'dejado'), soon = M.coming(L, ref).slice(0, 6), y = ref.slice(0, 4), Y = M.year(A, y), n = K.reduce((a, k) => a + Y[k], 0), PL = { serie: 'Series', peli: 'Pelis', libro: 'Libros' };
  if (A.some(x => x.src)) setTimeout(fresh, 400);
  const hero = now.length ? stage(now.slice(0, 12), ref) : fhero('Ver y leer', ibtn('plus', 'madd', '', 'Añadir'), h`<div class="say">${kf === 'libro' ? '¿Qué estás leyendo?' : todo.length ? '¿Qué toca hoy?' : '¿Qué estás viendo?'}</div>`, 'ocio');
  return h`${hero}
    <form id="mqa" class="qadd"><input id="mqai" aria-label="Buscar para añadir" placeholder="Una serie, una peli, un libro" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="Buscar">${ico('search')}</button></form>
    <div class="wks3 m3" role="group" aria-label="Tipo">${K.map(k => { const c = A.filter(x => x.kind === k && ['ahora', 'quiero'].includes(x.state)).length; return h`<button data-a="mflt" data-x="${k}" aria-pressed="${kf === k}">${art3(k)}<b>${PL[k]}</b>${c > 0 && h`<u>${c}</u>`}</button>`; })}</div>
    ${todo.length > 1 && h`<button class="mlk" data-a="mpick"><span class="mfan">${todo.slice(0, 3).map(x => poster(x, 'sm'))}</span><span><b>Elige por mí</b><small>${todo.length} pendientes</small></span><i>${ico('spark')}</i></button>`}
    ${soon.length > 0 && sec('Próximos capítulos', h`<div class="mnx">${soon.map(x => h`<button data-a="mshow" data-x="${x.id}"><span class="mda"><b>${+x.air.d.slice(8)}</b><small>${MES[+x.air.d.slice(5, 7) - 1]}</small></span>${poster(x, 'xs')}<span class="mnt2"><b>${x.title}</b><small>${joinS([x.air.s && M.code(x.air), cap(relDate(x.air.d))])}</small></span>${site(x)}</button>`)}</div>`)}
    ${kf ? todo.length > 0 && sec('Pendientes', h`<div class="mgr">${todo.map(pic)}</div>`) : K.map(k => { const T = todo.filter(x => x.kind === k); return T.length > 0 && shelf({ serie: 'Series pendientes', peli: 'Pelis pendientes', libro: 'Libros pendientes' }[k], T); })}
    ${n > 0 && !kf && h`<button class="myr" data-a="myear" data-x="${y}"><b>${y}</b>${K.filter(k => Y[k]).map(k => h`<span>${art3(k)}<strong>${Y[k]}</strong></span>`)}${ico('next')}</button>`}
    ${starters(A)}
    ${done.length > 0 && sec(kf === 'libro' ? 'Leídos' : kf ? 'Vistas' : 'Terminado', h`<div class="mgr">${done.slice(0, 60).map(pic)}</div>`)}
    ${quit.length > 0 && fold('Dejado', h`<div class="mgr">${quit.map(pic)}</div>`)}`;
};
act.mflt = k => { kf = kf === k ? '' : k; at = ''; rerender(); };
/** El año: cuánto, con qué nota y el muro de carteles. */
act.myear = y => {
  const T = M.tally(all(), y), Y = M.year(all(), y), F = [...K.map(k => [Y[k], M.MANY[k][Y[k] === 1 ? 0 : 1]]), [T.eps, 'capítulos'], [T.pages, 'páginas'], [T.rate, 'nota media', 1]].filter(x => x[0]), has = q => all().some(x => x.state === 'hecho' && x.doneAt?.startsWith(q)), a = String(y - 1), b = String(+y + 1);
  const el = sheet(`Tu ${y}`, h`<div class="myt">${F.map(([v, l, d]) => h`<div><b>${num(v, d || 0)}</b><small>${l}</small></div>`)}</div><div class="mwl">${[...T.done].sort(by(x => x.rate || 0, -1)).map(x => h`<button data-a="mwopen" data-x="${x.id}" aria-label="${x.title}">${poster(x)}${stars(x.rate)}</button>`)}</div>`, { sec: 'ocio', cls: 'full', foot: (has(a) || has(b)) && h`${has(a) && btn(a, 'mygo', a, 'soft', 'back')}${has(b) && btn(b, 'mygo', b, 'soft')}` });
  act.mygo = q => { closeSheet(true); act.myear(q); }; act.mwopen = id => { closeSheet(true); act.mshow(id); }; return el;
};

/** En el inicio: lo que está a medias, con su botón. */
export function mediaNow(D, ref) {
  const L = M.active(D.media || []).filter(x => (!M.upToDate(x) || x.air?.d === ref) && (x.seenAt || x.from || ref) >= addDays(ref, -45)).slice(0, 5); if (!L.length || lens() === 'trabajo') return '';
  return h`<div class="mhm ${L.length > 1 && 'rail'}" data-f="ocio">${L.map(x => h`<article class="mnw k-${x.kind}"><div class="mnb" aria-hidden="true">${glow(x)}</div><button data-a="mshow" data-x="${x.id}" aria-label="${x.title}">${poster(x, 'lg')}</button><div><button data-a="mshow" data-x="${x.id}" tabindex="-1"><small>${site(x)}${joinS([M.where(x, ref), x.kind === 'serie' ? '' : P[x.kind]])}</small><h3>${x.title}</h3><p>${M.left(x) || x.where || x.by}</p>${bar(M.progress(x))}</button>${quick(x, true)}</div></article>`)}</div>`;
}
