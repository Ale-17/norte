// El tiempo en pantalla: la pastilla de Hoy, la hoja con horas y días, y elegir lugar.
import { h, ico, today, cap, num, longDate, toMin, addDays } from './util.js';
import * as S from './store.js';
import * as W from './weather.js';
import * as L from './logic.js';
import { act, $, sheet, closeSheet, toast, btn, link } from './ui.js';
import { db, st, lens } from './core.js';

const deg = v => v == null ? '—' : `${num(v, 0)}°`, wd = d => d === today() ? 'Hoy' : cap(longDate(d).slice(0, 3));
/** Horas con algo en la agenda. */
const busy = () => { const D = db(), ref = today(), A = L.agenda(D, ref, addDays(ref, 1), 'todo').filter(x => x.time && x.type !== 'task'); return (d, hr) => A.some(x => { const a = toMin(x.time), b = x.endTime ? toMin(x.endTime) : a + 60; return x.date === d && a < hr * 60 + 60 && b > hr * 60; }); };
/** Lo que se ve ahora en el paisaje de Hoy. */
export const skyNow = () => { const d = W.read(W.home()); return d && W.sky(W.nowOf(d)); };
export function skyPill() {
  if (!W.offered() || st().wx?.off) return ''; const p = W.home(); if (!p) return h`<button data-a="sky">${ico('suncl')}El tiempo</button>`;
  const d = W.read(p), n = W.nowOf(d); if (!n) return h`<button data-a="sky">${ico('cloud')}${W.failed(p) ? 'Sin el tiempo' : 'Leyendo…'}</button>`; const t = W.turn(d);
  return h`<button data-a="sky" class="wxp" aria-label="${deg(n.c)}, ${W.SAY[n.k] || ''} en ${p.name}">${ico(W.icon(n.k, n.day))}${deg(n.c)}${t && h`<span>${t.start ? `${W.SAY[t.k]} a las ${t.h}` : `Para a las ${t.h}`}</span>`}</button>`;
}
/** Icono y temperaturas de un día, para Agenda. */
export function dayChip(date) { const x = W.home() && W.dayOf(W.read(W.home()), date); return x ? h`<button class="wxd" data-a="sky" aria-label="${W.SAY[x.k]}, máxima ${deg(x.hi)} y mínima ${deg(x.lo)}">${ico(W.icon(x.k))}<b>${deg(x.hi)}</b>${deg(x.lo)}</button>` : ''; }
const strip = L1 => { const V = L1.map(x => x.c), lo = Math.min(...V), r = Math.max(...V) - lo || 1; return h`<div class="wxh" tabindex="0" role="group" aria-label="Por horas">${L1.map((x, i) => h`<div class="${W.wet(x.k) && 'wet'}"><small>${i ? x.t.slice(11, 13) : 'Ahora'}</small>${ico(W.icon(x.k, x.day))}<i style="--y:${((x.c - lo) / r * 100).toFixed(0)}"><b>${deg(x.c)}</b><u></u></i><em>${x.p >= 10 ? `${num(x.p, 0)} %` : ''}</em></div>`)}</div>`; };
const week = D => { const lo = Math.min(...D.map(x => x.lo)), r = Math.max(...D.map(x => x.hi)) - lo || 1; return h`<div class="wxw">${D.map(x => h`<div><b>${wd(x.d)}</b>${ico(W.icon(x.k))}<em>${x.p >= 10 ? `${num(x.p, 0)} %` : ''}</em><span>${deg(x.lo)}</span><i><u style="left:${((x.lo - lo) / r * 100).toFixed(1)}%;right:${(100 - (x.hi - lo) / r * 100).toFixed(1)}%"></u></i><span>${deg(x.hi)}</span></div>`)}</div>`; };
const credit = () => h`<p class="wxc">${link('https://open-meteo.com/', 'Datos de Open-Meteo')}</p>`;
let el = null;
act.sky = () => {
  const p = W.home(); if (!p) return act.skyset(''); const d = W.read(p), n = W.nowOf(d); if (!n) { if (W.failed(p) || navigator.onLine === false) { toast('No se ha podido leer el tiempo'); W.load(p).then(() => document.dispatchEvent(new Event('rerender')), () => { }); } return act.skyset(''); }
  const r = lens() !== 'trabajo' && W.runAt(d, undefined, busy()), t = W.turn(d);
  el = sheet(p.name, h`<div class="wxn"><span>${ico(W.icon(n.k, n.day))}</span><b>${deg(n.c)}</b><div><strong>${W.SAY[n.k] || ''}</strong><small>${n.f != null && `Sensación de ${deg(n.f)}`}</small>${t && h`<small>${t.start ? `${W.SAY[t.k]} a las ${t.h}` : `Para a las ${t.h}`}</small>`}</div></div>
    ${r && h`<div class="wxr ${!r.ok && 'no'}">${ico('run')}<div><small>${r.ok ? `Para correr ${r.today ? 'hoy' : 'mañana'}` : 'Para correr, lo menos malo'}</small><b>${r.today ? '' : 'Mañana, '}${r.h}:00</b></div><span>${deg(r.c)}${r.p >= 10 ? ` · ${num(r.p, 0)} %` : ''}</span></div>`}
    ${strip(W.next(d, 24))}${week(d.d.filter(x => x.d >= W.hourOf(d).slice(0, 10)).slice(0, 7))}${credit()}`, { sec: 'agenda', foot: btn('Cambiar lugar', 'skyset', '', 'soft wide', 'pin') });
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
  if (!W.offered() || !t.from || (t.to || t.from) < ref || t.from > addDays(ref, 9)) return ''; if (t.wx?.lat == null) return t.dest || t.title ? h`<button class="wxt ask" data-a="skyset" data-x="${t.id}">${ico('suncl')}<b>El tiempo allí</b>${ico('next')}</button>` : '';
  const d = W.read(t.wx), D = d?.d.filter(x => x.d >= t.from && x.d <= (t.to || t.from) && x.d >= ref); return D?.length ? h`<button class="wxt" data-a="skyset" data-x="${t.id}" aria-label="El tiempo en ${t.wx.name}">${D.slice(0, 7).map(x => h`<span><small>${wd(x.d)}</small>${ico(W.icon(x.k))}<b>${deg(x.hi)}</b><small>${deg(x.lo)}</small></span>`)}</button>` : '';
}
