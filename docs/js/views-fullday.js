// Todo lo comido en el día, en un mensaje. Lo calcula la IA del servidor propio; sin ella, las tablas del móvil.
import { h, ico, num, cap, today, addDays, relDate, longDate, stamp, readNum, sum, plural } from './util.js';
import * as S from './store.js';
import * as F from './food.js';
import * as WL from './wlive.js';
import { act, $, $$, sheet, closeSheet, toast, btn, tag } from './ui.js';
import { save, st } from './core.js';
import { plate, dayQ, stars } from './views-food.js';

const WHY = { sin_ia: 'Tu servidor aún no tiene la IA.', limite_ia: 'La IA ha llegado a su límite de hoy.', clave: 'La clave del servidor no coincide.', ia: 'La IA no ha podido leerlo.', servidor: 'Tu servidor no responde.', origen: 'Tu servidor no acepta esta web.' }, ICO = { desayuno: 'sun', comida: 'food', snack: 'heart', cena: 'moon' };
export const ready = () => S.own && !!WL.address(WL.conf().url) && !!WL.conf().key;
async function ask(texto, signal) {
  const { url, key } = WL.conf(); let r; try { r = await fetch(url + '/comida', { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body: JSON.stringify({ texto }), cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]) }); } catch (e) { throw { code: signal.aborted ? 'fuera' : 'servidor' }; }
  const o = await r.json().catch(() => null); if (!r.ok) throw { code: o?.error || 'servidor' }; const list = F.readDay(o); if (!list.length) throw { code: 'ia' }; return { list, doubt: String(o.dudas || '').slice(0, 200) };
}

let W = null;
act.fullday = (d, text) => {
  const day = /^\d{4}-\d\d-\d\d$/.test(d || '') ? d : today(); W = { day, text: typeof text === 'string' ? text : '', list: null, src: '', note: '', swap: false, stop: null };
  const me = W; me.el = sheet(day === today() ? '¿Qué has comido hoy?' : cap(relDate(day)), h`<div id="fd" aria-live="polite"></div>`, { foot: h`<div id="fdf" class="fdf"></div>`, onClose: () => { me.stop?.abort(); if (me.text.trim() && !me.done) toast('Día sin guardar', 'Recuperar', () => act.fullday(day, me.text)); if (W === me) W = null; } });
  write();
};
const paint = (x, f) => { const a = $('#fd'), b = $('#fdf'); if (a) a.innerHTML = String(x); if (b) b.innerHTML = String(f || ''); };
function write() {
  paint(h`<div class="capt fdw"><textarea id="fdt" rows="6" maxlength="2000" placeholder="Café con leche y tostada con tomate. Lentejas y una manzana a mediodía. Para cenar, tortilla y ensalada." aria-label="Todo lo que has comido"></textarea></div>`, btn('Calcular', 'fdgo', '', 'hot wide', 'spark'));
  const t = $('#fdt'); t.value = W.text; t.oninput = () => { W.text = t.value; }; t.focus();
}
act.fdgo = () => {
  if (!W || W.text.trim().length < 3) return $('#fdt')?.focus(); const ai = st().foodAi;
  if (ready() && ai == null) return paint(h`<div class="askai"><span class="orbit">${ico('spark')}</span><h2>Calcular con IA</h2><p>El mensaje va a la IA de tu Cloudflare. No se guarda allí.</p></div>`, h`${btn('Solo en el móvil', 'fdai', '0', 'ghost')}${btn('Usar IA', 'fdai', '1', 'hot wide')}`);
  run(ready() && ai);
};
act.fdai = v => { S.setSettings({ foodAi: v === '1' }); if (W) run(v === '1'); };
async function run(ai) {
  const me = W; if (!me) return; me.note = ''; me.doubt = '';
  if (ai) {
    me.stop = new AbortController(); paint(h`<div class="askai busy"><span class="orbit">${ico('food')}</span><h2>Calculando tu día</h2><p>${me.text.trim().slice(0, 140)}</p></div>`, btn('Cancelar', 'fdback', '', 'ghost'));
    try { const r = await ask(me.text.trim(), me.stop.signal); if (W !== me) return; Object.assign(me, { list: r.list, doubt: r.doubt, src: 'ia' }); return result(); }
    catch (e) { if (W !== me || e?.code === 'fuera') return; if (!e?.code) console.error('Comida', e); me.note = (WHY[e?.code] || WHY.ia) + ' Calculado en el móvil.'; }
  }
  me.list = F.splitDay(me.text, F.typeAt(stamp().min)); me.src = 'estimado'; if (!me.list.length) { write(); return toast('No he reconocido ninguna comida'); } result();
}
act.fdback = () => { W.stop?.abort(); W.list = null; write(); };
const before = () => S.all('meals').filter(m => m.date === W.day), doc = m => ({ ...m, ...F.total(m.items) });
const top = () => { const L = W.list.map(doc), base = W.swap ? [] : before(), T = F.day([...base, ...L].map(m => ({ ...m, date: W.day })), W.day); return h`<div class="fdtop">${plate(T, { kcalGoal: st().kcalGoal })}<div class="mm">${[['Proteína', T.prot], ['Hidratos', T.carb], ['Grasa', T.fat]].map(([n, v], i) => h`<div class="m${i}"><small>${n}</small><b>${num(v || 0, 0)} g</b></div>`)}</div></div>${dayQ([...base, ...L])}`; };
function result() {
  const B = before(), un = W.list.flatMap(m => m.unknown);
  paint(h`<div id="fdh">${top()}</div>${B.length > 0 && h`<div class="seg" role="radiogroup" aria-label="Lo ya anotado" style="margin-top:12px">${[['', `Sumar a lo anotado (${B.length})`], ['1', 'Sustituirlo']].map(([k, n]) => h`<button data-a="fdswap" data-x="${k}" role="radio" aria-checked="${!!k === W.swap}">${n}</button>`)}</div>`}
    ${W.note && h`<p class="mute" style="margin-top:12px">${W.note}</p>`}${un.length > 0 && h`<p class="mute" style="margin-top:12px">Sin contar: ${un.join(', ')}</p>`}${W.doubt && h`<p class="mute" style="margin-top:12px">${W.doubt}</p>`}
    <div class="fdl">${W.list.map((m, i) => { const q = F.quality(m.tags, m.type); return h`<details class="fdm"><summary><span class="ric">${ico(ICO[m.type])}</span><span><small>${F.MTYPE[m.type]}</small><b>${m.title}</b>${q && h`<em>${stars(q)}${q.label}</em>`}</span><strong id="fdk-${i}">${m.items.length ? num(F.total(m.items).kcal, 0) : '—'}</strong></summary>
      <div class="gr">${m.items.map((x, j) => h`<label><span>${cap(x.n)}${x.guess && h`<small>ración media</small>`}</span><span class="g"><input inputmode="numeric" value="${x.g}" data-fdg="${i}|${j}" aria-label="Gramos de ${x.n}">g</span><b id="fdg-${i}-${j}">${num(x.kcal, 0)}</b></label>`)}</div>
      <div class="btns">${Object.entries(F.MTYPE).filter(([k]) => k !== m.type).map(([k, n]) => btn(n, 'fdtype', i + '|' + k, 'sm ghost'))}<button class="ib" data-a="fddel" data-x="${i}" aria-label="Quitar">${ico('trash')}</button></div></details>`; })}</div><p style="margin-top:12px">${tag('est')}</p>`, h`${btn('Cambiar texto', 'fdback', '', 'ghost')}${btn('Guardar', 'fdsave', '', 'hot wide')}`);
}
act.fdswap = k => { W.swap = !!k; result(); }; act.fddel = i => { W.list.splice(+i, 1); W.list.length ? result() : act.fdback(); }; act.fdtype = x => { const [i, k] = x.split('|'); W.list[i].type = k; result(); };
document.addEventListener('input', e => { const x = e.target.dataset?.fdg; if (!x || !W?.list) return; const [i, j] = x.split('|'), g = readNum(e.target.value), it = W.list[i].items; if (!(g >= 1 && g <= 5000)) return; it[j] = F.scale(it[j], g); $(`#fdg-${i}-${j}`).textContent = num(it[j].kcal, 0); $('#fdk-' + i).textContent = num(F.total(it).kcal, 0); $('#fdh').innerHTML = String(top()); });
act.fdsave = () => {
  const me = W, old = me.swap ? before() : [], out = me.list.map(m => save('meal', null, { title: m.title.slice(0, 300), type: m.type, date: me.day, time: '', tags: m.tags, src: me.src, items: m.items.map(({ n, g, kcal, p, c, f }) => ({ n, g, kcal, p, c, f })), ...(m.items.length ? F.total(m.items) : { kcal: null, prot: null, carb: null, fat: null }) }, true)); old.forEach(m => S.del('meals', m.id)); me.done = true; closeSheet(true);
  toast(`${plural(out.length, 'comida', 'comidas')}, ${num(sum(out, m => m.kcal || 0), 0)} kcal aprox.`, 'Deshacer', () => { out.forEach(m => S.del('meals', m.id)); old.forEach(m => S.put('meals', m.id, m)); });
};
