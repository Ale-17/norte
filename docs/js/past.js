// Patrimonio histórico: lee un archivo preparado fuera y lo deja como apuntes con fecha. Vive cifrado en la zona privada.
// Son datos de su día. No crean cuentas ni movimientos y no suman en el patrimonio, los gastos ni la proyección.
import { isDate, cap, eur, num } from './util.js';

export const FORMAT = 'norte-private-finance-historical-v1';
export const KINDS = { historical_income: ['Ingresos', 'money'], offer_employment: ['Oferta de trabajo', 'work'], historical_recurring_cost_reference: ['Gastos fijos', 'loop'], historical_asset_snapshot: ['Posiciones', 'target'], platforms: ['Plataformas', 'bank'], planned_investment: ['Plan de inversión', 'spark'], debt_reference: ['Deuda', 'down'] };
const NAME = { base_gross_year_eur: 'Bruto al año', gross_base_year_eur: 'Bruto al año', bonus_target_eur: 'Variable objetivo', bonus_max_eur: 'Variable máximo', bonus_normal_fraction_declared: 'Variable habitual', extra_monthly_eur: 'Extra al mes', net_monthly_eur_approx: 'Neto al mes, aproximado', payments_per_year: 'Pagas al año', company: 'Empresa', rent_month_eur: 'Alquiler al mes', monthly_eur: 'Al mes', names: 'Plataformas', description: 'Detalle', value_eur: 'Valor', amount_eur: 'Importe' };
const SKIP = ['date', 'type', 'source', 'status', 'id'], T = (v, n = 300) => typeof v === 'string' ? v.trim().slice(0, n) : '', isN = v => typeof v === 'number' && isFinite(v);
const label = k => NAME[k] || cap(k.replace(/_eur\b/, '').replace(/_/g, ' ')).slice(0, 60);
const value = (k, v) => isN(v) ? /eur/.test(k) ? eur(v, v % 1 !== 0) : /fraction/.test(k) ? `${num(v * 100, 0)} %` : num(v) : typeof v === 'boolean' ? v ? 'Sí' : 'No' : T(v, 600);
const month = s => /^\d{4}-\d\d$/.test(s) ? `hasta ${s.slice(5)}/${s.slice(0, 4)}` : T(s, 40);
function lines(r) {
  const out = []; for (const [k, v] of Object.entries(r)) {
    if (SKIP.includes(k) || v == null || v === '') continue;
    if (Array.isArray(v)) { if (v.every(x => typeof x === 'string')) out.push([label(k), v.map(x => T(x, 80)).join(', ')]); else for (const x of v.slice(0, 40)) if (x && typeof x === 'object') { const n = isN(x.value_eur) ? x.value_eur : x.amount_eur; out.push([T(x.label, 120) || [T(x.duration_description, 120), x.until_month && month(String(x.until_month))].filter(Boolean).join(' · ') || 'Otro', isN(n) ? eur(n, n % 1 !== 0) : '—']); } }
    else if (typeof v !== 'object') { const t = value(k, v); if (t) out.push([label(k), t]); }
  } return out.slice(0, 60);
}
const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { a = (a * 33 ^ s.charCodeAt(i)) >>> 0; b = (b * 31 ^ s.charCodeAt(i)) >>> 0; } return a.toString(36) + b.toString(36); };
export const is = o => o?.format === FORMAT;
/** Apuntes del archivo. El mismo apunte tiene siempre el mismo identificador, así que repetir el archivo no duplica. */
export function read(o) {
  if (!is(o) || !Array.isArray(o.records)) throw new Error('El archivo no es un histórico de patrimonio.'); const M = new Map();
  for (const r of o.records.slice(0, 500)) { if (!r || typeof r !== 'object' || Array.isArray(r)) continue; const L = lines(r); if (!L.length) continue; const type = T(r.type, 60), d = isDate(r.date) ? r.date : '', id = 'h' + hash(JSON.stringify([d, type, L])); M.set(id, { id, d, type, lines: L, src: T(r.source), note: T(r.status, 400) }); }
  if (!M.size) throw new Error('El archivo no tiene apuntes.'); return [...M.values()];
}
export const kind = x => Object.hasOwn(KINDS, x.type) ? KINDS[x.type] : ['Apunte', 'edit'];
export const order = L => [...L].sort((a, b) => (b.d || '').localeCompare(a.d || ''));
