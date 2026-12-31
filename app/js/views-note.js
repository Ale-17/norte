// Cuaderno de entrenos: notas rápidas que se guardan solas, se reutilizan y se copian para WHOOP.
import { h, ico, today, stamp, relDate, shortDate, cap, num, plural, plain, by, readNum } from './util.js';
import { WKIND } from './schema.js';
import * as S from './store.js';
import * as N from './notebook.js';
import { act, $, $$, sheet, closeSheet, toast, btn, ask } from './ui.js';
import { db, go, head, fhero, say, ibtn, sec, more, lost } from './core.js';
import { V } from './views-main.js';

const joinS = a => a.filter(Boolean).join(' · '), titleOf = n => n.title || N.read(n.text).title || n.text?.split('\n').find(x => x.trim())?.trim().slice(0, 60) || 'Nota nueva';
const order = L => [...L].sort((a, b) => !!b.fav - !!a.fav || b.updatedAt - a.updatedAt);
const paper = n => { const r = N.read(n.text), t = titleOf(n), L = r.ex.length ? r.ex.slice(0, 4).map(e => e.name) : (n.text || '').split('\n').map(x => x.trim()).filter(x => x && x !== t).slice(0, 4); return h`<button class="paper" data-a="go" data-x="nota-${n.id}"><b>${t}</b><span>${L.map(x => h`<i>${x}</i>`)}</span><small>${r.ex.length ? plural(r.ex.length, 'ejercicio', 'ejercicios') : cap(relDate(stamp(n.updatedAt).date))}${n.fav && ico('star')}</small></button>`; };
const fresh = () => h`<button class="paper new" data-a="notenew">${ico('plus')}<b>Nueva nota</b></button>`;
/** Tira de notas dentro de Entrenos. */
export const strip = D => sec('Cuaderno', h`<div class="papers">${fresh()}${order(D.notes).slice(0, 6).map(paper)}</div>`, D.notes.length > 2 && more('Todas', 'go', 'cuaderno'));
let find = '';
V.cuaderno = () => {
  const L = order(db().notes); return h`${fhero('Cuaderno', ibtn('plus', 'notenew', '', 'Nueva nota'), say(L.length ? plural(L.length, 'nota', 'notas') : 'Tu primera nota'), 'entrenos')}<div class="btns lead-btns">${btn('Nueva nota', 'notenew', '', 'hot wide', 'plus')}</div>${L.length > 3 && h`<input id="nq" type="search" value="${find}" placeholder="Buscar" aria-label="Buscar en el cuaderno" autocomplete="off">`}<div class="papers wrap" id="nl">${list(L)}</div>`;
};
const list = L => { const q = plain(find), R = q ? L.filter(n => plain(`${n.title || ''} ${n.text}`).includes(q)) : L; return h`${R.map(paper)}${q && !R.length && h`<p class="lead">Sin resultados.</p>`}`; };
act.notenew = t => { const n = S.put('notes', null, { title: '', text: typeof t === 'string' ? t : '', fav: false }); go('nota-' + n.id); if (!t) setTimeout(() => $('#nt')?.focus(), 350); return n; };

const reading = r => r.ex.length > 0 && h`<div class="nex">${r.ex.map((e, i) => h`${e.g && e.g !== r.ex[i - 1]?.g && h`<small class="exg">${e.g}</small>`}${!e.g && r.ex[i - 1]?.g && h`<small class="exg">Después</small>`}<div class="${e.doubt && 'doubt'}"><b>${e.name}</b><span>${e.n} × ${e.reps || '¿reps?'}${e.kg != null ? ` · ${num(e.kg, 2)} kg${e.each ? '/mano' : ''}` : ''}</span></div>`)}</div>`;
const tools = r => r.ex.length > 0 && h`${btn('Empezar', 'notego', '', 'hot', 'gym')}${btn('Ya hecho', 'notedone', '', 'soft', 'check')}${btn('Rutina', 'noterut', '', 'soft', 'loop')}`;
V.nota = id => {
  const n = S.get('notes', id); if (!n) return lost('Nota', 'entrenos', 'Ir al cuaderno', 'cuaderno'); const r = N.read(n.text), used = db().workouts.filter(w => w.note === id && w.state === 'done').sort(by(w => w.date, -1));
  return h`${head('Cuaderno', h`${ibtn('star', 'notefav', id, n.fav ? 'Quitar de favoritas' : 'Marcar como favorita')}${ibtn('copy', 'notedup', id, 'Duplicar')}${ibtn('trash', 'notedel', id, 'Eliminar nota')}`)}
    <div class="sheetp ${n.fav && 'fav'}"><input id="nti" data-n="${id}|title" value="${n.title || ''}" placeholder="${r.title || 'Título'}" aria-label="Título" autocomplete="off" maxlength="80"><textarea id="nt" data-n="${id}|text" rows="9" placeholder="Curl martillo 3x12 12,5 kg por mano
Flexiones 3x10
Plancha 3x45 s" aria-label="Rutina o notas">${n.text}</textarea></div>
    <div class="btns lead-btns" id="ntb" data-id="${id}">${tools(r)}</div><div id="ntr">${reading(r)}</div>
    ${used.length > 0 && sec('Hechas', h`<div class="rows">${used.slice(0, 6).map(w => h`<button class="row" data-a="go" data-x="entreno-${w.id}"><span class="rt"><b>${cap(relDate(w.date))}</b><small>${joinS([w.min && `${w.min} min`, w.rpe && `esfuerzo ${num(w.rpe)}`])}</small></span>${ico('next')}</button>`)}</div>`)}`;
};
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'nq') { find = t.value; $('#nl').innerHTML = String(list(order(db().notes))); return; } const k = t.dataset?.n; if (!k) return;
  const [id, f] = k.split('|'); S.patch('notes', id, { [f]: t.value.slice(0, 20000) }); if (f === 'text') { const r = N.read(t.value); $('#ntr').innerHTML = String(h`${reading(r)}`); $('#ntb').innerHTML = String(h`${tools(r)}`); $('#nti').placeholder = r.title || 'Título'; }
});
const cur = () => { const n = S.get('notes', $('#ntb').dataset.id); return { n, r: N.read(n.text), t: titleOf(n) }; };
act.notefav = id => { const n = S.get('notes', id); S.patch('notes', id, { fav: !n.fav }); toast(n.fav ? 'Ya no es favorita' : 'Favorita'); };
act.notedup = id => { const n = S.get('notes', id), c = S.put('notes', null, { title: `${titleOf(n)} (copia)`.slice(0, 80), text: n.text, fav: false }); go('nota-' + c.id); toast('Nota duplicada'); };
act.notedel = id => { const n = S.get('notes', id); ask('Eliminar nota', titleOf(n), 'Eliminar', () => { S.del('notes', id); go('cuaderno'); toast('Nota eliminada', 'Deshacer', () => S.put('notes', id, n)); }, true); };
/** Empezar o anotar crea un entreno propio: cambiarlo no toca la nota ni las veces anteriores. */
act.notego = () => { const { n, r, t } = cur(); act.startex({ title: t, ex: N.toRoutine(r), note: n.id }); };
act.noterut = () => { const { r, t } = cur(), x = S.put('routines', null, { title: t, place: 'casa', ex: N.toRoutine(r) }); toast('Guardada en Rutinas', 'Deshacer', () => S.del('routines', x.id)); };
act.notedone = () => {
  const { n, r, t } = cur(); let kind = 'fuerza', rpe = r.rpe; const off = new Set(), el = sheet('Ya hecho', h`<div class="rows" id="nd">${r.ex.map((e, i) => h`<div class="task" style="margin-left:0"><button class="tick on" data-a="ndt" data-x="${i}" aria-pressed="true" aria-label="${e.name}">${ico('check')}</button><span class="rt"><b>${e.name}</b><small>${e.n} × ${e.reps || '—'}${e.kg != null ? ` · ${num(e.kg, 2)} kg` : ''}</small></span></div>`)}</div>
    <div class="chips" style="margin-top:16px" role="radiogroup" aria-label="Tipo">${Object.entries(WKIND).map(([k, l]) => h`<button data-a="ndk" data-x="${k}" role="radio" aria-checked="${k === kind}">${l}</button>`)}</div>
    <div class="two"><div class="field"><label for="nd-d">Día</label><input type="date" id="nd-d" value="${today()}" max="${today()}"></div><div class="field"><label for="nd-m">Duración (min)</label><input id="nd-m" inputmode="numeric" value="${r.min ?? ''}"></div></div>
    <div class="field"><label>Esfuerzo percibido</label><div class="seg">${[4, 5, 6, 7, 8, 9, 10].map(v => h`<button data-a="ndr" data-x="${v}" role="radio" aria-checked="${rpe === v}">${v}</button>`)}</div></div>`, { foot: btn('Guardar entreno', 'ndsave', '', 'hot wide') });
  act.ndt = (i, b) => { off.has(+i) ? off.delete(+i) : off.add(+i); const b1 = $(`[data-a=ndt][data-x="${i}"]`, el); b1.classList.toggle('on', !off.has(+i)); b1.setAttribute('aria-pressed', !off.has(+i)); };
  const one = (a, v) => $$(`[data-a=${a}]`, el).forEach(b => b.setAttribute('aria-checked', b.dataset.x === String(v))); act.ndk = k => { kind = k; one('ndk', k); }; act.ndr = v => { rpe = rpe === +v ? null : +v; one('ndr', rpe); };
  act.ndsave = () => {
    const ex = N.toRoutine(r).map((e, i) => ({ name: e.name, rest: e.rest, each: e.each, ...(e.g ? { g: e.g } : {}), u: e.reps, target: `${e.sets} × ${e.reps}`, sets: Array.from({ length: e.sets }, () => ({ kg: e.kg, reps: parseInt(e.reps) || null, d: !off.has(i) })) })), min = readNum($('#nd-m', el).value);
    const w = S.put('workouts', null, { title: t, kind, place: '', date: $('#nd-d', el).value || today(), startedAt: '', state: 'done', min: min > 0 ? min : null, rpe, ex, notes: '', note: n.id }); closeSheet(true); go('entreno-' + w.id); toast('Entreno guardado', 'Deshacer', () => { S.del('workouts', w.id); go('nota-' + n.id); });
  };
};

/* ---------- Copiar para WHOOP ---------- */
/** Copiar no es registrar: el esfuerzo solo aparece cuando WHOOP lo devuelve. */
export const whoopState = w => w.live && w.strain != null ? 'Vinculado con WHOOP' : w.sent ? `Copiado el ${shortDate(w.sent)}` : '';
act.towhoop = id => {
  const w = db().workouts.find(x => x.id === id), el = sheet('Para WHOOP', h`<textarea id="tw" rows="11" aria-label="Texto para WHOOP">${N.forWhoop(w)}</textarea>`, { foot: h`${navigator.share && btn('Compartir', 'twshare', '', 'soft', 'share')}${btn('Copiar', 'twcopy', '', 'hot wide', 'copy')}` });
  const mark = () => S.get('workouts', id) && S.patch('workouts', id, { sent: today() });
  act.twcopy = async () => { const t = $('#tw', el); try { await navigator.clipboard.writeText(t.value); } catch { t.select(); if (!document.execCommand('copy')) return toast('No se pudo copiar'); } mark(); closeSheet(true); toast('Copiado. Pégalo en WHOOP'); };
  act.twshare = async () => { try { await navigator.share({ text: $('#tw', el).value }); mark(); closeSheet(true); } catch (e) { if (e?.name !== 'AbortError') act.twcopy(); } };
};
/** Texto que llega desde otra app: una rutina va al cuaderno; lo demás, a Apuntar. */
