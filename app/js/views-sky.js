// El tiempo en pantalla: la pastilla de Hoy, la hoja con horas y días, y elegir lugar.
import { h, ico, today, cap, num, longDate, toMin, addDays, Safe } from './util.js';
import * as S from './store.js';
import * as W from './weather.js';
import * as L from './logic.js';
import { act, $, sheet, closeSheet, toast, btn, link } from './ui.js';
import { db, st, lens } from './core.js';

/** Iconos del tiempo a color, dibujados con formas planas como el resto de los paisajes. */
const CL = (x, y, k, c) => `<path class="${c}" transform="translate(${x} ${y}) scale(${k})" d="M13 34a9.500 9.500 0 01-1.200-18.900A13 13 0 0137 17.500a8.400 8.400 0 01-1 16.500z"/>`, SUN = (x, y, r) => `<g class="ws"><circle cx="${x}" cy="${y}" r="${r}"/><path d="${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return `M${(x + c * (r + 3.4)).toFixed(1)} ${(y + s * (r + 3.4)).toFixed(1)}L${(x + c * (r + 7)).toFixed(1)} ${(y + s * (r + 7)).toFixed(1)}`; }).join('')}"/></g>`, MOON = (x, y, k) => `<path class="wm" transform="translate(${x} ${y}) scale(${k})" d="M20 13.500A9 9 0 119.500 3a7.400 7.400 0 0010.500 10.500z"/>`;
const DRAW = {
  claro: d => d ? SUN(24, 24, 9.5) : MOON(6, 6, 1.55), claros: d => (d ? SUN(17.5, 17.5, 7) : MOON(5, 3, 1.05)) + CL(9, 11, .86, 'wc'), nublado: () => CL(14, 3, .7, 'wd') + CL(2, 9, .92, 'wc'), niebla: () => CL(5, 0, .84, 'wc') + '<path class="wf" d="M9 34h30M14 40.500h22"/>',
  llovizna: () => CL(4, 1, .88, 'wc') + '<path class="wr" d="M17 36l-1.500 4M29 36l-1.500 4"/>', lluvia: () => CL(4, 0, .88, 'wd') + '<path class="wr" d="M14.500 34.500l-3 8M24 34.500l-3 8M33.500 34.500l-3 8"/>', nieve: () => CL(4, 0, .88, 'wc') + '<g class="wn"><circle cx="14" cy="36" r="2.300"/><circle cx="24" cy="38.500" r="2.300"/><circle cx="34" cy="36" r="2.300"/><circle cx="19" cy="43.500" r="2"/><circle cx="29" cy="43.500" r="2"/></g>', tormenta: () => CL(4, 0, .88, 'wd') + '<path class="wb" d="M26 27l-8.500 10.500h6L21 46l9.500-11.500h-6.300z"/>'
};
export const wico = (k, day = true) => new Safe(`<svg class="wi" viewBox="0 0 48 48" aria-hidden="true">${(DRAW[k] || DRAW.nublado)(day)}</svg>`);
const deg = v => v == null ? '—' : `${num(v, 0)}°`, wd = d => d === today() ? 'Hoy' : cap(longDate(d).slice(0, 3));
/** Horas con algo en la agenda. */
const busy = () => { const D = db(), ref = today(), A = L.agenda(D, ref, addDays(ref, 1), 'todo').filter(x => x.time && x.type !== 'task'); return (d, hr) => A.some(x => { const a = toMin(x.time), b = x.endTime ? toMin(x.endTime) : a + 60; return x.date === d && a < hr * 60 + 60 && b > hr * 60; }); };
/** Lo que se ve ahora en el paisaje de Hoy. */
export const skyNow = () => { const d = W.read(W.home()); return d && W.sky(W.nowOf(d)); };
export function skyPill() {
  if (!W.offered() || st().wx?.off) return ''; const p = W.home(); if (!p) return h`<button data-a="sky">${wico('claros')}El tiempo</button>`;
  const d = W.read(p), n = W.nowOf(d); if (!n) return h`<button data-a="sky">${wico('nublado')}${W.failed(p) ? 'Sin el tiempo' : 'Leyendo…'}</button>`; const t = W.turn(d);
  return h`<button data-a="sky" class="wxp" aria-label="${deg(n.c)}, ${W.SAY[n.k] || ''} en ${p.name}">${wico(n.k, n.day)}${deg(n.c)}${t && h`<span>${t.start ? `${W.SAY[t.k]} a las ${t.h}` : `Para a las ${t.h}`}</span>`}</button>`;
}
/** Icono y temperaturas de un día, para Agenda. */
export function dayChip(date) { const x = W.home() && W.dayOf(W.read(W.home()), date); return x ? h`<button class="wxd" data-a="sky" aria-label="${W.SAY[x.k]}, máxima ${deg(x.hi)} y mínima ${deg(x.lo)}">${wico(x.k)}<b>${deg(x.hi)}</b>${deg(x.lo)}</button>` : ''; }
const CW = 54, CH = 60;
/** Curva suave que pasa por todos los puntos. */
const curve = P => P.reduce((d, p, i) => { if (!i) return `M${p[0]} ${p[1].toFixed(1)}`; const q = P[i - 1], m = (p[0] + q[0]) / 2; return d + `C${m} ${q[1].toFixed(1)} ${m} ${p[1].toFixed(1)} ${p[0]} ${p[1].toFixed(1)}`; }, '');
const strip = L1 => {
  const V = L1.map(x => x.c), lo = Math.min(...V), r = Math.max(Math.max(...V) - lo, 4), P = L1.map((x, i) => [i * CW + CW / 2, 6 + (1 - (x.c - lo) / r) * (CH - 26)]), w = L1.length * CW, d = curve(P), any = L1.some(x => x.p >= 10), l = P.at(-1);
  return h`<div class="wxh" tabindex="0" role="group" aria-label="Por horas"><div style="width:${w}px">${L1.map((x, i) => h`<div><small>${i ? x.t.slice(11, 13) === '00' ? cap(longDate(x.t.slice(0, 10)).slice(0, 3)) : x.t.slice(11, 13) : 'Ahora'}</small>${wico(x.k, x.day)}${any && h`<em>${x.p >= 10 ? `${num(x.p, 0)}%` : ''}</em>`}<b style="padding-top:${(P[i][1] - 6).toFixed(0)}px">${deg(x.c)}</b></div>`)}<svg viewBox="0 0 ${w} ${CH}" style="width:${w}px;height:${CH}px" aria-hidden="true"><defs><linearGradient id="wxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a02c" stop-opacity=".34"/><stop offset="1" stop-color="#f0a02c" stop-opacity="0"/></linearGradient></defs><path class="ar" d="M-20 ${P[0][1].toFixed(1)}L${d.slice(1)}L${w + 20} ${l[1].toFixed(1)}V${CH}H-20Z"/><path class="ln" d="${d}"/><circle cx="${P[0][0]}" cy="${P[0][1].toFixed(1)}" r="5"/></svg></div></div>`;
};
const week = D => { const lo = Math.min(...D.map(x => x.lo)), r = Math.max(...D.map(x => x.hi)) - lo || 1; return h`<div class="wxw">${D.map(x => h`<div><b>${wd(x.d)}</b>${wico(x.k)}<em>${x.p >= 10 ? `${num(x.p, 0)}%` : ''}</em><span>${deg(x.lo)}</span><i><u style="left:${((x.lo - lo) / r * 100).toFixed(1)}%;right:${(100 - (x.hi - lo) / r * 100).toFixed(1)}%"></u></i><span>${deg(x.hi)}</span></div>`)}</div>`; };
const credit = () => h`<p class="wxc">${link('https://open-meteo.com/', 'Datos de Open-Meteo')}</p>`;
let el = null;
act.sky = () => {
  const p = W.home(); if (!p) return act.skyset(''); const d = W.read(p), n = W.nowOf(d); if (!n) { if (W.failed(p) || navigator.onLine === false) { toast('No se ha podido leer el tiempo'); W.load(p).then(() => document.dispatchEvent(new Event('rerender')), () => { }); } return act.skyset(''); }
  const r = lens() !== 'trabajo' && W.runAt(d, undefined, busy()), t = W.turn(d);
  const D = d.d.filter(x => x.d >= W.hourOf(d).slice(0, 10)).slice(0, 7), T = D[0];
  el = sheet(p.name, h`<div class="wxn"><div><b>${deg(n.c)}</b><strong>${W.SAY[n.k] || ''}</strong><small>${[T && `${deg(T.lo)} a ${deg(T.hi)}`, n.f != null && Math.round(n.f) !== Math.round(n.c) && `sensación ${deg(n.f)}`].filter(Boolean).join(' · ')}</small></div>${wico(n.k, n.day)}${t && h`<p>${t.start ? wico(t.k) : ico('check')}${t.start ? `${W.SAY[t.k]} a las ${t.h}` : `Para a las ${t.h}`}</p>`}</div>
    ${r && h`<div class="wxr ${!r.ok && 'no'}"><span class="ric" data-f="entrenos">${ico('run')}</span><div><small>${r.ok ? `Para correr ${r.today ? 'hoy' : 'mañana'}` : `${r.today ? 'Hoy' : 'Mañana'}, lo menos malo`}</small><b>${r.h}:00</b></div><span>${wico(r.k, r.day)}${deg(r.c)}</span></div>`}
    ${strip(W.next(d, 24))}${week(D)}<div class="wxf">${btn('Cambiar lugar', 'skyset', '', 'sm soft', 'pin')}${link('https://open-meteo.com/', 'Open-Meteo')}</div>`, { sec: 'agenda', cls: `wxs w-${n.k}${n.day ? '' : ' w-noche'}` });
};
let pick = null, found = [];
/** Elegir lugar: el de Hoy o, con el id de un viaje, el de ese viaje. */
act.skyset = trip => {
  const T = trip ? S.get('trips', trip) : null, had = W.home(); if (el) { closeSheet(true); el = null; } found = [];
  pick = p => { if (T) S.patch('trips', trip, { wx: p }); else S.setSettings({ wx: p }); closeSheet(true); W.load(p).then(() => document.dispatchEvent(new Event('rerender')), () => toast('No se ha podido leer el tiempo')); };
  sheet(T ? 'El tiempo allí' : '¿Dónde estás?', h`<form id="wxf" class="qadd"><input id="wxq" aria-label="Ciudad o pueblo" placeholder="Ciudad o pueblo" autocomplete="off" enterkeyhint="search" value="${T?.dest || ''}"><button type="submit" aria-label="Buscar">${ico('search')}</button></form><div id="wxl" aria-live="polite"></div><div class="btns">${T ? T.wx && btn('Quitar', 'skyoff', trip, 'sm soft') : btn(had ? 'Quitar el tiempo' : 'No lo quiero', 'skyoff', '', 'sm soft')}</div>${credit()}`, { sec: 'agenda', focus: '#wxq' });
};
act.skygo = i => pick?.(found[+i]);
act.skyoff = trip => { const T = trip && S.get('trips', trip), old = T ? T.wx : st().wx || null; if (T) S.patch('trips', trip, { wx: null }); else { S.setSettings({ wx: { off: true } }); W.forget(); } closeSheet(true); toast(T ? 'Quitado' : 'Puedes ponerlo en Ajustes', 'Deshacer', () => T ? S.patch('trips', trip, { wx: old }) : S.setSettings({ wx: old })); };
document.addEventListener('submit', async e => {
  if (e.target.id !== 'wxf') return; e.preventDefault(); const q = $('#wxq').value.trim(), l = $('#wxl'); if (q.length < 2) return $('#wxq').focus(); $('#wxq').blur(); l.innerHTML = String(h`<p class="mute">Buscando…</p>`);
  try { found = await W.find(q); } catch { found = null; } if (!l.isConnected) return;
  l.innerHTML = String(!found ? h`<p class="mute">Sin conexión. Prueba otra vez.</p>` : !found.length ? h`<p class="mute">No hay ningún lugar con ese nombre.</p>` : h`<div class="rows" style="margin-top:10px">${found.map((x, i) => h`<button class="row" data-a="skygo" data-x="${i}"><span class="ric">${ico('pin')}</span><span class="rt"><b>${x.name}</b><small>${x.more}</small></span></button>`)}</div>`);
  found ||= [];
});
/** El tiempo de los días del viaje que ya se pueden prever. */
export function tripSky(t, ref) {
  if (!W.offered() || !t.from || (t.to || t.from) < ref || t.from > addDays(ref, 9)) return ''; if (t.wx?.lat == null) return t.dest || t.title ? h`<button class="wxt ask" data-a="skyset" data-x="${t.id}">${wico('claros')}<b>El tiempo allí</b>${ico('next')}</button>` : '';
  const d = W.read(t.wx), D = d?.d.filter(x => x.d >= t.from && x.d <= (t.to || t.from) && x.d >= ref); return D?.length ? h`<button class="wxt" data-a="skyset" data-x="${t.id}" aria-label="El tiempo en ${t.wx.name}">${D.slice(0, 7).map(x => h`<span><small>${wd(x.d)}</small>${wico(x.k)}<b>${deg(x.hi)}</b><small>${deg(x.lo)}</small></span>`)}</button>` : '';
}
