// Mudanza de Norte a su propia dirección. Los datos pasan de una pestaña a otra dentro del móvil, sin archivos ni servidor.
// Cada lado comprueba con quién habla: la dirección exacta y la ventana que abrió.
import * as S from './store.js';
import * as WL from './wlive.js';
import * as A from './alarm.js';

export const FROM = 'https://ale-17.github.io', MARK = 'norte:mudada';
const wait = ms => new Promise(r => setTimeout(r, ms));
/** La dirección nueva comparte cuenta con el servidor propio: norte-whoop.cuenta.workers.dev da norte.cuenta.workers.dev. */
export const guess = (url = WL.conf().url) => { const a = WL.address(url); return a ? 'https://norte.' + a.slice(8).split('.').slice(1).join('.') : ''; };
export const old = () => S.own && location.origin === FROM, moved = () => old() && WL.address(localStorage.getItem(MARK));
/** Comprueba que allí ya está Norte. */
export async function there(to) { try { const r = await fetch(to + '/manifest.webmanifest', { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000) }); return r.ok && (await r.json()).name === 'Norte'; } catch { return false; } }

/** Lado de salida. La ventana se abre en el propio toque; si no, el móvil la bloquea. */
export function send(to) {
  const w = window.open(to + '/?mudanza'); if (!w) return Promise.reject({ code: 'ventana' });
  return new Promise((ok, no) => {
    let sent = false; const end = (f, v) => { clearTimeout(t); removeEventListener('message', on); f(v); }, t = setTimeout(() => sent || end(no, { code: 'nada' }), 180000);
    const on = async e => {
      if (e.origin !== to || e.source !== w) return; const k = e.data?.norte;
      if (k === 'lista' && !sent) { sent = true; try { w.postMessage({ norte: 'datos', copia: { ...S.dump(), fotos: await window.claude.photos.out() }, servidor: { url: WL.conf().url || '', key: WL.conf().key || '' } }, to); } catch (x) { end(no, x); } }
      if (k === 'no') end(no, { code: 'no' }); if (k === 'hecho') { localStorage.setItem(MARK, to); end(ok, e.data.n); }
    }; addEventListener('message', on);
  });
}

/** Lado de llegada: pide los datos a la ventana que la abrió. */
export function receive() {
  const o = window.opener; if (!o || old() || !S.own) return Promise.reject({ code: 'nada' });
  return new Promise((ok, no) => {
    const say = () => o.postMessage({ norte: 'lista' }, FROM), beat = setInterval(say, 500), t = setTimeout(() => { clearInterval(beat); removeEventListener('message', on); no({ code: 'nada' }); }, 30000);
    const on = e => { if (e.origin !== FROM || e.source !== o || e.data?.norte !== 'datos') return; clearInterval(beat); clearTimeout(t); removeEventListener('message', on); try { const list = S.checkDump(e.data.copia); if (!list.length) throw { code: 'vacio' }; ok({ list, fotos: e.data.copia.fotos, servidor: e.data.servidor, back: (norte, n) => o.postMessage({ norte, n }, FROM) }); } catch (x) { no(x); } };
    addEventListener('message', on); say();
  });
}
/** En una app sin estrenar manda lo que llega, ajustes incluidos. Si ya hay datos, solo entra lo más reciente. */
export async function settle({ list, fotos, servidor }) {
  for (let i = 0; !S.ready() && i < 40; i++) await wait(100); if (!S.ready()) throw { code: 'base' };
  const f = await window.claude.photos.in(fotos), empty = S.COLS.every(c => c === 'meta' || !S.raw(c).length), L = list.filter(([c, d]) => c !== 'photos' || f.has(d.asset)).map(([c, d]) => empty && c === 'meta' ? [c, { ...d, updatedAt: Date.now() + 1000 }] : [c, d]);
  const n = S.restore(L); if (servidor?.url && /^[a-z0-9]{32,80}$/i.test(servidor.key || '') && !WL.conf().url) WL.adopt(servidor); for (let i = 0; S.pending() && i < 100; i++) await wait(100); if (S.pending()) throw { code: 'base' }; return n;
}
/** La app antigua deja de avisar: solo lo hará la nueva. */
export const hush = () => A.on() ? A.disable().catch(() => {}) : Promise.resolve();
