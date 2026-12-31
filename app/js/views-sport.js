// Entrenos: entrenar, progreso y recuperación (WHOOP).
import { tile } from './brand.js';
import { bodyCard } from './views-body.js';
import { h, Safe, ico, today, addDays, diffDays, weekStart, monthEnd, monthName, stamp, longDate, shortDate, relDate, inDays, MONTHS, DAY1, num, readNum, plural, cap, by, sum, toMin } from './util.js';
import { SKIND, PLACE } from './schema.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as W from './whoop.js';
import * as WL from './wlive.js';
import { loads, progress } from './day.js';
import { act, $, $$, sheet, closeSheet, toast, openForm, empty, btn, row, lineChart, spark, tag, ask, duo as pair } from './ui.js';
import { effort, join, reasons } from './effort.js';
import { db, st, go, fhero, tabs, ibtn, sec, more, lost } from './core.js';
import { V, rerender } from './views-main.js';
import { dayStrip, card } from './views-balance.js';
import { score } from './score.js';
import { land } from './land.js';
import { fam, famName, famIco, sportIco, hue, FAMS } from './sport.js';
import { debtCard } from './debt.js';
import { strip, whoopState } from './views-note.js';

const J = JSON.stringify, joinS = a => a.filter(Boolean).join(' · ');
const TEMPLATES = [
  { title: 'Casa: torso', place: 'casa', ex: [['Press con mancuernas en banco', 4, '8-12', 12.5], ['Remo con mancuerna', 4, '10-12', 12.5], ['Flexiones', 3, 'casi al fallo', null], ['Press de hombro', 3, '8-12', 12.5], ['Dominadas', 4, '6-10', null]] },
  { title: 'Casa: pierna y core', place: 'casa', ex: [['Sentadilla búlgara', 4, '10-12', 12.5], ['Peso muerto rumano', 4, '12-15', 12.5], ['Zancadas', 3, '12', 12.5], ['Elevación de piernas', 3, '10-15', null], ['Plancha', 3, '45 s', null]] },
  { title: 'Estaciones HYROX', place: 'gimnasio', ex: [['Empuje de trineo', 4, '25 m', null], ['Remo ergómetro', 3, '500 m', null], ['Burpees con salto', 3, '15', null], ['Farmer carry', 3, '50 m', null], ['Wall balls', 3, '20', null]] }
];
let sv = 'entrenar', wd = null;
const TABS = [['entrenar', 'Entrenar'], ['todos', 'Historial'], ['progreso', 'Progreso'], ['cuerpo', 'Recuperación']];
act.stab = k => { sv = k; wd = null; location.hash === '#deporte' ? rerender() : go('deporte'); };
V.deporte = () => {
  const D = db(), ref = today(), done = D.workouts.filter(w => w.state === 'done').sort(by(w => w.date + (w.startedAt || ''), -1)), X = { entrenar: fTrain, todos: fAll, progreso: fProg, cuerpo: fBody }[sv](D, ref, done);
  return h`${fhero('Entrenos', sv === 'cuerpo' ? ibtn('plus', 'diabody', ref, 'Anotar cómo estoy') : ibtn('plus', 'add', 'workout', 'Anotar un entreno hecho'), h`${tabs(sv, 'stab', TABS)}${X.hero}`, sv === 'cuerpo' ? 'whoop' : 'entrenos')}${X.body}`;
};

/* ================= Entrenar ================= */
const weekDots = (D, at, done) => { const ws = weekStart(at), ref = today(); return h`<div class="dots7">${DAY1.map((n, i) => { const d = addDays(ws, i), W = done.filter(x => x.date === d), s = D.sessions.find(x => x.date === d && !x.done), w = W.length > 0; return h`<button data-a="${w ? 'go' : s ? 'edit' : 'addses'}" data-x="${w ? 'entrenodia-' + d : s ? 'session|' + s.id : d}" class="${w ? 'on' : s ? 'plan' : ''} ${d === at && 'now'}" aria-label="${longDate(d)}: ${w ? W.map(x => x.title).join(' y ') : s ? s.title + ', previsto' : d > ref ? 'libre' : 'sin entreno'}"><small>${n}</small><i>${w ? h`${sportIco(W[0])}${W.length > 1 && h`<u>${W.length}</u>`}` : s ? ico(s.kind === 'descanso' ? 'moon' : 'gym') : +d.slice(8)}</i></button>`; })}</div>`; };
act.addses = d => d > today() ? act.add('session|' + J({ date: d })) : act.add('workout|' + J({ date: d }));
function fTrain(D, ref, done) {
  const live = D.workouts.find(w => w.state === 'live'), ses = D.sessions.find(s => s.date === ref && !s.done), did = done.filter(w => w.date === ref), plan = D.sessions.filter(s => s.date > ref && !s.done).sort(by(s => s.date)), races = D.events.filter(e => e.type === 'competicion' && (e.endDate || e.date) >= ref).sort(by(e => e.date)), rest = ses?.kind === 'descanso', n7 = done.filter(w => w.date >= weekStart(ref)).length;
  const hero = h`${weekDots(D, ref, done)}<h2 class="say">${live ? live.title : ses ? ses.title : did.length > 1 ? plural(did.length, 'entreno', 'entrenos') : did.length ? did[0].title : 'Hoy, libre'}</h2><p class="under">${live ? `En curso desde las ${live.startedAt}` : did.length ? joinS([did.length > 1 ? [...did].reverse().map(w => w.title).join(', ') : 'Hecho', sum(did, w => w.min) > 0 && span(sum(did, w => w.min))]) : n7 > 0 && `${plural(n7, 'entreno', 'entrenos')} esta semana`}</p>
    <div class="btns">${live ? btn('Seguir', 'go', 'entreno-' + live.id, 'inv', 'gym') : ses && !rest ? h`${btn('Empezar', 'startses', ses.id, 'inv', 'gym')}${btn('Otro', 'train', '', 'line')}` : h`${did.length > 0 && btn('Ver el día', 'go', 'entrenodia-' + ref, 'inv')}${btn(did.length ? 'Otro' : 'Entrenar', 'train', '', did.length ? 'line' : 'inv', did.length ? '' : 'gym')}`}</div>`;
  const comp = 'event|' + J({ type: 'competicion', area: 'cuerpo', important: true, date: '' });
  const last = r => done.find(w => w.routine === r.id || w.title === r.title), body = h`<div class="btns lead-btns">${btn('Planificar', 'add', 'session', 'soft', 'cal')}${btn('Ya entrené', 'add', 'workout', 'soft', 'check')}${!races.length && btn('Carrera', 'add', comp, 'soft', 'star')}</div>${did.length > 0 && dayStrip(D, st(), ref)}${races.map((e, i) => { const n = diffDays(ref, e.date); return i < 2 && h`<button class="race" data-a="plan" data-x="${e.id}"><b>${n}</b><span><small>${n === 1 ? 'día' : 'días'}</small><strong>${e.title}</strong><small>${joinS([shortDate(e.date), e.place])}</small></span>${ico('next')}</button>`; })}
    ${done.length > 0 && sec('Lo último', h`<div class="eds">${byDay(D, done, 3)}</div>`, more('Todos', 'woall'))}
    ${strip(D)}
    ${bodyCard(done)}
    ${sec('Rutinas', h`<div class="hs ruts">${D.routines.length ? D.routines.map(r => { const w = last(r), n = (r.ex || []).length; return h`<div class="rut" data-f="entrenos">${land('entrenos')}<button data-a="edit" data-x="routine|${r.id}"><b>${r.title}</b><small>${joinS([plural(n, 'ejercicio', 'ejercicios'), w && relDate(w.date)])}</small></button>${!live && btn('Empezar', 'startr', r.id, 'inv sm')}</div>`; }) : TEMPLATES.map((t, i) => h`<div class="rut" data-f="entrenos">${land('entrenos')}<button data-a="tpl" data-x="${i}"><b>${t.title}</b><small>${plural(t.ex.length, 'ejercicio', 'ejercicios')}</small></button>${btn('Añadir', 'tpl', i, 'inv sm', 'plus')}</div>`)}</div>`, more('Nueva', 'add', 'routine'))}
    ${plan.length > 0 && sec('Próximas sesiones', h`<div class="rows">${plan.slice(0, 5).map(s => row({ a: 'edit', x: 'session|' + s.id, icon: s.kind === 'descanso' ? 'moon' : s.kind === 'carrera' ? 'run' : 'gym', title: s.title, sub: joinS([cap(relDate(s.date)), s.phase || SKIND[s.kind]]) }))}</div>`, more('Añadir', 'add', 'session'))}`;
  return { hero, body };
}
const woRow = (w, a = 'go', x = 'entreno-' + w.id) => h`<button class="row" data-a="${a}" data-x="${x}">${sportIco(w)}<span class="rt"><b>${w.title}</b><small>${joinS([cap(relDate(w.date)), w.min > 0 && span(w.min), w.strain > 0 && `esfuerzo ${num(w.strain)}`])}</small></span></button>`;
/** Los días con entreno, del último al primero: arriba el total y la nota; debajo, cada entreno. */
const byDay = (D, L, n = 99) => [...new Set(L.map(w => w.date))].slice(0, n).map(d => {
  const W = L.filter(w => w.date === d).sort(by(w => w.startedAt || '99')), X = score(D, st(), d, stamp()), v = X.t.off ? null : X.t.est, m = sum(W, w => w.min), k = sum(W, w => w.kcal);
  return h`<section class="dgp"><button class="dgh" data-a="go" data-x="entrenodia-${d}"><span><b>${cap(relDate(d)) === cap(shortDate(d)) ? cap(longDate(d)) : cap(relDate(d))}</b><small>${joinS([W.length > 1 && `${W.length} entrenos`, m > 0 && span(m), k > 0 && `${num(k, 0)} kcal`])}</small></span>${v != null && h`<i class="dgn" style="--p:${v.toFixed(0)}" aria-label="Nota ${Math.round(v)}">${Math.round(v)}</i>`}</button>${W.map(w => h`<button class="dgw" data-a="go" data-x="entreno-${w.id}">${sportIco(w)}<span><b>${w.title}</b><small>${joinS([w.startedAt, w.min > 0 && span(w.min), w.km > 0 && `${num(w.km)} km`])}</small></span>${w.strain > 0 ? h`<em>${num(w.strain)}<small>esfuerzo</small></em>` : L2(w)}</button>`)}</section>`;
});
const L2 = w => { const v = L.volume(w), n = sum(w.ex || [], e => (e.sets || []).filter(s => s.d).length); return v > 0 ? h`<em>${num(v, 0)}<small>kg</small></em>` : n > 0 ? h`<em>${n}<small>series</small></em>` : ''; };
act.woall = () => { hf = ''; pm = 0; act.stab('todos'); };
act.wosw = id => { closeSheet(true); go('entreno-' + id); };
/** Cuánto tiempo se lleva cada deporte. */
const acts = M => { const F = FAMS.map(f => { const W = M.filter(w => fam(w) === f); return { f, n: W.length, m: sum(W, w => w.min) }; }).filter(x => x.n), key = F.some(x => x.m) ? 'm' : 'n', mx = Math.max(...F.map(x => x[key]), 1); return h`<div class="panel acs">${F.sort((a, b) => b[key] - a[key]).map(x => h`<button data-a="hfgo" data-x="${x.f}">${famIco(x.f)}<span><b>${famName(x.f)}</b><i style="width:${Math.max(4, x[key] / mx * 100).toFixed(0)}%;background:${hue(x.f)}"></i></span><em>${x.m > 0 ? span(x.m) : ''}<small>${x.n} ${x.n === 1 ? 'vez' : 'veces'}</small></em></button>`)}</div>`; };
act.hfgo = f => { hf = f; act.stab('todos'); };

/* ================= Progreso ================= */
let pm = 0;                                                       // meses hacia atrás
act.pmon = v => { pm = Math.min(60, Math.max(0, pm + +v)); rerender(); };
const doneIn = (W, a, b) => W.filter(w => w.date >= a && w.date <= b);
function fProg(D, ref, done) {
  let m = ref.slice(0, 7); for (let i = 0; i < pm; i++) m = addDays(m + '-01', -1).slice(0, 7);
  const end = pm ? monthEnd(m + '-01') : ref, from = addDays(weekStart(end), -49); WL.reach(from, end, ref);
  const LD = loads(D, end), use = LD.some(x => x.load) ? 'load' : LD.some(x => x.min) ? 'min' : 'n', LM = Math.max(...LD.map(x => x[use]), 1), M = doneIn(done, m + '-01', monthEnd(m + '-01')), tm = sum(M, w => w.min), R = L.records(D), Q = WL.asking(), q = addDays(m + '-01', -1).slice(0, 7), qe = pm ? monthEnd(q + '-01') : [q + ref.slice(7), monthEnd(q + '-01')].sort()[0], M0 = doneIn(done, q + '-01', qe), kg = X => sum(X, L.volume), jump = !pm && LD.at(-2).load > 0 && LD.at(-1).load > LD.at(-2).load * 1.4;
  const hero = h`<div class="mnav">${ibtn('back', 'pmon', 1, 'Mes anterior')}<b>${cap(monthName(m))}</b>${pm > 0 ? ibtn('next', 'pmon', -1, 'Mes siguiente') : h`<span></span>`}</div><div class="huge">${M.length}</div><p class="under">${M.length === 1 ? 'entreno' : 'entrenos'}${tm > 0 ? `, ${num(tm / 60)} horas` : ''}</p>
    <div class="cols w8" role="group" aria-label="Ocho semanas" aria-busy="${Q.busy}">${LD.map(x => h`<button data-a="wkinfo" data-x="${x.a}" class="${x.a === weekStart(ref) && 'now'}" aria-label="Semana del ${shortDate(x.a)}: ${plural(x.n, 'entreno', 'entrenos')}"><i style="height:${x[use] ? Math.max(5, x[use] / LM * 100).toFixed(0) : 0}%"></i></button>`)}</div><div class="axis w8">${LD.map(x => h`<span>${+x.a.slice(8)}/${+x.a.slice(5, 7)}</span>`)}</div>`;
  const body = h`${(Q.busy || Q.err) && h`<p class="mute" role="status">${Q.busy ? 'Leyendo WHOOP…' : WL.explain(Q.err)}</p>`}${jump && h`<div class="note">${ico('bell')}<div><b>Subida fuerte de carga</b><p>+${num((LD.at(-1).load / LD.at(-2).load - 1) * 100, 0)} % sobre la semana pasada</p></div></div>`}
    ${M.length > 0 && M0.length > 0 && sec(`Frente a ${monthName(q + '-01').split(' ')[0]}`, h`<div class="wdid vs">${[[M.length, M0.length, 'entrenos', 0], [tm / 60, sum(M0, w => w.min) / 60, 'horas', 1], [kg(M), kg(M0), 'kg movidos', 0], [sum(M, w => w.km || 0), sum(M0, w => w.km || 0), 'km', 1]].filter(x => x[0] || x[1]).map(([v, o, n, d]) => { const c = +(v - o).toFixed(d); return h`<div><b>${num(v, d)}</b><small>${n}</small><em>${c ? `${c > 0 ? '+' : '−'}${num(Math.abs(c), d)}` : 'Igual'}</em></div>`; })}</div>`, !pm && h`<span class="mute">Mismos días</span>`)}
    ${M.length > 0 && sec('Por actividad', acts(M), h`<button data-a="stab" data-x="todos">Ver todos</button>`)}
    ${!pm && R.length > 0 && sec('Marcas', h`<div class="rows">${R.slice(0, 12).map(r => row({ a: 'exo', x: r.name, title: r.name, sub: shortDate(r.date), right: h`<strong>${r.kg ? `${num(r.kg)} kg × ${r.reps}` : `${r.reps} reps`}</strong>` }))}</div>`)}
    ${bodyCard(done, { fix: [m + '-01', end], title: 'Músculos' })}
    ${!done.length && empty('Sin entrenos', '', btn('Entrenar', 'train', '', 'hot', 'gym'))}`;
  return { hero, body };
}

/* ================= Historial: el mes de un vistazo y todos los entrenos ================= */
let hf = '';
act.hfam = f => { hf = hf === f ? '' : f; rerender(); };
function fAll(D, ref, done) {
  let m = ref.slice(0, 7); for (let i = 0; i < pm; i++) m = addDays(m + '-01', -1).slice(0, 7);
  const a = m + '-01', b = monthEnd(a), end = b > ref ? ref : b; WL.reach(a, end); const Q = WL.asking(), A = doneIn(done, a, b), M = A.filter(w => !hf || fam(w) === hf), F = FAMS.map(f => [f, A.filter(w => fam(w) === f).length]).filter(x => x[1]).sort((x, y) => y[1] - x[1]), n = +b.slice(8), pad = (new Date(a + 'T12:00').getDay() + 6) % 7, tm = sum(M, w => w.min), kc = sum(M, w => w.kcal), S1 = M.filter(w => w.strain > 0), first = done.at(-1)?.date.slice(0, 7);
  const hero = h`<div class="mnav">${ibtn('back', 'pmon', 1, 'Mes anterior')}<b>${cap(monthName(m))}</b>${pm > 0 ? ibtn('next', 'pmon', -1, 'Mes siguiente') : h`<span></span>`}</div>
    <div class="mcal">${DAY1.map(d => h`<span>${d}</span>`)}${Array.from({ length: pad }, () => h`<i></i>`)}${Array.from({ length: n }, (_, i) => { const d = `${m}-${String(i + 1).padStart(2, '0')}`, W = M.filter(w => w.date === d).reverse(); return h`<button data-a="${W.length ? 'go' : 'addses'}" data-x="${W.length ? 'entrenodia-' + d : d}" class="${d === ref && 'now'} ${d > ref && 'fut'}" aria-label="${longDate(d)}: ${W.length ? W.map(w => w.title).join(' y ') : 'sin entreno'}">${W.length ? h`${W.length > 1 && sportIco(W[1], 'bk')}${sportIco(W[0])}${W.length > 2 && h`<u>${W.length}</u>`}` : i + 1}</button>`; })}</div>`;
  const body = h`${F.length > 1 && h`<div class="hfs" role="group" aria-label="Actividad">${F.map(([f, c]) => h`<button data-a="hfam" data-x="${f}" aria-pressed="${hf === f}">${famIco(f, 'xs')}<b>${famName(f)}</b><small>${c}</small></button>`)}</div>`}
    ${(Q.busy || Q.err) && h`<p class="mute" role="status" style="margin-top:12px">${Q.busy ? 'Leyendo WHOOP…' : WL.explain(Q.err)}</p>`}
    ${M.length > 0 ? h`${tiles([[M.length, M.length === 1 ? 'entreno' : 'entrenos', 0], [tm > 0 && (tm < 60 ? num(tm, 0) : `${Math.floor(tm / 60)}:${String(Math.round(tm) % 60).padStart(2, '0')}`), tm < 60 ? 'minutos' : 'horas'], [kc, 'kcal', 0], [S1.length > 1 && sum(S1, w => w.strain) / S1.length, 'esfuerzo medio', 1], [sum(M, w => w.km || 0), 'km', 1]])}<div class="eds">${byDay(D, M)}</div>` : !Q.busy && empty(hf ? `Sin ${famName(hf).toLowerCase()} este mes` : 'Sin entrenos este mes', '')}
    ${first && first < m && h`<div class="btns">${btn('Mes anterior', 'pmback', '', 'soft wide', 'back')}</div>`}`;
  return { hero, body };
}
act.pmback = () => { act.pmon(1); scrollTo({ top: 0 }); };
act.wkinfo = a => {
  const X = doneIn(db().workouts.filter(w => w.state === 'done'), a, addDays(a, 6)).sort(by(w => w.date + (w.startedAt || ''), -1)), m = sum(X, w => w.min); if (!X.length) return toast('Sin entrenos esa semana');
  sheet(`Semana del ${shortDate(a)}`, h`<p class="mute">${joinS([plural(X.length, 'entreno', 'entrenos'), m > 0 && `${num(m / 60)} horas`])}</p><div class="rows">${X.map(w => woRow(w, 'wosw', w.id))}</div>`);
};

/* ================= Recuperación ================= */
const ZN = { alta: 'Alta', media: 'Media', baja: 'Baja' };
export const ring = (p, z, label, sub) => { const C = 2 * Math.PI * 84; return new Safe(`<svg viewBox="0 0 200 200" class="ring z-${z}" role="img" aria-label="${label} ${sub}"><circle cx="100" cy="100" r="84" class="tr"/><circle cx="100" cy="100" r="84" class="vl" stroke-dasharray="${(Math.max(0, Math.min(1, p)) * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 100 100)"/><text x="100" y="112" class="k">${label}</text><text x="100" y="138" class="u">${sub}</text></svg>`); };
function fBody(D, ref) {
  const B = D.daily.filter(d => d.id <= ref).sort(by(d => d.id)), R = B.filter(d => d.recovery != null), days = Array.from({ length: 14 }, (_, i) => addDays(ref, i - 13)), M = new Map(B.map(d => [d.id, d])), cur = wd && M.get(wd) || R.at(-1) || B.filter(d => d.sleep != null || d.energy != null).at(-1), z = W.zone(cur?.recovery), s = st(), tile = ([k, n, u, dec, good]) => {
    const P = B.filter(d => d[k] != null).slice(-30); if (P.length < 2) return ''; const av = (x, y) => { const V = P.filter(d => d.id > addDays(ref, x) && d.id <= addDays(ref, y)); return V.length > 2 ? sum(V, d => d[k]) / V.length : null; }, a = av(-7, 0), b = av(-14, -7), c = a != null && b != null ? +(a - b).toFixed(dec) : null;
    return h`<button data-a="metric" data-x="${k}"><small>${n}</small><b>${num(P.at(-1)[k], dec)}<em>${u && ` ${u}`}</em></b>${spark(P.map(d => d[k]))}${c != null && h`<i class="pill ${c && good ? c * good > 0 ? 'gup' : 'gdn' : ''}">${c ? `${c > 0 ? '+' : '−'}${num(Math.abs(c), dec)} en 7 días` : 'Igual en 7 días'}</i>`}</button>`; };
  const cell = (n, k, u, dec) => h`<div><small>${n}</small><b>${cur?.[k] == null ? '—' : num(cur[k], dec)}<em>${cur?.[k] == null ? '' : u}</em></b></div>`;
  const hero = cur ? h`<div class="whoop">${ring((cur.recovery || 0) / 100, z, cur.recovery != null ? num(cur.recovery, 0) + ' %' : '—', z ? ZN[z] : 'recuperación')}<div class="wfacts">${cell('Sueño', 'sleep', ' h')}${cell('VFC', 'hrv', ' ms', 0)}${cell('Pulso en reposo', 'rhr', '', 0)}${cell('Esfuerzo', 'strain', '')}</div></div><p class="under">${cap(relDate(cur.id))}</p>
    <div class="cols rec" role="group" aria-label="Recuperación de los últimos catorce días">${days.map(d => { const r = M.get(d)?.recovery; return h`<button data-a="wday" data-x="${d}" class="z-${W.zone(r) || 'no'}" aria-pressed="${cur.id === d}" aria-label="${longDate(d)}: ${r != null ? `${num(r, 0)} %, ${ZN[W.zone(r)]}` : 'sin dato'}" ${!M.has(d) && new Safe('disabled')}><i style="height:${r != null ? Math.max(6, r).toFixed(0) : 0}%"></i></button>`; })}</div><div class="axis"><span>${shortDate(days[0])}</span><span>Hoy</span></div>`
    : h`<div class="whoop">${ring(0, '', '—', 'recuperación')}<div class="wfacts">${cell('Sueño', 'sleep', '')}${cell('VFC', 'hrv', '')}${cell('Pulso en reposo', 'rhr', '')}${cell('Esfuerzo', 'strain', '')}</div></div>`;
  const stale = s.whoopAt && diffDays(s.whoopAt, ref) >= 7;
  const body = h`<div class="btns lead-btns">${WL.need() ? btn('Renovar WHOOP', 'whperm', '', 'hot', tile('whoop', 'xs')) : WL.on() ? btn('Actualizar', 'wlref', '', 'soft', 'loop') : btn(s.whoopAt ? 'Actualizar WHOOP' : 'Conectar WHOOP', 'whoop', '', s.whoopAt && !stale ? 'soft' : 'hot', tile('whoop', 'xs'))}${btn('Comparar', 'cmp', '', 'soft', 'swap')}</div>${WL.on() ? h`<p class="mute" style="margin-top:8px" role="status">${WL.line()}</p>` : s.whoopAt && h`<p class="mute" style="margin-top:8px">WHOOP al día hasta el ${shortDate(s.whoopTo || s.whoopAt)}</p>`}
    ${debtCard(B, ref)}${sleepBars(B, ref)}${(x => x.length > 0 && sec('Tendencias', h`<div class="mets">${x}</div>`))(CMP.filter(x => ['hrv', 'rhr', 'strain', 'steps', 'weight'].includes(x[0])).map(tile).filter(Boolean))}
    ${sec('Fotos', photos())}`;
  return { hero, body };
}
act.metric = k => { const [, n, u, dec] = CMP.find(x => x[0] === k), P = db().daily.filter(d => d[k] != null && d.id <= today()).sort(by(d => d.id)).slice(-60), V = P.map(d => d[k]), f = v => num(v, dec) + (u ? ' ' + u : ''); if (!V.length) return toast('Sin datos todavía'); sheet(n, h`<div class="big">${f(V.at(-1))}</div>${lineChart({ pts: P.map(d => ({ x: d.id, y: d[k] })), fmt: f, label: n })}<div class="stats"><div><small>Media</small><b>${num(sum(V, v => v) / V.length, dec)}</b></div><div><small>Mínimo</small><b>${num(Math.min(...V), dec)}</b></div><div><small>Máximo</small><b>${num(Math.max(...V), dec)}</b></div></div>`); };
act.wday = d => { wd = wd === d ? null : d; rerender(); };
const sleepBars = (B, ref) => { const N = B.filter(d => d.sleep != null && d.id > addDays(ref, -14)); if (N.length < 2) return ''; const mx = Math.max(9, ...N.map(d => d.sleep)), M = new Map(N.map(d => [d.id, d])); return sec('Sueño', h`<div class="cols ink" role="group" aria-label="Horas de sueño de las últimas dos semanas">${Array.from({ length: 14 }, (_, i) => addDays(ref, i - 13)).map(d => { const x = M.get(d); return h`<button data-a="slinfo" data-x="${d}" aria-label="${longDate(d)}: ${x ? num(x.sleep) + ' horas' : 'sin dato'}" ${!x && new Safe('disabled')}><i style="height:${x ? (x.sleep / mx * 100).toFixed(0) : 0}%"></i></button>`; })}</div><div class="axis"><span>${shortDate(addDays(ref, -13))}</span><span>Hoy</span></div>`, h`<b>${num(sum(N, d => d.sleep) / N.length)} h de media</b>`); };
act.slinfo = d => { const x = db().daily.find(y => y.id === d); toast(joinS([cap(relDate(d)), `${num(x.sleep)} h`, x.deep != null && `${num(x.deep)} h profundo`, x.rem != null && `${num(x.rem)} h REM`, x.sleepPerf != null && `${num(x.sleepPerf, 0)} % de lo que necesitabas`])); };

/* ---------- Comparar un periodo con otro ---------- */
// clave, nombre, unidad, decimales y si subir es bueno (1), malo (-1) o ni una cosa ni otra (0)
const CMP = [['recovery', 'Recuperación', '%', 0, 1], ['sleep', 'Sueño', 'h', 1, 1], ['hrv', 'VFC', 'ms', 0, 1], ['rhr', 'Pulso en reposo', 'ppm', 0, -1], ['strain', 'Esfuerzo', '', 1, 0], ['steps', 'Pasos', '', 0, 1], ['min', 'Minutos', 'min', 0, 0], ['n', 'Entrenos', '', 0, 0], ['weight', 'Peso', 'kg', 1, 0]];
/** Dos líneas sobre el mismo eje: este periodo en coral y el otro en gris. */
function duo(A, B, dec, join) {
  const V = [...A, ...B].filter(v => v != null); if (!V.length) return ''; let lo = Math.min(...V), hi = Math.max(...V); const p = (hi - lo) * .12 || Math.abs(hi) * .05 || 1; lo -= p; hi += p;
  const X = i => A.length < 2 ? 50 : i / (A.length - 1) * 100, Y = v => 100 - (v - lo) / (hi - lo) * 100;
  const path = L => { let d = '', on = false; L.forEach((v, i) => { if (v == null) { if (!join) on = false; return; } d += `${on ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(v).toFixed(2)}`; on = true; }); return d; };
  const alone = (L, c) => L.map((v, i) => v != null && (join || (L[i - 1] == null && L[i + 1] == null)) ? h`<u class="${c}" style="left:${X(i).toFixed(2)}%;top:${Y(v).toFixed(2)}%"></u>` : '');
  return h`<div class="duo" role="img" aria-label="Evolución de los dos periodos"><span class="dy">${num(hi - p, dec)}</span><span class="dy lo">${num(lo + p, dec)}</span><div class="dp"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="was" d="${path(B)}"/><path class="is" d="${path(A)}"/></svg>${alone(B, 'was')}${alone(A, 'is')}<i class="dx" hidden></i></div></div>`;
}
act.cmp = () => {
  let n = 28, back = 0, year = false, turn = 0, key = 'recovery', now = null; const ref = today(), el = sheet('Comparar', h`<div id="cmp"></div>`), sg = (a, cur, o) => h`<div class="seg" role="radiogroup">${o.map(([v, t]) => h`<button role="radio" aria-checked="${v === cur}" data-a="${a}" data-x="${v}">${t}</button>`)}</div>`;
  const day = d => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1].slice(0, 3)}`, dates = ([a, b]) => `${a.slice(0, 7) === b.slice(0, 7) ? +a.slice(8) : day(a)} – ${day(b)}`, val = (v, u, dec) => v == null ? '—' : h`${num(v, dec)}${u && h`<small>${u}</small>`}`;
  const pill = (x, y, [k, , , dec, good], fair) => { if (!fair || x[k] == null || y[k] == null) return ''; const d = +(+x[k].toFixed(dec) - +y[k].toFixed(dec)).toFixed(dec), c = !d || !good ? '' : d * good > 0 ? 'gup' : 'gdn'; return h`<i class="pill ${c}">${d === 0 ? 'Igual' : `${d > 0 ? '▲' : '▼'} ${num(Math.abs(d), dec)}`}</i>`; };
  const draw = (busy, err) => {
    const P = W.spans(ref, n, back, year), F = db(), [x, y] = P.map(p => W.period(F, p)), R = CMP.filter(([k]) => x[k] != null || y[k] != null), fair = !err && W.fair(x, y, n), few = (p, [, b]) => h`<small>${joinS([b.slice(0, 4) !== ref.slice(0, 4) && b.slice(0, 4), p.days > 0 && p.days < n * .8 && plural(p.days, 'día', 'días')])}</small>`;
    const C = R.find(([k]) => k === key) || R[0], T = C && P.map(p => W.trend(F, p, C[0])); now = C && { P, T, C, step: n > 28 ? 7 : 1 };
    $('#cmp', el).innerHTML = String(h`${sg('cmpn', n, [[7, '1 sem'], [14, '2 sem'], [28, '4 sem'], [84, '12 sem']])}<div style="height:8px"></div>${sg('cmpy', +year, [[0, 'Anterior'], [1, 'Hace un año']])}
      <div class="cmph">${ibtn('back', 'cmpb', 1, 'Periodo anterior')}<div><b><u class="is"></u>${dates(P[0])}</b>${few(x, P[0])}</div><div><b><u class="was"></u>${dates(P[1])}</b>${few(y, P[1])}</div>${back ? ibtn('next', 'cmpb', -1, 'Periodo siguiente') : h`<span></span>`}</div>
      <div class="cmpb" aria-busy="${!!busy}">${C && h`<div class="cmpc"><div class="cmpr"><span>${C[1]}</span><div><b>${val(x[C[0]], C[2], C[3])}</b><em>${val(y[C[0]], C[2], C[3])}</em>${pill(x, y, C, fair)}</div></div>${duo(T[0], T[1], C[3], C[0] === 'weight')}<p class="cmpd" aria-live="polite"></p></div>
      <div class="cmpt">${R.map(c => { const [k, t, u, dec] = c, mx = Math.max(x[k] || 0, y[k] || 0) || 1; return h`<button data-a="cmpk" data-x="${k}" aria-pressed="${k === C[0]}"><span>${t}</span><b>${val(x[k], u, dec)}</b><i class="pb"><u class="is" style="width:${((x[k] || 0) / mx * 100).toFixed(1)}%"></u><u class="was" style="width:${((y[k] || 0) / mx * 100).toFixed(1)}%"></u></i><div><em>${val(y[k], u, dec)}</em>${pill(x, y, c, fair)}</div></button>`; })}</div>`}</div>
      ${busy ? h`<p class="mute" role="status">Leyendo WHOOP…</p>` : err ? h`<p class="mute" role="status">${WL.explain(err)}</p>` : !R.length && h`<p class="mute">Sin datos en estas fechas</p>`}`);
  };
  /** Al pasar el dedo por la gráfica se lee cada día, o cada semana si son doce. */
  const read = e => {
    const p = e.target.closest?.('.duo')?.querySelector('.dp'); if (!p || !now) return; const b = p.getBoundingClientRect(), N = now.T[0].length, i = Math.max(0, Math.min(N - 1, Math.round((e.clientX - b.left) / b.width * (N - 1)))), [, , u, dec] = now.C, f = v => v == null ? '—' : num(v, dec) + (u ? ' ' + u : ''), x = $('.dx', p);
    x.hidden = false; x.style.left = `${i / (N - 1) * 100}%`; $('.cmpd', el).innerHTML = String(h`${now.P.map((q, j) => h`<span><u class="${j ? 'was' : 'is'}"></u>${day(addDays(q[0], i * now.step))} <b>${f(now.T[j][i])}</b></span>`)}`);
  };
  el.addEventListener('pointerdown', read); el.addEventListener('pointermove', read);
  let last = [false, '']; const show = (...a) => { last = a; draw(...a); };
  const load = async () => { const t = ++turn; show(WL.on(), ''); let err = ''; try { await WL.history(W.spans(ref, n, back, year), ref); } catch (e) { err = e?.code || 'whoop'; if (!e?.code) console.error('Comparar', e); } if (t === turn && el.isConnected) show(false, err); };
  act.cmpn = v => { n = +v; back = 0; load(); }; act.cmpy = v => { year = !!+v; load(); }; act.cmpb = v => { back = Math.max(0, back + +v); load(); }; act.cmpk = k => { key = k; draw(...last); }; load();
};

/* ---------- Traer los datos de WHOOP ---------- */
act.whoop = () => S.own && !WL.on() ? act.whset() : WL.on() ? sheet('WHOOP', h`<div class="rows">${[WL.need() ? ['whperm', 'loop', 'Renovar permiso', WL.line()] : ['wlref', 'loop', 'Actualizar ahora', WL.line()], ['wzip', 'up', 'Subir la exportación', ''], ...(S.own ? [...(WL.need() ? [] : [['whperm', 'heart', 'Permiso de WHOOP', '']]), ['whset', 'edit', 'Servidor', '']] : []), ['wloff', 'x', 'Desconectar', '']].map(([a, icon, title, sub]) => row({ a: 'wl1', x: a, icon, title, sub }))}</div>`, { cls: 'small' })
  : WL.offered() ? sheet('WHOOP', h`<p class="lead">Solo lectura.</p>`, { cls: 'small', foot: h`${btn('Subir ZIP', 'wzip', '', 'ghost')}${btn('Conectar', 'wlon', '', 'hot wide')}` }) : act.wzip();
const DEPLOY = 'https://deploy.workers.cloudflare.com/?url=https://github.com/Ale-17/norte/tree/main/servidor';
act.whset = () => {
  WL.secret(); const el = sheet('Conectar WHOOP', h`<ol class="steps"><li><b>Crea tu servidor</b><p>Pega la clave en NORTE_CLAVE.</p><div class="btns">${btn('Copiar clave', 'whkey', '', 'sm soft', 'copy')}<a class="btn sm soft" href="${DEPLOY}" target="_blank" rel="noopener noreferrer">Cloudflare</a></div></li>
    <li><b>Pega su dirección</b><input id="wurl" value="${(WL.conf().url || '').replace('https://', '')}" placeholder="….workers.dev" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dirección del servidor"></li>
    <li><b>Da permiso en WHOOP</b><div class="btns">${btn('Abrir', 'whperm', '', 'sm soft')}</div></li></ol>`, { sec: 'whoop', foot: h`${btn('Subir ZIP', 'wl1', 'wzip', 'ghost')}${btn('Conectar', 'whgo', '', 'hot wide')}` });
  act.whsave = () => { const v = $('#wurl', el)?.value; if (v === undefined || !el.isConnected) return true; if (WL.setServer(v)) return true; toast('La dirección acaba en .workers.dev'); return false; };
};
act.whsave = () => true;
act.whkey = async () => { try { await navigator.clipboard.writeText(WL.secret()); toast('Clave copiada'); } catch { toast('No se pudo copiar'); } };
act.whperm = async () => {
  if (!act.whsave()) return; if (!navigator.onLine) return toast('Sin conexión'); toast('Abriendo WHOOP…'); const u = await WL.permit(), w = window.open(u, '_blank'); if (!w) location.href = u; else try { w.opener = null; } catch { /* ya está en otra web */ }
};
act.whgo = async (x, b) => {
  if (!act.whsave()) return; if (!navigator.onLine) return toast('Sin conexión'); b.disabled = true; b.textContent = 'Leyendo…'; const ok = await WL.connect();
  if (!ok) { if (b.isConnected) { b.disabled = false; b.textContent = 'Conectar'; } return toast(WL.explain()); }
  closeSheet(true); sv = 'cuerpo'; go('deporte'); toast('WHOOP conectado');
};
act.wl1 = a => { closeSheet(true); act[a](); };
act.wlref = async () => { if (WL.need()) return act.whperm(); toast('Leyendo WHOOP…'); await WL.refresh(); toast(WL.state.status === 'ok' ? 'WHOOP actualizado' : WL.explain()); };
act.wlon = async (x, b) => { b.disabled = true; b.textContent = 'Leyendo…'; const ok = await WL.connect(); closeSheet(true); if (!ok) return sheet('No se pudo conectar', h`<p class="lead">${WL.explain()}</p>`, { cls: 'small', foot: btn('Entendido', 'close') }); sv = 'cuerpo'; go('deporte'); toast('WHOOP conectado'); };
act.wloff = () => ask('Desconectar WHOOP', 'Norte deja de leer tus datos.', 'Desconectar', () => { WL.disconnect(); toast('WHOOP desconectado'); });
act.wzip = () => sheet('WHOOP', h`<ol class="steps"><li><b>Pide tus datos</b><p>App de WHOOP, Más, Data Export</p></li><li><b>Descarga el ZIP</b><p>Llega a tu correo</p></li><li><b>Súbelo aquí</b></li></ol>`, { sec: 'whoop', foot: h`<label class="btn hot wide">${ico('up')}Elegir archivo<input type="file" id="i-whoop" accept=".zip,.csv,application/zip,text/csv" multiple hidden></label>` });
const WF = ['recovery', 'rhr', 'hrv', 'strain', 'sleep', 'sleepPerf', 'deep', 'rem'];
/** Une un día de WHOOP con lo que ya hubiera. Lo escrito a mano manda siempre. */
export function mergeDay(cur, x) { const wh = cur?.wh || [], o = {}; for (const k of WF) if (x[k] != null && (cur?.[k] == null || wh.includes(k))) o[k] = x[k]; return { ...o, date: x.date, wh: [...new Set([...wh, ...Object.keys(o)])] }; }
document.addEventListener('change', async e => {
  if (e.target.id !== 'i-whoop' || !e.target.files.length) return; const files = [...e.target.files]; e.target.value = '';
  let D; try { D = await W.readExport(files); } catch (err) { console.error('WHOOP', err); return toast(err.message || 'No he podido abrir ese archivo'); }
  let span = 90; const ref = today(), cut = () => addDays(ref, -span), pick = () => ({ d: D.days.filter(x => x.date > cut()), w: D.workouts.filter(x => x.date > cut()) }), all = [...D.days, ...D.workouts].map(x => x.date).sort(); if (all.at(-1) <= cut()) span = 366; closeSheet(true);
  const el = sheet('Importar WHOOP', h`<div id="wp"></div><div class="field"><label>Cuánto traer</label><div class="seg">${[[90, '3 meses'], [366, '1 año']].map(([n, t]) => h`<button data-a="wspan" data-x="${n}" role="radio" aria-checked="${span === n}">${t}</button>`)}</div></div>`, { sec: 'whoop', foot: btn('Importar', 'wimp', '', 'hot wide') });
  const draw = () => { const p = pick(); $('#wp', el).innerHTML = String(h`<div class="stats" style="margin-top:4px"><div><small>Días</small><b>${p.d.length}</b></div><div><small>Entrenos</small><b>${p.w.length}</b></div></div><p class="mute" style="margin-top:12px">Hasta el ${longDate(all.at(-1))}</p>`); };
  act.wspan = n => { span = +n; $$('[data-a=wspan]', el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === n)); draw(); };
  act.wimp = () => {
    const p = pick(); if (!p.d.length && !p.w.length) return toast('No hay datos en ese periodo'); const back = [], ops = [], put = (c, id, doc) => { back.push([c, id, S.get(c, id)]); ops.push([c, id, doc]); };
    for (const x of p.d) { const cur = S.get('daily', x.date); put('daily', x.date, { ...(cur || {}), ...mergeDay(cur, x) }); }
    const mine = S.all('workouts'); for (const w of p.w) { const m = W.match(w, mine); m ? put('workouts', m.id, { ...m, whoop: w.id, strain: w.strain, kcal: w.kcal, hrAvg: w.hrAvg, hrMax: w.hrMax, min: m.min ?? w.min, km: m.km ?? w.km }) : !S.get('workouts', w.id) && put('workouts', w.id, w); }
    const s = st(), old = { whoopAt: s.whoopAt || '', whoopTo: s.whoopTo || '' }; S.putMany(ops); S.setSettings({ whoopAt: ref, whoopTo: all.at(-1) }); closeSheet(true); sv = 'cuerpo'; go('deporte');
    toast(`${plural(p.d.length, 'día', 'días')} y ${plural(p.w.length, 'entreno', 'entrenos')} de WHOOP`, 'Deshacer', () => { S.putMany(back.filter(b => b[2])); back.filter(b => !b[2]).forEach(b => S.del(b[0], b[1])); S.setSettings(old); });
  }; draw();
});

/* ================= Rutinas y ejercicios ================= */
act.tpl = i => { const t = TEMPLATES[i]; openForm('routine', null, { title: t.title, place: t.place, ex: t.ex.map(([name, sets, reps, kg]) => ({ name, sets, reps, kg, rest: 90 })) }); };
act.exo = n => { const H = L.exHistory(db(), n), k = H.some(x => x.kg > 0); sheet(n, h`${H.length > 1 ? lineChart({ pts: H.map(x => ({ x: x.date, y: k ? x.kg : x.reps })), fmt: v => num(v) + (k ? ' kg' : ' reps'), label: 'Evolución de ' + n }) : ''}${k && Math.max(...H.map(x => x.rm)) > 0 && h`<div class="stats"><div><b>${num(Math.max(...H.map(x => x.rm)))} kg</b><small>máximo a una repetición</small> ${tag('est')}</div></div>`}<div class="rows" style="margin-top:14px">${H.slice(-8).reverse().map(x => h`<div class="row"><span class="rt"><b>${x.sets.map(s => s.kg ? `${num(s.kg)}×${s.reps ?? '—'}` : s.reps ?? '—').join('  ')}</b><small>${shortDate(x.date)}</small></span></div>`)}</div>`); };

/* ---------- Calendario de preparación ---------- */
act.plan = id => {
  const e = S.get('events', id), ref = today(); let days = [0, 1, 3, 5], kind = /hyrox/i.test(e.title) ? 'hyrox' : /spartan/i.test(e.title) ? 'spartan' : 'otro';
  const mine = S.all('sessions').filter(s => s.event === id && !s.done && s.date >= ref), others = S.all('sessions').filter(s => s.event !== id && s.date >= ref).map(s => s.date), calc = () => L.buildPlan({ from: ref, race: e.date, kind, days, taken: others });
  const el = sheet(e.title, h`<p class="lead">${cap(longDate(e.date))}, ${inDays(diffDays(ref, e.date))}</p><div id="pl"></div>`, { sec: 'entrenos', foot: h`${ibtn('edit', 'planedit', id, 'Editar competición')}${btn(mine.length ? 'Sustituir calendario' : 'Aceptar calendario', 'plansave', '', 'wide')}` });
  const draw = () => {
    const P = calc(), w = {}; P.forEach(s => (w[weekStart(s.date)] ||= []).push(s));
    $('#pl', el).innerHTML = String(h`<div class="field"><label>Días para entrenar</label><div class="seg">${DAY1.map((d, i) => h`<button data-a="plday" data-x="${i}" aria-checked="${days.includes(i)}" role="checkbox">${d}</button>`)}</div></div><div class="field"><label>Tipo de prueba</label><div class="seg">${[['hyrox', 'HYROX'], ['spartan', 'Spartan'], ['otro', 'Otra']].map(([k, n]) => h`<button data-a="plkind" data-x="${k}" aria-checked="${kind === k}" role="radio">${n}</button>`)}</div></div>
      ${P.length ? h`<p class="lead" style="margin-top:16px">${plural(P.length, 'sesión', 'sesiones')}${mine.length > 0 && `, en lugar de las ${mine.length} pendientes`}</p>${Object.entries(w).map(([a, l]) => h`<p class="dayh">${l[0].phase}, semana del ${shortDate(a)}</p><div class="rows">${l.map(s => h`<div class="row" style="min-height:44px"><span class="rt">${s.title}</span><span class="rr">${DAY1[(new Date(s.date + 'T00:00:00Z').getUTCDay() + 6) % 7]} ${+s.date.slice(8)}</span></div>`)}</div>`)}` : h`<p class="lead" style="margin-top:16px">Descanso.</p>`}`);
  };
  act.plday = i => { i = +i; days = days.includes(i) ? days.filter(d => d !== i) : days.length >= 6 ? (toast('Deja al menos un día libre'), days) : [...days, i]; draw(); }; act.plkind = k => { kind = k; draw(); };
  act.planedit = () => { closeSheet(true); openForm('event', id); };
  act.plansave = () => { const P = calc(); if (!P.length) return toast('No hay sesiones que guardar'); mine.forEach(s => S.del('sessions', s.id)); const N = P.map(s => S.put('sessions', null, { ...s, event: id })); closeSheet(true); toast(`${N.length} sesiones en tu agenda`, 'Deshacer', () => { N.forEach(s => S.del('sessions', s.id)); mine.forEach(s => S.put('sessions', s.id, s)); }); };
  draw();
};

/* ---------- Registro del entreno ---------- */
act.train = () => { const R = S.all('routines'); sheet('¿Qué toca?', h`${R.length > 0 && h`<div class="gos">${R.map(r => h`<button data-a="startr" data-x="${r.id}"><span><b>${r.title}</b><small>${[PLACE[r.place], r.ex?.length && `${r.ex.length} ${r.ex.length === 1 ? 'ejercicio' : 'ejercicios'}`].filter(Boolean).join(' · ')}</small></span><i>${ico('gym')}</i></button>`)}</div>`}<div class="acg g3">${[['startfree', 'plus', 'Libre'], ['startnote', 'edit', 'Escribir'], ['logw', 'check', 'Ya hecho']].map(([a, i, n]) => h`<button data-a="${a}">${ico(i)}<span>${n}</span></button>`)}</div>`, { sec: 'entrenos' }); };
act.logw = () => { closeSheet(true); act.add('workout'); };
act.startfree = () => { closeSheet(true); startW({ title: 'Entreno libre', place: 'gimnasio', ex: [] }); };
act.startr = id => { if (document.querySelector('.layer')) closeSheet(true); startW(S.get('routines', id)); };
act.startses = id => { const s = S.get('sessions', id); if (s.kind === 'descanso') return S.patch('sessions', id, { done: 'descanso' }); startW({ ...(s.routine && S.get('routines', s.routine) || { ex: [] }), title: s.title, id: s.routine || '' }, id); };
act.startnote = () => { closeSheet(true); act.notenew(); }; act.startex = r => startW({ place: 'casa', ...r });
function startW(r, ses) {
  wo = null;
  const live = S.all('workouts').find(w => w.state === 'live'); if (live) { toast('Ya tienes un entreno en curso'); return go('entreno-' + live.id); }
  const D = db(), now = stamp(), ex = (r.ex || []).map(e => { const p = L.lastTime(D, e.name); return { name: e.name, rest: e.rest || 90, ...(e.g ? { g: e.g } : {}), ...(e.each ? { each: true } : {}), ...(/(s|min|m|km)$/.test(e.reps || '') ? { u: e.reps } : {}), target: `${e.sets} × ${e.reps}`, sets: Array.from({ length: e.sets || 3 }, (_, i) => ({ kg: p?.sets[Math.min(i, p.sets.length - 1)]?.kg ?? e.kg ?? null, reps: p?.sets[Math.min(i, p.sets.length - 1)]?.reps ?? (parseInt(e.reps) || null), d: false })) }; });
  const w = S.put('workouts', null, { title: r.title, place: r.place || 'gimnasio', routine: r.id || '', session: ses || '', ...(r.note ? { note: r.note } : {}), date: now.date, startedAt: now.time, t0: Date.now(), state: 'live', ex }); go('entreno-' + w.id);
}
V.entreno = id => {
  const D = db(), w = D.workouts.find(x => x.id === id), own = S.get('workouts', id); if (!w) return lost('Entreno', 'entrenos', 'Ir a Entrenos', 'deporte');
  return w.state === 'done' ? wDone(D, w, own) : wLive(D, w);
};
const unit = e => /(s|min|m|km)$/.exec(e.u || '')?.[1] || 'reps', setText = (s, e) => s.kg ? `${num(s.kg)} × ${s.reps ?? '—'}` : `${s.reps ?? '—'} ${unit(e)}`, ok = e => e.sets.filter(s => s.d);
/** Kilos movidos en unas series; sin peso, la suma de repeticiones. */
const load = (S, kg) => sum(S, s => (kg ? (s.kg || 0) : 1) * (s.reps || 0));
/* ---------- Un día entero: cada entreno como lo da WHOOP, la suma y la nota ---------- */
const span = m => { const n = Math.round(m); return n < 60 ? `${n} min` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}`; };
const hours = w => { const a = toMin(w.startedAt); if (a == null) return ''; const b = (a + Math.round(w.min || 0)) % 1440, z = v => String(v).padStart(2, '0'); return w.min > 0 ? `${w.startedAt} a ${z(Math.floor(b / 60))}:${z(b % 60)}` : w.startedAt; };
const zbar = z => { const t = sum(z, v => v); return h`<i class="zbar" aria-hidden="true">${z.map((v, i) => v / t >= .01 && h`<u class="z${i}" style="flex:${v}"></u>`)}</i>`; };
/** Tiempo en cada zona de pulso, de la más alta a la más baja. */
const zoneCard = z => h`<div class="panel zns">${zbar(z)}<ul>${z.map((v, i) => [v, i]).reverse().filter(([v]) => v >= .5).map(([v, i]) => h`<li><i class="z${i}"></i><span>${i ? `Zona ${i}` : 'Reposo'}</span><b>${span(v)}</b></li>`)}</ul></div>`;
const tiles = T => (T = T.filter(x => x[0])).length > 0 && h`<div class="wsum">${T.map(([v, l, d]) => h`<div><b>${typeof v === 'string' ? v : num(v, d)}</b><small>${l}</small></div>`)}</div>`;
const markOf = (D, w) => { const rec = D.scores?.find(x => x.id === w.date), said = rec && (rec.v || 1) > 2 ? rec.w?.[w.id] : null, e = { ...effort(w, D.workouts), ...said }; if (e.t1 != null && e.t2 != null) e.v = join(e.t1, e.t2); return e; };
function wCard(D, w) {
  const v = markOf(D, w).v, F = [[w.min > 0 && span(w.min), 'duración'], [w.strain > 0 && num(w.strain), 'esfuerzo'], [w.hrAvg > 0 && num(w.hrAvg, 0), 'pulso medio'], [w.hrMax > 0 && num(w.hrMax, 0), 'máximo'], [w.kcal > 0 && num(w.kcal, 0), 'kcal'], [w.km > 0 && num(w.km, 2), 'km'], [L.volume(w) > 0 && num(L.volume(w), 0), 'kg movidos']].filter(x => x[0]);
  return h`<button class="wcd" data-a="go" data-x="entreno-${w.id}"><header>${sportIco(w)}<span><b>${w.title}</b><small>${hours(w)}</small></span>${v != null && h`<strong aria-label="Nota ${Math.round(v)}">${Math.round(v)}</strong>`}</header>${F.length > 0 && h`<dl>${F.map(([a, b]) => h`<div><dd>${a}</dd><dt>${b}</dt></div>`)}</dl>`}${w.zones && zbar(w.zones)}</button>`;
}
V.entrenodia = d => {
  const D = db(), ref = today(), W = D.workouts.filter(w => w.state === 'done' && w.date === d).sort(by(w => w.startedAt || '99')), y = D.daily.find(x => x.id === d) || {}, X = score(D, st(), d, stamp()), min = sum(W, w => w.min), H = W.filter(w => w.hrAvg > 0 && w.min > 0), Z = W.filter(w => w.zones), z = Z.length ? [0, 1, 2, 3, 4, 5].map(i => sum(Z, w => w.zones[i])) : null, many = W.length > 1; WL.reach(d, d);
  const nav = h`<div class="mnav">${ibtn('back', 'goday', addDays(d, -1), 'Día anterior')}<b>${cap(longDate(d))}</b>${d < ref ? ibtn('next', 'goday', addDays(d, 1), 'Día siguiente') : h`<span></span>`}</div>`;
  const v = X.t.off ? null : X.t.est, one = W.length === 1 ? W[0] : null, mx = Math.max(0, ...W.map(w => w.hrMax || 0)), F = [['Tiempo', min > 0 && span(min)], ['Esfuerzo', (y.strain || one?.strain) > 0 && num(y.strain || one.strain)], ['Calorías', sum(W, w => w.kcal) > 0 && num(sum(W, w => w.kcal), 0)], ['Pulso máximo', mx > 0 && num(mx, 0)], ['Series', sum(W, w => sum(w.ex || [], e => ok(e).length)) || ''], ['Pasos', y.steps > 0 && num(y.steps, 0)]].filter(x => x[1]);
  const T = [[sum(W, w => w.km), 'km', 2], [many && H.length > 0 && sum(H, w => w.hrAvg * w.min) / sum(H, w => w.min), 'pulso medio', 0], [many && mx, 'pulso máximo', 0], [sum(W, L.volume), 'kg movidos', 0], [sum(W, w => w.up || 0), 'm de subida', 0], [F.findIndex(x => x[0] === 'Pasos') > 2 && y.steps, 'pasos', 0]].filter(x => x[0]);
  return h`${fhero('Entrenos', ibtn('plus', 'diawork', d, 'Añadir entreno'), h`${nav}${weekDots(D, d, D.workouts.filter(w => w.state === 'done'))}${W.length || v != null ? h`<div class="whoop wdy">${ring((v || 0) / 100, 'w', v == null ? X.t.off ? 'Libre' : '—' : String(Math.round(v)), 'nota')}<div class="wfacts">${F.slice(0, 3).map(([a, b]) => h`<div><small>${a}</small><b>${b}</b></div>`)}</div></div>` : h`<h2 class="say">${X.t.off ? 'Descanso' : 'Sin entreno'}</h2>`}`, 'entrenos')}
    ${W.length > 0 && sec(many ? `${W.length} entrenos` : 'Entreno', h`${dline(W)}<div class="wcs">${W.map(w => wCard(D, w))}</div>`)}
    ${(X.t.est != null || X.t.off) && sec('Nota del entreno', h`<div class="dims">${card(X, ['t', 'Entreno', 'gym'])}</div>`, X.t.off || X.closed ? '' : tag('est'))}
    ${z && sec('Zonas de pulso', zoneCard(z))}
    ${T.length > 0 && sec('También', tiles(T))}
    ${W.some(w => w.ex?.length) && bodyCard(W, { fix: [d, d], title: 'Músculos' })}
    ${!W.length && h`<div class="btns">${btn('Añadir entreno', 'diawork', d, 'soft wide', 'plus')}</div>`}`;
};
/** El día de un vistazo: a qué horas se ha entrenado. */
const dline = W => { const P = W.map(w => ({ w, a: toMin(w.startedAt) })).filter(x => x.a != null && x.w.min > 0); return P.length > 0 && h`<div class="dln" aria-hidden="true"><div>${P.map(({ w, a }) => h`<i style="left:${(a / 14.4).toFixed(2)}%;width:${Math.max(2.4, w.min / 14.4).toFixed(2)}%;background:${hue(fam(w))}"></i>`)}</div>${[0, 6, 12, 18, 24].map(x => h`<small style="left:${x / .24}%">${x}</small>`)}</div>`; };
/* Con el dedo sobre la cabecera se pasa de día. */
let tx = null; document.addEventListener('touchstart', e => { const t = e.touches[0]; tx = e.touches.length === 1 && e.target.closest?.('.wdy') && location.hash.startsWith('#entrenodia-') ? [t.clientX, t.clientY] : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!tx) return; const t = e.changedTouches[0], dx = t.clientX - tx[0], dy = t.clientY - tx[1]; tx = null; if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.6) return; const d = addDays(location.hash.slice(12), dx > 0 ? -1 : 1); if (d <= today()) { navigator.vibrate?.(8); act.goday(d); } }, { passive: true });
/** Las otras veces del mismo entreno: barras y diferencia con la media. */
function again(D, w) {
  const k = x => x.title.trim().toLowerCase(), A = D.workouts.filter(x => x.state === 'done' && k(x) === k(w)).sort(by(x => x.date + (x.startedAt || ''))), i = A.findIndex(x => x.id === w.id), P = A.slice(Math.max(0, i - 9), i + 1), B = P.slice(0, -1); if (B.length < 2) return '';
  const key = P.every(x => x.strain > 0) ? 'strain' : P.every(x => x.min > 0) ? 'min' : null, mx = key && Math.max(...P.map(x => x[key])), C = [['min', 'min', 0], ['strain', 'esfuerzo', 1], ['kcal', 'kcal', 0], ['hrAvg', 'pulso medio', 0], ['km', 'km', 2]].map(([q, n, dec]) => { const O = B.filter(x => x[q] > 0); return w[q] > 0 && O.length > 1 ? [n, +(w[q] - sum(O, x => x[q]) / O.length).toFixed(dec), dec] : null; }).filter(Boolean);
  return sec(`Tus últimas ${P.length}`, h`<div class="panel ags">${key && h`<div class="agb">${P.map(x => h`<button data-a="${x.id === w.id ? 'top' : 'gosame'}" data-x="${x.id}" class="${x.id === w.id && 'on'}" aria-label="${shortDate(x.date)}: ${num(x[key])}"><b>${num(x[key], key === 'min' ? 0 : 1)}</b><i style="height:${Math.max(6, x[key] / mx * 104).toFixed(0)}px;background:${hue(fam(w))}"></i><small>${+x.date.slice(8)}/${+x.date.slice(5, 7)}</small></button>`)}</div>`}${C.length > 0 && h`<ul>${C.map(([n, d, dec]) => h`<li><b>${d ? `${d > 0 ? '+' : '−'}${num(Math.abs(d), dec)}` : 'Igual'}</b><small>${n}</small></li>`)}</ul>`}</div>`, h`<span class="mute">Frente a tu media</span>`);
}
act.top = () => scrollTo({ top: 0, behavior: 'smooth' });
act.gosame = id => { history.replaceState(null, '', '#entreno-' + id); rerender(); };
act.goday = d => { if (d > today()) return; history.replaceState(null, '', '#entrenodia-' + d); rerender(); };
function wDone(D, w, own) {
  const id = w.id, PR = L.newRecords(D, w), n = sum(w.ex, e => ok(e).length), V0 = L.volume(w), T = [[w.min, 'minutos', 0], [n, n === 1 ? 'serie' : 'series', 0], [V0, 'kg movidos', 0], [w.km, 'km', 2], [w.strain, 'esfuerzo WHOOP', 1], [w.hrAvg, 'pulso medio', 0], [w.hrMax, 'pulso máximo', 0], [w.kcal, 'kcal', 0], [w.up, 'm de subida', 0]].filter(x => x[0]), pick = own && !w.wid ? D.workouts.filter(x => x.src === 'whoop' && x.live && !x.raw && x.date === w.date) : [];
  const eff = markOf(D, w), FX = [['Tiempo', w.min > 0 && span(w.min), 'minutos'], ['Esfuerzo', w.strain > 0 && num(w.strain), 'esfuerzo WHOOP'], ['Kilos', V0 > 0 && num(V0, 0), 'kg movidos'], ['Pulso medio', w.hrAvg > 0 && num(w.hrAvg, 0), 'pulso medio'], ['Calorías', w.kcal > 0 && num(w.kcal, 0), 'kcal'], ['Distancia', w.km > 0 && `${num(w.km, 2)} km`, 'km'], ['Series', n > 0 && n, n === 1 ? 'serie' : 'series'], ['Tu esfuerzo', w.rpe > 0 && `${w.rpe}/10`, 'de 10']].filter(x => x[1]), mates = D.workouts.filter(x => x.state === 'done' && x.date === w.date).sort(by(x => x.startedAt || '99'));
  return h`${fhero('Entreno', own && h`${ibtn('edit', 'edit', 'workout|' + id, 'Editar entreno')}${ibtn('trash', 'wdel', id, 'Eliminar entreno')}`, h`<p class="kick">${joinS([cap(relDate(w.date)), hours(w), PLACE[w.place]])}</p><div class="wtt">${sportIco(w, 'lg')}<h2 class="say">${w.title}</h2></div>${eff.v != null ? h`<div class="whoop wdy">${ring(eff.v / 100, 'w', String(Math.round(eff.v)), 'nota')}<div class="wfacts">${FX.slice(0, 3).map(([a, b]) => h`<div><small>${a}</small><b>${b}</b></div>`)}</div></div>` : ''}`, 'entrenos')}
    <div class="btns lead-btns">${w.src === 'whoop' ? btn('Ver el día', 'go', 'entrenodia-' + w.date, 'hot', 'cal') : btn('Copiar para WHOOP', 'towhoop', id, 'hot', tile('whoop', 'xs'))}${btn('Poner nota', 'diaset', w.date + '|t', 'soft', 'check')}</div>
    ${mates.length > 1 && h`<div class="chips wmt" role="group" aria-label="Entrenos del día">${mates.map(x => h`<button data-a="gosame" data-x="${x.id}" aria-pressed="${x.id === id}">${x.title}</button>`)}${w.src !== 'whoop' && h`<button data-a="go" data-x="entrenodia-${w.date}">Todo el día</button>`}</div>`}
    ${PR.length > 0 && h`<div class="prs">${ico('star')}<div><b>Nueva marca</b><span>${PR.join(', ')}</span></div></div>`}
    ${tiles([...(w.km && w.min ? [[pace(w), 'por km']] : []), ...T.filter(x => eff.v == null || !FX.slice(0, 3).some(f => f[2] === x[1]))])}
    ${w.zones && sec('Zonas de pulso', zoneCard(w.zones))}
    ${eff.v != null && sec('Nota del entreno', h`<div class="dimc d-t still"><header>${sportIco(w)}<span><b>${eff.v >= 85 ? 'Gran entreno' : eff.v >= 65 ? 'Buen entreno' : eff.v >= 40 ? 'Entreno corto o suave' : 'Actividad ligera'}</b></span><strong>${Math.round(eff.v)}</strong></header>${pair([['Cantidad', eff.t1], ['Calidad', eff.t2]].filter(x => x[1] != null))}<ul class="dwhy">${reasons(eff).map(x => h`<li class="${x.ok > 0 ? 'g' : x.ok < 0 ? 'b' : ''}"><i>${ico(x.ok > 0 ? 'up' : x.ok < 0 ? 'down' : 'minus')}</i>${x.text}</li>`)}</ul></div>`, tag('est'))}
    ${again(D, w)}
    ${n > 0 && sec('Ejercicios', h`<div class="hcards">${w.ex.filter(e => ok(e).length).map(e => { const S1 = ok(e), kg = S1.some(s => s.kg), p = L.exHistory(D, e.name, id).filter(x => x.date <= w.date).at(-1), d = p ? load(S1, kg) - load(p.sets, kg) : 0; return h`<button class="exd" data-a="exo" data-x="${e.name}"><header><b>${e.name}</b>${p && h`<em class="${d > 0 ? 'gup' : ''}">${d ? `${d > 0 ? '+' : '−'}${num(Math.abs(d), 0)} ${kg ? 'kg' : unit(e)}` : 'Igual'}</em>`}</header><span>${S1.map(s => h`<i>${setText(s, e)}</i>`)}</span></button>`; })}</div>`)}
    ${bodyCard([w], { fix: [w.date, w.date], title: 'Músculos' })}
    ${w.notes && sec('Sensaciones', h`<div class="panel"><p>${w.notes}</p></div>`)}
    ${whoopState(w) && h`<p class="mute" style="margin-top:14px">${whoopState(w)}</p>`}${own && w.wid && h`<div class="btns">${btn('No es este', 'wunlink', id, 'sm soft', 'x')}</div>`}
    ${pick.length > 0 && sec('¿Cuál es en WHOOP?', h`<div class="rows">${pick.map(x => row({ a: 'wlink', x: `${id}|${x.id}`, icon: 'heart', title: x.title, sub: joinS([x.startedAt, x.min && `${x.min} min`]) }))}</div>`)}`;
}
/* Entreno en curso: abierto solo el ejercicio que toca, y dentro, la serie que toca. */
let wo = null, wT;
const clock = t0 => { const s = Math.max(0, Math.floor((Date.now() - t0) / 1000)), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
function wLive(D, w) {
  const id = w.id, all = sum(w.ex, e => e.sets.length), n = sum(w.ex, e => ok(e).length), next = w.ex.findIndex(e => e.sets.some(s => !s.d)), cur = wo != null && w.ex[wo] ? wo : next, open = (e, i) => i === cur || (e.g && w.ex[cur]?.g === e.g);
  clearInterval(wT); if (w.t0) wT = setInterval(() => { const el = $('#wt'); el ? el.textContent = clock(w.t0) : clearInterval(wT); }, 1000);
  const inp = (e, i, j, q, big) => h`<input inputmode="${q === 'kg' ? 'decimal' : 'numeric'}" value="${e.sets[j][q] == null ? '' : q === 'kg' ? num(e.sets[j].kg, 2).replace(/\./g, '') : e.sets[j].reps}" data-w="${id}|${i}|${j}|${q}" id="w-${i}-${j}-${q[0]}" aria-label="${e.name}, serie ${j + 1}, ${q === 'kg' ? 'kilos' : 'repeticiones'}" placeholder="—" class="${big && 'xl'}">`;
  const step = (e, i, j, q, l) => h`<div class="stp"><small>${l}</small><div><button data-a="wstep" data-x="${id}|${i}|${j}|${q}|-1" aria-label="Menos ${l}">${ico('minus')}</button>${inp(e, i, j, q, true)}<button data-a="wstep" data-x="${id}|${i}|${j}|${q}|1" aria-label="Más ${l}">${ico('plus')}</button></div></div>`;
  const card = (e, i) => {
    const p = L.lastTime(D, e.name, id), k = e.sets.findIndex(s => !s.d), pr = p && progress(e.target, p), g = e.g && e.g !== w.ex[i - 1]?.g ? h`<small class="exg">${e.g}</small>` : !e.g && w.ex[i - 1]?.g ? h`<small class="exg">Después</small>` : '', dn = ok(e).length;
    const hd = h`<span class="exn ${k < 0 && 'ok'}">${k < 0 ? ico('check') : h`${dn}/${e.sets.length}`}</span><span><b>${e.name}</b><small>${k < 0 ? e.sets.map(s => setText(s, e)).join(' · ') : e.target || ''}</small></span>`;
    if (!open(e, i)) return h`${g}<button class="exc" data-a="wopen" data-x="${i}">${hd}${ico('next')}</button>`;
    return h`${g}<section class="exb"><header>${hd}${ibtn('x', 'wexdel', `${id}|${i}`, 'Quitar ' + e.name)}</header>${(p || pr) && h`<p class="last">${p && h`<span>Última vez ${p.sets.map(s => setText(s, e)).join(', ')}</span>`}${pr && h`<b>${pr}</b>`}</p>`}
      ${e.sets.map((s, j) => j === k ? h`<div class="nset"><p>Serie ${j + 1}</p><div>${step(e, i, j, 'kg', e.each ? 'Kg por mano' : 'Kg')}${step(e, i, j, 'reps', cap(unit(e)))}</div>${btn('Serie hecha', 'wset', `${id}|${i}|${j}`, 'hot wide', 'check')}</div>` : h`<div class="set ${s.d && 'on'}"><span>${j + 1}</span>${inp(e, i, j, 'kg')}${inp(e, i, j, 'reps')}<button class="tick ${s.d && 'on'}" data-a="wset" data-x="${id}|${i}|${j}" aria-pressed="${!!s.d}" aria-label="Serie ${j + 1} hecha">${ico('check')}</button></div>`)}
      <div class="btns">${btn('Serie', 'waddset', `${id}|${i}`, 'sm soft', 'plus')}${e.sets.length > 1 && btn('Quitar última', 'wdelset', `${id}|${i}`, 'sm ghost')}</div></section>`;
  };
  return h`${fhero(w.title, ibtn('trash', 'wdel', id, 'Descartar entreno'), h`${all > 0 && h`<i class="wsets" aria-hidden="true">${w.ex.map(e => h`<span style="flex:${e.sets.length || 1}">${e.sets.map(s => h`<u class="${s.d && 'on'}"></u>`)}</span>`)}</i>`}<div class="huge" id="wt" role="timer">${w.t0 ? clock(w.t0) : w.startedAt}</div><p class="under">${all ? `${n} de ${plural(all, 'serie', 'series')}` : `Desde las ${w.startedAt}`}</p>`, 'entrenos')}
    <div class="exl">${w.ex.map(card)}</div>
    <div class="btns lead-btns" style="margin-top:14px">${btn('Ejercicio', 'waddex', id, w.ex.length ? 'soft' : 'hot', 'plus')}${btn('Terminar', 'wend', id, w.ex.length && next < 0 ? 'hot' : 'soft', 'check')}</div>`;
}
act.wopen = i => { wo = +i; rerender(); };
/** De 10 kg en adelante se mueve de 2,5 en 2,5; por debajo, de kilo en kilo. */
act.wstep = x => { const [id, i, j, q, d] = x.split('|'); document.activeElement?.blur?.(); mut(id, ex => { const s = ex[i].sets[j], v = s[q] || 0, k = q === 'reps' ? 1 : v > 10 || (v === 10 && +d > 0) ? 2.5 : 1; s[q] = Math.max(0, +(v + d * k).toFixed(2)); }); navigator.vibrate?.(6); rerender(); };
const link1 = (id, wl, t) => { const old = S.get('workouts', id).wl || ''; S.patch('workouts', id, { wl }); toast(t, 'Deshacer', () => S.patch('workouts', id, { wl: old })); };
act.wlink = x => { const [id, w] = x.split('|'); link1(id, w, 'Enlazado con WHOOP'); };
act.wunlink = id => link1(id, 'no', 'Separado de WHOOP');
const pace = w => { const s = Math.round(w.min * 60 / w.km); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const mut = (id, f) => { const ex = structuredClone(S.get('workouts', id).ex); f(ex); S.patch('workouts', id, { ex }); };
document.addEventListener('input', e => { const k = e.target.dataset?.w; if (!k) return; const [id, i, j, q] = k.split('|'), v = readNum(e.target.value); mut(id, ex => { ex[i].sets[j][q] = v != null && v >= 0 ? v : null; }); });
act.wset = x => { const [id, i, j] = x.split('|'); let on, r; document.activeElement?.blur?.(); mut(id, ex => { const s = ex[i].sets[j]; on = s.d = !s.d; r = ex[i].rest; }); const X = S.get('workouts', id).ex; if (X[i].sets.every(s => s.d)) wo = null; if (X.every(e => e.sets.every(s => s.d))) stopRest(); else if (on) rest(r || 90); rerender(); if (on) setTimeout(() => $('.nset')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); };
act.waddset = x => { const [id, i] = x.split('|'); mut(id, ex => { const l = ex[i].sets.at(-1); ex[i].sets.push({ kg: l?.kg ?? null, reps: l?.reps ?? null, d: false }); }); };
act.wdelset = x => { const [id, i] = x.split('|'); mut(id, ex => ex[i].sets.pop()); };
act.wexdel = x => { wo = null; const [id, i] = x.split('|'), old = S.get('workouts', id).ex; mut(id, ex => ex.splice(i, 1)); toast('Ejercicio quitado', 'Deshacer', () => S.patch('workouts', id, { ex: old })); };
act.waddex = id => { const D = db(), N = L.exNames(D), el = sheet('Añadir ejercicio', h`<form id="xf"><input id="xn" list="xl" placeholder="Nombre del ejercicio" aria-label="Nombre del ejercicio" autocomplete="off"><datalist id="xl">${N.map(n => h`<option value="${n}">`)}</datalist></form><div class="chips" style="margin-top:14px">${N.slice(0, 14).map(n => h`<button data-a="xadd" data-x="${n}">${n}</button>`)}</div>`, { focus: '#xn', foot: btn('Añadir', 'xadd', '', 'wide') });
  act.xadd = n => { n = (n || $('#xn', el).value).trim(); if (!n) return; const p = L.lastTime(db(), n); mut(id, ex => ex.push({ name: n, rest: 90, sets: p ? p.sets.map(s => ({ kg: s.kg, reps: s.reps, d: false })) : [1, 2, 3].map(() => ({ kg: null, reps: null, d: false })) })); closeSheet(true); }; $('#xf', el).onsubmit = e => { e.preventDefault(); act.xadd(); }; };
act.wdel = id => { const w = S.get('workouts', id); ask(w.state === 'live' ? 'Descartar entreno' : 'Eliminar entreno', 'Se borran las series registradas.', w.state === 'live' ? 'Descartar' : 'Eliminar', () => { S.del('workouts', id); if (w.session) S.patch('sessions', w.session, { done: '' }); stopRest(); go('deporte'); toast('Entreno eliminado', 'Deshacer', () => S.put('workouts', id, w)); }, true); };
act.wend = id => {
  const w = S.get('workouts', id), n = sum(w.ex, e => e.sets.filter(s => s.d).length); if (!n && w.ex.length) return ask('Sin series marcadas', '¿Terminar igualmente?', 'Terminar', () => endForm(id)); endForm(id);
};
function endForm(id) {
  const w = S.get('workouts', id); let rpe = null; const m = Math.round((Date.now() - w.t0) / 6e4);
  const el = sheet('Terminar entreno', h`<div class="field"><label for="wm">Duración (min)</label><input id="wm" inputmode="numeric" value="${m > 0 && m < 300 ? m : ''}"></div><div class="field"><label>Esfuerzo percibido</label><div class="seg">${[4, 5, 6, 7, 8, 9, 10].map(n => h`<button data-a="rpe" data-x="${n}" role="radio" aria-checked="false">${n}</button>`)}</div></div><div class="field"><label for="wn">Sensaciones</label><textarea id="wn" rows="2"></textarea></div>`, { sec: 'entrenos', foot: btn('Guardar entreno', 'woksave', '', 'hot wide') });
  act.rpe = v => { rpe = +v; $$('[data-a=rpe]', el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === v)); };
  act.woksave = () => { S.patch('workouts', id, { state: 'done', min: readNum($('#wm', el).value), rpe, notes: $('#wn', el).value.trim() }); if (w.session && S.get('sessions', w.session)) S.patch('sessions', w.session, { done: id }); stopRest(); closeSheet(true); const p = L.newRecords(db(), S.get('workouts', id)); toast(p.length ? `Nueva marca en ${p.join(', ')}` : 'Entreno guardado'); rerender(); };
}
let rT, rEnd, rLen; const stopRest = () => { clearInterval(rT); $('#rest').innerHTML = ''; };
function rest(s) { clearInterval(rT); rEnd = Date.now() + s * 1000; rLen = s; const d = () => { const l = Math.round((rEnd - Date.now()) / 1000); if (l <= -4) return stopRest(); $('#rest .t').textContent = l > 0 ? `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}` : 'Siguiente serie'; $('#rest .rest').style.setProperty('--p', `${Math.max(0, Math.min(100, l / rLen * 100)).toFixed(1)}%`); if (l === 0) navigator.vibrate?.(300); }; $('#rest').innerHTML = String(h`<div class="rest" role="timer" aria-label="Descanso"><span class="t"></span><button data-a="rplus">+30 s</button><button data-a="rstop">Saltar</button></div>`); d(); rT = setInterval(d, 1000); }
act.rplus = () => { rEnd += 3e4; rLen += 30; }; act.rstop = stopRest;

/* ---------- Fotografías privadas ---------- */
let assets; const useAssets = async () => assets === undefined ? (assets = await window.claude?.use?.('assets').catch(() => null) || null) : assets;
const photos = () => { const P = S.all('photos').sort(by(p => p.date, -1)); useAssets().then(a => { if (a) $('#phadd')?.removeAttribute('hidden'); else { const e = $('#phno'); if (e) e.hidden = false; } }); return h`${P.length > 0 && h`<div class="photos">${P.map(p => h`<button data-a="phopen" data-x="${p.id}" aria-label="Foto del ${shortDate(p.date)}"><img src="/_blob/${p.asset}" alt="" loading="lazy"></button>`)}</div>`}<div class="btns"><label class="btn sm soft" id="phadd" ${assets ? '' : 'hidden'}>${ico('cam')}Añadir foto<input type="file" accept="image/*" id="phf" style="display:none"></label></div><p class="mute" id="phno" hidden>En esta vista no se pueden subir fotos.</p>`; };
document.addEventListener('change', async e => {
  if (e.target.id !== 'phf' || !e.target.files[0]) return; const f = e.target.files[0]; toast('Subiendo foto…');
  try { const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)), a = await (await useAssets()).upload(blob); S.put('photos', null, { date: today(), asset: a.id }); toast('Foto guardada'); }
  catch (err) { console.error(err); toast('No se pudo subir la foto. Inténtalo de nuevo.'); }
});
act.phopen = id => { const p = S.get('photos', id); sheet(cap(longDate(p.date)), h`<img src="/_blob/${p.asset}" alt="Foto de evolución del ${shortDate(p.date)}" style="max-width:100%;border-radius:16px;display:block;margin:auto">`, { foot: btn('Eliminar foto', 'phdel', id, 'danger wide') }); };
act.phdel = id => ask('Eliminar foto', 'La foto se borra definitivamente y no se puede deshacer.', 'Eliminar para siempre', async () => { const p = S.get('photos', id); closeSheet(true); try { await (await useAssets()).delete(p.asset); S.del('photos', id); toast('Foto eliminada'); } catch { toast('No se pudo eliminar. Inténtalo con conexión.'); } }, true);
