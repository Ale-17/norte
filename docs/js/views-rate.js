// Poner la nota contestando: una pregunta por pantalla, solo lo que falta, y la nota al final.
import { h, ico, stamp, today, longDate, cap } from './util.js';
import * as S from './store.js';
import * as Q from './score.js';
import { act, $, sheet, closeSheet } from './ui.js';
import { db, st } from './core.js';
import { land } from './land.js';
import { DIM, rings, pills3, paint, keep, versusUsual } from './views-balance.js';

const ASK = { c1: '¿Comida equilibrada?', c2: '¿Cuánta variedad?', c3: '¿Comida suficiente para el día?', c4: '¿Qué tal la comida en conjunto?', t1: '¿Cuánto de lo que tocaba?', t2: '¿Qué tal salió?', t3: '¿Esfuerzo adecuado?', s1: '¿Sueño suficiente?', s2: '¿Qué tal el sueño?', s3: '¿A las horas de siempre?', s4: '¿Qué tal al despertar?', rest: '¿Y el entreno?' };
const SAY = { s1: ['Nada', 'Poco', 'Casi', 'Suficiente'] }, still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
let R = null;
const X = () => Q.score(db(), st(), R.d, stamp(), { ...R.rec, id: R.d, closed: 0 });
const mine = q => q.id === 'rest' ? R.rec.rest || null : (q.w ? R.rec.w[q.w] : R.rec.f)?.[q.id] ?? null;

/** Entrada única: con la nota ya puesta se abre la hoja completa; si falta algo, se pregunta. */
act.dianota = d => {
  const old = S.get('scores', d), x = Q.score(db(), st(), d, stamp()); if (x.closed && !x.newer) return act.diaset(d);
  R = { d, old, i: 0, rec: { f: { ...(old?.f || {}) }, w: structuredClone(old?.w || {}), rest: old?.rest || '', why: old?.why || '' } }; R.L = Q.asks(X());
  R.el = sheet(d === today() ? 'Tu nota de hoy' : cap(longDate(d)), h`<div class="rtq">${land('dia')}<div class="rtr">${rings(X(), 'lg')}<span class="rti"></span></div><div class="rtb" aria-live="polite"></div></div>`, { cls: 'full rating', sec: 'dia', onClose: draft }); draw();
};
/** Al salir a medias, lo contestado se queda guardado y el día sigue pendiente. */
function draft() { const { d, old, rec, L } = R; clearTimeout(R.t); cancelAnimationFrame(R.raf); if (!old?.closed && L.some(q => mine(q) != null)) S.put('scores', d, { ...Q.seal(X(), rec, 0), closed: 0 }); }
function draw() {
  const { el, L, i } = R, x = X(), q = L[i], box = $('.rtb', el), svg = $('.rings', el); paint(svg, x); clearTimeout(R.t); cancelAnimationFrame(R.raf); box.classList.remove('go'); void box.offsetWidth; box.classList.add('go');
  $('.rtr', el).dataset.on = q ? q.k : ''; svg.classList.toggle('soft', !q && x.ready == null); $('.rti', el).innerHTML = q ? String(ico(DIM.find(k => k[0] === q.k)[2])) : ''; if (!q) return end(x, box, svg); $('text', svg).textContent = '';
  const v = mine(q), w = q.w && x.t.list.find(y => y.w.id === q.w)?.w.title, W = SAY[q.id] || Q.FACT[q.k].find(f => f[0] === q.id)?.[3];
  const opt = q.id === 'rest' ? [['adapt', 'Tocaba descansar', 'moon'], ['no', 'No entrené', 'x']] : W.map((n, j) => [Q.LEVEL[j], n]);
  box.innerHTML = String(h`<h3>${ASK[q.id]}</h3>${(w || q.id === 'rest' && x.t.skip.length > 0) && h`<p>${w || x.t.skip.map(s => s.title).join(', ')}</p>`}<div class="rto d-${q.k}" role="radiogroup" aria-label="${ASK[q.id]}">${opt.map(([k, n, ic], j) => h`<button role="radio" aria-checked="${v === k}" data-a="rtset" data-x="${k}">${ic ? ico(ic) : h`<i class="lvb" aria-hidden="true">${[0, 1, 2].map(m => h`<u class="${m < j && 'on'}"></u>`)}</i>`}<b>${n}</b></button>`)}${q.id === 'rest' && !x.t.n && h`<button data-a="rtwork" class="wd">${ico('gym')}<b>Sí, lo anoto</b></button>`}</div>
    <div class="rtn">${i > 0 ? h`<button class="ib" data-a="rtgo" data-x="-1" aria-label="Pregunta anterior">${ico('back')}</button>` : h`<span class="ib"></span>`}<span class="rtd" role="img" aria-label="${i + 1} de ${L.length}">${L.map((y, j) => h`<i class="${j === i ? 'on' : mine(y) != null && 'ok'} d-${y.k}"></i>`)}</span><button class="rts" data-a="rtgo" data-x="1">${v != null ? 'Seguir' : 'Saltar'}</button></div>`);
}
act.rtset = k => {
  const q = R.L[R.i], v = q.id === 'rest' ? k : +k; if (q.id === 'rest') R.rec.rest = v; else (q.w ? R.rec.w[q.w] ||= {} : R.rec.f)[q.id] = v; navigator.vibrate?.(10);
  for (const b of R.el.querySelectorAll('.rto button')) b.setAttribute('aria-checked', b.dataset.x === String(k)); paint($('.rings', R.el), X()); clearTimeout(R.t); const at = R.i; R.t = setTimeout(() => { if (R.i === at && R.el.isConnected) act.rtgo(1); }, still() ? 0 : 420);
};
act.rtgo = n => { R.i = Math.max(0, Math.min(R.L.length, R.i + +n)); draw(); };
act.rtback = () => { R.i = Math.max(0, R.L.findIndex(q => mine(q) == null)); draw(); };
act.rtwork = () => { const d = R.d; draft(); closeSheet(true); act.diawork(d); };
act.rtall = () => { const d = R.d; draft(); closeSheet(true); act.diaset(d); };
act.rtsave = () => { const { d, old, rec } = R; keep(d, old, rec, X()); };
/** El final: la nota sube de cero a su sitio. Si falta algo, se dice y no se inventa. */
function end(x, box, svg) {
  const t = $('text', svg), v = Q.show(x.ready), left = R.L.filter(q => mine(q) == null).length, D = db(), b = Q.band(x.ready), run = Q.streak([...D.scores.filter(s => s.id !== R.d), { id: R.d, closed: 1 }], R.d); t.setAttribute('class', '');
  if (v == null) { t.textContent = ''; $('.rti', R.el).innerHTML = String(h`<b>${left || '–'}</b>`); box.innerHTML = String(h`<h3>${left === 1 ? 'Falta una respuesta' : left ? `Faltan ${left} respuestas` : 'Falta algo por anotar'}</h3>${pills3(x, 'rtall')}<div class="rte">${left > 0 && h`<button class="btn inv" data-a="rtback">Contestar</button>`}<button class="btn gh" data-a="rtsave">Guardar así</button></div>`); return; }
  const u = versusUsual(D, R.d, x.ready); box.innerHTML = String(h`<h3 class="big">${Q.WORD[b]}</h3><p>${[u, run > 2 && `${run} días seguidos`].filter(Boolean).join(', ')}</p>${pills3(x, 'rtall')}<div class="rte"><button class="btn inv" data-a="rtsave">${ico('check')}Guardar un ${v}</button></div>`);
  if (still()) { t.textContent = v; return; }
  if (['top', 'alto'].includes(b)) $('.rti', R.el).innerHTML = String(h`<span class="burst">${Array.from({ length: 22 }, (_, i) => h`<i class="d-${'cts'[i % 3]}" style="--a:${Math.round(i * 360 / 22)}deg;--r:${118 + i * 37 % 58}px;--z:${6 + i % 4 * 2}px"></i>`)}</span>`);
  const t0 = performance.now(), T = 1000, f = n => { const p = Math.min(1, (n - t0) / T); t.textContent = Math.round(v * (1 - (1 - p) ** 3)); if (p < 1) R.raf = requestAnimationFrame(f); else if (b !== 'bajo') navigator.vibrate?.(18); }; t.textContent = 0; R.raf = requestAnimationFrame(f);
}
