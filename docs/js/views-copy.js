// Copia automática en Ajustes: activarla con su código, ver las que hay y recuperar una.
import { h, ico, stamp, relDate, longDate, cap, num } from './util.js';
import * as CP from './copy.js';
import * as IO from './io.js';
import { act, $, sheet, closeSheet, toast, ask, btn, row } from './ui.js';

const joinS = a => a.filter(Boolean).join(' · ');
let restore = null; export const opener = f => { restore = f; };
const when = ms => { const s = stamp(ms); return `${cap(relDate(s.date))}, ${s.time}`; };
export const line = () => { const c = CP.conf(); return !CP.on() ? 'Apagada' : c.err ? CP.why({ code: c.err }) : when(c.ok); };
const size = n => n < 1e6 ? `${num(Math.max(1, n / 1000), 0)} KB` : `${num(n / 1e6, 1)} MB`;
const tile = (a, i, t, on, x = '') => h`<button data-a="${a}" data-x="${x}" class="${on && 'on'}">${ico(i)}<b>${t}</b></button>`;
const hero = (t, s, bad) => h`<div class="cph ${bad && 'bad'}" data-f="${bad ? 'entrenos' : 'zona'}"><span>${ico(bad ? 'x' : 'shield')}</span><div><b>${t}</b><small>${s}</small></div></div>`;

act.copia = () => {
  if (!CP.ready()) return sheet('Copia automática', h`${hero('Apagada', 'Falta conectar tu servidor')}`, { foot: btn('Conectar', 'cpserv', '', 'hot wide') });
  const c = CP.conf(), on = CP.on();
  sheet('Copia automática', h`${on ? hero(c.err ? 'No ha salido' : 'Al día', joinS([when(c.ok), c.err && CP.why({ code: c.err })]), c.err) : hero('Apagada', 'Cada día, cifrada, en tu Cloudflare. Sin fotos.')}
    <div class="tmg">${on ? h`${tile('cpnow', 'up', 'Copiar ahora', true)}${tile('cplist', 'loop', 'Recuperar')}${tile('cpoff', 'x', 'Apagar')}${tile('cpdrop', 'trash', 'Borrar copias')}` : h`${tile('cpnew', 'lock', 'Activar', true)}${tile('cplist', 'loop', 'Recuperar')}`}</div>`);
};
act.cpserv = () => { closeSheet(true); act.whset(); };
let busy = false;
const doing = async (b, f) => { if (busy) return; busy = true; if (b) b.disabled = true; try { return await f(); } catch (e) { if (!e?.code) console.error('Copia', e?.name); toast(CP.why(e)); } finally { busy = false; if (b) b.disabled = false; } };
act.cpnow = (_, b) => doing(b, async () => { await CP.run(true); closeSheet(true); toast('Copia guardada'); });
act.cpoff = () => { closeSheet(true); ask('Apagar la copia automática', 'Las copias guardadas siguen en tu servidor y se abren con tu código.', 'Apagar', async () => { await CP.disable(); toast('Copia automática apagada'); }, true); };
act.cpdrop = () => { closeSheet(true); ask('Borrar las copias', 'Se borran todas las de tu servidor. Los datos de este móvil no cambian.', 'Borrar', () => doing(null, async () => { await CP.drop(); toast('Copias borradas'); }), true); };

/* ---------- Activar ---------- */
act.cpnew = () => {
  closeSheet(true); const code = CP.newCode();
  const el = sheet('Tu código', h`<p class="lead">Sin él no se puede abrir la copia.</p><div class="zcode" aria-label="${code}">${code.split('-').map(g => h`<b>${g}</b>`)}</div><div class="btns zcb">${btn('Copiar', 'cpcopy', '', 'soft', 'copy')}${btn('Guardar', 'cpfile', '', 'soft', 'down')}</div>
    <div class="field"><label for="cpl">Guárdalo fuera del móvil y escribe aquí los 5 últimos</label><input id="cpl" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="5"></div>`, { foot: btn('Activar', 'cpgo', '', 'hot wide', 'lock') });
  act.cpcopy = async () => { try { await navigator.clipboard.writeText(code); toast('Copiado'); } catch { toast('No se pudo copiar. Apúntalo a mano'); } };
  act.cpfile = async () => { try { await IO.saveFile('codigo-copia-norte.txt', code + '\n', 'text/plain'); toast('Guardado en Descargas'); } catch { toast('No se pudo guardar'); } };
  act.cpgo = (_, b) => { if (CP.cleanCode($('#cpl', el).value) !== code.slice(-5)) return toast('No coincide con el código'); return doing(b, async () => { await CP.enable(code); closeSheet(true); toast('Copia automática activada'); }); };
};

/* ---------- Recuperar ---------- */
act.cplist = (_, b) => doing(b, async () => {
  const L = await CP.list(), me = CP.conf().kid; if (!L.length) return toast('No hay copias en tu servidor'); closeSheet(true);
  sheet('Recuperar copia', h`<div class="rows">${L.map(x => row({ a: 'cpopen', x: `${x.dia}|${x.llave}`, icon: 'down', title: cap(longDate(x.dia)), sub: joinS([stamp(x.t).time, size(x.n), me && x.llave !== me && 'otro código']) }))}</div>`);
});
act.cpopen = (x, b) => doing(b, async () => {
  const [d, k] = x.split('|'), body = await CP.read(d, k), open = t => { closeSheet(true); try { restore(t); } catch (e) { toast(e.message); } };
  if (CP.conf().kid === k) { const key = await CP.mine(), t = key && await CP.unpack(body, key); if (t) return open(t); }
  closeSheet(true); const el = sheet('Código de la copia', h`<div class="field"><input id="cpc" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" aria-label="Código de la copia"></div>`, { cls: 'small', focus: '#cpc', foot: btn('Abrir', 'cpread', '', 'hot wide') });
  act.cpread = (_, b2) => doing(b2, async () => { const v = $('#cpc', el).value; if (CP.cleanCode(v).length !== 25) return toast('Son 25 letras y números'); const t = await CP.unpack(body, await CP.keyOf(v, JSON.parse(body).salt)); if (!t) return toast('Ese código no abre esta copia'); open(t); });
});
