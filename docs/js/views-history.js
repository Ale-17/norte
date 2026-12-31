// Pantalla para importar un histórico: elegir archivo, revisar, copia de seguridad, guardar y deshacer. El archivo solo se lee en memoria.
import { h, ico, today, relDate, longDate, shortDate, stamp, plural, eur, num, uid, cap } from './util.js';
import * as S from './store.js';
import * as X from './history.js';
import { ENT, byCol } from './schema.js';
import { readText } from './io.js';
import { act, $, sheet, closeSheet, toast, ask, btn, row } from './ui.js';
import { head, sec, go, fhero } from './core.js';
import { shows } from './starts.js';
import { V, rerender } from './views-main.js';

const LOOK = { goals: ['metas', 'target', 'objetivos'], projects: ['proyectos', 'folder', 'proyectos'], trips: ['viaje', 'plane', 'viajes'], gifts: ['personas', 'gift', 'personas'], routines: ['entrenos', 'gym', 'deporte'], events: ['agenda', 'cal', 'agenda'], orders: ['pedidos', 'box', 'pedidos'], homes: ['casa', 'home', 'vivienda'], certs: ['carrera', 'work', 'carrera'], wins: ['carrera', 'star', 'carrera'], wishes: ['planes', 'star', 'planes'], workouts: ['entrenos', 'gym', 'deporte'], meals: ['comida', 'food', 'comida'], daily: ['dia', 'heart', 'deporte'], notes: ['entrenos', 'edit', 'cuaderno'], memory: ['ias', 'brain', 'ias'], tx: ['gastos', 'money', 'gastos'] };
let W = null;   // { rows, on, missing, only, open, more, done }
const meta = () => S.get('meta', X.DOC), have = c => S.raw(c), picked = () => W.rows.filter(x => x.on), n = k => W.rows.filter(x => x.state === k).length;
const pick = (label, cls) => h`<label class="btn ${cls}">${ico('down')}${label}<input type="file" id="i-hist" accept=".json,application/json" style="display:none"></label>`;
const when = x => { const d = x.doc.date || x.doc.from || ''; const s = d && cap(shortDate(d)); return !d || s.includes(d.slice(0, 4)) ? s : `${s} ${d.slice(0, 4)}`; };

document.addEventListener('change', async e => {
  const t = e.target; if (t.dataset?.hday && W) { const i = +t.dataset.hday; W.rows[i] = X.setDay(W.rows[i], t.value); t.blur(); return rerender(); }
  if (t.id !== 'i-hist' || !t.files[0]) return; const f = t.files[0]; t.value = '';
  try { if (f.size > 5e6) throw new Error('El archivo es demasiado grande.'); const o = X.open(await readText(f)); W = { rows: X.classify(o.records, have, meta(), today()), on: o.on, missing: o.missing, only: '', open: new Set(), more: new Set() }; rerender(); scrollTo(0, 0); }
  catch (err) { sheet('No se pudo importar', h`<p class="lead">${err instanceof SyntaxError ? 'El archivo está dañado.' : err.message}</p>`, { cls: 'small', foot: btn('Entendido', 'close') }); }
});

/* ---------- Revisar ---------- */
const show = (f, v) => { const [, , t, o] = f; if (o?.opts) return Array.isArray(v) ? v.map(k => o.opts[k]).join(', ') : o.opts[v]; if (t === 'date') return cap(longDate(v)); if (t === 'money') return eur(v); if (t === 'check') return v ? 'Sí' : ''; if (t === 'exlist') return v.map(e => `${e.name}, ${e.sets} × ${e.reps}`).join('\n'); if (t === 'list') return v.map(i => i.t).join('\n'); return typeof v === 'number' ? num(v) : v; };
function detail(x) {
  const F = x.col === 'notes' ? [['text', 'Texto', 'area']] : ENT[byCol[x.col]]?.fields || [], L = F.filter(f => f[0] !== 'title' && x.doc[f[0]] != null && x.doc[f[0]] !== '').map(f => [f[1], show(f, x.doc[f[0]])]).filter(l => l[1]), cut = x.on ? X.loose(x, W.rows) : [];
  return h`<div class="hxd">${x.day && h`<div class="field"><label for="hd-${x.i}">¿Qué día fue?</label><input type="date" id="hd-${x.i}" data-hday="${x.i}" max="${today()}" value="${x.doc.date || ''}"></div>`}${cut.length > 0 && h`<p class="hxw">Se guarda sin enlazar con ${cut.join(', ')}</p>`}<dl>${L.map(([k, v]) => h`<dt>${k}</dt><dd>${v}</dd>`)}${x.source && h`<dt>Procedencia</dt><dd>${x.source}</dd>`}</dl></div>`;
}
const line = x => { const op = W.more.has(x.i); return h`<div class="hxr ${x.state} ${x.on && 'on'}"><button class="tick ${x.on && 'on'}" data-a="hxon" data-x="${x.i}" role="checkbox" aria-checked="${x.on}" aria-label="Incluir ${x.title}" ${x.lock ? 'disabled' : ''}>${ico(x.lock ? x.state === 'existe' ? 'check' : 'lock' : 'check')}</button><button class="hxt" data-a="hxmore" data-x="${x.i}" aria-expanded="${op}"><b>${x.title}</b><small>${[when(x), ...x.why].filter(Boolean).join(' · ')}</small></button></div>${op && detail(x)}`; };
function group(c, R) {
  const [f, i] = LOOK[c] || ['ajustes', 'x'], on = R.filter(x => x.on).length, op = W.open.has(c) || !!W.only, L = R.filter(x => !x.lock);
  return h`<section class="hxg" data-f="${f}"><header><button class="hxh" data-a="hxopen" data-x="${c}" aria-expanded="${op}"><span class="ric">${ico(i)}</span><span><b>${X.INTO[c] || 'Sin sitio en Norte'}</b><small>${on ? `${on} de ${R.length}` : plural(R.length, 'registro', 'registros')}</small></span><i class="hxb"><u style="width:${(on / R.length * 100).toFixed(0)}%"></u></i></button></header>${op && h`<div class="hxl">${R.map(line)}</div>${L.length > 1 && (on > 0 || L.some(x => x.state === 'nuevo')) && h`<div class="btns">${btn(on ? 'Quitar todos' : 'Marcar los nuevos', 'hxall', c, 'sm soft')}</div>`}`}</section>`;
}
const lots = () => { const L = X.lots(meta()).slice().reverse(); return L.length > 0 && sec('Importado', h`<div class="rows">${L.map(l => row({ a: 'hxundo', x: l.id, icon: 'loop', title: plural(l.items.length, 'registro', 'registros'), sub: cap(relDate(stamp(l.at).date)), right: 'Deshacer' }))}</div>`); };
const lack = () => W.missing.length > 0 && h`<details class="fold"><summary>Falta por conseguir${ico('next')}</summary><div><ul class="hxm">${W.missing.map(m => h`<li>${m}</li>`)}</ul></div></details>`;

V.historico = () => {
  if (!W) return h`${fhero('Histórico', '', h`<div class="say">Trae lo que ya tenías</div>`, 'ajustes')}<div class="btns lead-btns">${pick('Elegir archivo', 'hot wide')}</div>${lots()}${shows('Caben', [['gym', 'Entrenos', 'entrenos'], ['food', 'Comidas', 'comida'], ['money', 'Gastos', 'gastos'], ['cal', 'Fechas', 'agenda'], ['target', 'Metas', 'metas'], ['folder', 'Proyectos', 'proyectos'], ['plane', 'Viajes', 'viaje'], ['home', 'Viviendas', 'casa'], ['box', 'Pedidos', 'pedidos']])}`;
  if (W.done) return result();
  const C = [...Object.keys(X.INTO), ''], G = C.map(c => [c, W.rows.filter(x => (c ? x.col === c : !Object.hasOwn(X.INTO, x.col)) && (!W.only || x.state === W.only))]).filter(g => g[1].length), k = picked().length;
  return h`${head('Histórico')}<div class="hxs" role="group" aria-label="Filtrar">${Object.entries(X.STATE).filter(([s]) => n(s) || s === 'nuevo').map(([s, t]) => h`<button class="${s}" data-a="hxonly" data-x="${s}" aria-pressed="${W.only === s}"><b>${n(s)}</b><span>${t}</span></button>`)}</div>
    <div class="hxgs">${G.map(([c, R]) => group(c, R))}</div>${lack()}
    <div class="hxbar">${btn('Cancelar', 'hxstop', '', 'ghost')}${btn(k ? `Importar ${k}` : 'Marca algo', 'hxgo', '', 'hot wide')}</div>`;
};
act.hxonly = s => { W.only = W.only === s ? '' : s; rerender(); };
act.hxopen = c => { if (W.only) { W.only = ''; W.open = new Set([c]); } else W.open.has(c) ? W.open.delete(c) : W.open.add(c); rerender(); };
act.hxmore = i => { W.more.has(+i) ? W.more.delete(+i) : W.more.add(+i); rerender(); };
act.hxon = i => { const x = W.rows[+i]; if (!x.lock) { x.on = !x.on; rerender(); } };
act.hxall = c => { const R = W.rows.filter(x => x.col === c && !x.lock), on = R.some(x => x.on); for (const x of R) x.on = !on && x.state === 'nuevo'; rerender(); };
act.hxstop = () => { W = null; rerender(); };

/* ---------- Guardar ---------- */
const count = L => Object.keys(X.INTO).map(c => [c, L.filter(x => x[0] === c).length]).filter(x => x[1]);
act.hxgo = () => {
  const P = picked(), k = P.length; if (!k) return; const d = P.filter(x => x.state !== 'nuevo').length;
  sheet(`Importar ${plural(k, 'registro', 'registros')}`, h`<div class="hxc">${count(P.map(x => [x.col])).map(([c, m]) => h`<span data-f="${LOOK[c][0]}"><i class="ric">${ico(LOOK[c][1])}</i><b>${m}</b>${X.INTO[c]}</span>`)}</div>${d > 0 && h`<p class="hxw">${d === 1 ? '1 está' : `${d} están`} sin confirmar</p>`}<p class="mute">Antes se guarda una copia de seguridad en Descargas.</p>`, { foot: h`${btn('Cancelar', 'close', '', 'ghost')}${btn('Copiar e importar', 'hxsave', '', 'hot wide')}` });
};
let busy = false;
act.hxsave = async (x, b) => {
  if (busy || !W) return; busy = true; if (b) b.disabled = true;
  try {
    if (!await act.backup()) return;
    // Se vuelve a comparar con lo guardado: algo ha podido cambiar mientras se revisaba.
    const now = X.classify(W.rows.map(r => ({ key: r.key, collection: r.col, policy: 'preview_insert', data: r.doc.date && r.day ? { ...r.raw, date: r.doc.date } : r.raw })), have, meta(), today());
    W.rows.forEach((r, i) => { if (r.on && now[i].state === 'existe') Object.assign(r, { on: false, lock: true, state: 'existe', id: now[i].id, why: now[i].why }); });
    const { list, cut, lot } = X.build(W.rows, uid, Date.now()); if (!list.length) return toast('Ya estaba todo guardado');
    S.putMany([...list, ['meta', X.DOC, { lots: [...X.lots(meta()), lot] }]]);
    const ok = list.filter(([c, id]) => S.get(c, id)); W.done = { ok, fail: list.length - ok.length, cut: cut.length, lot: lot.id }; closeSheet(true); rerender(); scrollTo(0, 0);
  } finally { busy = false; if (b) b.disabled = false; }
};
function result() {
  const D = W.done, off = W.rows.filter(x => !x.on), by = k => off.filter(x => x.state === k).length;
  return h`${head('Histórico')}<div class="hxok"><b>${D.ok.length}</b><span>${D.ok.length === 1 ? 'registro guardado' : 'registros guardados'}</span></div>${D.fail > 0 && h`<p class="hxw">${plural(D.fail, 'registro no se ha podido guardar', 'registros no se han podido guardar')}</p>`}
    <div class="rows hxres">${count(D.ok).map(([c, m]) => h`<div data-f="${LOOK[c][0]}">${row({ a: 'go', x: LOOK[c][2], icon: LOOK[c][1], title: X.INTO[c], sub: (o => o > 0 && plural(o, 'fuera', 'fuera'))(off.filter(x => x.col === c).length), right: m })}</div>`)}</div>
    <dl class="hxsum">${[['Actualizados', 0], ['Por revisar', by('revisar') + by('nuevo')], ['Parecidos', by('conflicto')], ['Ya estaban', by('existe')], ['No se importan', by('no')], ['Enlaces quitados', D.cut]].filter(([k, v]) => v || k === 'Actualizados').map(([k, v]) => h`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>${lack()}
    <div class="btns">${btn('Listo', 'hxend', '', 'hot')}${btn('Deshacer', 'hxundo', D.lot, 'soft', 'loop')}</div>`;
}
act.hxend = () => { W = null; go('hoy'); };
act.hxundo = id => {
  const l = X.lots(meta()).find(x => x.id === id); if (!l) return; const { out, keep, refs } = X.unmake(l, S.get, S.raw);
  ask('Deshacer la importación', `Se ${out.length === 1 ? 'borra 1 registro' : `borran ${out.length} registros`} de este lote.${keep.length ? ` ${keep.length === 1 ? 'Se queda 1 que has cambiado' : `Se quedan ${keep.length} que has cambiado`} después.` : ''}`, 'Deshacer', () => {
    for (const [c, i, f] of refs) S.patch(c, i, { [f]: '' }); for (const [c, i] of out) S.del(c, i);
    S.put('meta', X.DOC, { lots: X.lots(meta()).map(x => x.id === id ? { ...x, items: keep } : x).filter(x => x.items.length) }); W = null; toast('Importación deshecha'); rerender();
  }, true);
};
