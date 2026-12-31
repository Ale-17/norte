// Utilidades puras: HTML seguro, fechas en Europe/Madrid, formato es-ES e iconos.

export const TZ = 'Europe/Madrid';

/* ---------- HTML seguro ---------- */
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => MAP[c]);
export class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const out = v => v == null || v === false || v === true ? '' : v instanceof Safe ? v.s : Array.isArray(v) ? v.map(out).join('') : esc(v);
/** Plantilla que escapa todo valor salvo los que ya vienen de otra plantilla h``. */
export const h = (st, ...vs) => new Safe(st.reduce((a, s, i) => a + s + (i < vs.length ? typeof vs[i] === 'boolean' && /aria-[a-z]+="$/.test(s) ? String(vs[i]) : out(vs[i]) : ''), ''));
export const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';

/* ---------- Identificadores ---------- */
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---------- Fechas: siempre 'YYYY-MM-DD' y 'HH:MM' en hora de Madrid ---------- */
const partsFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function stamp(ms = Date.now()) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}`, min: +p.hour * 60 + +p.minute };
}
export const today = () => stamp().date;
const U = s => new Date(s + 'T00:00:00Z');               // aritmética de calendario, sin horario de verano
const S = d => d.toISOString().slice(0, 10);
export const addDays = (s, n) => { const d = U(s); d.setUTCDate(d.getUTCDate() + n); return S(d); };
export const addMonths = (s, n) => {
  const [y, m, d] = s.split('-').map(Number), t = y * 12 + (m - 1) + n, yy = Math.floor(t / 12), mm = t - yy * 12;
  const last = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
  return `${yy}-${String(mm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
};
export const diffDays = (a, b) => Math.round((U(b) - U(a)) / 864e5);
export const dow = s => (U(s).getUTCDay() + 6) % 7;      // 0 = lunes
export const weekStart = s => addDays(s, -dow(s));
export const ym = s => s.slice(0, 7);
export const monthEnd = s => addDays(addMonths(ym(s) + '-01', 1), -1);
export const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(U(s)) && S(U(s)) === s;
/** Minutos desde medianoche. Sin hora devuelve null: no saberla no es lo mismo que las 00:00. */
export const toMin = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? m[1] * 60 + +m[2] : null; };
export const toTime = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;

export const DAYS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const DAY1 = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const longDate = s => { const [, m, d] = s.split('-').map(Number); return `${DAYS[dow(s)]} ${d} de ${MONTHS[m - 1]}`; };
export const shortDate = (s, ref = today()) => {
  const [y, m, d] = s.split('-').map(Number), o = `${d} ${MONTHS[m - 1].slice(0, 3)}`;
  return y === +ref.slice(0, 4) || Math.abs(diffDays(ref, s)) < 184 ? o : `${o} ${y}`;   // a menos de medio año no hay duda de cuál es
};
export const monthName = s => { const [y, m] = s.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
export function relDate(s, ref = today()) {
  const n = diffDays(ref, s);
  if (n === 0) return 'hoy'; if (n === 1) return 'mañana'; if (n === -1) return 'ayer';
  if (n > 1 && n < 7) return `el ${DAYS[dow(s)]}`;
  if (n < 0 && n > -31) return `hace ${-n} días`;
  return shortDate(s, ref);
}
export const inDays = n => n === 0 ? 'hoy' : n === 1 ? 'mañana' : `en ${n} días`;

/* ---------- Números ---------- */
const nf = (o) => new Intl.NumberFormat('es-ES', { useGrouping: 'always', ...o });
const N0 = nf({ maximumFractionDigits: 0 }), N1 = nf({ maximumFractionDigits: 1 }), N2 = nf({ minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const num = (v, d = 1) => v == null || isNaN(v) ? '—' : (d === 0 ? N0 : N1).format(v);
export const eur = (v, dec) => v == null || isNaN(v) ? '—' : ((dec ?? (Math.abs(v) < 1000 && v % 1 !== 0)) ? N2 : N0).format(v) + '\u00a0€';
/** Lee números escritos a la española (1.234,56) o con punto decimal (12.5). */
export function readNum(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  let s = String(v ?? '').trim().replace(/[€\s\u00a0]/g, '').replace(/^\+/, '').replace('\u2212', '-');
  if (!s) return null;
  const c = s.lastIndexOf(','), p = s.lastIndexOf('.');
  if (c >= 0 && p >= 0) s = c > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (c >= 0) s = s.replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^-?\d*\.?\d+$/.test(s) || /^-?\d+\.$/.test(s) ? parseFloat(s) : null;
}
export const plural = (n, a, b) => `${num(n, 0)} ${n === 1 ? a : b}`;
export const sum = (a, f = x => x) => a.reduce((t, x) => t + (+f(x) || 0), 0);
export const by = (f, dir = 1) => (a, b) => { const x = f(a), y = f(b); return x === y ? 0 : x == null || x === '' ? 1 : y == null || y === '' ? -1 : x < y ? -dir : dir; };
export const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const joinY = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a.at(-1);

/* ---------- Iconos (trazo 1.7, 24×24) ---------- */
const P = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  life: '<path d="M5 6.5h14M5 12h14M5 17.5h9"/><circle cx="18.2" cy="17.5" r="1.3"/>',
  spark: '<path d="M12 3.5c.9 4.9 3.1 7.1 8 8-4.900.9-7.100 3.100-8 8-.9-4.900-3.100-7.100-8-8 4.900-.9 7.100-3.100 8-8z"/>',
  check: '<path d="M5.500 12.500l4.200 4.200L18.500 7.800"/>',
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  next: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
  x: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
  gym: '<path d="M3.500 10v4M6.500 7.500v9M17.500 7.500v9M20.500 10v4M6.500 12h11"/>',
  money: '<path d="M4.500 8.500A2.500 2.500 0 017 6h10.500v3"/><rect x="4.500" y="8.500" width="15.500" height="11" rx="2.500"/><circle cx="16" cy="14" r="1" fill="currentColor"/>',
  home: '<path d="M4.500 11L12 4.500l7.500 6.500M6.500 9.500V19.500h11V9.500M10.500 19.500V14h3v5.500"/>',
  plane: '<path d="M20 4L10.500 13.500M20 4l-5.500 16-4-6.500L4 9.500 20 4z"/>',
  gift: '<rect x="5" y="11" width="14" height="9" rx="1.500"/><path d="M4 7.500h16V11H4zM12 7.500V20M12 7.500C9 7.500 7.500 6 8 4.700c.6-1.400 3.300-.9 4 2.800.7-3.700 3.400-4.200 4-2.800.5 1.300-1 2.800-4 2.800z"/>',
  work: '<rect x="4" y="8" width="16" height="11.500" rx="2.500"/><path d="M9 8V6.500A1.500 1.500 0 0110.500 5h3A1.500 1.500 0 0115 6.500V8M4 13h16"/>',
  folder: '<path d="M4 8a2 2 0 012-2h3.500l2 2.500H18a2 2 0 012 2V17a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>',
  list: '<path d="M4.500 7l1.300 1.300L8.300 5.800M4.500 13l1.300 1.300 2.500-2.500M11.500 7.200h8M11.500 13.200h8M11.500 18.700h8M6 18.700h.5"/>',
  heart: '<path d="M12 19.500S4.500 15 4.500 9.700A4 4 0 0112 7.800a4 4 0 017.500 1.900C19.500 15 12 19.500 12 19.500z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M15.500 15.500L20 20"/>',
  mic: '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>',
  phone: '<path d="M8 3.500h8a1.500 1.500 0 011.500 1.500v14a1.500 1.500 0 01-1.500 1.500H8A1.500 1.500 0 016.500 19V5A1.500 1.500 0 018 3.500zM10.500 17.500h3"/>',
  wifi: '<path d="M3.500 9.500a12.500 12.500 0 0117 0M6.500 13a8 8 0 0111 0M9.500 16.300a3.800 3.800 0 015 0M12 19.300v.1"/>',
  drop: '<path d="M12 3.500c3.500 4 5.800 7 5.800 10.200a5.800 5.800 0 01-11.600 0C6.200 10.500 8.500 7.500 12 3.500zM9.300 14.200a2.700 2.700 0 002.400 2.600"/>',
  tv: '<path d="M4.500 5.500h15a1 1 0 011 1v9.500a1 1 0 01-1 1h-15a1 1 0 01-1-1V6.500a1 1 0 011-1zM8.500 20h7M10.300 8.800v5l4-2.500z"/>',
  game: '<path d="M7.500 7.500h9a5 5 0 014.800 5.900l-.5 2.800a2.300 2.300 0 01-4.100 1L15.300 15H8.700L7.300 17.200a2.300 2.300 0 01-4.100-1l-.5-2.800a5 5 0 014.800-5.900zM8.300 9.800v3M6.800 11.300h3M15.300 12.300v.1M17.300 10.300v.1"/>',
  music: '<path d="M9 17.500V6l10.500-2v11.500M9 9.500l10.500-2"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17" cy="15.500" r="2.500"/>',
  car: '<path d="M4 16.500v-4l2-5.500a1.500 1.500 0 011.400-1h9.200a1.500 1.500 0 011.400 1l2 5.500v4zM4 12.500h16M5.500 16.500V19M18.500 16.500V19M7.300 14.600v.1M16.700 14.600v.1"/>',
  paw: '<path d="M12 12c-2.600 0-5 2.400-5 4.800 0 1.500 1 2.400 2.400 2.400 1 0 1.700-.5 2.600-.5s1.600.5 2.600.5c1.400 0 2.400-.9 2.400-2.400C17 14.400 14.600 12 12 12z"/><circle cx="5.300" cy="11.300" r="1.500"/><circle cx="9.300" cy="6.800" r="1.600"/><circle cx="14.700" cy="6.800" r="1.600"/><circle cx="18.700" cy="11.300" r="1.500"/>',
  news: '<path d="M4 5h12.500v13a1.500 1.500 0 001.500 1.500H5.500A1.500 1.500 0 014 18zM16.500 9H20v9a1.500 1.500 0 01-1.500 1.500M7 8.500h6.500M7 12h6.500M7 15.500h4"/>',
  suncl: '<path d="M9.300 18.500a3.600 3.600 0 01-.3-7.200 5 5 0 019.500.6 3.350 3.350 0 01-.6 6.600zM5.600 11.300a3.700 3.700 0 015.800-4.400M8.300 2.800v1.300M2.700 9h1.300M4.300 5l.9.9M12.300 5l-.9.9"/>',
  mooncl: '<path d="M8.800 19a3.500 3.500 0 01-.3-7 4.900 4.900 0 019.300.6 3.250 3.250 0 01-.6 6.400zM11 7.200A6 6 0 0117 3.500a5.600 5.600 0 003.500 7.700"/>',
  fog: '<path d="M7.800 13a3.800 3.800 0 01-.3-7.500 5.200 5.200 0 0110 .6 3.500 3.500 0 01.6 6.900M4.500 16.500h15M7 20h10"/>',
  rain: '<path d="M7.500 14.500a4 4 0 01-.4-8A5.500 5.500 0 0117.600 7a3.800 3.800 0 01-.6 7.500zM8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/>',
  snow: '<path d="M7.500 14.500a4 4 0 01-.4-8A5.500 5.500 0 0117.600 7a3.800 3.800 0 01-.6 7.500zM8 18v.1M12 18v.1M16 18v.1M10 21v.1M14 21v.1"/>',
  storm: '<path d="M7.500 14.500a4 4 0 01-.4-8A5.500 5.500 0 0117.600 7a3.800 3.800 0 01-.6 7.500M12.800 11.500l-2.600 4.300h3.600l-2.600 4.700"/>',
  cloud: '<path d="M7.500 18.500a4 4 0 01-.4-8A5.500 5.500 0 0117.600 11a3.800 3.800 0 01-.6 7.500z"/>',
  off: '<path d="M7.500 18.500a4 4 0 01-.4-8A5.500 5.500 0 0117.600 11a3.800 3.800 0 01-.6 7.500zM4 4l16 16"/>',
  pin: '<path d="M12 20.500s6.500-5.700 6.500-10.500a6.500 6.500 0 0 0-13 0c0 4.800 6.500 10.500 6.500 10.500z"/><circle cx="12" cy="10" r="2.300"/>',
  box: '<path d="M4.500 8.200L12 4.500l7.500 3.700v7.600L12 19.500l-7.500-3.700zM4.500 8.200L12 12l7.500-3.800M12 12v7.500M8.200 6.400l7.500 3.700"/>',
  incog: '<path d="M3.500 11.500h17M6.500 11.300l1.500-5.200a1.600 1.600 0 012.100-1l1.900.7 1.900-.7a1.600 1.600 0 012.100 1l1.500 5.200M10.400 16.200c1-.7 2.200-.7 3.200 0"/><circle cx="7.700" cy="16.800" r="2.700"/><circle cx="16.300" cy="16.800" r="2.700"/>',
  shield: '<path d="M12 3.500l7 2.700v5.300c0 4.300-2.900 7.600-7 9-4.100-1.400-7-4.700-7-9V6.200z"/><path d="M9 12l2.200 2.200L15.200 10"/>',
  lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 017 0v2.500M12 14.200v2"/>',
  finger: '<path d="M6 8.500a7 7 0 0112 0M5 13c0-4 3-6.500 7-6.500s7 2.500 7 6.500v1.500M8 18.500c-.5-1.600-.5-3.400-.5-5C7.500 11 9.500 9.500 12 9.500s4.500 1.500 4.500 4c0 2 0 3.500-.6 5M12 13v2c0 1.700-.2 3.200-.7 4.500"/>',
  gear: '<path d="M4.500 7.500h9M17.500 7.500h2M4.500 16.500h2M10.500 16.500h9"/><circle cx="15.500" cy="7.500" r="2"/><circle cx="8.500" cy="16.500" r="2"/>',
  brain: '<path d="M6 4.500h9.500L19 8v11.500H6zM9 10h6.500M9 13.500h6.500M9 17h4"/>',
  timer: '<circle cx="12" cy="13.500" r="7"/><path d="M12 13.500V9.500M9.500 3.500h5"/>',
  loop: '<path d="M5 11a7 7 0 0112.500-3.500L19 9M19 4.500V9h-4.500M19 13a7 7 0 01-12.500 3.500L5 15M5 19.500V15h4.500"/>',
  trash: '<path d="M5 7.500h14M10 7V4.500h4V7M7 7.500l.8 12h8.400l.8-12"/>',
  edit: '<path d="M5 19l1-4L15.500 5.500l3 3L9 18z"/>',
  link: '<path d="M10 14a3.500 3.500 0 005 0l3-3a3.500 3.500 0 00-5-5l-1 1M14 10a3.500 3.500 0 00-5 0l-3 3a3.500 3.500 0 005 5l1-1"/>',
  bell: '<path d="M6.500 16.500V11a5.500 5.500 0 0111 0v5.500l1.500 1.500H5zM10 20.500h4"/>',
  play: '<path d="M8.500 5.500l10 6.500-10 6.500z"/>',
  up: '<path d="M12 19V5.500M6 11.500l6-6 6 6"/>',
  down: '<path d="M12 5v13.500M6 12.500l6 6 6-6"/>',
  leaf: '<path d="M19.500 4.500C10 4.500 5 8.500 5 14c0 3 2 5 5 5 6 0 9.500-5.500 9.500-14.500zM4.500 20c2-5 5-8 9.500-10.500"/>',
  star: '<path d="M12 4.500l2.300 4.900 5.200.7-3.800 3.700.9 5.300L12 16.500l-4.600 2.600.9-5.300L4.500 10.100l5.200-.7z"/>',
  cake: '<path d="M5 19.500h14V13a2 2 0 00-2-2H7a2 2 0 00-2 2zM5 15.500c2.300 1.600 4.700 1.600 7 0 2.300 1.600 4.700 1.600 7 0M12 11V8M12 5.500v.5"/>',
  food: '<circle cx="12" cy="12" r="5"/><path d="M3.500 4v4.500M5.500 4v4.500M4.500 8.500V20M20.500 20V4c-2 1-2.500 4-2.500 8h2.500"/>',
  run: '<circle cx="14.500" cy="4.800" r="1.800"/><path d="M7 10.500l3.500-2.800 3.800 1.300 1.200 3 3 1M11.500 8.500L9.800 13.500l3.700 2.500v4.500M9.500 15.500L7.500 18H4.500"/>',
  mail: '<rect x="3.500" y="6" width="17" height="12.500" rx="2.500"/><path d="M4.500 8l7.500 5.500L19.500 8"/>',
  moon: '<path d="M19.500 14.200A8 8 0 019.800 4.500a8 8 0 109.700 9.700z"/>',
  share: '<path d="M12 14.500V4M8 7.500L12 3.500l4 4M6 11.500H5v8.500h14v-8.500h-1"/>',
  copy: '<rect x="8.500" y="8.500" width="11" height="11.500" rx="2.500"/><path d="M15.500 8.500V6A2 2 0 0013.500 4H6.500a2 2 0 00-2 2v7.500a2 2 0 002 2h2"/>',
  swap: '<path d="M5 8.500h13M14.500 5l3.500 3.500-3.500 3.500M19 15.500H6M9.500 12L6 15.500 9.500 19"/>',
  grid: '<rect x="4.500" y="4.500" width="6" height="6" rx="1.800"/><rect x="13.500" y="4.500" width="6" height="6" rx="1.800"/><rect x="4.500" y="13.500" width="6" height="6" rx="1.800"/><rect x="13.500" y="13.500" width="6" height="6" rx="1.800"/>',
  cart: '<path d="M3.500 5h2l2 10.500H17L19 8H6.200"/><circle cx="9" cy="19" r="1.300"/><circle cx="16" cy="19" r="1.300"/>',
  bus: '<rect x="5" y="4.500" width="14" height="13" rx="2.500"/><path d="M5 12h14M8 17.500V20M16 17.500V20M8.500 14.800h.3M15.200 14.800h.3"/>',
  bolt: '<path d="M13 3.500L6 13.500h5l-1 7 7-10h-5z"/>',
  clap: '<path d="M4 10.500h16V18a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 10.500l-.9-3.300 15.800-4.100.9 3.300zM8.300 5.900l2.600 3M13.300 4.600l2.600 3"/>',
  ticket: '<path d="M4 7h16v3.200a1.900 1.900 0 000 3.600V17H4v-3.200a1.900 1.900 0 000-3.600zM14.500 7v10"/>',
  shirt: '<path d="M8.500 4.500L4 7l1.500 4 2-.7v9.200h9v-9.200l2 .7L20 7l-4.500-2.500a3.500 3.500 0 01-7 0z"/>',
  laptop: '<rect x="5" y="5.500" width="14" height="10" rx="1.800"/><path d="M3 18.500h18"/>',
  book: '<path d="M5.500 18.500V6a2 2 0 012-2h11v13h-11a2 2 0 000 3.500h11V17"/>',
  bank: '<path d="M4 9.500L12 4.500l8 5zM7 9.500v7M12 9.500v7M17 9.500v7M4.500 19.500h15"/>',
  bulb: '<path d="M9 17.500h6M10 20.500h4M8.500 14.500a6 6 0 1 1 7 0c-.7.6-1 1.200-1 3h-5c0-1.800-.3-2.400-1-3z"/>',
  dots: '<circle cx="6" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="18" cy="12" r="1.200" fill="currentColor"/>',
  del: '<path d="M9 6h9a1.500 1.500 0 011.500 1.500v9A1.500 1.500 0 0118 18H9l-5.500-6zM12 9.800l4.400 4.400M16.400 9.800L12 14.200"/>',
  bed: '<path d="M4 18.500V7M4 15.500h16V18.500M20 15.500v-2.500a3 3 0 00-3-3h-6.500v5.500"/><circle cx="7.300" cy="11.800" r="1.700"/>',
  ruler: '<rect x="2.800" y="8" width="18.400" height="8" rx="1.500" transform="rotate(-45 12 12)"/><path d="M8.200 11.200l1.700 1.700M11.200 8.200l1.700 1.700M14.200 5.200l1.700 1.700M5.700 13.700l1.700 1.700"/>',
  stairs: '<path d="M4 19h4.500v-4.500H13V10h4.500V5.500H20.500"/>',
  key: '<circle cx="8" cy="15.500" r="3.700"/><path d="M10.700 12.800L19 4.500M15.500 8l2.700 2.700"/>',
  doc: '<path d="M6.500 4h7.500l3.500 3.500V20h-11zM13.500 4v4h4M9.300 12h5.500M9.300 15.500h5.500"/>',
  coins: '<ellipse cx="12" cy="7" rx="6.500" ry="2.800"/><path d="M5.500 7v5c0 1.500 2.900 2.800 6.500 2.800s6.500-1.300 6.500-2.800V7M5.500 12v5c0 1.500 2.900 2.800 6.500 2.800s6.500-1.300 6.500-2.800v-5"/>',
  tool: '<path d="M14.500 6.500a4 4 0 015-1.500l-2.500 2.500 1.500 1.500L21 6.500a4 4 0 01-5.500 4.800L8.500 18.300a2 2 0 01-2.800-2.800l7-7a4 4 0 011.800-2z"/>',
  tag: '<path d="M4 4.500h7.500l8 8-7 7-8.500-8z"/><circle cx="8.300" cy="8.700" r="1.300"/>',
  cam: '<path d="M4.500 8.500h3.500L9.500 6h5L16 8.500h3.500V19h-15z"/><circle cx="12" cy="13.500" r="3"/>'
};
/** Dibujos cerrados: dentro de una baldosa se rellenan en dos tonos. */
const DUO = new Set('sun cal target spark money home plane gift work folder heart search mic phone drop tv game music car paw news cloud pin box shield lock timer trash edit bell star cake food mail moon copy grid cart bus bolt ticket clap shirt laptop book bank bulb cam brain bed key doc coins tool tag'.split(' '));
export const ico = (n, c = '') => new Safe(`<svg class="i ${DUO.has(n) ? 'du ' : ''}${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`);
