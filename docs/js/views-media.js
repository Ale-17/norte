// Ver y leer: lo que está en marcha, lo pendiente y lo terminado.
import { h, ico, today, addDays, diffDays, plural, num, cap, by, relDate, shortDate } from './util.js';
import * as S from './store.js';
import * as M from './media.js';
import * as C from './catalog.js';
import { poster } from './poster.js';
import { brand, tile } from './brand.js';
import { act, $, sheet, closeSheet, toast, openForm, btn, tag, ask } from './ui.js';
import { lens, sec, fhero, ibtn, fold } from './core.js';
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
const body = x => {
  const p = M.progress(x), r = M.pace(x, today()), run = x.state === 'ahora';
  return h`<div class="mhd">${poster(x, 'lg')}<div><p>${joinS([P[x.kind], x.year, x.by])}</p>${x.where && h`<p class="mwh">${site(x)}${x.where}</p>`}<strong>${x.state === 'hecho' ? 'Terminado' : x.state === 'dejado' ? 'Lo dejaste' : run ? M.where(x, today()) : 'Pendiente'}</strong>${run && h`${bar(p)}<small>${M.upToDate(x) ? '' : M.left(x)}</small>`}${x.state === 'hecho' && x.doneAt && h`<small>${cap(relDate(x.doneAt))}</small>`}</div></div>
    ${run ? h`<div class="btns">${quick(x, true)}</div>` : h`<div class="btns">${btn(x.state === 'hecho' ? x.kind === 'libro' ? 'Leer otra vez' : 'Ver otra vez' : x.state === 'dejado' ? 'Retomar' : 'Empezar', 'mstart', x.id, x.state === 'hecho' ? 'soft' : 'hot', 'play')}</div>`}
    ${r && h`<div class="mpace"><b>${r.n}</b><span>páginas al día<small>Acabas el ${shortDate(r.at)}</small></span>${tag('est')}</div>`}
    ${x.kind === 'serie' && x.state !== 'hecho' && chapters(x)}
    ${x.state !== 'quiero' && h`<h3 class="mh">Tu nota</h3>${rate(x)}`}${x.notes && h`<p class="mnt">${x.notes}</p>`}
    <div class="tmg mact">${x.state !== 'hecho' && h`<button data-a="mto" data-x="hecho">${ico('check')}<b>${M.SAY[x.kind].hecho}</b></button>`}${run && h`<button data-a="mto" data-x="quiero">${ico('timer')}<b>Para más tarde</b></button><button data-a="mto" data-x="dejado">${ico('x')}<b>Dejarlo</b></button>`}<button data-a="mto" data-x="editar">${ico('edit')}<b>Editar</b></button></div>`;
};
act.mshow = (id, _, __, luck) => {
  let x = of(id); if (!x) return; sn = 0;
  const el = sheet(x.title, h`<div id="mbd">${body(x)}</div>`, { sec: 'ocio', cls: 'msh', foot: luck && btn('Otro', 'mmore', id, 'soft wide', 'spark') }), draw = () => { x = of(id); if (x && el.isConnected) $('#mbd', el).innerHTML = String(body(x)); };
  if (x.kind === 'serie') fresh(true).then(draw);
  const wrap = f => (...a) => { f(...a); draw(); };
  act.mseason = wrap(s => { sn = +s; });
  act.mep = e => { const a = M.at(x), n = a.s === sn && a.e === +e ? +e - 1 : +e, old = x; put(id, M.jump(x, sn, n, today())); draw(); if (M.ended(x)) { closeSheet(true); return finish(id, old); } toast(n ? `Vas por ${M.code({ s: sn, e: n })}` : `Temporada ${sn} sin empezar`, 'Deshacer', () => { S.put('media', id, old); draw(); }); };
  act.mrate = wrap(n => setRate(id, +n));
  act.mstart = () => { const again = x.state === 'hecho', old = x; put(id, { state: 'ahora', from: today(), doneAt: '', seenAt: today(), ...(again ? { season: null, ep: null, page: null, log: [] } : {}) }); draw(); toast('En marcha', 'Deshacer', () => { S.put('media', id, old); draw(); }); fresh(true).then(draw); };
  act.mto = k => { closeSheet(true); if (k === 'editar') return openForm('media', id); if (k === 'hecho') return finish(id, x); put(id, { state: k }, k === 'quiero' ? 'Guardado para más tarde' : 'Lo has dejado'); };
  act.mmore = not => { closeSheet(true); act.mpick(not); };
};
/** Al azar entre lo pendiente que se ve. */
act.mpick = not => { const A = all().filter(x => x.state === 'quiero' && (!kf || x.kind === kf)), O = A.length > 1 ? A.filter(x => x.id !== not) : A; if (O.length) act.mshow(O[Math.floor(Math.random() * O.length)].id, null, null, A.length > 1); };

/* ---------- Añadir ---------- */
act.madd = (text = '') => {
  let q = String(text || ''), kind = kf, R = null, open = -1, turn = 0;
  const el = sheet('¿Qué ves o lees?', h`<form id="mq" class="qadd"><input id="mqi" aria-label="Título" placeholder="Título" value="${q}" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="Buscar">${ico('search')}</button></form><div id="mqb"></div>`, { sec: 'ocio', cls: 'full', focus: q ? null : '#mqi' });
  const three = (i, k) => h`<div class="mput">${['ahora', 'quiero', 'hecho'].map(s => h`<button data-a="mput" data-x="${i}|${s}">${ico(s === 'ahora' ? 'play' : s === 'quiero' ? 'timer' : 'check')}${M.SAY[k][s]}</button>`)}</div>`;
  const item = (x, i) => { const t = M.twin(all(), x); return h`<div class="mrs ${open === i && 'on'}"><button data-a="${t ? 'mhave' : 'mopen'}" data-x="${t ? t.id : i}" aria-expanded="${open === i}">${poster(x, 'sm')}<span><b>${x.title}</b><small>${joinS([P[x.kind], x.year, x.by || x.where])}</small></span>${t ? h`<em>${M.STATE[t.state]}</em>` : ico(open === i ? 'x' : 'plus')}</button>${open === i && three(i, x.kind)}</div>`; };
  const draw = () => {
    const t = q.trim();
    $('#mqb', el).innerHTML = String(h`<div class="wks3 mks" role="group" aria-label="Tipo">${K.map(k => h`<button data-a="mkind" data-x="${k}" data-f="ocio" aria-pressed="${kind === k}"><i>${ico(M.ICON[k])}</i><b>${P[k]}</b></button>`)}</div>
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

/* ---------- Pantalla ---------- */
const card = x => { const p = M.progress(x); return h`<article class="mcd ${M.upToDate(x) && 'idle'}"><button data-a="mshow" data-x="${x.id}">${poster(x, 'md')}<span><b>${x.title}</b><strong>${M.where(x, today())}</strong><small>${site(x)}<i>${M.left(x) || x.where || x.by}</i></small>${bar(p)}</span></button>${quick(x)}</article>`; };
const pic = x => h`<button data-a="mshow" data-x="${x.id}" aria-label="${x.title}">${poster(x)}${x.state === 'hecho' && stars(x.rate)}</button>`;
V.ocio = () => {
  const ref = today(), A = all(), L = A.filter(x => !kf || x.kind === kf), now = M.active(L), top = now.find(x => !M.upToDate(x)) || now[0], rest = now.filter(x => x !== top), todo = L.filter(x => x.state === 'quiero').sort(by(x => x.createdAt || 0, -1)), done = L.filter(x => x.state === 'hecho').sort(by(x => x.doneAt || '', -1)), quit = L.filter(x => x.state === 'dejado'), Y = M.year(A, ref.slice(0, 4)), n = K.reduce((a, k) => a + Y[k], 0);
  if (A.some(x => x.src)) setTimeout(fresh, 400);
  const hero = top ? h`<div class="mtop"><button data-a="mshow" data-x="${top.id}" aria-label="${top.title}">${poster(top, 'xl')}</button><div><small>${M.upToDate(top) ? 'Al día' : top.kind === 'libro' ? 'Sigue leyendo' : 'Sigue viendo'}</small><h2>${top.title}</h2><p>${M.where(top, ref)}</p>${bar(M.progress(top))}${quick(top, true)}</div></div>` : h`<div class="say">${todo.length ? '¿Qué toca hoy?' : '¿Qué estás viendo?'}</div>${todo.length > 1 && h`<div class="aimw left"><button class="aimp" data-a="mpick">${ico('spark')}<b>Elige por mí</b></button></div>`}`;
  return h`${fhero('Ver y leer', ibtn('plus', 'madd', '', 'Añadir'), hero, 'ocio')}
    <form id="mqa" class="qadd"><input id="mqai" aria-label="Buscar para añadir" placeholder="Una serie, una peli, un libro" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="Buscar">${ico('search')}</button></form>
    <div class="wks3" role="group" aria-label="Tipo">${K.map(k => { const c = A.filter(x => x.kind === k && ['ahora', 'quiero'].includes(x.state)).length; return h`<button data-a="mflt" data-x="${k}" data-f="ocio" aria-pressed="${kf === k}"><i>${ico(M.ICON[k])}</i><b>${{ serie: 'Series', peli: 'Pelis', libro: 'Libros' }[k]}</b>${c > 0 && h`<u>${c}</u>`}</button>`; })}</div>
    ${rest.length > 0 && sec('También en marcha', h`<div class="mcs">${rest.map(card)}</div>`)}
    ${todo.length > 0 && sec('Pendientes', h`<div class="mgr">${todo.map(pic)}</div>`, todo.length > 1 && h`<button data-a="mpick">Elige por mí</button>`)}
    ${n > 0 && !kf && h`<div class="myr"><b>${ref.slice(0, 4)}</b>${K.filter(k => Y[k]).map(k => h`<span>${ico(M.ICON[k])}<strong>${Y[k]}</strong><small>${M.MANY[k][Y[k] === 1 ? 0 : 1]}</small></span>`)}</div>`}
    ${done.length > 0 && sec('Terminado', h`<div class="mgr">${done.slice(0, 60).map(pic)}</div>`)}
    ${quit.length > 0 && fold('Dejado', h`<div class="mgr">${quit.map(pic)}</div>`)}`;
};
act.mflt = k => { kf = kf === k ? '' : k; rerender(); };

/** En el inicio: lo que está a medias, con su botón. */
export function mediaNow(D, ref) {
  const L = M.active(D.media || []).filter(x => (!M.upToDate(x) || x.air?.d === ref) && (x.seenAt || x.from || ref) >= addDays(ref, -45)).slice(0, 5); if (!L.length || lens() === 'trabajo') return '';
  return h`<div class="mhm ${L.length > 1 && 'rail'}" data-f="ocio">${L.map(card)}</div>`;
}
