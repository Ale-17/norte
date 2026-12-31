// Maleta: qué llevar según las noches, el sitio y el tipo de viaje, y a qué grupo pertenece cada cosa. Puro.
import { diffDays, plain } from './util.js';
import { placeOf } from './places.js';

/** Grupos en el orden en que se hace la maleta: icono, color de sección y palabras. */
export const BAGS = {
  papeles: ['Papeles', 'doc', 'agenda', /\b(dni|pasaporte|visado|billete|entrada|reserva|seguro|tarjeta|dinero|efectivo|carnet|carne|licencia|inscripcion|dorsal|llaves?|invitacion|regalo)/],
  ropa: ['Ropa', 'shirt', 'personas', /\b(camiseta|pantalon|calcetin|ropa|calzado|zapat|zapatill|jersey|sudadera|abrigo|chaqueta|chubasquero|banador|bikini|pijama|gorr|guante|bufanda|traje|vestido|camisa|corbata|gafas|sombrero|chancl|falda|cinturon|bota|termic|short|malla)/],
  aseo: ['Aseo y salud', 'drop', 'viaje', /\b(cepillo|pasta|neceser|desodorante|champu|gel de|crema|protector|colonia|maquin|medic|botiquin|tiritas|vaselina|lentillas|peine|toalla|repelente|pastilla)/],
  aparatos: ['Aparatos', 'phone', 'proyectos', /\b(movil|cargador|bateria|auricular|cascos|adaptador|camara|portatil|tablet|cable|reloj|pulsometro|libro|kindle|linterna|frontal)/],
  otros: ['Lo demás', 'box', 'pedidos', /./]
};
export const bagOf = t => { const p = plain(t || ''); return Object.keys(BAGS).find(k => BAGS[k][3].test(p)) || 'otros'; };
const PLACE = {
  mar: [['playa', 'surf', 'grecia', 'rio'], ['Bañador', 'Chanclas', 'Crema solar', 'Gafas de sol', 'Toalla de playa']],
  frio: [['nieve', 'alpes', 'norte', 'este'], ['Abrigo', 'Guantes', 'Gorro', 'Ropa térmica', 'Crema labial']],
  monte: [['montana', 'camping', 'globo'], ['Botas', 'Chubasquero', 'Botiquín', 'Cantimplora', 'Linterna']],
  calor: [['desierto', 'egipto', 'india', 'china'], ['Crema solar', 'Gorra', 'Repelente', 'Gafas de sol']]
}, AWAY = ['paris', 'londres', 'roma', 'lisboa', 'nuevayork', 'amsterdam', 'berlin', 'puente', 'grecia', 'egipto', 'desierto', 'japon', 'china', 'india', 'norte', 'alpes', 'rio', 'este'], PASS = ['londres', 'nuevayork', 'egipto', 'desierto', 'japon', 'china', 'india', 'rio'], PLUG = ['londres', 'nuevayork', 'japon', 'china', 'india'];
/** La lista entera para un viaje, sin repetir. Los números salen de las noches. */
export function packFor(t) {
  const n = t.from && t.to ? Math.max(0, diffDays(t.from, t.to)) : 0, k = placeOf(t.title, t.dest || '', t.kind), w = placeOf(t.dest || t.title, '', ''), sets = Math.min(8, n + 1), out = [PASS.includes(w) ? 'Pasaporte' : 'DNI', 'Tarjeta y efectivo'];
  if (AWAY.includes(w)) out.push('Seguro de viaje'); if (t.kind === 'evento' || t.kind === 'competicion') out.push(t.kind === 'evento' ? k === 'boda' ? 'Regalo' : 'Entradas' : 'Inscripción');
  if (n > 0) out.push(`Camisetas × ${sets}`, `Calcetines × ${sets}`, `Ropa interior × ${sets}`, `Pantalones × ${Math.max(1, Math.ceil(sets / 3))}`, 'Pijama', 'Neceser', 'Cepillo de dientes', 'Desodorante');
  if (k === 'boda') out.push('Traje o vestido', 'Zapatos'); if (t.kind === 'competicion') out.push('Zapatillas de competir', 'Ropa de competir', 'Calcetines de competir', 'Reloj', 'Vaselina', 'Geles', 'Imperdibles');
  for (const [L, X] of Object.values(PLACE)) if (L.includes(w) || L.includes(k)) out.push(...X);
  out.push('Cargador del móvil', 'Auriculares'); if (PLUG.includes(w)) out.push('Adaptador de enchufe'); if (n > 1) out.push('Batería externa');
  const has = new Set((t.docs || []).map(x => plain(x.t))); return [...new Set(out)].filter(x => !has.has(plain(x)));
}
/** Lo de la maleta agrupado, con el índice de cada cosa en la lista guardada. */
export const bags = L => Object.keys(BAGS).map(k => ({ k, name: BAGS[k][0], icon: BAGS[k][1], f: BAGS[k][2], items: (L || []).map((x, i) => ({ ...x, i })).filter(x => bagOf(x.t) === k) })).filter(b => b.items.length);
