// Mi día: lo comido frente a lo gastado, qué mejorar y la semana.
import { h, Safe, ico, today, addDays, stamp, longDate, relDate, num, plural, cap, dow, DAY1, sum, ym, monthEnd, monthName, addMonths } from './util.js';
import * as S from './store.js';
import * as F from './food.js';
import * as B from './balance.js';
import * as Q from './score.js';
import { act, sheet, btn, row, ask, tag, toast } from './ui.js';
import { db, st, go, fhero, sec, more, ibtn } from './core.js';
import { V, rerender } from './views-main.js';
import { land } from './land.js';

const joinS = a => a.filter(Boolean).join(' · ');
let bd = null;
act.diago = d => { bd = d && d < today() ? d : null; location.hash === '#dia' ? rerender() : go('dia'); };
act.dianav = n => { const d = addDays(bd || today(), +n); bd = d >= today() ? null : d; rerender(); };

/* ---------- Dos columnas a la misma escala ---------- */
const seg = (c, name, v, max, tot) => v > 0 && h`<i class="${c}" style="height:${(v / max * 100).toFixed(1)}%">${v / max > .13 && h`<span>${name}</span><span>${num(v, 0)}</span>`}</i>`;
function columns(A) {
  const T = A.food, by = Object.keys(F.MTYPE).map(k => [F.MTYPE[k], sum(T.list.filter(m => m.type === k), m => m.kcal)]), use = A.need || A.target || 0, max = Math.max(T.kcal || 0, use, 1) * 1.02, ex = A.ex || 0;
  return h`<div class="bal"><div><b>${T.kcal != null ? num(T.kcal, 0) : '—'}</b><small>kcal comidas</small><div class="bcol">${by.map(([n, v]) => seg('fo', n, v, max))}</div></div>
    <div>${use ? h`<b>${num(use, 0)}</b><small>${A.need ? A.isToday ? 'gasto de hoy, aprox.' : 'kcal gastadas, aprox.' : 'mi referencia'}</small><div class="bcol">${A.need ? h`${seg('ba', 'Cuerpo', A.base, max)}${seg('mo', 'Ejercicio', ex, max)}` : seg('ba', 'Referencia', use, max)}</div>` : h`<b>—</b><small>gasto del día</small><button class="bcol none" data-a="foodgoal">${ico('plus')}<span>Peso, altura y edad</span></button>`}</div></div>`;
}
/* ---------- La nota: dos anillos, entreno por fuera y comida por dentro ---------- */
export function rings(x, size = 'md') {
  const arc = (r, v, c) => { const C = 2 * Math.PI * r, p = Math.max(0, Math.min(100, v || 0)) / 100; return `<circle class="rt0 ${c}" cx="80" cy="80" r="${r}"/>${p > 0 ? `<circle class="${c}" cx="80" cy="80" r="${r}" transform="rotate(-90 80 80)" stroke-dasharray="${(p * C).toFixed(1)} ${C.toFixed(1)}"/>` : ''}`; };
  return new Safe(`<svg viewBox="0 0 160 160" class="rings ${size}" role="img" aria-label="Nota ${x.total ?? 'pendiente'}. Entreno ${x.train.score ?? 'sin datos'}, comida ${x.food.score ?? 'sin datos'}">${arc(70, x.train.score, 'rg')}${arc(52, x.food.score, 'rc')}<text x="80" y="${size === 'sm' ? 92 : 94}">${x.total ?? '–'}</text></svg>`);
}
const half2 = (k, icon, name, v, sub) => h`<span class="h2 ${k}">${ico(icon)}<span><small>${name}</small><b>${v || '–'}</b></span>${sub && h`<em>${sub}</em>`}</span>`;
const upRow = u => h`<button class="up" data-a="${u.act[0]}" data-x="${u.act[1]}"><span class="ric">${ico(u.icon)}</span><b>${u.text}</b><em>+${u.pts}</em></button>`;
const part = p => h`<div class="pt ${p.got < 0 ? 'neg' : p.max && p.got / p.max >= .95 ? 'full' : ''}"><span>${p.name}</span><small>${p.text}</small><i><u style="width:${p.max ? Math.max(2, p.got / p.max * 100).toFixed(0) : 100}%"></u></i></div>`;
let cm = null;
act.diamon = n => { cm = ym(addMonths((cm || ym(today())) + '-01', +n)); if (cm >= ym(today())) cm = null; rerender(); };
/** El mes de un vistazo: cada día lleva el color de su nota. */
function calendar(D, s, now, sel) {
  const m = cm || ym(now.date), n = +monthEnd(m + '-01').slice(8), X = Array.from({ length: n }, (_, i) => { const d = `${m}-${String(i + 1).padStart(2, '0')}`; return d > now.date ? { d, fut: true } : Q.score(D, s, d, now); }), ok = X.filter(x => x.total != null && !x.open);
  return h`<section class="s"><div class="mnav cal">${ibtn('back', 'diamon', '-1', 'Mes anterior')}<b>${cap(monthName(m + '-01'))}</b>${cm ? ibtn('next', 'diamon', '1', 'Mes siguiente') : h`<span class="ib"></span>`}</div><div class="heat">${DAY1.map(x => h`<span>${x}</span>`)}${Array.from({ length: dow(m + '-01') }, () => h`<i></i>`)}${X.map(x => x.fut ? h`<button class="fut" disabled>${+x.d.slice(8)}</button>` : h`<button class="b-${x.band} ${x.d === sel && 'sel'}" data-a="diago" data-x="${x.d}" aria-label="${longDate(x.d)}: ${x.total ?? 'sin nota'}">${x.total ?? +x.d.slice(8)}</button>`)}</div>
    ${ok.length > 0 && h`<div class="stats"><div><small>Media</small><b>${Math.round(sum(ok, x => x.total) / ok.length)}</b></div><div><small>Días de 70 o más</small><b>${ok.filter(x => x.total >= 70).length}</b></div><div><small>Entrenos</small><b>${sum(X, x => x.fut ? 0 : x.A.works.length)}</b></div></div>`}</section>`;
}
V.dia = () => {
  const D = db(), now = stamp(), d = bd || now.date, s = st(), X = Q.score(D, s, d, now), A = X.A, W = B.week(D, s, now.date, now), T = A.food;
  const items = [...T.list.map(m => ({ t: m.time, icon: 'food', title: m.title, v: m.kcal != null ? `${num(m.kcal, 0)} kcal` : 'sin kcal', a: 'mealopen', x: m.id })), ...A.works.map(({ w, kcal }) => ({ t: w.startedAt, icon: 'gym', title: w.title, v: w.min ? `${w.min} min` : kcal != null ? `${num(kcal, 0)} kcal` : '', a: 'go', x: 'entreno-' + w.id, ex: true }))].sort((a, b) => (a.t || '99') < (b.t || '99') ? -1 : 1);
  const hero = h`<div class="mnav">${ibtn('back', 'dianav', '-1', 'Día anterior')}<b>${cap(d === now.date ? 'hoy' : relDate(d))}</b>${d < now.date ? ibtn('next', 'dianav', '1', 'Día siguiente') : h`<span class="ib"></span>`}</div>
    <div class="scoreh">${rings(X, 'lg')}<h2>${X.word}</h2><div class="h2s">${half2('g', 'gym', X.train.rest ? 'Descanso' : 'Entreno', X.train.score)}${half2('c', 'food', 'Comida', X.food.score)}</div></div>`;
  return h`${fhero('Mi día', ibtn('target', 'foodgoal', '', 'Mis datos'), hero, 'dia')}
    <div class="btns lead-btns">${btn('Comida', 'diameal', d, 'hot', 'food')}${btn('Entreno', 'diawork', d, 'soft', 'gym')}${btn('Cómo estoy', 'diabody', d, 'soft', 'heart')}</div>
    ${X.up.length > 0 && sec('Para sumar', h`<div class="ups">${X.up.map(upRow)}${X.open && !A.works.length && !X.train.rest && restBtn(d)}</div>`)}
    ${W.low && h`<div class="note">${ico('heart')}<div><b>Varios días comiendo muy poco</b><p>Si te notas sin fuerza, consúltalo.</p></div></div>`}
    ${X.food.parts.length > 0 && sec('Comida', h`<div class="pts c">${X.food.parts.map(part)}</div>`, h`<b class="pn">${X.food.score ?? '–'}</b>`)}
    ${sec('Entreno', h`<div class="pts g">${X.train.parts.map(part)}</div>`, h`<b class="pn">${X.train.score ?? '–'}</b>`)}
    ${T.kcal != null && sec('Comido y gastado', h`<div class="pts eb">${[['Comido', T.kcal, 'c'], ['Gastado', A.need, 'g']].filter(x => x[1]).map(([n, v, k]) => h`<div class="pt ${k}"><span>${n}</span><small>${num(v, 0)} kcal</small><i><u style="width:${(v / Math.max(T.kcal, A.need || 0) * 100).toFixed(0)}%"></u></i></div>`)}</div>`, A.need && more('Detalle', 'diahow', d))}
    ${items.length > 0 && sec(d === now.date ? 'Hoy' : cap(longDate(d)), h`<div class="meals">${items.map(x => h`<button data-a="${x.a}" data-x="${x.x}"><time>${x.t || ''}</time><span><b>${x.title}</b></span><span class="kc ${x.ex && 'ex'}">${x.v}</span></button>`)}</div>`)}
    ${calendar(D, s, now, d)}
    ${(T.n > 0 || A.works.length > 0) && h`<div class="btns" style="margin-top:22px">${btn(S.own ? 'Preguntar a una IA' : 'Preguntar a Claude', 'diaai', d, 'soft', 'spark')}</div>`}`;
};
const restBtn = d => h`<button class="up rest" data-a="diarest" data-x="${d}"><span class="ric">${ico('moon')}</span><b>Hoy descanso</b></button>`;
act.diarest = d => { const x = S.put('sessions', null, { title: 'Descanso', date: d, kind: 'descanso', done: false }); toast('Descanso anotado', 'Deshacer', () => S.del('sessions', x.id)); };
act.diameal = d => act.meal('', d);
act.diawork = d => d === today() ? act.train() : act.add('workout|' + JSON.stringify({ date: d }));
act.diabody = d => { const x = S.get('daily', d); x ? act.edit('daily|' + d) : act.add('daily|' + JSON.stringify({ date: d, energy: null, mood: null, sleep: null, weight: null })); };
act.diahow = d => { const A = B.analyse(db(), st(), d, stamp()), r = (t, sub, v) => h`<div class="row"><span class="rt"><b>${t}</b><small>${sub}</small></span><span class="rr"><strong>${v}</strong></span></div>`;
  sheet('Gasto del día', h`<p>${tag('est')}</p><div class="rows" style="margin-top:10px">${r('Cuerpo', `Reposo ${num(A.rest, 0)} × 1,4`, num(A.base, 0))}${A.works.map(({ w, kcal, src }) => r(w.title, src === 'dato' ? 'WHOOP' : src ? joinS([w.km && `${num(w.km)} km`, w.min && `${w.min} min`, `${num(A.kg)} kg`]) : 'Falta la duración', kcal != null ? num(kcal, 0) : '—'))}${r('Total', { definir: 'Definir, −10 %', ganar: 'Ganar, +8 %' }[st().bAim] || 'Mantener', num(A.need, 0))}</div>`, { foot: btn('Mis datos', 'diadata', '', 'soft wide') }); };
act.diadata = () => { act.close(); act.foodgoal(); };
if (!S.own) act.diaai = d => {
  const run = () => { go('asistente'); act.askai(`Analiza ${d === today() ? 'mi día de hoy' : `mi día del ${longDate(d)}`}: qué he comido y cuánto ejercicio he hecho. Dime en pocas frases qué tal ha ido y dos mejoras concretas. Sin dietas restrictivas.`); };
  st().aiHealth ? run() : ask('¿Dejar que Claude lo vea?', 'Verá tus comidas, entrenos y registros de salud.', 'Permitir', () => { S.setSettings({ aiHealth: true }); run(); });
};

/* ---------- Versiones pequeñas para otras pantallas ---------- */
export function scoreCard(D, s) {
  const now = stamp(), X = Q.score(D, s, now.date, now), R = Q.run(D, s, now.date, now, 7);
  return h`<section class="scard" data-f="dia" aria-label="Mi día">${land('dia')}<button class="stop" data-a="diago" data-x="${now.date}">${rings(X)}<span class="sside"><strong>${X.word}</strong>${half2('g', 'gym', X.train.rest ? 'Descanso' : 'Entreno', X.train.score)}${half2('c', 'food', 'Comida', X.food.score)}</span></button>
    <div class="wk">${R.days.map(x => h`<button data-a="diago" data-x="${x.d}" class="b-${x.band} ${x.open && 'now'}" aria-label="${longDate(x.d)}: ${x.total ?? 'sin nota'}"><i style="height:${x.total == null ? 6 : Math.max(10, x.total)}%"></i><span>${DAY1[dow(x.d)]}</span></button>`)}</div>
    ${X.up.length > 0 && h`<div class="ups">${X.up.slice(0, 2).map(upRow)}</div>`}</section>`;
}
export function dayStrip(D, s, d) {
  const X = Q.score(D, s, d, stamp()); if (!X.A.food.n && !X.A.works.length) return '';
  return h`<button class="strip" data-a="diago" data-x="${d}">${rings(X, 'sm')}<span class="stx"><b>${X.word}</b><small>${X.train.rest ? 'Descanso' : 'Entreno'} ${X.train.score ?? '–'} · Comida ${X.food.score ?? '–'}</small></span>${ico('next')}</button>`;
}
export { more, plural, row };
