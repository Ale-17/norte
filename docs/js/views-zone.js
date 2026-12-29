// Zona privada: entrada con PIN o huella, patrimonio, proyección y sus ajustes. Se cierra al salir de ella.
import { h, ico, today, stamp, diffDays, shortDate, relDate, eur, num, readNum, plural, by, sum } from './util.js';
import { ACCK } from './schema.js';
import * as S from './store.js';
import * as L from './logic.js';
import * as Z from './vault.js';
import * as IO from './io.js';
import * as PA from './past.js';
import { act, $, $$, sheet, closeSheet, closeAll, toast, btn, row, lineChart, ask } from './ui.js';
import { fhero, tabs, ibtn, sec, more, go } from './core.js';
import { V, rerender } from './views-main.js';

let tab = 'hoy', pin = '', step = '', first = '', code = '', busy = false, tick = 0;
const LEN = 6, inside = () => location.hash === '#zona';
const huge = (n, under) => h`<div class="huge">${n}</div>${under && h`<p class="under">${under}</p>`}`;
act.zona = async () => { go('zona'); if (Z.state() === 'locked' && Z.has('bio')) act.zfinger(true); };

/* ================= Entrada ================= */
const SAY = { new: 'Crea tu PIN', again: 'Repítelo', change: 'PIN nuevo', in: 'Escribe tu PIN' };
const mode = () => step || (Z.state() === 'none' ? 'new' : 'in');
V.zona = () => {
  if (step === 'code') return codeStep(); if (Z.state() === 'open' && !['change', 'again'].includes(step)) return inner();
  const m = mode(), w = m === 'in' ? Z.wait() : 0, noPin = m === 'in' && !Z.has('pin'); clearTimeout(tick); if (w) tick = setTimeout(() => inside() && rerender(), 1000);
  return h`${fhero('Zona privada', '', h`<div class="zin"><span class="zico">${ico('incog')}</span><h2>${noPin ? 'Código de recuperación' : w ? `Espera ${w} s` : SAY[m]}</h2>${!noPin && h`<div class="zdots" id="zd" aria-label="${pin.length} de ${LEN} cifras">${dots()}</div>`}</div>`, 'zona')}
    ${noPin ? h`<div class="btns lead-btns">${btn('Escribir el código', 'zcode', '', 'hot wide')}</div>` : h`<div class="pad zpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', m === 'in' && Z.has('bio') ? 'bio' : '', '0', 'del'].map(k => k ? h`<button data-a="${k === 'bio' ? 'zfinger' : 'zkey'}" data-x="${k === 'bio' ? '' : k}" ${(w > 0 || busy) && 'disabled'} aria-label="${{ del: 'Borrar', bio: 'Huella o cara' }[k] || k}">${k === 'del' ? ico('del') : k === 'bio' ? ico('finger') : k}</button>` : h`<span></span>`)}</div>`}
    ${m === 'in' && h`<div class="btns" style="justify-content:center">${!noPin && btn('Usar el código', 'zcode', '', 'ghost')}${btn('Empezar de cero', 'zreset', '', 'ghost')}</div>`}`;
};
const dots = () => Array.from({ length: LEN }, (_, i) => h`<i class="${i < pin.length && 'on'}"></i>`);
const paint = () => { const d = $('#zd'); if (d) { d.innerHTML = String(h`${dots()}`); d.setAttribute('aria-label', `${pin.length} de ${LEN} cifras`); } };
const no = t => { pin = ''; navigator.vibrate?.([40, 50, 40]); rerender(); const d = $('#zd'); if (d) { d.classList.remove('no'); void d.offsetWidth; d.classList.add('no'); } if (t) toast(t); };
const easy = p => /^(\d)\1+$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p);
act.zkey = async k => {
  if (busy) return; pin = k === 'del' ? pin.slice(0, -1) : (pin + k).slice(0, LEN); navigator.vibrate?.(8); paint(); if (pin.length < LEN || k === 'del') return; const p = pin, m = mode();
  if (m === 'in') return enter(() => Z.openPin(p), 'Ese no es tu PIN');
  if (m === 'new' || m === 'change') { if (easy(p)) return no('Elige uno menos fácil'); first = p; step = 'again'; back = m; pin = ''; return setTimeout(rerender, 140); }
  if (p !== first) { step = back; first = ''; return no('No coinciden'); }
  if (Z.state() === 'open') { busy = true; try { await Z.setPin(p); step = ''; toast('PIN guardado'); } finally { busy = false; first = pin = ''; rerender(); } return; }
  code = Z.newCode(); step = 'code'; pin = ''; setTimeout(rerender, 140);
};
let back = 'new';
async function enter(f, bad) {
  if (busy) return; busy = true;
  try { if (await f()) { pin = ''; tab = 'hoy'; if (!inside()) return Z.lock(); if (!Z.has('pin')) { step = 'change'; toast('Elige un PIN para este móvil'); } alive(); rerender(); scrollTo(0, 0); } else { busy = false; no(Z.wait() ? '' : bad); } }
  catch (e) { console.error('Zona', e?.name, e?.message); busy = false; if (e?.name === 'NotAllowedError' || e?.name === 'AbortError') return rerender(); no(e?.message === 'sin-pin' ? 'Usa el código de recuperación' : 'No se ha podido abrir'); } finally { busy = false; }
}
act.zfinger = () => hold(() => enter(() => Z.openFinger(), 'Usa tu PIN'));
act.zcode = () => { const el = sheet('Código de recuperación', h`<div class="field"><input id="zc" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" aria-label="Código de recuperación"></div>`, { cls: 'small', focus: '#zc', foot: btn('Abrir', 'zcgo', '', 'hot wide') });
  act.zcgo = async () => { const v = $('#zc', el).value; if (Z.cleanCode(v).length !== 25) return toast('Son 25 letras y números'); let ok = false; await enter(async () => ok = await Z.openCode(v), 'Ese código no abre'); if (ok) { closeSheet(true); step = 'change'; rerender(); } }; };
act.zreset = () => ask('Empezar de cero', 'Se borra para siempre lo que hay en la zona privada de este móvil.', 'Borrar para siempre', () => { S.del('vault', 'main'); S.ls.del('zt'); step = pin = ''; rerender(); toast('Zona privada vacía'); }, true);

/* ---------- Código de recuperación ---------- */
const codeStep = () => h`${fhero('Zona privada', '', h`<div class="zin"><h2>Tu código de recuperación</h2><p class="under c">Sin PIN ni código, se pierde todo.</p></div>`, 'zona')}
  <div class="zcode" aria-label="${code}">${code.split('-').map(g => h`<b>${g}</b>`)}</div><div class="btns zcb">${btn('Copiar', 'zcopy', '', 'soft', 'copy')}${btn('Guardar', 'zfile', '', 'soft', 'down')}</div>
  <div class="field"><label for="zl">Guárdalo fuera del móvil y escribe aquí los 5 últimos</label><input id="zl" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="5"></div><div class="btns">${btn('Activar', 'zdone', '', 'hot wide', 'lock')}</div>`;
act.zcopy = async () => { try { await navigator.clipboard.writeText(code); toast('Copiado'); } catch { toast('No se pudo copiar. Apúntalo a mano'); } };
act.zfile = async () => { try { await IO.saveFile('codigo-norte.txt', code + '\n', 'text/plain'); toast('Guardado en Descargas'); } catch { toast('No se pudo guardar'); } };
act.zdone = async (_, b) => {
  if (busy) return; if (Z.cleanCode($('#zl').value) !== code.slice(-5)) return toast('No coincide con el código'); document.activeElement?.blur(); busy = true; if (b) b.disabled = true;
  try { const is = Z.state() === 'open'; is ? await Z.setCode(code) : await Z.create(first, code); step = first = code = ''; if (!inside()) return Z.lock(); alive(); rerender(); scrollTo(0, 0); toast(is ? 'Código nuevo guardado' : 'Zona privada activada'); if (!is && await Z.canFinger()) offer(); }
  catch (e) { console.error('Zona', e?.message); if (b) b.disabled = false; toast('No se ha podido activar. Tus datos siguen como estaban'); } finally { busy = false; }
};
const offer = () => { if (Z.state() === 'open') sheet('Entrar con huella o cara', h`<div class="zbig">${ico('finger')}</div>`, { cls: 'small', foot: h`${btn('Ahora no', 'close', '', 'ghost')}${btn('Activar', 'zbio', '', 'hot wide')}` }); };
act.zbio = () => { closeAll(); return hold(async () => { try { const ok = await Z.addFinger(); toast(ok ? 'Huella activada' : 'Este móvil no lo permite. Usa el PIN'); } catch (e) { if (e?.name !== 'NotAllowedError') console.error('Huella', e?.name); toast('No se ha activado'); } rerender(); }); };

/* ================= Dentro ================= */
const inner = () => { const B = Z.data(), D = { accounts: B.accounts, tx: B.tx }, ref = today(), old = B.past.length > 0, X = tab === 'antes' && old ? past(B) : tab === 'luego' ? proj(D, B, ref) : worth(D, B, ref); return h`${fhero('Zona privada', h`${ibtn('gear', 'zset', '', 'Ajustes de la zona')}${ibtn('lock', 'zlock', '', 'Cerrar la zona')}`, h`${tabs(tab === 'antes' && !old ? 'hoy' : tab, 'ztab', [['hoy', 'Patrimonio'], ['luego', 'Proyección'], ...(old ? [['antes', 'Histórico']] : [])])}${X.hero}`, 'zona')}${X.body}`; };
act.ztab = k => { tab = k; rerender(); };
const goalRow = (g, D, ref) => { const v = L.autoValue(g.auto, D, ref), p = v != null && g.target ? Math.max(0, Math.min(100, (v - (g.start || 0)) / ((g.target - (g.start || 0)) || 1) * 100)) : 0; return h`<button class="zgoal" data-a="zgoal" data-x="${g.id}"><span><b>${g.title}</b><strong>${num(p, 0)} %</strong></span><i><u style="width:${p.toFixed(1)}%"></u></i><small>${v == null ? 'Sin valor' : eur(v, false)} de ${eur(g.target, false)}${g.due ? ` · ${shortDate(g.due)}` : ''}</small></button>`; };
function worth(D, B, ref) {
  const A = [...D.accounts]; if (!A.length) return { hero: huge('—', 'Sin cuentas todavía'), body: h`<div class="btns lead-btns">${btn('Añadir cuenta', 'add', 'account', 'hot wide', 'plus')}</div>` };
  const N = L.netWorth(D, ref), Q = L.worthSeries(D, ref), old = Q.length > 1 ? Q.at(-2) : null, inv = sum(A.filter(a => ['fondo', 'acciones', 'cripto', 'pension'].includes(a.kind)), a => L.accAt(a, ref)), debt = sum(A.filter(a => a.kind === 'deuda'), a => Math.abs(L.accAt(a, ref) || 0)), put = sum(B.tx.filter(t => t.date?.startsWith(ref.slice(0, 4))), t => t.amount);
  return { hero: huge(eur(N, false), old && `${N >= old.y ? '+' : '−'}${eur(Math.abs(N - old.y), false)} desde el ${shortDate(old.x)}`), body: h`<div class="stats">${[['Disponible', L.liquid(D, ref)], ['Invertido', inv], ['Deudas', debt], [`Aportado en ${ref.slice(0, 4)}`, put]].filter(x => x[1]).map(([n, v]) => h`<div><small>${n}</small><b>${eur(v, false)}</b></div>`)}</div>
    ${Q.length > 1 && lineChart({ pts: Q, fmt: v => eur(v, false), label: 'Evolución del patrimonio' })}
    ${sec('Cuentas', h`<div class="rows">${A.sort(by(a => Object.keys(ACCK).indexOf(a.kind))).map(a => { const l = (a.hist || []).slice().sort(by(x => x.d)).at(-1), stale = !l || diffDays(l.d, ref) > 35; return row({ a: 'edit', x: 'account|' + a.id, title: a.title, sub: h`${ACCK[a.kind]}, <span class="${stale && 'late'}">${l ? relDate(l.d) : 'sin valor'}</span>`, right: h`<strong>${l ? eur(l.v) : '—'}</strong>` }); })}</div>`, more('Añadir', 'add', 'account'))}
    ${sec('Objetivos', h`${B.goals.map(g => goalRow(g, D, ref))}${!B.goals.length && h`<div class="btns" style="margin-top:4px">${btn('Poner un objetivo', 'zgoal', '', 'soft', 'target')}</div>`}`, B.goals.length > 0 && more('Añadir', 'zgoal'))}` };
}
/* ---------- Histórico: apuntes con su fecha, fuera de todas las sumas ---------- */
const pcard = x => h`<details class="fdm zpa"><summary><span class="ric">${ico(PA.kind(x)[1])}</span><span><small>${x.d ? shortDate(x.d, '0000-01-01') : 'Sin fecha'}</small><b>${PA.kind(x)[0]}</b></span><strong>${x.lines.length === 1 && x.lines[0][1].length < 12 ? x.lines[0][1] : ''}</strong></summary><dl>${x.lines.map(([k, v]) => h`<div class="${v.length > 24 && 'long'}"><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>${(x.note || x.src) && h`<p class="mute">${[x.note, x.src].filter(Boolean).join('\n')}</p>`}`;
const past = B => ({ hero: huge(num(B.past.length, 0), B.past.length === 1 ? 'apunte antiguo, no suma' : 'apuntes antiguos, no suman'), body: h`<div class="fdl">${PA.order(B.past).map(x => h`${pcard(x)}<div class="btns">${btn('Borrar', 'zpdel', x.id, 'sm soft', 'trash')}</div></details>`)}</div>` });
act.zpdel = id => { const x = Z.data().past.find(p => p.id === id); Z.change(B => { B.past = B.past.filter(p => p.id !== id); }); rerender(); toast('Borrado', 'Deshacer', () => { if (Z.state() === 'open') { Z.change(B => { B.past.push(x); }); rerender(); } }); };
function pastIn(o) {
  const L = PA.read(o), have = new Set(Z.data().past.map(x => x.id)), N = L.filter(x => !have.has(x.id)); closeAll(); if (!N.length) return toast('Ya lo tenías todo');
  sheet(plural(N.length, 'apunte antiguo', 'apuntes antiguos'), h`<div class="fdl">${PA.order(N).map(x => h`${pcard(x)}</details>`)}</div><p class="mute" style="margin-top:14px">Se cifran en la zona. No suman en tu patrimonio.</p>`, { foot: h`${btn('Cancelar', 'close', '', 'ghost')}${btn('Guardar', 'zpgo', '', 'hot wide')}` });
  act.zpgo = () => { if (Z.state() !== 'open') return; Z.change(B => { B.past.push(...N); }); closeAll(); tab = 'antes'; rerender(); scrollTo(0, 0); toast('Guardado en la zona privada'); };
}
function proj(D, B, ref) {
  const s = B.proj, N = D.accounts.length ? L.netWorth(D, ref) : null, ok = N != null && s.pMonth != null && s.pRate != null && s.pYears > 0, P = ok ? L.project(N, s.pMonth, s.pRate, s.pYears) : null;
  return { hero: huge(ok ? eur(P.at(-1).y, false) : '—', ok ? `en ${plural(s.pYears, 'año', 'años')} · Estimado` : N == null ? 'Añade antes una cuenta' : 'Completa los tres datos'),
    body: h`${ok && lineChart({ pts: [{ x: 0, y: N }], proj: P.filter((_, i) => i % Math.max(1, Math.round(P.length / 60)) === 0 || i === P.length - 1).map(p => ({ x: p.m, y: p.y })), fmt: v => eur(v, false), fx: m => m ? `${num(m / 12)} años` : 'hoy', label: 'Proyección de patrimonio' })}<form id="pf" class="two three" style="margin-top:22px">${[['pMonth', 'Al mes (€)'], ['pRate', 'Anual (%)'], ['pYears', 'Años']].map(([k, n]) => h`<div class="field"><label for="${k}">${n}</label><input id="${k}" inputmode="decimal" autocomplete="off" value="${s[k] == null ? '' : String(s[k]).replace('.', ',')}"></div>`)}</form><div class="btns">${btn('Calcular', 'psave', '', 'hot')}</div>` };
}
act.psave = () => { const v = Object.fromEntries(['pMonth', 'pRate', 'pYears'].map(k => [k, readNum($('#' + k).value)])); if (Object.values(v).some(x => x == null)) return toast('Completa los tres datos'); if (v.pYears < 1 || v.pYears > 50 || Math.abs(v.pRate) > 30) return toast('Usa entre 1 y 50 años y hasta un 30 %'); document.activeElement?.blur(); Z.change(B => { B.proj = { ...v, pYears: Math.round(v.pYears) }; }); rerender(); };
act.zgoal = id => {
  const g = Z.data().goals.find(x => x.id === id) || { auto: 'patrimonio' }; let auto = g.auto;
  const el = sheet(id ? 'Objetivo' : 'Nuevo objetivo', h`<div class="chips" role="radiogroup" aria-label="Qué mide">${[['patrimonio', 'Patrimonio'], ['liquidez', 'Disponible'], ['aportado', 'Aportado este año']].map(([k, n]) => h`<button data-a="zgk" data-x="${k}" role="radio" aria-checked="${k === auto}">${n}</button>`)}</div><div class="field"><label for="zgt">Nombre</label><input id="zgt" value="${g.title || ''}" maxlength="80" autocomplete="off"></div><div class="two"><div class="field"><label for="zgv">Meta (€)</label><input id="zgv" inputmode="decimal" autocomplete="off" value="${g.target ?? ''}"></div><div class="field"><label for="zgd">Fecha</label><input type="date" id="zgd" value="${g.due || ''}"></div></div>`, { foot: h`${id && btn('Eliminar', 'zgdel', id, 'ghost')}${btn('Guardar', 'zgsave', '', 'hot wide')}` });
  act.zgk = k => { auto = k; $$('[data-a=zgk]', el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === k)); };
  act.zgsave = () => { const target = readNum($('#zgv', el).value); if (!(target > 0)) return toast('Falta la meta'); const n = { ...g, id: g.id || 'z' + Date.now().toString(36), mode: 'auto', auto, title: $('#zgt', el).value.trim() || 'Objetivo', target, due: $('#zgd', el).value, updatedAt: Date.now() }; Z.change(B => { B.goals = [...B.goals.filter(x => x.id !== n.id), n]; }); closeSheet(true); rerender(); };
  act.zgdel = i => ask('Eliminar objetivo', g.title, 'Eliminar', () => { Z.change(B => { B.goals = B.goals.filter(x => x.id !== i); }); closeAll(); rerender(); }, true);
};
/* ---------- Ajustes ---------- */
act.zset = async () => {
  const can = Z.has('bio') || await Z.canFinger(); if (Z.state() !== 'open') return;
  sheet('Ajustes de la zona', h`<div class="rows">${can && row({ a: Z.has('bio') ? 'znobio' : 'zbio', icon: 'finger', title: Z.has('bio') ? 'Quitar huella o cara' : 'Entrar con huella o cara' })}${row({ a: 'zpin', icon: 'lock', title: 'Cambiar el PIN' })}${row({ a: 'znew', icon: 'loop', title: 'Nuevo código de recuperación' })}</div><h3 style="margin-top:20px">Se cierra sola a los</h3><div class="seg" role="radiogroup">${[1, 2, 5].map(m => h`<button data-a="zidle" data-x="${m}" role="radio" aria-checked="${Z.data().idle === m}">${m} min</button>`)}</div><div class="btns" style="margin-top:20px"><label class="btn soft">${ico('up')}Traer de un archivo<input type="file" id="z-file" accept="application/json,.json" hidden></label></div>`);
};
act.znobio = () => { closeAll(); Z.dropFinger(); toast('Huella quitada'); };
act.zpin = () => { closeAll(); step = 'change'; pin = ''; rerender(); };
act.znew = () => { closeAll(); code = Z.newCode(); step = 'code'; rerender(); };
act.zidle = (m, b) => { Z.change(B => { B.idle = +m; }); $$('[data-a=zidle]').forEach(x => x.setAttribute('aria-checked', x === b || x.dataset.x === m)); alive(); };
document.addEventListener('click', e => { if (e.target.closest?.('label')?.querySelector('#z-file')) { held = Date.now() + 9e4; } });
document.addEventListener('change', async e => {
  if (e.target.id !== 'z-file' || !e.target.files[0]) return; held = 0;
  try {
    const o = JSON.parse(await IO.readText(e.target.files[0])); if (PA.is(o)) return pastIn(o); S.checkDump(o); const end = n => { closeAll(); rerender(); toast(n ? `${plural(n, 'elemento recuperado', 'elementos recuperados')}` : 'No había nada nuevo'); };
    if (!Z.needsCode(o)) return end(await Z.absorb(o)); const el = sheet('Código de esa copia', h`<div class="field"><input id="zq" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Código de recuperación"></div>`, { cls: 'small', focus: '#zq', foot: btn('Recuperar', 'zqgo', '', 'hot wide') });
    act.zqgo = async () => { const n = await Z.absorb(o, $('#zq', el).value); n == null ? toast('Ese código no abre') : end(n); };
  } catch (err) { console.error('Copia', err?.name); toast('Ese archivo no es de Norte'); }
});

/* ---------- Cierre ---------- */
let held = 0, last = 0, idle = 0;
/** El propio móvil puede tapar la app al pedir la huella o un archivo: eso no cuenta como salir. */
async function hold(f) { held = Date.now() + 9e4; try { return await f(); } finally { held = 0; alive(); if (document.visibilityState === 'hidden') shut(); } }
function shut() { if (Z.state() !== 'open') return; Z.lock(); document.activeElement?.blur?.(); step = pin = first = code = ''; clearInterval(idle); closeAll(); toast.hide?.(); if (inside()) rerender(); }
const alive = () => { last = Date.now(); clearInterval(idle); if (Z.state() === 'open') idle = setInterval(() => Date.now() - last > (Z.data()?.idle || 2) * 6e4 && Date.now() > held && shut(), 5000); };
act.zlock = () => { shut(); };
for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, () => { last = Date.now(); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && Date.now() > held) shut(); });
addEventListener('pagehide', shut);
/** Al cambiar de pantalla se cierra antes de pintar la siguiente. */
addEventListener('hashchange', () => { if (!inside()) { step === 'code' || step === 'again' ? (step = first = code = pin = '') : pin = ''; shut(); step = ''; } }, true);
