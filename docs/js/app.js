// Arranque, rutas, navegación y Ajustes.
import { fromBell } from './views-remind.js';
import { dressUp } from './picker.js';
import * as WX from './weather.js';
import { tile } from './brand.js';
import { land } from './land.js';
import { skyTop } from './scene.js';
import { dress, dock } from './chrome.js';
import { h, ico, today, addDays, stamp, relDate, longDate, plural, eur, sum, readNum, cap, uid, shortDate } from './util.js';
import * as S from './store.js';
import * as L from './logic.js';
import { act, cico, $, $$, sheet, closeSheet, closeAll, sheetOpen, toast, openForm, formState, hydrate, clearCharts, btn, row, ask } from './ui.js';
import { db, st, lens, go, head, fold, sec } from './core.js';
import { V, MODS, syncBar, captureState, rerender } from './views-main.js';
import './views-life.js';
import './views-gifts.js';
import './views-media.js';
import { calcDraw } from './views-home.js';
import './views-order.js';
import './views-parcel.js';
import * as AI from './myai.js';
import { line as bellLine, able as bellAble } from './views-bell.js';
import { start as bellStart } from './alarm.js';
import { line as copyLine, opener } from './views-copy.js';
import * as CP from './copy.js';
import { offer as moveOffer, start as moveStart } from './views-move.js';
import './views-work.js';
import './views-trip.js';
import './views-week.js';
import './views-recap.js';
import './views-sky.js';
import './views-mode.js';
import { BLOCKS as HOY } from './modes.js';
import './ai.js';
import * as IO from './io.js';
import * as G from './gcal.js';
import * as M from './mail.js';
import * as WL from './wlive.js';
import './views-money.js';
import './views-fund.js';
import './views-sport.js';
import './views-day.js';
import './views-food.js';
import './views-fullday.js';
import './views-history.js';
import './views-balance.js';
import './views-rate.js';
import './views-note.js';
import './views-zone.js';
import { autoBrief } from './views-ai.js';

/* ================= Ajustes ================= */
const GR = { dinero: 'Dinero', personal: 'Viajes y regalos', trabajo: 'Certificaciones', proyectos: 'Proyectos', tareas: 'Tareas', objetivos: 'Objetivos' };
const sw = (a, x, on, t) => h`<label class="switch"><input type="checkbox" data-c="${a}" data-x="${x}" ${on ? 'checked' : ''}><i></i><span>${t}</span></label>`;
const seg = (k, cur, o) => h`<div class="seg" role="radiogroup">${Object.entries(o).map(([v, n]) => h`<button role="radio" aria-checked="${String(cur) === v}" data-a="setv" data-x="${k}|${v}">${n}</button>`)}</div>`;
const file = (id, label, acc, i, f) => h`<label class="${!i && 'btn sm soft'}" data-f="${f}">${i && h`<i>${ico(i)}</i>`}${label}<input type="file" id="${id}" accept="${acc}" style="display:none"></label>`;
/* ---------- Conexiones ---------- */
const LOGO = { gmail: 'gmail', gcal: 'gcal', google: 'google', whoop: 'whoop', chatgpt: 'chatgpt' };
const conn = (icon, t, sub, b) => h`<div class="row">${LOGO[icon] ? tile(LOGO[icon], 'sm') : cico(icon)}<span class="rt"><b>${t}</b>${sub && h`<small role="status">${sub}</small>`}</span>${b}</div>`;
const links = s => {
  const g = G.conf(), m = M.conf(), n = g.cals.filter(x => x.on);
  return sec('Conexiones', h`<div class="rows">${S.own ? conn('google', 'Gmail y Google Calendar', g.on || m.on ? window.claude.google.on() ? joinS([m.on && 'Gmail', g.on && plural(n.length, 'calendario', 'calendarios')]) : 'Por actualizar' : '', btn(g.on || m.on ? 'Gestionar' : 'Conectar', g.on || m.on ? 'gown' : 'gauth', '', 'sm soft')) : conn('gcal', 'Google Calendar', g.on ? G.warning() || n.map(x => x.name).join(', ') : 'Solo lectura', btn(g.on ? 'Gestionar' : 'Conectar', g.on ? 'gman' : 'gcon', '', 'sm soft'))}
    ${!S.own && conn('gmail', 'Gmail', m.on ? M.warning() || (M.state.at ? `Leído a las ${stamp(M.state.at).time}` : 'Conectado') : 'Solo lectura', btn(m.on ? 'Desconectar' : 'Conectar', m.on ? 'moff' : 'mcon', '', 'sm soft'))}
    ${conn('whoop', 'WHOOP', WL.on() ? WL.line() : s.whoopAt ? `Al día hasta el ${shortDate(s.whoopTo || s.whoopAt)}` : '', WL.need() ? btn('Renovar', 'whperm', '', 'sm hot') : btn(WL.on() ? 'Gestionar' : s.whoopAt ? 'Actualizar' : 'Conectar', 'whoop', '', 'sm soft'))}
    ${conn('bank', 'Banco', 'CSV', file('i-bank', 'Importar', '.csv,text/csv,.txt'))}
    ${!S.own && conn('chatgpt', 'ChatGPT y Meta AI', '', btn('Abrir', 'go', 'ias', 'sm soft'))}</div>`);
};
act.gman = () => sheet('Google Calendar', h`<div class="rows">${row({ a: 'gman1', x: 'gcon', pre: tile('gcal', 'sm'), title: 'Elegir calendarios' })}${row({ a: 'gman1', x: 'gref', icon: 'loop', title: 'Actualizar ahora' })}${row({ a: 'gman1', x: 'goff', icon: 'x', title: 'Desconectar' })}</div>`, { cls: 'small' });
const joinS = a => a.filter(Boolean).join(' · ');
/* ---------- Google en la app propia: permiso directo entre el móvil y Google ---------- */
const CID = /^\d+-[\w-]+\.apps\.googleusercontent\.com$/, ext = (u, t) => h`<a class="btn sm soft" href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
/** `want`: qué activar al volver. Sin nada, activa las dos cosas la primera vez y después solo renueva. */
act.gauth = async (want, b) => {
  if (!WL.conf().url) return act.gonce(want, b); if (!navigator.onLine) return toast('Sin conexión'); if (b) b.disabled = true;
  try { const r = await window.claude.google.server(); closeAll(); return await gread(r, want); }
  catch (e) { if (!e?.code) console.error('Google', e); return e?.code === 'upstream_error' ? toast('Tu servidor no responde') : act.gserv(want); }
  finally { if (b?.isConnected) b.disabled = false; }
};
/** Permiso duradero, guardado en el servidor propio. */
act.gserv = want => {
  const u = WL.conf().url, back = u + '/google/vuelta', id = st().gid, el = sheet('Google automático', h`<ol class="steps"><li><b>Añade esta dirección</b><p>Dentro de tu cliente, en «URIs de redireccionamiento autorizados».</p><code>${back}</code><div class="btns">${btn('Copiar', 'gcopy', back, 'sm soft', 'copy')}${ext('https://console.cloud.google.com/auth/clients', 'Abrir')}</div></li>
    <li><b>Publica la app</b><p>Toca «Publicar aplicación».</p><div class="btns">${ext('https://console.cloud.google.com/auth/audience', 'Abrir')}</div></li>
    <li><b>Da permiso</b><p>Con tu clave de Norte y el secreto del cliente.</p><div class="btns">${btn('Copiar clave', 'whkey', '', 'sm soft', 'copy')}${ext(`${u}/google?app${id ? '&id=' + encodeURIComponent(id) : ''}`, 'Abrir')}</div></li></ol>`, { foot: h`${btn('Solo una hora', 'gonce', want || '', 'ghost')}${btn('Conectar', 'gsgo', '', 'hot wide')}` });
  act.gsgo = async (x, b) => { b.disabled = true; try { const r = await window.claude.google.server(); if (el.isConnected) closeSheet(true); await gread(r, want); } catch (e) { toast({ sin_conectar: 'Falta el paso 3', reconectar: 'El permiso ha caducado. Repite el paso 3', config: 'Google rechaza el ID o el secreto', clave: 'La clave del servidor no coincide' }[e?.code] || 'Tu servidor no responde'); } finally { if (b.isConnected) b.disabled = false; } };
};
act.gonce = async (want, b) => {
  const id = st().gid, sh = b?.closest('.sheet'); if (!id) return act.gsetup(want); if (!navigator.onLine) return toast('Sin conexión'); const was = b?.innerHTML; if (b) b.disabled = true; let r;
  try { r = await window.claude.google.connect(id); }
  catch (e) { const T = { popup: 'El móvil ha bloqueado la ventana. Prueba otra vez.', offline: 'Google no responde.', not_granted: 'No has dado permiso.', login: 'Google no reconoce ese ID.' }[e?.code]; if (!e?.code) console.error('Google', e); return T ? toast(T, e.code === 'login' ? 'Revisar' : '', () => act.gsetup(want)) : undefined; }
  finally { if (b?.isConnected) { b.disabled = false; b.innerHTML = was; } }
  if (sh?.isConnected) closeSheet(true); return gread(r, want);
};
async function gread(r, want) {
  const first = !M.conf().on && !G.conf().on;
  if (!r.mail && !r.cal) return toast('Marca Gmail y Calendar en la ventana de Google'); toast('Leyendo Google…');
  if (r.mail && (first || want === 'mail' || M.conf().on)) { if (M.conf().on) await M.refresh(); else if (!await M.connect('vida')) return sheet('Gmail', h`<p class="lead">${M.explain()}</p>`, { cls: 'small', foot: btn('Entendido', 'close') }); }
  if (r.cal && G.conf().on) await G.refresh(); else if (r.cal && (first || want === 'cal')) return act.gcon();
  toast(M.warning() || G.warning() || 'Google al día'); rerender();
}
act.gsetup = want => {
  const o = location.origin, el = sheet('Conectar Google', h`<ol class="steps"><li><b>Crea el acceso</b><p>Tipo: Web application.</p>${ext('https://console.cloud.google.com/auth/overview/personal', 'Abrir')}</li>
    <li><b>Añade este origen</b><p>Dentro del cliente, en «Authorized JavaScript origins».</p><code>${o}</code><div class="btns">${btn('Copiar', 'gcopy', o, 'sm soft', 'copy')}${ext('https://console.cloud.google.com/auth/clients', 'Abrir')}</div></li>
    <li><b>Activa las dos API</b><div class="btns">${ext('https://console.cloud.google.com/apis/library/gmail.googleapis.com', 'Gmail')}${ext('https://console.cloud.google.com/apis/library/calendar-json.googleapis.com', 'Calendar')}</div></li>
    <li><b>Pega el ID de cliente</b><input id="gid" value="${st().gid || ''}" placeholder="…apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="ID de cliente"></li></ol>`, { sec: 'correo', foot: btn('Conectar', 'gidsave', '', 'hot wide') });
  act.gidsave = () => { const v = $('#gid', el).value.trim(); if (/^GOCSPX/.test(v)) return toast('Eso es el secreto. Hace falta el ID de cliente'); if (!CID.test(v)) return toast('El ID acaba en .apps.googleusercontent.com'); S.setSettings({ gid: v }); closeSheet(true); act.gauth(want); };
};
act.gcopy = async t => { try { await navigator.clipboard.writeText(t); toast('Copiado'); } catch { toast('No se pudo copiar'); } };
/* ---------- Permisos: todo lo que Norte hace o lee por su cuenta, en un sitio ---------- */
V.permisos = () => {
  const s = st(), n = AI.used(s), o = (icon, t, on, sub, b) => conn(icon, t, on ? sub || 'Activado' : 'Apagado', b), b = (on, off, onA) => btn(on ? 'Quitar' : 'Conectar', on ? off : onA, '', 'sm soft');
  return h`${head('Permisos')}${sec('Lee por ti', h`<div class="rows">${o('gmail', 'Gmail', M.conf().on, 'Solo lectura', b(M.conf().on, 'moff', 'gauth'))}${o('gcal', 'Google Calendar', G.conf().on, 'Solo lectura', b(G.conf().on, 'goff', 'gauth'))}${o('whoop', 'WHOOP', WL.on(), 'Solo lectura', btn(WL.on() ? 'Gestionar' : 'Conectar', 'whoop', '', 'sm soft'))}</div>`)}
    ${bellAble() && sec('Te avisa', h`<div class="rows">${row({ a: 'bell', icon: 'bell', title: 'Avisos en el móvil', sub: bellLine() })}</div>`)}
    ${sec('El tiempo', h`<div class="rows">${row({ a: 'skyset', icon: 'suncl', title: WX.home()?.name || 'Elegir lugar', sub: WX.home() ? 'Open-Meteo recibe el lugar' : 'Apagado' })}</div>`)}
    ${sec('Tu IA', h`<div class="setc">${sw('flag', 'foodAi', !!s.foodAi, 'Calcular la comida')}${sw('flag', 'askAi', !!s.askAi, 'Responder preguntas')}<div class="aiu"><span><b>${n}</b> de ${s.aiLimit} este mes</span><i class="meter"><u style="width:${Math.min(100, n / Math.max(1, s.aiLimit) * 100).toFixed(0)}%"></u></i><div class="stp"><button data-a="aimax" data-x="-25" aria-label="Bajar el tope">${ico('minus')}</button><button data-a="aimax" data-x="25" aria-label="Subir el tope">${ico('plus')}</button></div></div></div><div class="rows" style="margin-top:12px">${!AI.ready() && row({ a: 'whoop', icon: 'bolt', title: 'Conectar tu servidor', sub: 'La IA pasa por él' })}${row({ a: 'go', x: 'ias', icon: 'share', title: 'Qué se comparte' })}</div>`)}`;
};
act.aimax = d => S.setSettings({ aiLimit: Math.max(0, Math.min(1000, Math.round((+st().aiLimit || 0) / 25) * 25 + +d)) });
act.gown = () => { const m = M.conf().on, g = G.conf().on; sheet('Google', h`<div class="rows">${row({ a: 'gman1', x: 'gauth', icon: 'loop', title: 'Actualizar' })}${!window.claude.google.auto() && WL.conf().url && row({ a: 'gman1', x: 'gserv', icon: 'bolt', title: 'Actualizar siempre solo' })}${row({ a: 'gman1', x: 'gcon', pre: tile('gcal', 'sm'), title: g ? 'Elegir calendarios' : 'Añadir calendario' })}${row({ a: 'gman1', x: m ? 'moff' : 'mcon', pre: tile('gmail', 'sm'), title: m ? 'Dejar de leer Gmail' : 'Leer Gmail' })}${g && row({ a: 'gman1', x: 'goff', pre: tile('gcal', 'sm'), title: 'Dejar de leer el calendario' })}${row({ a: 'gman1', x: 'gquit', icon: 'x', title: 'Desconectar Google' })}</div>`, { cls: 'small' }); };
act.gquit = () => ask('Desconectar Google', 'En Google no se borra nada.', 'Desconectar', async () => { M.disconnect(); G.disconnect(); toast(await window.claude.google.revoke() ? 'Google desconectado' : 'Google no ha confirmado la retirada. Revísalo en tu cuenta'); });
act.gman1 = k => { closeSheet(true); act[k](); };
let gdraft = [];
const gdraw = () => { const el = $('#gcals'); if (el) el.innerHTML = String(h`${gdraft.map((c, i) => h`<div style="padding:12px 0"><div class="task" style="margin-left:0"><button class="tick ${c.on && 'on'}" data-a="gpick" data-x="${i}" aria-pressed="${c.on}" aria-label="Mostrar ${c.name}">${ico('check')}</button><button class="row" data-a="gpick" data-x="${i}"><span class="rt"><b>${c.name}</b></span></button></div>${c.on && h`<div class="seg" role="radiogroup" aria-label="Ámbito de ${c.name}">${[['personal', 'Personal'], ['trabajo', 'Trabajo']].map(([k, n]) => h`<button role="radio" aria-checked="${c.area === k}" data-a="garea" data-x="${i}|${k}">${n}</button>`)}</div>`}</div>`)}`); };
act.gcon = async (x, b) => {
  if (S.own && !window.claude.google.on()) return act.gauth('cal'); if (S.sync.mode === 'local') return toast('Google Calendar solo funciona con Norte abierto dentro de Claude');
  const was = b?.innerHTML; if (b) { b.disabled = true; b.textContent = 'Leyendo calendarios…'; }
  let list; try { list = await G.calendars(); } catch (e) { console.error('Google Calendar', e); return sheet('No se pudo conectar', h`<p class="lead">${G.explain(e?.code)}</p>`, { cls: 'small', foot: btn('Entendido', 'close') }); }
  finally { if (b) { b.disabled = false; b.innerHTML = was; } }
  if (!list.length) return toast('Tu cuenta de Google no tiene calendarios');
  const c = G.conf(); gdraft = list.map(l => { const o = c.cals.find(k => k.id === l.id); return { id: l.id, name: l.name, on: o ? o.on : !c.on && l.own, area: o?.area || 'personal' }; });
  sheet('Tus calendarios', h`<div class="rows" id="gcals"></div>`, { foot: btn('Guardar', 'gsave', '', 'wide') }); gdraw();
};
act.gpick = i => { gdraft[i].on = !gdraft[i].on; gdraw(); };
act.garea = x => { const [i, k] = x.split('|'); gdraft[i].area = k; gdraw(); };
act.gsave = () => { const n = gdraft.filter(c => c.on).length; if (!n) return toast('Marca al menos un calendario'); G.save(gdraft); closeSheet(true); toast(`${plural(n, 'calendario conectado', 'calendarios conectados')}`); };
act.gref = async () => { if (S.own && !window.claude.google.on()) return act.gauth(); toast('Leyendo Google Calendar…'); await G.refresh(); toast(G.warning() || 'Google Calendar actualizado'); };
act.goff = () => ask('Desconectar Google Calendar', 'En Google no se borra nada.', 'Desconectar', () => { G.disconnect(); toast('Google Calendar desconectado'); });

let kept = null; navigator.storage?.persisted?.().then(v => { kept = v; }).catch(() => {});
act.keep = async () => { kept = await navigator.storage?.persist?.().catch(() => false) || false; toast(kept ? 'El móvil conservará tus datos' : 'El móvil no lo permite. Guarda copias'); rerender(); };
const joinP = s => [M.conf().on && 'Gmail', G.conf().on && 'Calendar', WL.on() && 'WHOOP', WX.home() && 'El tiempo', (s.foodAi || s.askAi) && 'IA'].filter(Boolean).join(' · ') || 'Todo apagado';
V.ajustes = () => {
  const s = st(), p = S.pending(), used = s.aiUse === today().slice(0, 7) ? s.aiCount : 0, old = S.all('memory').length;
  return h`${head('Ajustes')}${!(S.own && S.sync.mode === 'cloud' && !S.sync.error) && syncBar()}${links(s)}
    ${sec('Mi día', h`<div class="quick">${[['setup', 'sun', 'Horario', 'agenda'], ['foodgoal', 'food', 'Mis datos', 'comida'], ['budgets', 'money', 'Presupuesto', 'gastos'], ['accesos', 'grid', 'Accesos', 'proyectos'], ['daymode', 'loop', 'Cómo es hoy', 'dia'], ['inicio', 'gear', 'Puesta a punto', 'carrera']].map(([a, i, t, f]) => h`<button data-a="${a}" data-f="${f}"><i>${ico(i)}</i>${t}</button>`)}</div>`)}
    ${!S.own && sec('Claude puede ver', h`${sw('flag', 'aiFin', s.aiFin, 'Mi dinero')}${sw('flag', 'aiHealth', s.aiHealth, 'Mi salud, comidas y entrenos')}${G.conf().on && sw('flag', 'aiCal', s.aiCal, 'Mi Google Calendar')}${M.conf().on && sw('flag', 'aiMail', s.aiMail, 'Remitente, asunto y extracto de mi correo')}<h3 style="margin-top:18px">Uso</h3>${sw('flag', 'autoBrief', s.autoBrief, 'Resumen automático al abrir la app')}<div class="field inline"><label for="ail">Consultas al mes, llevas ${used}</label><input id="ail" data-set="aiLimit" inputmode="numeric" value="${s.aiLimit}"></div>`)}
    ${sec('Apariencia', h`${seg('theme', s.theme, { auto: 'Automática', light: 'Clara', dark: 'Oscura' })}${S.own && h`<div class="setc" style="margin-top:12px">${sw('flag', 'full', s.full, 'Pantalla completa')}</div>`}`)}
    ${fold('Pantalla Hoy', h`${sw('flag', 'compact', s.compact, 'Vista compacta')}${s.hoy.filter(k => HOY[k]).map((k, i) => h`<div class="task" style="margin-left:0"><span style="flex:1">${sw('hoy', k, true, HOY[k])}</span><button class="ib" data-a="hoyup" data-x="${k}" ${i ? '' : 'disabled'} aria-label="Subir ${HOY[k]}" style="${i ? '' : 'opacity:.3'}">${ico('up')}</button></div>`)}${Object.keys(HOY).filter(k => !s.hoy.includes(k)).map(k => sw('hoy', k, false, HOY[k]))}<div class="btns">${btn('Orden inicial', 'hoyreset', '', 'sm soft', 'loop')}</div>
      <div class="two"><div class="field"><label for="ds">Mi día empieza</label><input type="time" id="ds" data-set="dayStart" value="${s.dayStart}"></div><div class="field"><label for="de">Y termina</label><input type="time" id="de" data-set="dayEnd" value="${s.dayEnd}"></div></div>`, 'sun')}
    ${fold('Avisos', h`${bellAble() && h`<div class="rows" style="margin-bottom:14px">${row({ a: 'bell', icon: 'bell', title: 'En el móvil', sub: bellLine() })}</div>`}${seg('noticeLevel', s.noticeLevel, { minimo: 'Solo importantes', normal: 'Todos' })}<div style="margin-top:12px">${Object.entries(GR).map(([k, n]) => sw('mute', k, !s.mutedNotices.includes(k), n))}</div><div class="two"><div class="field"><label for="qf">Silencio desde</label><input type="time" id="qf" data-set="quietFrom" value="${s.quietFrom}"></div><div class="field"><label for="qt">Hasta</label><input type="time" id="qt" data-set="quietTo" value="${s.quietTo}"></div></div><div class="field inline"><label for="stl">Proyecto parado, en días</label><input id="stl" data-set="stale" inputmode="numeric" value="${s.stale}"></div>`, 'bell')}
    ${fold('Menú Más', Object.entries(MODS).map(([k, m]) => sw('mod', k, !s.hidden.includes(k), m[0])), 'grid')}
    <div class="rows" style="margin-top:26px">${S.own && row({ col: 1, a: 'go', x: 'permisos', icon: 'lock', title: 'Permisos', sub: joinP(s) })}${moveOffer() && row({ col: 1, a: 'mudar', icon: 'home', title: 'Dirección propia' })}${row({ col: 1, a: 'go', x: 'historico', icon: 'down', title: 'Importar histórico' })}</div>
    ${sec('Datos', h`<p class="mute">${S.own && S.sync.mode === 'cloud' ? CP.on() ? '' : s.bakAt ? `Última copia: ${relDate(s.bakAt)}` : 'Sin copia de seguridad' : { cloud: p ? `${plural(p, 'cambio', 'cambios')} por sincronizar` : S.ready() ? 'Todo sincronizado' : 'Conectando…', local: 'Guardado en este navegador', lost: 'Sin acceso a la nube', connecting: 'Conectando…' }[S.sync.mode]}</p>${S.own && h`<div class="rows" style="margin-top:12px">${row({ a: 'copia', icon: 'shield', title: 'Copia automática', sub: copyLine(), right: ico('next') })}</div>`}<div class="quick" style="margin-top:12px">${S.own && kept === false && h`<button data-a="keep" data-f="casa"><i>${ico('lock')}</i>Proteger</button>`}<button data-a="backup" data-f="gastos"><i>${ico('down')}</i>Guardar copia</button>${file('i-json', 'Restaurar', '.json,application/json', 'up', 'viaje')}<button data-a="icsout" data-f="agenda"><i>${ico('cal')}</i>Sacar agenda</button>${file('i-ics', 'Traer agenda', '.ics,text/calendar', 'cal', 'subs')}${old > 0 && h`<button data-a="memdel" data-f="ias"><i>${ico('spark')}</i>Olvidar mis datos</button>`}<button data-a="wipe" class="bad del">${ico('trash')}${S.own ? 'Borrar todo' : 'Vaciar'}</button></div>`)}<p class="nver">Norte 3.0</p>`;
};
act.memdel = () => { const M1 = S.all('memory'), P = S.all('proposals').filter(p => p.kind === 'memory'); ask('Borrar datos sobre mí', `${plural(M1.length, 'nota', 'notas')}.`, 'Borrar', () => { M1.forEach(m => S.del('memory', m.id)); P.forEach(m => S.del('proposals', m.id)); toast('Borrado', 'Deshacer', () => { M1.forEach(m => S.put('memory', m.id, m)); P.forEach(m => S.put('proposals', m.id, m)); }); }, true); };
act.setv = x => { const [k, v] = x.split('|'); S.setSettings({ [k]: v }); };
const flip = (a, k) => a.includes(k) ? a.filter(x => x !== k) : [...a, k];
document.addEventListener('change', async e => {
  const t = e.target, s = st();
  if (t.dataset.c) { const k = t.dataset.x, f = { flag: () => S.setSettings({ [k]: t.checked }), hoy: () => S.setSettings({ hoy: flip(s.hoy, k), hoyV: 5 }), mute: () => S.setSettings({ mutedNotices: flip(s.mutedNotices, k) }), mod: () => S.setSettings({ hidden: flip(s.hidden, k) }) }[t.dataset.c]; f?.(); return; }
  if (t.dataset.set) { const k = t.dataset.set, n = t.type !== 'time'; const v = n ? readNum(t.value) : t.value; if (v === '' || v == null || v < 0) { toast('Ese valor no es válido'); t.value = s[k]; return; } S.setSettings({ [k]: n ? Math.round(v) : v }); toast('Ajuste guardado'); return; }
  const imp = { 'i-json': impJson, 'i-ics': impIcs, 'i-bank': impBank }[t.id]; if (!imp || !t.files[0]) return;
  try { await imp(await IO.readText(t.files[0])); } catch (err) { console.error(err); sheet('No se pudo importar', h`<p class="lead">${err instanceof SyntaxError ? 'El archivo está dañado o no es una copia de Norte.' : err.message}</p>`, { cls: 'small', foot: btn('Entendido', 'close') }); } t.value = '';
});
act.hoyreset = () => { const old = { hoy: st().hoy, hoyV: 5 }; S.setSettings({ hoy: S.DEFAULTS.hoy, hoyV: 5 }); toast('Orden inicial', 'Deshacer', () => S.setSettings(old)); };
act.hoyup = k => { const a = [...st().hoy], i = a.indexOf(k); if (i > 0) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; S.setSettings({ hoy: a, hoyV: 5 }); } };
act.wipe = () => S.own ? ask('Borrar todo', 'Se borran todos tus datos y fotos de este móvil. No se puede deshacer. ', 'Borrar para siempre', () => window.claude.wipe(), true) : S.pending() ? toast('Espera a que se sincronicen los cambios pendientes') : S.sync.mode !== 'cloud' ? toast('Ahora mismo esta copia es la única disponible') : ask('Vaciar este dispositivo', 'Tus datos siguen en la nube.', 'Borrar', () => { S.wipeLocal(); toast('Copia local borrada'); });

const exportTo = async (n, t, ty) => { try { await IO.saveFile(n, t, ty); toast(S.own ? 'Guardado en Descargas' : 'Archivo preparado'); return true; } catch (e) { console.error(e); if (e?.code !== 'user_declined') toast('No se pudo descargar el archivo'); } };
act.backup = async () => { if (await exportTo(`norte-${today()}.json`, JSON.stringify(S.own ? { ...S.dump(), fotos: await window.claude.photos.out() } : S.dump(), null, 1), 'application/json') ) { if (S.own) S.setSettings({ bakAt: today() }); return true; } };
act.icssave = (E, n) => exportTo(n, IO.makeICS(E), 'text/calendar');
act.icsout = () => { const D = db(), r = today(), E = [...D.events.filter(e => L.inLens(lens())(e) && L.occurs(e, r, addDays(r, 366)).length), ...(lens() === 'trabajo' ? [] : D.trips.flatMap(t => (t.bookings || []).map((b, i) => ({ id: `${t.id}-${i}`, title: b.t, date: b.date, time: b.time, place: t.title }))).filter(b => b.date >= r))]; if (!E.length) return toast('No hay eventos futuros que exportar'); exportTo('norte-agenda.ics', IO.makeICS(E), 'text/calendar'); };
const preview = (title, body, yes, fn) => { sheet(title, body, { foot: h`${btn('Cancelar', 'close', '', 'ghost')}${btn(yes, 'impok', '', 'wide')}` }); act.impok = () => { closeSheet(true); fn(); }; };
function impJson(t) { let back = false; const o = JSON.parse(t), l = S.open(S.checkDump(o)); if (!l.length) throw new Error('La copia no contiene datos.'); preview('Restaurar copia', h`<p class="lead">${plural(l.length, 'elemento', 'elementos')} del ${longDate(stamp(Date.parse(o.exportedAt) || Date.now()).date)}.</p>${S.buried(l) > 0 && h`<label class="switch"><input type="checkbox" id="i-all"><i></i><span>Recuperar también ${plural(S.buried(l), 'elemento borrado', 'elementos borrados')}</span></label>`}`, 'Restaurar', async () => { let L = l; const all = back; if (S.own) { const f = await window.claude.photos.in(o.fotos); L = l.filter(([c, d]) => c !== 'photos' || f.has(d.asset)); } toast(`${plural(S.restore(L, all), 'elemento restaurado', 'elementos restaurados')}`); }); const c = $('#i-all'); if (c) c.onchange = () => { back = c.checked; }; }
opener(impJson);
function impIcs(t) {
  const { events, skipped } = IO.parseICS(t), r = today(), have = new Set(S.all('events').map(e => e.uid + '|' + (e.rid || e.date))), N = events.filter(e => L.occurs(e, addDays(r, -7), addDays(r, 730)).length && !(e.uid && have.has(e.uid + '|' + (e.rid || e.date)))), pa = N.filter(e => e.partial).length;
  if (!N.length) throw new Error('No hay eventos nuevos a partir de esta semana.'); preview('Importar calendario', h`<p class="lead">${plural(N.length, 'evento nuevo', 'eventos nuevos')} a partir de esta semana.${pa > 0 && ` ${plural(pa, 'tiene', 'tienen')} una repetición especial y solo se importa la primera fecha.`}${skipped > 0 && ` ${skipped} cancelados o sin fecha se omiten.`}</p><div class="rows">${N.slice(0, 6).map(e => row({ title: e.title, sub: cap(longDate(e.date)) + (e.time ? `, ${e.time}` : '') }))}</div><div class="field"><label>¿De qué ámbito son?</label><div class="seg"><button role="radio" aria-checked="true" data-a="icsk" data-x="evento">Personal</button><button role="radio" aria-checked="false" data-a="icsk" data-x="trabajo">Trabajo</button></div></div>`, 'Importar', () => { const M = N.map(e => { const { partial, ...x } = e; return S.put('events', null, { ...x, type: k }); }); toast(`${M.length} eventos importados`, 'Deshacer', () => M.forEach(e => S.del('events', e.id))); });
  let k = 'evento'; act.icsk = (v, b) => { k = v; $$('[data-a=icsk]').forEach(x => x.setAttribute('aria-checked', x === b)); };
}
function impBank(t) { const { rows } = IO.parseBank(t), N = rows.filter(r => r.type === 'gasto' && !S.get('tx', r.id)); if (!N.length) throw new Error('No hay gastos nuevos en ese archivo.'); preview('Importar gastos', h`<p class="lead">${plural(N.length, 'gasto nuevo', 'gastos nuevos')} · ${eur(sum(N, r => r.amount))}</p><div class="rows">${N.slice(0, 8).map(r => row({ title: r.title || 'Sin concepto', sub: `${shortDate(r.date)}${r.cat ? ' · ' + r.cat : ''}`, right: eur(r.amount) }))}</div>`, 'Importar', () => { N.forEach(r => S.put('tx', r.id, r)); toast(plural(N.length, 'gasto importado', 'gastos importados'), 'Deshacer', () => N.forEach(r => S.del('tx', r.id))); }); }

/* ================= Rutas ================= */
const TABS = [['hoy', 'Hoy', 'sun'], ['gastos', 'Gastos', 'money'], ['comida', 'Comida', 'food'], ['deporte', 'Entrenos', 'gym'], ['ocio', 'Ocio', 'tv']];
const ARG = ['proyecto', 'objetivo', 'viaje', 'entrenodia', 'entreno', 'revision', 'nota', 'casa', 'pedido', 'estudio'];
let route = '', stale = false, inT = 0; const scroll = {};
function parse() { const r = decodeURIComponent(location.hash.slice(1)) || 'hoy', a = ARG.find(x => r.startsWith(x + '-')); return a ? [a, r.slice(a.length + 1), r] : [V[r] ? r : 'hoy', '', V[r] ? r : 'hoy']; }
/** Las pantallas sin cabecera propia la reciben aquí: título sobre la sierra, con su línea de contexto. */
const SEC = { gastos: 'gastos', suscripciones: 'subs', fondo: 'gastos', zona: 'zona', carrera: 'carrera', estudio: 'carrera', objetivos: 'metas', objetivo: 'metas', proyectos: 'proyectos', proyecto: 'proyectos', viajes: 'viaje', viaje: 'viaje', vivienda: 'casa', casa: 'casa', pedidos: 'pedidos', pedido: 'pedidos', comida: 'comida', deporte: 'entrenos', entreno: 'entrenos', entrenodia: 'entrenos', cuaderno: 'entrenos', nota: 'entrenos', dia: 'dia', revision: 'semana', revisiones: 'semana', agenda: 'agenda', tareas: 'tareas', bandeja: 'tareas', correo: 'correo', personas: 'personas', planes: 'planes', ocio: 'ocio', avisos: 'avisos', ajustes: 'ajustes', historico: 'ajustes', permisos: 'ajustes', ias: 'ias', asistente: 'ias' };
function frame(v, name) {
  document.documentElement.dataset.sec = v.querySelector('.fh')?.dataset.f || SEC[name] || 'norte';
  const t = v.firstElementChild; if (t?.matches('.hero.mini') && SEC[name]) { t.className = 'fh low'; t.dataset.f = SEC[name]; delete t.dataset.scene; t.insertAdjacentHTML('afterbegin', String(land(SEC[name], true))); document.documentElement.dataset.sec = SEC[name]; return; } if (!t?.classList.contains('top')) return;
  const H = document.createElement('header'), k = SEC[name]; v.prepend(H);
  if (k) { H.className = 'fh low'; H.dataset.f = k; H.innerHTML = String(land(k, true)); } else { H.className = 'hero mini'; H.dataset.scene = name; } H.append(t);
  for (let n = H.nextElementSibling; n && (n.tagName === 'H1' || n.matches('p.lead')); n = H.nextElementSibling) { if (n.tagName === 'P') n.className = k ? 'under' : 'sub'; H.append(n); }
}
function render() {
  const v = $('#view'), f = document.activeElement;
  if (f && v.contains(f) && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName) && !['checkbox', 'file'].includes(f.type)) { stale = true; return; }
  stale = false; const [name, arg, full] = parse(), moved = full !== route; if (moved && route) scroll[route] = scrollY;
  const s = st(), m = s.theme; m === 'auto' ? document.documentElement.removeAttribute('data-mode') : document.documentElement.setAttribute('data-mode', m);
  if (!S.hasAny() && !S.ready() && !S.sync.late && S.sync.mode !== 'lost') { if (!$('.splash')) v.innerHTML = '<div class="skel" aria-label="Cargando"><i></i><i></i><i></i><i></i></div>'; }
  else try {
    const keep = $('#rv') && !moved ? $$('[data-r]').map(i => [i.id, i.value]) : [];
    v.innerHTML = String(V[name](arg)); keep.forEach(([id, x]) => { const i = document.getElementById(id); if (i) i.value = x; });
  } catch (e) { console.error(e); v.innerHTML = String(h`${head('Algo ha fallado')}<div class="empty"><p>Tus datos siguen guardados.</p>${btn('Ir a Hoy', 'go', 'hoy')}</div>`); }
  frame(v, name); hydrate(v); clearCharts(); if (name === 'vivienda') calcDraw();
  const tab = { gastos: 'gastos', suscripciones: 'gastos', fondo: 'gastos', comida: 'comida', deporte: 'deporte', entreno: 'deporte', entrenodia: 'deporte', cuaderno: 'deporte', nota: 'deporte', ocio: 'ocio' }[name] || (['hoy', 'dia'].includes(name) ? 'hoy' : '');
  document.body.dataset.v = name; const hd = $('.fh', v), tone = hd ? getComputedStyle(hd).getPropertyValue('--s1').trim() : skyTop();
  dock(TABS, tab);
  const on = $('.tabs [aria-current=true]', v), bar = on?.parentElement; if (bar) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  if (moved) { if (!route) { v.classList.add('in'); clearTimeout(inT); inT = setTimeout(() => v.classList.remove('in'), 1200); } else v.classList.remove('in'); const top = byTab; byTab = false; route = full; scrollTo(0, !top && scroll[full] && ['hoy', 'agenda', 'objetivos', 'vida', 'tareas', 'proyectos', 'gastos', 'suscripciones', 'deporte', 'comida', 'correo'].includes(full) ? scroll[full] : 0); }
  dress(hd?.classList.contains('mfh') ? '#12061f' : tone);
}
/** Cambiar de pantalla es inmediato: el primer fotograma ya está completo. Solo entre «Más» y una sección la tarjeta crece hasta ser la cabecera, y al volver hace el camino contrario. */
let from = null, byTab = false; document.addEventListener('click', e => { const n = e.target.closest('#nav a'); byTab = !!n; if (n?.getAttribute('href') === '#' + route) scrollTo({ top: 0, behavior: 'smooth' }); from = e.target.closest('.mods [data-f],.tile[data-f],.scard[data-f],.mcard[data-f]'); }, true);
function travel() {
  const v = $('#view'), was = route, a = from?.isConnected ? from : parse()[0] === 'vida' ? $('.fh', v) : null, back = !from; from = null;
  if (!a || !document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches || document.visibilityState !== 'visible') return render();
  a.style.viewTransitionName = 'seccion'; let b = null;
  const t = document.startViewTransition(() => { a.style.viewTransitionName = ''; render(); b = back ? $$('.mods [data-x]', v).find(x => was.startsWith(x.dataset.x)) : $('.fh', v); if (b) b.style.viewTransitionName = 'seccion'; });
  t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (b) b.style.viewTransitionName = ''; });
}
addEventListener('hashchange', () => { const then = fromBell(); if (sheetOpen()) closeAll(); document.activeElement?.blur?.(); then ? (render(), then()) : travel(); });
document.addEventListener('rerender', render);
document.addEventListener('focusout', () => setTimeout(() => stale && render(), 0));
S.onChange(render);
let minute = stamp().time; setInterval(() => { const n = stamp().time; if (n !== minute && document.visibilityState === 'visible') { minute = n; if (parse()[0] === 'hoy') render(); } }, 5000);

/* ================= Arranque ================= */
const boot = d => { const then = fromBell(); dressUp(); S.start(); G.start(); M.start(); WL.start(); bellStart(); CP.start(); moveStart(); S.onChange(autoBrief); render(); if (d?.form) openForm(d.form.kind, d.form.id, {}, { v: d.form.v, more: d.form.more }); else if (d?.cap?.text) act.capture(d.cap.text); if (S.own) window.claude.boot(act); then?.(); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ form: formState(), cap: captureState() }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
