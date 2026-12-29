// Importación y exportación. Los analizadores son puros; guardar siempre pasa por una vista previa.
import { stamp, addDays, isDate, readNum, plain, today, shortDate, eur, TZ, DAYS, dow, sum } from './util.js';
import { guessCat } from './parse.js';
import { step } from './logic.js';

/* ================= Ficheros ================= */
export async function saveFile(name, text, type) {
  const d = await window.claude?.use?.('downloads').catch(() => null);
  if (d) return d.save({ filename: name, data: new Blob([text], { type }) });
  if (window.claude?.use) throw new Error('Descargas no disponibles en esta vista');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export async function readText(file) {
  const b = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}

/* ================= iCalendar ================= */
/** Hora local de una zona → milisegundos UTC. */
export function zoned(y, mo, d, hh, mm, tz) {
  const want = Date.UTC(y, mo - 1, d, hh, mm); let t = want;
  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map(x => [x.type, x.value]));
    t += want - Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  }
  return t;
}
const icsDate = (v, par) => {
  const m = String(v).match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); if (!m) return null;
  const date = `${m[1]}-${m[2]}-${m[3]}`; if (!m[4]) return { date, time: '' };
  const tz = m[7] ? 'UTC' : (par.match(/TZID="?([^";:]+)/) || [])[1] || TZ;
  if (tz === TZ) return { date, time: `${m[4]}:${m[5]}` };
  try { const s = stamp(zoned(+m[1], +m[2], +m[3], +m[4], +m[5], tz)); return { date: s.date, time: s.time }; } catch { return { date, time: `${m[4]}:${m[5]}` }; }
};
const unesc = s => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');
const BY = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
export function parseICS(text) {
  const L = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out = []; let e = null, skipped = 0, depth = 0;
  if (!/BEGIN:VCALENDAR/i.test(text)) throw new Error('El archivo no es un calendario .ics.');
  for (const l of L) {
    if (l === 'BEGIN:VEVENT') { e = { ex: [] }; depth = 0; continue; }
    if (!e) continue;
    if (l.startsWith('BEGIN:')) { depth++; continue; } if (l.startsWith('END:') && l !== 'END:VEVENT') { depth--; continue; }
    if (l === 'END:VEVENT') { const r = finish(e); r ? out.push(...r) : skipped++; e = null; continue; }
    if (depth) continue;
    const i = l.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/), k = l.slice(0, i), v = l.slice(i + 1), n = k.split(';')[0].toUpperCase();
    if (n === 'SUMMARY') e.title = unesc(v); else if (n === 'LOCATION') e.place = unesc(v); else if (n === 'UID') e.uid = v; else if (n === 'STATUS') e.status = v;
    else if (n === 'DTSTART') e.a = icsDate(v, k); else if (n === 'DTEND') e.b = icsDate(v, k); else if (n === 'RRULE') e.rule = v; else if (n === 'EXDATE') e.ex.push(...v.split(',').map(x => icsDate(x, k)?.date)); else if (n === 'RECURRENCE-ID') e.rid = icsDate(v, k)?.date;
  }
  // Una repetición modificada sustituye a ese día de la serie.
  for (const m of out.filter(x => x.rid)) for (const s of out) if (s.uid === m.uid && s.repeat) s.skip = [...(s.skip || []), m.rid];
  return { events: out, skipped };
}
function finish(e) {
  if (!e.a || e.status === 'CANCELLED') return null;
  const o = { title: (e.title || 'Sin título').slice(0, 300), date: e.a.date, time: e.a.time, endTime: '', endDate: '', place: (e.place || '').slice(0, 300), type: 'evento', src: 'ics', uid: e.uid || '', rid: e.rid || '', skip: e.ex.filter(Boolean) };
  if (e.b) { if (!e.a.time) { const x = addDays(e.b.date, -1); if (x > o.date) o.endDate = x; } else { o.endTime = e.b.time; if (e.b.date > o.date) { if (e.b.time !== '00:00' || addDays(o.date, 1) !== e.b.date) o.endDate = e.b.date; } } }
  if (!e.rule) return [o];
  const R = Object.fromEntries(e.rule.split(';').map(x => x.split('='))), n = +(R.INTERVAL || 1), wk = ['MO', 'TU', 'WE', 'TH', 'FR'].join();
  const days = (R.BYDAY || '').split(',').filter(Boolean), rep = R.FREQ === 'DAILY' && n === 1 ? 'daily' : R.FREQ === 'WEEKLY' && days.join() === wk && n === 1 ? 'weekdays' : R.FREQ === 'WEEKLY' && n === 1 ? 'weekly' : R.FREQ === 'WEEKLY' && n === 2 ? 'biweekly' : R.FREQ === 'MONTHLY' && n === 1 && !R.BYDAY ? 'monthly' : R.FREQ === 'MONTHLY' && n === 3 && !R.BYDAY ? 'quarterly' : R.FREQ === 'YEARLY' && n === 1 ? 'yearly' : '';
  if (!rep) return [{ ...o, partial: true }];
  o.repeat = rep; if (R.UNTIL) o.until = icsDate(R.UNTIL, '')?.date || '';
  const idx = days.map(d => BY.indexOf(d.slice(-2))).filter(i => i >= 0), multi = ['weekly', 'biweekly'].includes(rep) && idx.length > 1;
  if (R.COUNT && !multi) { let d = o.date; for (let i = 1; i < Math.min(+R.COUNT, 1500); i++) d = step(rep, d); o.until = d; } else if (R.COUNT) o.until = addDays(o.date, Math.ceil(+R.COUNT / idx.length) * (rep === 'weekly' ? 7 : 14) - 1);
  return multi ? idx.map(i => ({ ...o, date: addDays(o.date, (i - dow(o.date) + 7) % 7), uid: o.uid + '-' + BY[i] })) : [o];
}
const icEsc = s => String(s || '').replace(/([\\,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
const fold = l => { let o = '', n = 0; for (const c of l) { const b = c.codePointAt(0) < 128 ? 1 : c.codePointAt(0) < 2048 ? 2 : c.codePointAt(0) < 65536 ? 3 : 4; if (n + b > 73) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
export function makeICS(events, nowMs = Date.now()) {
  const c = s => s.replace(/[-:]/g, ''), st = new Date(nowMs).toISOString().replace(/[-:]|\.\d+/g, ''), RR = { daily: 'FREQ=DAILY', weekdays: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', biweekly: 'FREQ=WEEKLY;INTERVAL=2', monthly: 'FREQ=MONTHLY', quarterly: 'FREQ=MONTHLY;INTERVAL=3', semiannual: 'FREQ=MONTHLY;INTERVAL=6', yearly: 'FREQ=YEARLY' };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Norte//ES', 'CALSCALE:GREGORIAN', 'BEGIN:VTIMEZONE', 'TZID:' + TZ, 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'];
  for (const e of events) {
    L.push('BEGIN:VEVENT', `UID:${e.id}@norte`, 'DTSTAMP:' + st, 'SUMMARY:' + icEsc(e.title));
    if (e.time) { L.push(`DTSTART;TZID=${TZ}:${c(e.date)}T${c(e.time)}00`); if (e.endTime) L.push(`DTEND;TZID=${TZ}:${c(e.endDate || e.date)}T${c(e.endTime)}00`); }
    else L.push(`DTSTART;VALUE=DATE:${c(e.date)}`, `DTEND;VALUE=DATE:${c(addDays(e.endDate || e.date, 1))}`);
    if (e.repeat && RR[e.repeat]) L.push('RRULE:' + RR[e.repeat] + (e.until ? `;UNTIL=${c(e.until)}${e.time ? 'T235959Z' : ''}` : ''));
    for (const x of e.skip || []) L.push(e.time ? `EXDATE;TZID=${TZ}:${c(x)}T${c(e.time)}00` : `EXDATE;VALUE=DATE:${c(x)}`);
    if (e.place) L.push('LOCATION:' + icEsc(e.place));
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icEsc(e.title), 'TRIGGER:' + (e.before ? `-P${e.before}D` : e.time ? '-PT1H' : '-PT15H'), 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
}

/* ================= CSV ================= */
export function parseCSV(t) {
  t = t.replace(/^\ufeff/, ''); const head = t.split(/\r?\n/).slice(0, 12).join('\n'), n = c => head.split(c).length, d = [';', '\t', ','].reduce((a, b) => n(b) > n(a) ? b : a), R = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === d) { r.push(f); f = ''; } else if (c === '\n') { r.push(f.replace(/\r$/, '')); R.push(r); r = []; f = ''; } else f += c; }
  if (f || r.length) { r.push(f.replace(/\r$/, '')); R.push(r); } return R.filter(x => x.some(y => y.trim()));
}
export const anyDate = s => { s = String(s || '').trim(); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return isDate(m[0].slice(0, 10)) ? m[0].slice(0, 10) : ''; m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/); if (!m) return ''; const y = m[3].length === 2 ? '20' + m[3] : m[3], o = `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return isDate(o) ? o : ''; };
const hash = s => { let x = 5381; for (const c of s) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };

export function parseWhoop(text) {
  const R = parseCSV(text), H = (R[0] || []).map(plain), f = re => H.findIndex(x => re.test(x));
  const c = { wake: f(/wake onset|hora de despertar/), start: f(/cycle start|inicio del ciclo/), recovery: f(/recovery score|recuperacion/), rhr: f(/resting heart rate|reposo/), hrv: f(/heart rate variability|variabilidad/), strain: f(/day strain|esfuerzo/), sleep: f(/^asleep duration|duracion del sueno/) };
  if ((c.wake < 0 && c.start < 0) || (c.recovery < 0 && c.sleep < 0 && c.strain < 0)) throw new Error('No reconozco las columnas. Usa el archivo physiological_cycles.csv de la exportación de WHOOP.');
  const out = [];
  for (const r of R.slice(1)) {
    const date = anyDate(r[c.wake]) || anyDate(r[c.start]); if (!date) continue; const v = k => c[k] < 0 ? null : readNum(r[c[k]]), o = { date };
    for (const k of ['recovery', 'rhr', 'hrv', 'strain']) { const x = v(k); if (x != null) o[k] = x; } const s = v('sleep'); if (s != null) o.sleep = Math.round(s / 6) / 10; if (Object.keys(o).length > 1) out.push(o);
  }
  return out;
}
export function parseBank(text) {
  const R = parseCSV(text), find = (r, re) => r.findIndex(x => re.test(plain(x))); let i = -1, c;
  for (let k = 0; k < Math.min(20, R.length); k++) { const r = R[k], d = find(r, /^(fecha|date|f\. ?(valor|oper))/), a = find(r, /importe|amount|cantidad|^valor$/); if (d >= 0 && a >= 0) { i = k; const op = find(r, /fecha.*oper|booking/); c = { d: op >= 0 ? op : d, a, t: find(r, /concepto|descripcion|description|movimiento|detalle|beneficiario|name|title/) }; break; } }
  if (i < 0) throw new Error('No encuentro columnas de fecha e importe. Exporta los movimientos en CSV con cabecera.');
  const seen = {}, out = []; let bad = 0;
  for (const r of R.slice(i + 1)) {
    const date = anyDate(r[c.d]), n = readNum(r[c.a]); if (!date || !n) { bad++; continue; }
    const title = (r[c.t] || '').trim().replace(/\s+/g, ' ').slice(0, 200), k = `${date}|${n}|${title}`; seen[k] = (seen[k] || 0) + 1;
    out.push({ id: 'b' + hash(k + '|' + seen[k]) + hash(seen[k] + k), date, amount: Math.abs(n), type: n < 0 ? 'gasto' : 'ingreso', title, cat: n < 0 ? guessCat(title) : '', src: 'csv' });
  }
  if (!out.length) throw new Error('No hay movimientos con fecha e importe válidos.');
  return { rows: out, bad };
}

/* ================= Logros para el currículum ================= */
export const winsMd = W => { const L = W.filter(w => !w.conf).sort((a, b) => a.date < b.date ? 1 : -1), y = [...new Set(L.map(w => w.date.slice(0, 4)))]; return `# Logros profesionales\n\n${y.map(a => `## ${a}\n\n${L.filter(w => w.date.startsWith(a)).map(w => `- **${w.title}** (${shortDate(w.date, a + '-01-01')})${w.impact ? `\n  ${w.impact.replace(/\n/g, '\n  ')}` : ''}${w.skills ? `\n  Competencias: ${w.skills}` : ''}`).join('\n')}\n`).join('\n')}`; };
export { today, sum, eur, DAYS };
