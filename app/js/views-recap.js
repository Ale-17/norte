// «Tu año» y «Tu mes»: el repaso a pantalla completa y su tarjeta para compartir.
import { h, ico, today, num, eur, cap, plural, monthName, shortDate, longDate, DAYS, DAY1, Safe } from './util.js';
import * as S from './store.js';
import * as WL from './wlive.js';
import * as M from './money.js';
import * as R from './recap.js';
import { WKIND } from './schema.js';
import { land } from './land.js';
import { logoOr, kindIco } from './brand.js';
import { act, $, $$, sheet, closeSheet, toast } from './ui.js';
import { db, st, lens } from './core.js';

let N = null;   // { k, r, i, el, pick }
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const nameOf = k => R.isYear(k) ? k : cap(monthName(k + '-01').split(' ')[0]);
const day = d => shortDate(d).replace(/ \d{4}$/, ''), kg = v => v >= 10000 ? [v / 1000, 1, ' t'] : [v, 0, ' kg'];
/** La cifra grande: [valor, decimales, unidad, frase]. */
const FACT = {
  sport: x => [x.n, 0, '', x.n === 1 ? 'entreno' : 'entrenos'], km: x => [x.n, 0, ' km', 'corriendo'], kg: x => [...kg(x.n), 'levantados'], sleep: x => [x.n, 1, ' h', 'de sueño por noche'],
  money: x => [x.n, 0, ' €', 'gastados'], shops: x => [x.n, 0, '', `veces en ${x.list[0].t}`], food: x => [x.n, 0, '', 'comidas apuntadas'], best: x => [x.n, 0, '', 'tu mejor nota'],
  tasks: x => [x.n, 0, '', 'tareas hechas'], goals: x => [x.n, 0, '', x.goals ? x.n === 1 ? 'conseguida' : 'conseguidas' : x.n === 1 ? 'logro' : 'logros'], lived: x => [x.n, 0, '', x.trips === x.n ? x.n === 1 ? 'viaje' : 'viajes' : x.n === 1 ? 'plan vivido' : 'planes vividos']
};
const ICON = { sport: 'gym', km: 'run', kg: 'up', sleep: 'moon', money: 'money', shops: 'cart', food: 'food', best: 'star', tasks: 'check', goals: 'target', lived: 'plane' };
const cols = (x, lab = d => R.isYear(N.k) ? monthName(d)[0].toUpperCase() : `${+d.slice(8)}`) => { if (x.filter(b => b.v).length < 2) return ''; const m = Math.max(...x.map(b => b.v), .01); return h`<div class="stb" aria-hidden="true">${x.map((b, i) => h`<span class="${b.v === m && 'mx'}"><i style="height:${b.v ? Math.max(5, b.v / m * 100).toFixed(1) : 0}%;--i:${i}"></i>${lab(b.d, i)}</span>`)}</div>`; };
const list = l => h`<ul class="stl">${l.map(([i, t, r], n) => h`<li style="--i:${n}">${typeof i === 'string' ? h`<span class="ric">${ico(i)}</span>` : i}<b>${t}</b>${r && h`<span>${r}</span>`}</li>`)}</ul>`;
const pills = l => h`<div class="stp">${l.filter(Boolean).map(t => h`<span>${t}</span>`)}</div>`;
const EXTRA = {
  sport: x => h`${x.min >= 60 && pills([`${num(x.min / 60, 0)} horas`, ...x.kinds.map(([k, n]) => `${n} de ${(WKIND[k] || 'Otro').toLowerCase()}`)])}${cols(x.bars)}`,
  km: x => h`${pills([plural(x.runs, 'salida', 'salidas'), `La más larga, ${num(x.best.km)} km`, day(x.best.d)])}${cols(x.bars)}`,
  kg: x => x.fav && list([['gym', x.fav.t, `${x.fav.n} días`]]),
  sleep: x => h`${pills([plural(x.nights, 'noche', 'noches'), `Mejor, ${num(x.best.h)} h el ${day(x.best.d)}`, x.green > 0 && `${plural(x.green, 'día', 'días')} en verde`])}${cols(x.bars)}`,
  money: x => list(x.cats.map(([c, v]) => [h`<span class="ric" style="--tc:${M.hue(c)}">${ico(M.CAT_ICO[c] || 'dots')}</span>`, c, eur(v, false)])),
  shops: x => list(x.list.map(s => [logoOr(s.t, kindIco(s.t, s.cat), 'sm', M.hue(s.cat)), s.t, `${s.n} ${s.n === 1 ? 'vez' : 'veces'}`])),
  food: x => h`${pills([`${plural(x.days, 'día', 'días')}`])}${x.fav && list([['food', x.fav.t, `${x.fav.n} veces`]])}`,
  best: x => pills([cap(longDate(x.d)), plural(x.closed, 'día cerrado', 'días cerrados')]),
  tasks: x => h`${pills([`Tu día fuerte, el ${DAYS[x.best]}`])}${cols(x.week.map((v, i) => ({ v, d: i })), i => DAY1[i])}`,
  goals: x => list(x.list), lived: x => list(x.list)
};
const show = ([v, d, u]) => h`<b class="stn" data-n="${v}" data-d="${d}"><i>${num(v, d)}</i>${u && h`<s>${u}</s>`}</b>`;
const pages = () => ['open', ...N.r.slides, 'end'];
const picks = () => N.r.slides.filter(x => N.pick.has(x.k)).slice(0, 6);

function page(p) {
  if (p === 'open') return [R.isYear(N.k) ? 'semana' : 'agenda', h`<small class="stk">Tu ${R.isYear(N.k) ? 'año' : 'mes'}</small><b class="stn yr">${nameOf(N.k)}</b><p class="stu">${N.busy ? 'Reuniendo tus datos' : N.r.days > 0 && plural(N.r.days, 'día con algo apuntado', 'días con algo apuntado')}</p>${N.miss && pills(['Faltan meses de WHOOP'])}`];
  if (p === 'end') return [R.isYear(N.k) ? 'semana' : 'agenda', h`<small class="stk">${R.isYear(N.k) ? 'Mi ' + N.k : 'Mi ' + nameOf(N.k).toLowerCase()}</small><div class="stc" role="group" aria-label="Qué sale en la imagen">${N.r.slides.map((x, i) => { const [v, d, u, t] = FACT[x.k](x); return h`<button data-a="stpick" data-x="${x.k}" data-f="${x.sec}" aria-pressed="${N.pick.has(x.k)}" style="--i:${i}"><span>${ico(ICON[x.k])}<i class="ok">${ico('check')}</i></span><b>${num(v, d)}<s>${u}</s></b><small>${t}</small></button>`; })}</div><div class="btns"><button class="btn wide stgo" data-a="stshare" ${!picks().length && new Safe('disabled')}>${ico('up')}Compartir imagen</button></div>`];
  return [p.sec, h`<span class="sti">${ico(ICON[p.k])}</span>${show(FACT[p.k](p))}<p class="stu">${FACT[p.k](p)[3]}</p>${EXTRA[p.k](p)}`];
}
function draw(dir = 1) {
  const L = pages(), p = L[N.i], [sec, body] = page(p), box = $('.stv', N.el), end = p === 'end';
  box.dataset.f = sec; box.classList.toggle('last', end); box.classList.toggle('bk', dir < 0); box.classList.toggle('wait', !!N.busy);
  box.innerHTML = String(h`<div class="stbg">${land(sec)}</div><div class="stt" aria-hidden="true">${L.map((_, i) => h`<i class="${i < N.i ? 'dn' : i === N.i ? 'on' : ''}"><u></u></i>`)}</div><button class="ib stx" data-a="close" aria-label="Cerrar">${ico('x')}</button>
    <button class="stz a" data-a="stgo" data-x="-1" aria-label="Anterior"></button>${!end && h`<button class="stz b" data-a="stgo" data-x="1" aria-label="Siguiente"></button>`}<div class="stm" aria-live="polite">${body}</div>`);
  $('.stt .on u', box)?.addEventListener('animationend', () => { if (N && !N.busy && pages()[N.i] !== 'end') act.stgo(1); });
  const n = $('.stn[data-n]', box); if (n && !still()) roll(n);
}
function roll(el) {
  const v = +el.dataset.n, d = +el.dataset.d, t0 = performance.now(), i = $('i', el);
  const f = t => { if (!i.isConnected) return; const k = Math.min(1, (t - t0) / 1100), e = 1 - (1 - k) ** 4; i.textContent = num(k === 1 ? v : v * e, d); if (k < 1) requestAnimationFrame(f); };
  i.textContent = num(0, d); requestAnimationFrame(f);
}
act.stgo = x => { if (!N?.el?.classList.contains('on') || N.busy || N.held) { if (N) N.held = 0; return; } const i = Math.min(pages().length - 1, Math.max(0, N.i + +x)); if (i === N.i) return; N.i = i; draw(+x); };
act.stpick = k => { N.pick.has(k) ? N.pick.delete(k) : N.pick.size < 6 ? N.pick.add(k) : toast('Caben seis'); $$('[data-a=stpick]', N.el).forEach(b => b.setAttribute('aria-pressed', N.pick.has(b.dataset.x))); $('.stgo', N.el).disabled = !N.pick.size; };
const calc = () => { N.r = R.recap(db(), N.k, today(), lens()); N.pick = new Set(N.r.slides.filter(x => !x.priv).slice(0, 6).map(x => x.k)); };

/** Abre el repaso de un año («2026») o de un mes («2026-12»). */
act.story = async k => {
  if (!R.isKey(k)) return; const me = N = { k, i: 0, r: null, busy: false }; calc();
  const seen = st().recaps || []; if (!seen.includes(k)) S.setSettings({ recaps: [...seen, k].slice(-24) });
  const far = S.own && WL.on() && lens() !== 'trabajo'; N.busy = far;
  N.el = sheet(`Tu ${R.isYear(k) ? 'año' : 'mes'}`, h`<div class="stv"></div>`, { cls: 'story', sec: '', onClose: () => { if (N === me) N = null; } });
  const v = $('.stv', N.el); let t = 0;
  v.onpointerdown = () => { t = Date.now(); v.classList.add('hold'); }; v.onpointerup = v.onpointercancel = v.onpointerleave = e => { if (v.classList.contains('hold') && e.type === 'pointerup' && Date.now() - t > 350 && e.target.closest('.stz') && N) { N.held = 1; setTimeout(() => { if (N) N.held = 0; }, 60); } v.classList.remove('hold'); };
  draw();
  if (far) {
    try { const [a, b] = R.span(k), ref = today(), read = async () => { if (WL.state.status !== 'ok') await WL.refresh(); await WL.history([[a, b < ref ? b : ref]], ref); }; await Promise.race([read(), new Promise((_, no) => setTimeout(() => no({ code: 'lento' }), 25000))]); } catch (e) { me.miss = true; if (!e?.code) console.error('Repaso', e); }
    if (N !== me) return; N.busy = false; calc(); draw();
  }
};
document.addEventListener('keydown', e => { if (N && ['ArrowRight', 'ArrowLeft'].includes(e.key)) act.stgo(e.key === 'ArrowRight' ? 1 : -1); });

/* ---------- Imagen ---------- */
const PROP = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'fill-opacity', 'stroke-opacity'];
/** El dibujo con sus colores ya resueltos, para poder pintarlo en un lienzo. */
function frozen(svg, w, hh) {
  const c = svg.cloneNode(true), A = [svg, ...svg.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')];
  A.forEach((e, i) => { const s = getComputedStyle(e); B[i].setAttribute('style', PROP.map(p => `${p}:${s.getPropertyValue(p)}`).join(';')); });
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', w); c.setAttribute('height', hh);
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se ha podido dibujar')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); });
}
export async function poster() {
  const W = 1080, H = 1920, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), box = $('.stv', N.el), cs = e => { const s = getComputedStyle(e); return k => s.getPropertyValue(k).trim(); }, v = cs(box), disp = v('--disp') || 'sans-serif';
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, v('--s1')); g.addColorStop(.8, v('--s2')); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.drawImage(await frozen($('.stbg .land', box), W, 640), 0, H - 640, W, 640);
  const font = (w, s) => { x.font = `${w} ${s}px ${disp}`; }, fit = (t, w, s, max) => { do font(w, s); while (x.measureText(t).width > max && (s -= 4) > 20); };
  x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; font(650, 58); x.globalAlpha = .85; x.fillText(R.isYear(N.k) ? 'Mi año' : 'Mi mes', 80, 220); x.globalAlpha = 1; fit(nameOf(N.k), 850, 230, W - 160); x.fillText(nameOf(N.k), 72, 420);
  const L = picks(), one = L.length <= 2, cw = one ? W - 160 : (W - 190) / 2, ch = 268;
  for (const [i, p] of L.entries()) {
    const last = !one && L.length % 2 && i === L.length - 1, X = 80 + (one ? 0 : i % 2 * (cw + 30)), Y = 510 + (one ? i : Math.floor(i / 2)) * (ch + 30), w = last ? W - 160 : cw, el = $(`[data-a=stpick][data-x=${p.k}]`, N.el), q = cs(el), [n, d, u, t] = FACT[p.k](p);
    const gg = x.createLinearGradient(X, Y, X, Y + ch); gg.addColorStop(0, q('--s1')); gg.addColorStop(1, q('--s2')); x.fillStyle = gg; x.beginPath(); x.roundRect(X, Y, w, ch, 52); x.fill(); x.strokeStyle = '#ffffff33'; x.lineWidth = 2; x.stroke();
    x.fillStyle = q('--on') || '#fff'; fit(num(n, d) + u, 850, 116, w - 80); x.fillText(num(n, d) + u, X + 40, Y + 152); fit(t, 600, 40, w - 80); x.globalAlpha = .9; x.fillText(t, X + 42, Y + 214); x.globalAlpha = 1;
  }
  x.fillStyle = '#fff'; font(800, 58); x.textAlign = 'right'; x.fillText('Norte', W - 80, 220);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
act.stshare = async () => {
  if (!N?.pick.size) return; const name = `norte-${N.k}.png`; let b; try { b = await poster(); } catch (e) { console.error('Imagen', e); return toast('No se ha podido crear la imagen'); }
  const f = new File([b], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e?.name === 'AbortError') return; }
  const u = URL.createObjectURL(b), a = Object.assign(document.createElement('a'), { href: u, download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Imagen descargada');
};

/* ---------- Entradas ---------- */
export const storyCard = (k, sub, x) => h`<div class="stcard" data-f="${R.isYear(k) ? 'semana' : 'agenda'}">${land(R.isYear(k) ? 'semana' : 'agenda')}<button data-a="story" data-x="${k}"><small>${sub}</small><b>${nameOf(k)}</b><span class="stplay">${ico('play')}Ver</span></button>${x && h`<button class="ib" data-a="stlater" data-x="${k}" aria-label="Quitar de Hoy">${ico('x')}</button>`}</div>`;
export function storyDue(D, ref) { const k = R.due(ref, st().recaps); return k && R.worth(R.recap(D, k, ref, lens())) ? storyCard(k, R.isYear(k) ? 'Tu año' : 'Tu mes', 1) : ''; }
act.stlater = k => { S.setSettings({ recaps: [...(st().recaps || []), k].slice(-24) }); toast('Lo tienes en Revisiones'); };
