// Planes, personas, revisiones y avisos.
import { tile } from './brand.js';
import { storyCard } from './views-recap.js';
import * as R0 from './recap.js';
import { starts, shows } from './starts.js';
import { able as bellAble } from './alarm.js';
import { h, ico, today, addDays, addMonths, diffDays, weekStart, monthEnd, ym, stamp, longDate, shortDate, relDate, inDays, monthName, DAY1, eur, num, readNum, plain, plural, cap, by, sum, uid } from './util.js';
import { WISHK, GIFTS, CERTS, AREAS } from './schema.js';
import * as SC from './score.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as P from './path.js';
import { act, $, $$, sheet, closeSheet, toast, openForm, empty, btn, row, meter, lineChart, bars, link, tag, ask, hydrate } from './ui.js';
import { db, st, lens, go, save, head, fhero, ibtn, sec, more, base, taskRow } from './core.js';
import { land } from './land.js';
import { cover } from './cover.js';
import { dayStrip, daysCard, face, MOOD } from './views-balance.js';
import { week } from './views-week.js';
import { V, rerender, noticeRow, list, goalRow, agRow } from './views-main.js';

const J = JSON.stringify, joinS = a => a.filter(Boolean).join(' · ');

/* ================= Planes, personas y regalos ================= */
const WL = { destino: 'viaje', restaurante: 'comida', experiencia: 'planes' };
const WI = { destino: 'plane', restaurante: 'food', experiencia: 'star' }, WN = { destino: 'Destinos', restaurante: 'Restaurantes', experiencia: 'Experiencias' };
let wf = '';
act.wflt = k => { wf = wf === k ? '' : k; const v = $('#wqi')?.value; rerender(); if (v) $('#wqi').value = v; };
const wcard = w => { const f = WL[w.kind] || 'planes'; return h`<button data-a="wshow" data-x="${w.id}" data-f="${f}">${cover(w)}<i>${ico(WI[w.kind] || 'star')}</i><b>${w.title}</b>${w.place && plain(w.place) !== plain(w.title) && h`<em>${w.place}</em>`}</button>`; };
V.planes = () => {
  const W = S.all('wishes'), open = W.filter(w => !w.done).sort(by(w => w.createdAt || 0, -1)), old = W.filter(w => w.done).sort(by(w => w.doneAt, -1)), show = open.filter(w => !wf || w.kind === wf);
  return h`${fhero('Planes', ibtn('plus', 'add', 'wish', 'Nuevo plan'), h`<div class="say">${open.length ? '¿Qué hacemos?' : 'Algo que te apetezca'}</div>${(open.length > 0 || old.length > 0) && h`<p class="under">${joinS([open.length && `${open.length} por vivir`, old.length && plural(old.length, 'vivido', 'vividos')])}</p>`}${open.length > 1 && h`<div class="aimw left"><button class="aimp" data-a="wpick">${ico('spark')}<b>Elige por mí</b></button></div>`}`, 'planes')}
    <form id="wq" class="qadd"><input id="wqi" aria-label="Nuevo plan" placeholder="${{ destino: 'Una escapada', restaurante: 'Un sitio para cenar', experiencia: 'Algo que probar' }[wf] || 'Un sitio, una cena, una idea'}" autocomplete="off" enterkeyhint="done"><button type="submit" aria-label="Añadir plan">${ico('plus')}</button></form>
    <div class="wks3" role="group" aria-label="Tipo">${Object.keys(WISHK).map(k => { const n = open.filter(w => w.kind === k).length; return h`<button data-a="wflt" data-x="${k}" data-f="${WL[k]}" aria-pressed="${wf === k}"><i>${ico(WI[k])}</i><b>${WN[k]}</b>${n > 0 && h`<u>${n}</u>`}</button>`; })}</div>
    ${show.length > 0 && h`<div class="pst wps">${show.map(wcard)}</div>`}
    ${old.length > 0 && sec('Vividos', h`<div class="sn wlv">${old.map(w => { const f = WL[w.kind] || 'planes'; return h`<button data-a="wshow" data-x="${w.id}" data-f="${f}">${cover(w)}<i>${ico(w.again ? 'heart' : 'check')}</i><b>${w.title}</b><small>${joinS([w.doneAt && shortDate(w.doneAt), w.again && 'repetiría'])}</small></button>`; })}</div>`)}`;
};
document.addEventListener('submit', e => {
  if (e.target.id !== 'wq') return; e.preventDefault(); const i = $('#wqi'), title = i.value.trim(); if (!title) return i.focus();
  const d = S.put('wishes', null, { title, kind: P.planKind(title) || wf || 'experiencia' }); if (wf && d.kind !== wf) wf = ''; i.value = ''; i.blur(); rerender(); toast(`En ${WN[d.kind].toLowerCase()}`, 'Deshacer', () => S.del('wishes', d.id));
});
act.wshow = (id, _, __, luck) => {
  const w = S.get('wishes', id); if (!w) return; const map = w.place || (w.kind !== 'experiencia' ? w.title : '');
  sheet(w.title, h`<p class="lead wln">${ico(WI[w.kind] || 'star')}${joinS([WISHK[w.kind], w.place])}</p>${w.notes && h`<p style="white-space:pre-wrap;margin-top:12px">${w.notes}</p>`}
    <div class="tmg" style="margin-top:16px">${!w.done && h`<button data-a="wgo1" data-x="plantrip" class="on">${ico(w.kind === 'destino' ? 'plane' : 'cal')}<b>${w.kind === 'destino' ? 'Preparar el viaje' : 'Ponerle fecha'}</b></button><button data-a="wgo1" data-x="lived">${ico('check')}<b>Ya lo he vivido</b></button>`}${w.done && h`<button data-a="wgo1" data-x="wback">${ico('loop')}<b>Volver a los pendientes</b></button>`}${map && h`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map)}" target="_blank" rel="noopener noreferrer">${tile('googlemaps', 'xs')}<b>Mapa</b></a>`}${w.url && link(w.url, 'Enlace', '')}<button data-a="wgo1" data-x="wedit">${ico('edit')}<b>Editar</b></button></div>`, { sec: WL[w.kind] || 'planes', cls: 'wsh', art: cover(w), foot: luck && btn('Otro', 'wmore', id, 'soft wide', 'spark') });
  act.wgo1 = k => { closeSheet(true); act[k](id); }; act.wmore = x => { closeSheet(true); act.wpick(x); };
};
act.wedit = id => openForm('wish', id);
act.wback = id => { const w = S.get('wishes', id); S.patch('wishes', id, { done: false, doneAt: '' }); toast('Otra vez pendiente', 'Deshacer', () => S.patch('wishes', id, { done: true, doneAt: w.doneAt })); };
/** Al azar entre lo que se ve, sin repetir el que acaba de salir. */
act.wpick = not => { const A = S.all('wishes').filter(w => !w.done && (!wf || w.kind === wf)), O = A.length > 1 ? A.filter(w => w.id !== not) : A; if (O.length) act.wshow(O[Math.floor(Math.random() * O.length)].id, null, null, A.length > 1); };
act.lived = id => {
  const w = S.get('wishes', id), undo = () => S.patch('wishes', id, { done: false, doneAt: '', again: !!w.again }); S.patch('wishes', id, { done: true, doneAt: today() });
  sheet('¿Repetirías?', h`<div class="tmg"><button data-a="wagain" data-x="1" class="on">${ico('heart')}<b>Sí, seguro</b></button><button data-a="wagain" data-x="">${ico('check')}<b>Con una vez basta</b></button></div>`, { cls: 'small', sec: WL[w.kind] || 'planes', onClose: () => toast('Guardado entre lo vivido', 'Deshacer', undo) }); act.wagain = v => { S.patch('wishes', id, { again: !!v }); closeSheet(true); toast('Guardado entre lo vivido', 'Deshacer', undo); };
};
act.plantrip = id => { const w = S.get('wishes', id); w.kind !== 'destino' ? openForm('event', null, { ...base('event'), title: w.title, place: w.place || '', area: 'vida', date: '' }) : openForm('trip', null, { kind: 'viaje', title: w.title, dest: w.place || w.title, notes: w.notes }); };

/* ================= Revisiones ================= */
const RN = { dia: 'Inicio del día', noche: 'Final del día', semana: 'Revisión semanal', mes: 'Revisión mensual' };
V.revisiones = () => {
  const ref = today(), R = S.all('reviews').sort(by(r => r.updatedAt, -1)), ws = weekStart(ref), pm = ym(addDays(ym(ref) + '-01', -1)), did = k => !!S.get('reviews', k), dw = Array.from({ length: 7 }, (_, i) => addDays(ws, i)), n = dw.filter(d => did('noche-' + d)).length;
  const Y = R0.years(db(), ref).filter(k => R0.worth(R0.recap(db(), k, ref, lens()))).slice(0, 3);
  const C = [['dia-' + ref, 'dia', 'Inicio del día', cap(longDate(ref).split(' ')[0])], ['noche-' + ref, 'whoop', 'Final del día', cap(longDate(ref).split(' ')[0])], ['semana-' + ws, 'agenda', 'Semana', 'Hasta hoy'], ['mes-' + ym(ref), 'metas', cap(monthName(ref).split(' ')[0]), 'Hasta hoy'], ['mes-' + pm, 'subs', cap(monthName(pm + '-01').split(' ')[0]), 'Mes completo']];
  return h`${fhero('Revisiones', '', h`<div class="say">¿Cómo ha ido?</div><div class="rvw" role="img" aria-label="${plural(n, 'día cerrado', 'días cerrados')} esta semana">${dw.map((d, i) => h`<span class="${did('noche-' + d) && 'on'} ${d === ref && 'now'}"><i>${did('noche-' + d) && ico('check')}</i>${'LMXJVSD'[i]}</span>`)}</div>`, 'semana')}${lens() !== 'trabajo' && daysCard(db(), st())}${Y.length > 0 && h`<div class="stcs">${Y.map(k => storyCard(k, 'Tu año'))}</div>`}<div class="pst">${C.map(([k, f, t, x]) => h`<button data-a="go" data-x="revision-${k}" data-f="${f}">${land(f)}<small>${x}</small><b>${t}</b>${did(k) && h`<i class="ok">${ico('check')}</i>`}</button>`)}</div>
    ${R.length > 0 && sec('Historial', h`<div class="rows">${R.slice(0, 40).map(r => row({ a: 'go', x: 'revision-' + r.id, title: RN[r.type], sub: r.learn || r.next || '', right: r.type === 'mes' ? monthName(r.key + '-01') : shortDate(r.key) }))}</div>`)}`;
};
V.revision = arg => {
  const type = arg.split('-')[0], key = arg.slice(type.length + 1); if (!RN[type] || !key) return V.revisiones(); if (type === 'semana') return week(key);
  const D = db(), ref = today(), ln = lens(), r = S.get('reviews', arg) || {}, nx = L.agenda(D, addDays(ref, 1), addDays(ref, 1), ln), foot = (l, fs) => h`<form id="rv" data-id="${arg}">${fs.map(([k, n, p]) => h`<div class="field"><label for="r-${k}">${n}</label><textarea id="r-${k}" data-r="${k}" rows="2" placeholder="${p || ''}">${r[k] || ''}</textarea></div>`)}</form><div class="btns">${btn(l, 'rvsave', arg, 'hot wide', 'check')}</div>`;
  if (type === 'dia') { const A = L.agenda(D, ref, ref, ln).filter(x => x.type !== 'task'), T = L.topThree(D, ref, ln), R = L.readiness(D.daily.find(d => d.id === ref));
    return h`${fhero('Empezar el día', '', h`<div class="say">${A.length + T.items.length ? plural(A.length + T.items.length, 'cosa hoy', 'cosas hoy') : 'Día libre'}</div><p class="under">${A.find(x => x.time) ? `La primera a las ${A.find(x => x.time).time}` : ''}</p>`, 'dia')}${sec('Agenda', A.length ? h`<div class="rows">${A.map(x => h`<div class="hour"><time>${x.time || 'Todo el día'}</time>${agRow(x)}</div>`)}</div>` : h`<p class="lead">Sin compromisos.</p>`)}${sec('Prioridades', h`<div class="rows">${T.items.map(x => taskRow(x.t, x.why))}</div>${!T.items.length && h`<p class="lead">Nada urgente.</p>`}`, more('Cambiar', 'pick3'))}${R?.easy && h`<div class="note">${ico('heart')}<div><p>${R.text}</p></div></div>`}<div class="btns">${btn('Empezar', 'rvday', arg, 'hot wide', 'sun')}</div>`; }
  if (type === 'noche') { const P = L.period(D, key, key, ref), left = D.tasks.filter(t => t.status !== 'done' && t.due && t.due <= key && L.inLens(ln)(t)), day = S.get('daily', key);
    const nd = P.done.filter(L.inLens(ln)).length + (ln !== 'trabajo' ? P.workouts.length : 0);
    return h`${fhero('Cerrar el día', '', h`<div class="say">${nd ? plural(nd, 'cosa hecha', 'cosas hechas') : '¿Cómo ha ido?'}</div><p class="under">${left.length > 0 && `${left.length} sin hacer`}</p>`, 'whoop')}${ln !== 'trabajo' && dayStrip(D, st(), key)}${sec('Qué has conseguido', P.done.length || P.workouts.length || P.wins.length ? h`<div class="rows">${P.done.filter(L.inLens(ln)).map(t => h`<div class="row" style="min-height:48px">${ico('check')}<span class="rt"><b>${t.title}</b></span></div>`)}${ln !== 'trabajo' && P.workouts.map(w => h`<div class="row" style="min-height:48px">${ico('gym')}<span class="rt"><b>${w.title}</b></span></div>`)}</div>` : h`<p class="lead">Nada registrado.</p>`)}${left.length > 0 && sec('Pendiente', h`<div class="rows">${left.map(t => h`<div class="task" style="margin-left:0"><span class="rt" style="padding:12px 0"><b>${t.title}</b></span>${btn('Mañana', 'tomorrow', t.id, 'sm soft')}${btn('Soltar', 'letgo', t.id, 'sm ghost')}</div>`)}</div><div class="btns">${left.length > 1 && btn('Pasar todo a mañana', 'tomall', left.map(t => t.id).join(','), 'sm')}</div>`)}${key === ref && sec('Ánimo', h`<div class="scl"><div role="radiogroup" aria-label="Ánimo">${MOOD.map((w, i) => h`<button data-a="mood" data-x="${i + 1}" role="radio" aria-checked="${day?.mood === i + 1}" aria-label="${w}">${face(i + 1)}</button>`)}</div></div>`, day?.mood && h`<span class="mute">${MOOD[day.mood - 1]}</span>`)}${nx.length > 0 && sec('Mañana', h`<div class="rows">${nx.slice(0, 5).map(agRow)}</div>`)}${foot('Cerrar el día', [['learn', 'Para recordar']])}`; }
  const a = key + '-01', b = monthEnd(a), P = L.period(D, a, b, ref), pa = addMonths(a, -1), Q = L.period(D, pa, addDays(a, -1), ref), per = ln !== 'trabajo', wrk = ln !== 'personal', In = L.inLens(ln), had = Q.done.length || Q.workouts.length || Q.flow.n, cur = b >= ref, F = l => l.filter(In).length;
  const mn = per ? SC.period(D, st(), a, b, stamp()) : null, tile = (n, t, v, q, f = x => num(x, 0)) => v ? h`<div data-f="${n[1]}"><span class="ric">${ico(n[0])}</span><b>${f(v)}</b><small>${t}</small>${had && q != null && Math.round(v) !== Math.round(q) && h`<em>${v > q ? '+' : '−'}${f(Math.abs(v - q))}</em>`}</div>` : '';
  const T1 = [tile(['check','tareas'], F(P.done) === 1 ? 'tarea hecha' : 'tareas hechas', F(P.done), F(Q.done)), per && tile(['gym','entrenos'], P.workouts.length === 1 ? 'entreno' : 'entrenos', P.workouts.length, Q.workouts.length), per && tile(['timer','entrenos'], 'horas entrenadas', P.minutes / 60, Q.minutes / 60, x => num(x)), per && tile(['moon','agenda'], 'horas de sueño, media', P.sleep, Q.sleep, x => num(x)), per && tile(['heart','dia'], '% de recuperación media', P.recovery, Q.recovery), wrk && tile(['star','comida'], P.wins.length === 1 ? 'logro' : 'logros', P.wins.length, Q.wins.length), wrk && tile(['work','carrera'], P.certs.length === 1 ? 'certificación' : 'certificaciones', P.certs.length, null), per && tile(['money','gastos'], 'gastados', P.flow.exp, Q.flow.exp, x => eur(x, false)), per && tile(['plane','viaje'], P.trips.length === 1 ? 'viaje' : 'viajes', P.trips.length, null)].filter(Boolean);
  const mv = [...P.reached.filter(In).map(g => ['objetivo-' + g.id, 'star', g.title, 'Conseguida']), ...P.moved.filter(In).filter(g => !P.reached.includes(g)).map(g => ['objetivo-' + g.id, 'target', g.title, 'Meta']), ...P.projects.filter(In).map(p => ['proyecto-' + p.id, 'folder', p.title, 'Proyecto'])], st0 = [...P.idle.filter(In).map(g => ['objetivo-' + g.id, 'target', g.title, 'Meta']), ...P.stale.filter(In).map(p => ['proyecto-' + p.id, 'folder', p.title, 'Proyecto'])], rl = l => h`<div class="rows">${l.slice(0, 8).map(([x, i, t, u]) => row({ a: 'go', x, icon: i, title: t, sub: u }))}</div>`, late = P.open.filter(In);
  return h`${fhero('Tu mes', h`${T1.length > 1 && ibtn('play', 'story', key, 'Ver el repaso del mes')}${ibtn('cal', 'go', 'revisiones', 'Otras revisiones')}`, h`<div class="wnav"><button data-a="go" data-x="revision-mes-${ym(pa)}" aria-label="Mes anterior">${ico('back')}</button><b>${cap(monthName(a))}</b><button data-a="go" data-x="revision-mes-${ym(addDays(b, 1))}" ${cur && 'disabled'} aria-label="Mes siguiente">${ico('next')}</button></div>${mn?.total != null ? h`<div class="huge">${SC.show(mn.total)}</div><p class="under">nota media de ${plural(mn.ok, 'día', 'días')}</p>` : h`<div class="say">${mv.length ? `${mv.length} ${mv.length === 1 ? 'avanza' : 'avanzan'}` : 'Sin notas aún'}</div>`}`, 'semana')}
    ${T1.length > 0 ? h`<div class="wdid vs">${T1}</div>${had && h`<p class="mute" style="margin-top:8px">vs. mes anterior</p>`}` : empty('Sin nada registrado', '', '')}
    ${mv.length > 0 && sec('Avanza', rl(mv))}${st0.length > 0 && cur && sec('Parado', rl(st0))}
    ${per && P.lived.length > 0 && sec('Vivido', h`<div class="rows">${P.lived.map(w => row({ a: 'wshow', x: w.id, icon: 'star', title: w.title }))}</div>`)}
    ${P.areas.length > 1 && sec('Tareas por área', bars(P.areas.map(([k, v]) => ({ t: AREAS[k] || 'Sin área', v })), v => plural(v, 'tarea', 'tareas')))}
    ${late.length > 0 && sec('Pendiente con fecha', h`<div class="rows">${late.slice(0, 8).map(t => taskRow(t))}</div>`, more('Reprogramar', 'replan'))}
    ${sec(S.get('reviews', arg) ? 'Mes cerrado' : 'Cerrar el mes', foot('Guardar revisión', [['learn', 'Qué has aprendido', ''], ['next', 'Qué ajustar el próximo mes', '']]))}`;
};
const rvPut = (id, v) => { const type = id.split('-')[0]; S.put('reviews', id, { ...(S.get('reviews', id) || {}), ...v, type, key: id.slice(type.length + 1) }); };
act.rvsave = id => { const v = {}; $$('[data-r]').forEach(i => { v[i.dataset.r] = i.value.trim(); }); rvPut(id, v); toast('Revisión guardada'); go('hoy'); };
act.rvday = id => { const T = L.topThree(db(), today(), lens()); if (!T.fixed && T.items.length) act.fix3(); rvPut(id, {}); go('hoy'); };
act.mood = n => { const d = today(); save('daily', d, { date: d, mood: +n }, true); };
act.tomorrow = id => { const t = S.get('tasks', id); S.patch('tasks', id, { due: addDays(today(), 1) }); toast('Pasa a mañana', 'Deshacer', () => S.patch('tasks', id, { due: t.due })); };
act.tomall = x => { const T = x.split(',').map(i => S.get('tasks', i)); T.forEach(t => S.patch('tasks', t.id, { due: addDays(today(), 1) })); toast(`${T.length} tareas pasan a mañana`, 'Deshacer', () => T.forEach(t => S.patch('tasks', t.id, { due: t.due }))); };
act.letgo = id => { const t = S.get('tasks', id); S.patch('tasks', id, { due: '' }); toast('Sin fecha', 'Deshacer', () => S.patch('tasks', id, { due: t.due })); };

/* ================= Avisos ================= */
V.avisos = () => {
  const N = L.notices(db(), today(), st(), lens()), g = [['Importante', 3], ['Pronto', 2], ['Sin prisa', 1]].map(([t, k]) => [t, N.filter(n => n.sev === k)]), top = g[0][1].length;
  return h`${fhero('Avisos', h`${bellAble() && ibtn('bell', 'bell', '', 'Avisos en el móvil')}${ibtn('gear', 'go', 'ajustes', 'Configurar avisos')}`, h`<div class="say">${N.length ? plural(N.length, 'aviso', 'avisos') : 'Todo en orden'}</div><p class="under">${top > 0 && plural(top, 'importante', 'importantes')}</p>`, 'avisos')}${!N.length && shows('Te avisa de', [['loop', 'Cobros', 'subs'], ['box', 'Pedidos', 'pedidos'], ['gift', 'Regalos', 'personas'], ['plane', 'Viajes', 'viaje'], ['money', 'Presupuesto', 'gastos'], ['target', 'Metas', 'metas']])}${g.map(([t, l]) => l.length > 0 && sec(t, h`<div class="rows">${l.map(noticeRow)}</div>`))}`;
};
