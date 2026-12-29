// Pantallas de la mudanza a la dirección propia.
import { h, ico, plural } from './util.js';
import * as S from './store.js';
import * as M from './move.js';
import * as WL from './wlive.js';
import { act, $, sheet, closeSheet, toast, btn, ask } from './ui.js';

const T = { ventana: 'El móvil ha bloqueado la ventana. Prueba otra vez.', nada: 'Las dos ventanas no se han encontrado. Puedes pasar tus datos con una copia.', no: 'Has cancelado la mudanza. Aquí no ha cambiado nada.', base: 'No se han podido guardar los datos. Aquí no se ha borrado nada.', vacio: 'No había datos que pasar.' };
const go = u => h`<a class="btn hot wide" href="${u}" target="_blank" rel="noopener noreferrer">${ico('link')}Abrir la nueva</a>`, short = u => u.slice(8), zone = () => !!S.get('vault', 'main');
const byFile = to => h`<ol class="steps"><li><b>Exporta una copia</b><div class="btns">${btn('Exportar copia', 'backup', '', 'sm soft', 'down')}</div></li><li><b>Restáurala en la nueva</b><p>En Ajustes, Datos.</p></li><li><b>Conecta tu servidor</b><p>En Ajustes, WHOOP.</p><div class="btns">${btn('Copiar clave', 'whkey', '', 'sm soft', 'copy')}</div></li></ol>${go(to)}`;
act.mudar = async () => {
  if (M.moved()) return act.mudada(); let to = M.guess(); const el = sheet('Dirección propia', h`<div id="mv"></div>`), put = x => { const q = $('#mv', el); if (q) q.innerHTML = String(x); };
  const look = async () => {
    if (!to) return put(h`<div class="field"><label for="mv-u">Dirección nueva</label><input id="mv-u" inputmode="url" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="norte.….workers.dev"></div><div class="btns">${btn('Seguir', 'mvset', '', 'hot wide')}</div>`);
    put(h`<p class="lead">Buscando ${short(to)}…</p>`); const ok = await M.there(to); if (!el.isConnected) return;
    put(ok ? h`<p class="lead">${short(to)}</p>${zone() && h`<div class="note">${ico('lock')}<div><b>Ten a mano el código de la zona privada</b><p>Allí se abre con él la primera vez.</p></div></div>`}<div class="btns">${btn('Pasar mis datos', 'mvgo', '', 'hot wide', 'swap')}</div><div class="btns">${btn('Con una copia', 'mvfile', '', 'sm ghost')}</div>`
      : h`<ol class="steps"><li><b>Crea el proyecto</b><p>En Cloudflare, importa tu repositorio «norte» y despliega sin cambiar nada.</p><div class="btns"><a class="btn sm soft" href="https://dash.cloudflare.com/?to=/:account/workers-and-pages/create" target="_blank" rel="noopener noreferrer">Abrir Cloudflare</a></div></li><li><b>Vuelve aquí</b><p>Tiene que quedar en ${short(to)}.</p></li></ol><div class="btns">${btn('Comprobar', 'mvlook', '', 'hot wide', 'loop')}</div><div class="btns">${btn('Es otra dirección', 'mvother', '', 'sm ghost')}</div>`);
  };
  act.mvlook = look; act.mvother = () => { to = ''; look(); }; act.mvset = () => { to = WL.address($('#mv-u', el).value); to ? look() : toast('Debe acabar en .workers.dev'); }; act.mvfile = () => put(byFile(to));
  act.mvgo = async (x, b) => { b.disabled = true; b.textContent = 'Sigue en la otra ventana…'; try { await M.send(to); await M.hush(); closeSheet(true); act.mudada(); } catch (e) { if (!e?.code) console.error('Mudanza', e); toast(T[e?.code] || T.nada); e?.code === 'nada' ? put(byFile(to)) : look(); } };
  look();
};
act.mudada = () => { const to = M.moved(); if (to) sheet('Norte se ha mudado', h`<p class="lead">${short(to)}</p><div class="btns">${go(to)}</div><div class="btns">${btn('Borrar los datos de aquí', 'mvwipe', '', 'sm ghost', 'trash')}</div>`, { cls: 'small' }); };
act.mvwipe = () => ask('Borrar los datos de aquí', 'Antes, comprueba que en la nueva está todo.', 'Borrar para siempre', () => window.claude.wipe(), true);

/* ---------- Llegada ---------- */
act.mudanza = async () => {
  const el = sheet('Tus datos', h`<div id="ml"><p class="lead">Esperando a la otra ventana…</p></div>`, { cls: 'small' }), put = x => { const q = $('#ml', el); if (q) q.innerHTML = String(x); };
  let r; try { r = await M.receive(); } catch (e) { if (!e?.code) console.error('Mudanza', e); return put(h`<p class="lead">${T[e?.code] || e?.message || T.nada}</p>`); }
  put(h`<p class="lead">${plural(r.list.length, 'elemento', 'elementos')} de tu Norte de siempre.</p><div class="btns">${btn('Traerlos', 'mlok', '', 'hot wide', 'down')}${btn('Cancelar', 'mlno', '', 'ghost')}</div>`);
  act.mlno = () => { r.back('no'); closeSheet(true); };
  act.mlok = async (x, b) => { b.disabled = true; b.textContent = 'Guardando…'; try { const n = await M.settle(r); r.back('hecho', n); sessionStorage.removeItem('norte-web'); put(h`<p class="lead">${plural(n, 'elemento guardado', 'elementos guardados')}.</p><div class="btns">${btn('Seguir', 'mlend', '', 'hot wide', 'check')}</div>`); } catch (e) { if (!e?.code) console.error('Mudanza', e); r.back('no'); put(h`<p class="lead">${T[e?.code] || T.base}</p>`); } };
  act.mlend = () => location.replace('./');
};
export const offer = M.old;
export const start = () => { if (M.moved()) setTimeout(act.mudada, 600); };
