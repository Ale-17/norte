// Exportación oficial de WHOOP: abre el ZIP en el propio dispositivo y lee ciclos y entrenos. Nada sale del teléfono.
import { plain, readNum, diffDays, toMin, addDays, sum } from './util.js';
import { parseCSV, anyDate, parseWhoop } from './io.js';

const MAX = 60e6;
/** Extrae los CSV de un ZIP (sin comprimir o deflate). Devuelve [{name, text}]. */
export async function unzip(buf) {
  const v = new DataView(buf), n = buf.byteLength; let e = n - 22;
  while (e >= 0 && n - e < 66000 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0 || v.getUint32(e, true) !== 0x06054b50) throw new Error('El ZIP está incompleto o dañado.');
  const count = v.getUint16(e + 10, true), out = []; let p = v.getUint32(e + 16, true), total = 0;
  for (let i = 0; i < count && p + 46 <= n && v.getUint32(p, true) === 0x02014b50; i++) {
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), a = v.getUint16(p + 28, true), b = v.getUint16(p + 30, true), c = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true), name = new TextDecoder().decode(new Uint8Array(buf, p + 46, a)); p += 46 + a + b + c;
    if (!/\.csv$/i.test(name) || /__MACOSX/.test(name)) continue;
    if ((total += full) > MAX) throw new Error('El archivo es demasiado grande.');
    const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = new Uint8Array(buf, s, size);
    const bytes = how === 0 ? raw : how === 8 ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : null;
    if (bytes) out.push({ name: name.split('/').pop(), text: new TextDecoder().decode(bytes) });
  }
  return out;
}

const NAMES = { running: ['Carrera', 'carrera'], walking: ['Caminata', 'otro'], cycling: ['Bici', 'otro'], weightlifting: ['Pesas', 'fuerza'], powerlifting: ['Pesas', 'fuerza'], 'strength trainer': ['Fuerza', 'fuerza'], 'functional fitness': ['Funcional', 'hibrido'], hiit: ['HIIT', 'hibrido'], hyrox: ['HYROX', 'hibrido'], 'obstacle course racing': ['Obstáculos', 'hibrido'], swimming: ['Natación', 'otro'], spin: ['Spinning', 'otro'], yoga: ['Yoga', 'core'], pilates: ['Pilates', 'core'], stretching: ['Estiramientos', 'core'], soccer: ['Fútbol', 'otro'], padel: ['Pádel', 'otro'], tennis: ['Tenis', 'otro'], hiking: ['Senderismo', 'otro'], rowing: ['Remo', 'otro'], activity: ['Actividad', 'otro'], basketball: ['Baloncesto', 'otro'], boxing: ['Boxeo', 'otro'], kickboxing: ['Kickboxing', 'otro'], 'martial arts': ['Artes marciales', 'otro'], 'jiu jitsu': ['Jiu-jitsu', 'otro'], climbing: ['Escalada', 'otro'], 'rock climbing': ['Escalada', 'otro'], skiing: ['Esquí', 'otro'], snowboarding: ['Snowboard', 'otro'], volleyball: ['Voleibol', 'otro'], squash: ['Squash', 'otro'], badminton: ['Bádminton', 'otro'], pickleball: ['Pickleball', 'otro'], surfing: ['Surf', 'otro'], kayaking: ['Kayak', 'otro'], 'mountain biking': ['Bici de montaña', 'otro'], 'track & field': ['Atletismo', 'carrera'], rucking: ['Marcha con peso', 'otro'], dance: ['Baile', 'otro'], elliptical: ['Elíptica', 'otro'], stairmaster: ['Escaleras', 'otro'], 'jumping rope': ['Comba', 'hibrido'], gymnastics: ['Gimnasia', 'fuerza'], golf: ['Golf', 'otro'], meditation: ['Meditación', 'core'], 'barre': ['Barre', 'core'], 'assault bike': ['Assault bike', 'hibrido'], triathlon: ['Triatlón', 'otro'], duathlon: ['Duatlón', 'otro'], rugby: ['Rugby', 'otro'], paddleboarding: ['Paddle surf', 'otro'], sauna: ['Sauna', 'core'] };
/** Nombre y tipo de un deporte de WHOOP, venga de la exportación o de su conexión. */
export const sport = n => NAMES[plain(n).replace(/[-_]+/g, ' ')] || [n || 'Actividad', 'otro'];
const hash = s => { let x = 5381; for (const c of s) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return x.toString(36); };
export function parseWorkouts(text) {
  const R = parseCSV(text), H = (R[0] || []).map(plain), f = re => H.findIndex(x => re.test(x));
  const c = { start: f(/workout start|inicio (del|de la) (entren|activ)/), min: f(/^duration|^duracion/), name: f(/activity name|nombre de la activ/), strain: f(/activity strain|esfuerzo/), kcal: f(/energy burned|energia/), max: f(/max hr|fc max/), avg: f(/average hr|fc media/), dist: f(/^distance|^distancia/) }, Z = [1, 2, 3, 4, 5].map(n => f(new RegExp(`^(hr zone|zona( de)?( fc)?) ${n}`))); if (c.start < 0 || c.name < 0) return [];
  return R.slice(1).map(r => {
    const s = String(r[c.start] || '').trim(), date = anyDate(s); if (!date) return null; const g = k => c[k] < 0 ? null : readNum(r[c[k]]), n = String(r[c.name] || '').trim(), [title, kind] = sport(n), m = g('dist'), pc = Z.map(i => i < 0 ? null : readNum(r[i])), mn = g('min'), zs = pc.every(v => v != null) && mn > 0 && sum(pc, v => v) > 0 ? [Math.max(0, 100 - sum(pc, v => v)), ...pc].map(v => Math.round(v * mn / 10) / 10) : null, t = s.match(/[ T](\d{1,2}:\d{2})/)?.[1] || '';
    return { id: 'wh' + hash(s + n), title: title.slice(0, 80), kind, date, startedAt: t.padStart(5, '0').replace(/^0+$/, ''), min: Math.round(g('min')) || null, km: m > 0 ? Math.round(m / 10) / 100 : null, strain: g('strain'), kcal: Math.round(g('kcal')) || null, hrAvg: g('avg'), hrMax: g('max'), state: 'done', ex: [], src: 'whoop', ...(zs ? { zones: zs } : {}) };
  }).filter(Boolean);
}
/** Añade al día lo que solo trae el archivo de ciclos: rendimiento y fases del sueño. */
export function parseCycles(text) {
  const base = parseWhoop(text), R = parseCSV(text), H = R[0].map(plain), f = re => H.findIndex(x => re.test(x)), w = f(/wake onset|hora de despertar/), st = f(/cycle start|inicio del ciclo/), perf = f(/sleep performance|rendimiento del sueno/), deep = f(/^deep|^sueno profundo/), rem = f(/^rem/), M = new Map();
  for (const r of R.slice(1)) { const d = anyDate(r[w]) || anyDate(r[st]), h = i => { const x = i < 0 ? null : readNum(r[i]); return x == null ? null : Math.round(x / 6) / 10; }, o = {}; if (perf >= 0 && readNum(r[perf]) != null) o.sleepPerf = readNum(r[perf]); if (h(deep) != null) o.deep = h(deep); if (h(rem) != null) o.rem = h(rem); if (d && !M.has(d)) M.set(d, o); }
  const seen = new Set(); return base.filter(x => !seen.has(x.date) && seen.add(x.date)).map(x => ({ ...x, ...(M.get(x.date) || {}) }));
}
/** Acepta el ZIP completo o uno o varios CSV sueltos. */
export async function readExport(files) {
  let L = []; for (const f of files) { const b = await f.arrayBuffer(); L.push(...(new Uint8Array(b, 0, Math.min(2, b.byteLength)).join() === '80,75' ? await unzip(b) : [{ name: f.name, text: new TextDecoder().decode(b) }])); }
  let days = [], workouts = [];
  for (const { text } of L) { const h = plain(text.slice(0, 2000).split('\n')[0]); if (/workout start|activity name/.test(h)) workouts = parseWorkouts(text); else if (/recovery score|day strain|recuperacion/.test(h)) days = parseCycles(text); }
  if (!days.length && !workouts.length) throw new Error('Aquí no hay datos de WHOOP. Sube el ZIP que te envía por correo.');
  return { days, workouts };
}
/** Casa cada entreno de WHOOP con uno ya apuntado a la misma hora, para no duplicarlo. */
export function match(w, mine) { const s = toMin(w.startedAt); return mine.find(m => m.id !== w.id && m.src !== 'whoop' && m.state === 'done' && m.date === w.date && (m.whoop === w.id || (toMin(m.startedAt) != null && s != null ? Math.abs(toMin(m.startedAt) - s) <= 60 : m.kind === w.kind))) || null; }
export const zone = r => r == null ? '' : r < 34 ? 'baja' : r < 67 ? 'media' : 'alta';
export { diffDays };

/* ---------- Comparar dos periodos ---------- */
/** Periodo de `n` días que acaba `back` periodos antes de ayer, y con cuál se compara. Hoy no entra porque está a medias. */
export function spans(ref, n, back = 0, year = false) { const b = addDays(ref, -1 - back * n), a = addDays(b, 1 - n), k = year ? 364 : n; return [[a, b], [addDays(a, -k), addDays(b, -k)]]; }   // 364 días: mismos días de la semana
/** Medias de un periodo. Solo cuentan los días con dato; `days` dice cuántos son. */
export function period({ daily, workouts }, [a, b]) {
  const D = daily.filter(d => d.date >= a && d.date <= b), W = workouts.filter(w => w.state === 'done' && w.date >= a && w.date <= b), avg = k => { const L = D.filter(d => d[k] != null); return L.length ? sum(L, d => d[k]) / L.length : null; };
  const o = Object.fromEntries(['recovery', 'sleep', 'hrv', 'rhr', 'strain', 'steps', 'weight'].map(k => [k, avg(k)])), any = D.length || W.length;
  return { ...o, n: any ? W.length : null, min: any ? sum(W, w => w.min) : null, days: D.filter(d => ['recovery', 'sleep', 'strain'].some(k => d[k] != null)).length };
}
/** Un punto por día, o por semana en periodos de más de cuatro. Entrenos y minutos se acumulan. */
export function trend({ daily, workouts }, [a, b], k) {
  const n = diffDays(a, b) + 1, add = k === 'n' || k === 'min', D = new Map(daily.filter(d => d.date >= a && d.date <= b).map(d => [d.date, d])), W = workouts.filter(w => w.state === 'done' && w.date >= a && w.date <= b); let t = 0;
  const L = Array.from({ length: n }, (_, i) => { const d = addDays(a, i); if (!add) return D.get(d)?.[k] ?? null; for (const w of W) if (w.date === d) t += k === 'n' ? 1 : w.min || 0; return D.size || W.length ? t : null; });
  if (n <= 28) return L; return Array.from({ length: Math.ceil(n / 7) }, (_, i) => { const s = L.slice(i * 7, i * 7 + 7).filter(v => v != null); return !s.length ? null : add ? s.at(-1) : sum(s, v => v) / s.length; });
}
/** Solo hay diferencia si los dos periodos tienen datos de la mitad de los días. Sin WHOOP en ninguno, se comparan los entrenos apuntados. */
export const fair = (x, y, n) => !x.days && !y.days || Math.min(x.days, y.days) >= n / 2;
