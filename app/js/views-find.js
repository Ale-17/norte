// Buscar y preguntar: la respuesta arriba, en grande, y debajo lo que ha salido.
import { h, ico, today, ym, addMonths, monthEnd, shortDate, relDate, longDate, eur, num, plural, cap, monthName, MONTHS } from './util.js';
import { ENT } from './schema.js';
import * as S from './store.js';
import * as L from './logic.js';
import { act, $, sheet, closeAll, row, spark } from './ui.js';
import { db, lens, go } from './core.js';
import { land } from './land.js';
import { logo } from './brand.js';
import { poster } from './poster.js';
import { foodPic } from './dish.js';
import { find, places, dayAsk, ideas, WHERE, dateOf } from './find.js';

const F = { tasks: 'tareas', events: 'agenda', subs: 'subs', workouts: 'entrenos', routines: 'entrenos', goals: 'metas', projects: 'proyectos', trips: 'viaje', wishes: 'planes', media: 'ocio', gifts: 'personas', orders: 'pedidos', certs: 'carrera', wins: 'carrera', homes: 'casa', notes: 'semana' };
const LOOK = { tx: ['gastos', 'money'], meals: ['comida', 'food'], gym: ['entrenos', 'gym'], ex: ['entrenos', 'gym'], sleep: ['dia', 'moon'], weight: ['dia', 'heart'] };
const pic = (c, d) => c === 'tx' || c === 'subs' ? logo(d.title || d.cat || '', 'sm', d.cat) : c === 'media' ? poster(d, 'xs') : c === 'meals' ? h`<span class="fpc">${foodPic(d.title)}</span>` : h`<span class="ric cic" data-f="${F[c]}">${ico(c === 'notes' ? 'edit' : ENT[WHERE[c][0]].icon)}</span>`;
const nameOf = d => d.title || d.text?.split('\n')[0].slice(0, 80) || d.cat || 'Sin nombre';
const line = (c, d) => { const v = d.amount > 0 && ['tx', 'subs', 'orders'].includes(c) ? eur(d.amount) : c === 'homes' && d.price ? eur(d.price, false) : c === 'workouts' ? d.km ? `${num(d.km)} km` : d.min ? `${d.min} min` : '' : ''; return row({ a: 'found', x: WHERE[c][0] + '|' + d.id, pre: pic(c, d), title: nameOf(d), sub: dateOf(d) ? shortDate(dateOf(d)) : '', right: v && h`<strong>${v}</strong>` }); };
const hm = v => { const m = Math.round(v * 60); return `${Math.floor(m / 60)} h ${m % 60} min`; }, ago = d => cap(relDate(d));

let q = '', per, open = new Set();
const mark = m => ({ a: m + '-01', b: monthEnd(m + '-01'), n: cap(monthName(m + '-01').split(' ')[0]) + (m.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + m.slice(0, 4)) });
/** Una barra por mes. Al tocarla, la respuesta es la de ese mes. */
const bars = (a, P, f) => { const mx = Math.max(...a.months.map(x => x.v), 1e-9); return h`<div class="anb">${a.months.map(({ m, v }) => h`<button data-a="qmon" data-x="${m}" class="${P && (m < ym(P.a) || m > ym(P.b)) && 'dim'}" aria-label="${cap(monthName(m + '-01'))}, ${f(v)}" aria-pressed="${!!P && P.a === m + '-01' && P.b === monthEnd(P.a)}"><i style="height:${v ? Math.max(5, Math.round(v / mx * 54)) : 2}px"></i><small>${MONTHS[+m.slice(5) - 1][0].toUpperCase()}</small></button>`)}</div>`; };
function say(a, R) {
  const P = R.P, w = R.Q.when, since = P ? P.n : a.first && ym(a.first) !== ym(today()) ? `Desde ${monthName(a.first).split(' ')[0]}${a.first.slice(0, 4) === today().slice(0, 4) ? '' : ' ' + a.first.slice(0, 4)}` : 'Este mes', times = n => plural(n, 'vez', 'veces');
  if (a.k === 'tx') return w ? [ago(a.last), 'Último gasto', [times(a.n), eur(a.total)]] : [eur(a.total), since, a.n > 1 ? [plural(a.n, 'gasto', 'gastos'), `${eur(a.total / a.n)} de media`] : [a.n ? ago(a.last) : `Último, ${relDate(a.last)}`]];
  if (a.k === 'meals') return w ? [ago(a.last), 'Última vez', [times(a.n)]] : [times(a.n), since, [`Última, ${relDate(a.last)}`]];
  if (a.k === 'gym') return w ? [ago(a.last), 'Último entreno', [plural(a.n, 'entreno', 'entrenos')]] : a.run ? [`${num(a.km)} km`, since, [plural(a.n, 'salida', 'salidas'), `última, ${relDate(a.last)}`]] : [plural(a.n, 'entreno', 'entrenos'), since, [a.min > 0 && (a.min < 60 ? `${a.min} min` : `${num(a.min / 60, a.min < 600 ? 1 : 0)} h`), `último, ${relDate(a.last)}`]];
  if (a.k === 'ex') return w ? [ago(a.last), a.name, [plural(a.n, 'entreno', 'entrenos')]] : [a.by === 'kg' ? `${num(a.best, 2)} kg` : plural(a.best, 'repetición', 'repeticiones'), `Mejor marca en ${a.name}`, [`Conseguida ${relDate(a.at)}`, plural(a.n, 'entreno', 'entrenos')]];
  if (a.k === 'sleep') return [hm(a.v), 'Sueño medio', [a.span, plural(a.n, 'noche', 'noches')]];
  return [`${num(a.v)} kg`, ago(a.last), [a.span, a.n > 1 && Math.abs(a.diff) >= .05 && `${a.diff > 0 ? '+' : '−'}${num(Math.abs(a.diff))} kg`]];
}
const answer = (a, i, R) => {
  if (a.k === 'next') { const f = a.c === 'trips' ? 'viaje' : a.c === 'subs' ? 'subs' : a.type === 'cumple' ? 'personas' : 'agenda'; return h`<button class="anw ${i > 0 && 'sm'}" data-f="${f}" data-a="found" data-x="${WHERE[a.c][0]}|${a.id}">${land(f)}<small>${a.title}</small><strong>${a.days === 0 ? 'Hoy' : a.days === 1 ? 'Mañana' : `En ${a.days} días`}</strong><p>${cap(longDate(a.date))}${a.time && `, ${a.time}`}</p></button>`; }
  const [f, ic] = LOOK[a.k], [big, top, sub] = say(a, R), P = R.P;
  return h`<section class="anw ${i > 0 && 'sm'}" data-f="${f}">${land(f)}<small>${ico(ic)}${top}</small><strong>${big}</strong><p>${sub.filter(Boolean).join(' · ')}</p>${i === 0 && (a.months ? bars(a, P, v => a.k === 'tx' ? eur(v) : a.run ? `${num(v)} km` : num(v, 0)) : a.pts?.length > 2 && h`<div class="ans">${spark(a.pts.map(p => p.y))}</div>`)}</section>`;
};
/** Tramos que se cambian con un toque. Solo salen si la respuesta depende de la fecha. */
function chips(R) {
  const ref = today(), C = [['', null, 'Todo'], ['m', mark(ym(ref)), 'Este mes'], ['p', mark(ym(addMonths(ym(ref) + '-01', -1))), 'Mes pasado'], ['y', { a: ref.slice(0, 4) + '-01-01', b: ref.slice(0, 4) + '-12-31' }, 'Este año']], on = C.find(([, v]) => v ? R.P && v.a === R.P.a && v.b === R.P.b : !R.P);
  return h`<div class="chips qch" role="radiogroup" aria-label="Fechas">${!on && h`<button role="radio" aria-checked="true">${R.P.n}</button>`}${C.map(c => h`<button role="radio" aria-checked="${c === on}" data-a="qper" data-x="${c[0]}">${c[2]}</button>`)}</div>`;
}
const data = () => { const D = db(), o = { daily: D.daily }; for (const c of Object.keys(WHERE)) o[c] = D[c].filter(L.inLens(lens())); return o; };
function draw() {
  const box = $('#qr'); if (!box) return; const D = data(), ref = today();
  if (q.trim().length < 2) {
    const I = ideas(D, ref), Z = Object.keys(WHERE).flatMap(c => D[c].filter(d => c !== 'tx' || d.type === 'gasto').map(d => [c, d])).sort((a, b) => (b[1].updatedAt || b[1].createdAt || 0) - (a[1].updatedAt || a[1].createdAt || 0)).slice(0, 6);
    box.innerHTML = String(h`${I.length > 0 && h`<div class="qid">${I.map(([k, t, s, cat]) => h`<button data-a="qask" data-x="${t}">${k === 'tx' ? logo(s, 'sm', cat) : k === 'meals' ? h`<span class="fpc">${foodPic(s)}</span>` : h`<span class="ric cic" data-f="${LOOK[k][0]}">${ico(LOOK[k][1])}</span>`}<b>${t}</b>${ico('next')}</button>`)}</div>`}${Z.length > 0 && h`<h3>Lo último</h3><div class="rows">${Z.map(([c, d]) => line(c, d))}</div>`}`); return;
  }
  const R = find(q, D, ref, per), dq = dayAsk(q, ref), Go = dq ? [['dia-' + dq, dq === ref ? 'Hoy' : cap(longDate(dq)), 'heart', 'dia']] : places(q);
  box.innerHTML = String(R.A.length || R.groups.length || Go.length ? h`${Go.length > 0 && h`<div class="qgo">${Go.map(([r, n, ic, f]) => h`<button data-a="qgo" data-x="${r}" data-f="${f}">${land(f)}${ico(ic)}<b>${n}</b>${ico('next')}</button>`)}</div>`}${R.A.some(a => a.months) && chips(R)}${R.A.length > 0 && h`<div class="ans2">${R.A.map((a, i) => answer(a, i, R))}</div>`}${R.groups.map(g => { const all = open.has(g.c), l = all ? g.l.slice(0, 60) : g.l.slice(0, 4); return h`<h3>${g.n}<small>${g.l.length}</small></h3><div class="rows">${l.map(d => line(g.c, d))}</div>${!all && g.l.length > 4 && h`<button class="btn soft wide qmo" data-a="qmore" data-x="${g.c}">Ver ${Math.min(60, g.l.length)}</button>`}`; })}` : h`${R.P && chips(R)}<div class="qno">${ico('search')}<b>Sin resultados</b></div>`);
}
act.search = x => {
  q = typeof x === 'string' ? x : ''; per = undefined; open = new Set();
  const el = sheet('Buscar', h`<input id="q" type="search" placeholder="Cuánto he gastado en…" aria-label="Buscar o preguntar" autocomplete="off" enterkeyhint="search"><div id="qr" aria-live="polite"></div>`, { sec: false, focus: '#q', cls: 'srch' }), i = $('#q', el);
  i.value = q; i.oninput = () => { q = i.value; per = undefined; open.clear(); draw(); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); }; draw();
};
act.qask = t => { q = t; per = undefined; const i = $('#q'); i.value = t; i.blur(); draw(); $('#qr').closest('.sbody')?.scrollTo(0, 0); };
act.qgo = r => { closeAll(); r.startsWith('dia') ? act.diago(r.slice(4)) : go(r); };
act.qper = k => { const ref = today(); per = { '': null, m: mark(ym(ref)), p: mark(ym(addMonths(ym(ref) + '-01', -1))), y: { a: ref.slice(0, 4) + '-01-01', b: ref.slice(0, 4) + '-12-31', n: 'Este año' } }[k]; draw(); };
act.qmon = m => { const v = mark(m), cur = find(q, data(), today(), per).P; per = cur && cur.a === v.a && cur.b === v.b ? null : v; navigator.vibrate?.(8); draw(); };
act.qmore = c => { open.add(c); draw(); };
act.found = x => { closeAll(); const [k, id] = x.split('|'); k === 'note' ? go('nota-' + id) : k === 'workout' ? go('entreno-' + id) : act.open(x); };
