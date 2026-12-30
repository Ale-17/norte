// Cómo es hoy, listas de mañana y noche, y puesta a punto.
import { skyPill } from './views-sky.js';
import { h, ico, today, stamp, plural } from './util.js';
import * as S from './store.js';
import * as G from './gcal.js';
import * as WL from './wlive.js';
import * as MD from './modes.js';
import { land } from './land.js';
import { act, cico, $, $$, sheet, closeSheet, toast, btn } from './ui.js';
import { db, st, ibtn } from './core.js';
import { quickOf, QUICK } from './views-week.js';

/* ================= Cabecera ================= */
const src = (n, s) => s.status === 'loading' ? `${n}, leyendo` : s.at ? `${n} ${stamp(s.at).time}` : `${n} sin leer`;
/** Tipo de día y hora real de lo último leído. Un dato viejo se marca, no se disimula. */
export const pills = k => h`<div class="dpill"><button data-a="daymode">${ico(MD.MODES[k].icon)}${MD.MODES[k].name}</button>${skyPill()}${[G.conf().on && ['Agenda', G.state], WL.on() && ['WHOOP', WL.state]].filter(Boolean).map(([n, s]) => h`<button data-a="go" data-x="ajustes" class="${['ok', 'loading'].includes(s.status) ? '' : 'old'}">${!['ok', 'loading'].includes(s.status) && ico('off')}${src(n, s)}</button>`)}</div>`;
export const checks = (s, k, now) => MD.lists(s, k, now).map(l => h`<section class="ckl"><header><b>${l.name}</b>${ibtn('edit', 'rutedit', l.id, `Cambiar ${l.name}`)}</header>${l.items.map(x => h`<button data-a="rutick" data-x="${x.id}" role="checkbox" aria-checked="${x.d}"><i>${ico('check')}</i>${x.t}</button>`)}</section>`);
act.rutick = id => S.setSettings({ rutd: MD.tick(st(), today(), id) });

/* ================= Cómo es hoy ================= */
const LOOK = { normal: 'agenda', trabajo: 'carrera', viaje: 'viaje', competicion: 'entrenos', descanso: 'subs' };
/** Lo que el modo aparta, en dibujos: jornada, entreno y bloques de Hoy. */
const offs = (s, k) => { if (k === 'normal') return []; const c = MD.conf(s, k); return [!c.job && ['work', 'Sin jornada'], !c.train && ['gym', 'Sin entreno'], ...c.hide.filter(b => MD.BLOCKS[b]).map(b => [BICO[b], `Sin ${MD.BLOCKS[b]}`])].filter(Boolean); };
const BICO = { ahora: 'timer', pulso: 'sun', dinero: 'money', atajos: 'plus', accesos: 'grid', atencion: 'bell', plan: 'list', correo: 'mail', proximo: 'cal', avance: 'target' };
act.daymode = () => {
  const s = st(), cur = MD.modeOf(db(), s, today());
  sheet('¿Cómo es hoy?', h`<div class="dmd" role="radiogroup" aria-label="Tipo de día">${Object.entries(MD.MODES).map(([k, m]) => { const O = offs(s, k); return h`<div class="dmc ${k === 'normal' && 'big'} ${k === cur && 'on'}" data-f="${LOOK[k]}"><button data-a="dayset" data-x="${k}" role="radio" aria-checked="${k === cur}" aria-label="${[m.name, ...O.map(x => x[1])].join(', ')}">${land(LOOK[k])}<i class="dmi">${ico(k === cur ? 'check' : m.icon)}</i><b>${m.name}</b>${O.length > 0 && h`<span class="dmx">${O.slice(0, 4).map(([i]) => h`<i>${ico(i)}</i>`)}${O.length > 4 && h`<em>+${O.length - 4}</em>`}</span>`}</button>${k !== 'normal' && ibtn('gear', 'modeedit', k, `Cambiar ${m.name}`)}</div>`; })}</div>
    <h3 class="dmh">Listas</h3><div class="dml">${Object.entries(MD.LISTS).map(([k, n]) => { const c = (s.rut?.[k] || []).length; return h`<button data-a="rutedit" data-x="${k}">${cico(k === 'dia' ? 'sun' : 'moon')}<span><b>${n}</b><small>${c ? plural(c, 'cosa', 'cosas') : 'Vacía'}</small></span></button>`; })}</div>`, { sec: 'dia' });
};
act.dayset = k => { const old = st().dayMode || null; S.setSettings({ dayMode: { d: today(), k } }); closeSheet(true); toast(k === 'normal' ? 'Día normal' : `${MD.MODES[k].name}, solo por hoy`, 'Deshacer', () => S.setSettings({ dayMode: old })); };
const tog = (id, on, t, i) => h`<label><input type="checkbox" id="${id}" ${on ? 'checked' : ''}>${ico(i)}<span>${t}</span></label>`;
/* Una lista se escribe fila a fila; siempre queda una vacía al final. */
const line = (v = '') => h`<div class="lel"><i></i><input value="${v}" maxlength="80" placeholder="Añadir" enterkeyhint="next" autocomplete="off" aria-label="Cosa de la lista"><button class="ib" data-a="lelx" aria-label="Quitar">${ico('x')}</button></div>`;
const listed = L => h`<div class="lels">${[...L, ...(L.length < 12 ? [''] : [])].map(v => line(v))}</div>`, wrote = el => MD.lines($$('.lel input', el).map(x => x.value).join('\n'));
act.lelx = (_, b) => { const r = b.closest('.lel'), w = r.parentElement; r.remove(); if (!w.lastElementChild || w.lastElementChild.querySelector('input').value) w.insertAdjacentHTML('beforeend', String(line())); };
document.addEventListener('input', e => { const r = e.target.closest?.('.lel'); if (r && !r.nextElementSibling && e.target.value && r.parentElement.children.length < 12) r.parentElement.insertAdjacentHTML('beforeend', String(line())); });
document.addEventListener('keydown', e => { const r = e.key === 'Enter' && e.target.closest?.('.lel'); if (r) { e.preventDefault(); r.nextElementSibling?.querySelector('input').focus(); } });
act.modeedit = k => {
  const s = st(), c = MD.conf(s, k), el = sheet(MD.MODES[k].name, h`<div class="mtg two2">${tog('mo-job', c.job, 'Jornada', 'work')}${tog('mo-train', c.train, 'Entreno', 'gym')}</div><h3 class="dmh">En pantalla</h3><div class="mtg">${s.hoy.filter(b => MD.BLOCKS[b]).map(b => tog('mo-b-' + b, !c.hide.includes(b), MD.BLOCKS[b], BICO[b]))}</div><h3 class="dmh">Lista del día</h3>${listed(s.rut?.[k] || [])}`, { sec: LOOK[k], foot: h`${btn('Restablecer', 'modereset', '', 'ghost')}${btn('Guardar', 'modesave', '', 'hot wide')}` });
  const put = (m, rut) => { const old = { modes: st().modes || null, rut: st().rut || null }; S.setSettings({ modes: m, rut }); closeSheet(true); back(); toast('Guardado', 'Deshacer', () => S.setSettings(old)); }, cur = () => ({ ...(st().modes || {}) });
  act.modesave = () => { const shown = s.hoy.filter(b => MD.BLOCKS[b]), kept = c.hide.filter(b => !shown.includes(b)); put({ ...cur(), [k]: { job: $('#mo-job', el).checked, train: $('#mo-train', el).checked, hide: [...kept, ...shown.filter(b => !$('#mo-b-' + b, el).checked)] } }, { ...(st().rut || {}), [k]: wrote(el) }); };
  act.modereset = () => { const m = cur(); delete m[k]; put(m, st().rut || null); };
};
act.rutedit = k => {
  if (!MD.LISTS[k]) return act.modeedit(k); const el = sheet(MD.LISTS[k], listed(st().rut?.[k] || []), { sec: 'dia', foot: btn('Guardar', 'rutsave', '', 'hot wide') });
  act.rutsave = () => { const old = st().rut || null; S.setSettings({ rut: { ...(old || {}), [k]: wrote(el) } }); closeSheet(true); back(); toast('Lista guardada', 'Deshacer', () => S.setSettings({ rut: old })); };
};
/** Al volver, la hoja de abajo enseña lo recién guardado. */
const back = () => { if ($('.dmd')) { closeSheet(true); act.daymode(); } };

/* ================= Puesta a punto ================= */
act.vista = v => { S.setSettings({ compact: v === '1' }); $$('[data-a=vista]').forEach(b => b.setAttribute('aria-checked', b.dataset.x === v)); };
const REV = { dom: 'Domingo', lun: 'Lunes', no: 'Nunca' };
act.revday = v => { S.setSettings({ revDay: v }); $$('[data-a=revday]').forEach(b => b.setAttribute('aria-checked', b.dataset.x === v)); };
const seg = (a, cur, o) => h`<div class="seg" role="radiogroup">${Object.entries(o).map(([v, n]) => h`<button role="radio" aria-checked="${cur === v}" data-a="${a}" data-x="${v}">${n}</button>`)}</div>`;
act.inicio = () => {
  const s = st(), r = (i, a, t, sub) => h`<button class="row" data-a="${a}"><span class="ric">${ico(i)}</span><span class="rt"><b>${t}</b><small>${sub}</small></span>${ico('next')}</button>`;
  sheet('A tu gusto', h`<div class="rows">${r('grid', 'accesos', 'Accesos', quickOf(s).map(k => QUICK[k][3]).join(', '))}${r('sun', 'setup', 'Horario', s.workFrom ? `Trabajo de ${s.workFrom} a ${s.workTo}` : s.setup ? 'Sin jornada' : 'Sin poner')}</div><h3 style="margin:22px 0 8px">Pantalla Hoy</h3>${seg('vista', s.compact ? '1' : '0', { 0: 'Completa', 1: 'Compacta' })}<h3 style="margin:22px 0 8px">Revisar la semana</h3>${seg('revday', s.revDay, REV)}`, { sec: 'ajustes', foot: h`${!s.setup && btn('Saltar', 'inifin', '', 'soft')}${btn('Listo', 'inifin', '', 'hot wide')}` });
};
act.inifin = () => { if (!st().setup) S.setSettings({ setup: true }); closeSheet(true); };
