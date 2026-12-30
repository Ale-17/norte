// Cómo es hoy, listas de mañana y noche, y puesta a punto.
import { skyPill } from './views-sky.js';
import { h, ico, today, stamp } from './util.js';
import * as S from './store.js';
import * as G from './gcal.js';
import * as WL from './wlive.js';
import * as MD from './modes.js';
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
const says = (s, k) => { if (k === 'normal') return ''; const c = MD.conf(s, k), n = c.hide.filter(b => MD.BLOCKS[b]).map(b => MD.BLOCKS[b]); return [!c.job && 'sin jornada', !c.train && 'sin entreno previsto', n.length && `sin ${n.join(', ')}`].filter(Boolean).join(' · ').replace(/^./, x => x.toUpperCase()); };
act.daymode = () => {
  const s = st(), cur = MD.modeOf(db(), s, today());
  sheet('¿Cómo es hoy?', h`<div class="rows">${Object.entries(MD.MODES).map(([k, m]) => h`<div class="task" style="margin-left:0"><button class="row ${k === cur && 'best'}" data-a="dayset" data-x="${k}" role="radio" aria-checked="${k === cur}">${cico(m.icon)}<span class="rt"><b>${m.name}</b>${says(s, k) && h`<small>${says(s, k)}</small>`}</span></button>${k !== 'normal' && ibtn('gear', 'modeedit', k, `Cambiar ${m.name}`)}</div>`)}</div><div class="btns" style="margin-top:14px">${btn('Lista de mañana', 'rutedit', 'dia', 'sm soft', 'sun')}${btn('Lista de noche', 'rutedit', 'noche', 'sm soft', 'moon')}</div>`, { sec: 'dia' });
};
act.dayset = k => { const old = st().dayMode || null; S.setSettings({ dayMode: { d: today(), k } }); closeSheet(true); toast(k === 'normal' ? 'Día normal' : `${MD.MODES[k].name}, solo por hoy`, 'Deshacer', () => S.setSettings({ dayMode: old })); };
const sw = (id, on, t) => h`<label class="switch"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><i></i><span>${t}</span></label>`;
act.modeedit = k => {
  const s = st(), c = MD.conf(s, k), el = sheet(MD.MODES[k].name, h`${sw('mo-job', c.job, 'Jornada')}${sw('mo-train', c.train, 'Entreno previsto')}<h3 style="margin-top:18px">En pantalla</h3>${s.hoy.filter(b => MD.BLOCKS[b]).map(b => sw('mo-b-' + b, !c.hide.includes(b), MD.BLOCKS[b]))}<div class="field"><label for="mo-l">Lista para estos días, una cosa por línea</label><textarea id="mo-l" rows="4">${(s.rut?.[k] || []).join('\n')}</textarea></div>`, { sec: 'dia', foot: h`${btn('Como venía', 'modereset', '', 'soft', 'loop')}${btn('Guardar', 'modesave', '', 'hot wide')}` });
  const put = (m, rut) => { const old = { modes: st().modes || null, rut: st().rut || null }; S.setSettings({ modes: m, rut }); closeSheet(true); toast('Guardado', 'Deshacer', () => S.setSettings(old)); }, cur = () => ({ ...(st().modes || {}) });
  act.modesave = () => { const shown = s.hoy.filter(b => MD.BLOCKS[b]), kept = c.hide.filter(b => !shown.includes(b)); put({ ...cur(), [k]: { job: $('#mo-job', el).checked, train: $('#mo-train', el).checked, hide: [...kept, ...shown.filter(b => !$('#mo-b-' + b, el).checked)] } }, { ...(st().rut || {}), [k]: MD.lines($('#mo-l', el).value) }); };
  act.modereset = () => { const m = cur(); delete m[k]; put(m, st().rut || null); };
};
act.rutedit = k => {
  if (!MD.LISTS[k]) return act.modeedit(k); const el = sheet(MD.LISTS[k], h`<div class="field"><label for="ru-l">Una cosa por línea</label><textarea id="ru-l" rows="6">${(st().rut?.[k] || []).join('\n')}</textarea></div>`, { sec: 'ajustes', focus: '#ru-l', foot: btn('Guardar', 'rutsave', '', 'hot wide') });
  act.rutsave = () => { const old = st().rut || null; S.setSettings({ rut: { ...(old || {}), [k]: MD.lines($('#ru-l', el).value) } }); closeSheet(true); toast('Lista guardada', 'Deshacer', () => S.setSettings({ rut: old })); };
};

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
