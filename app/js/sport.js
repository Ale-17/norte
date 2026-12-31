// Cada deporte con su dibujo, su color y su nombre en español.
import { h, Safe, plain } from './util.js';

/** clave: [nombre, color, dibujo, qué títulos entran]. El orden importa: gana el primero que encaja. */
const FAM = {
  funcional: ['Funcional', '#c42a6e', '<path d="M9.300 8.300a3.300 3.300 0 115.400 0"/><path class="s" d="M8.200 8.300h7.600c2 1.500 3.200 3.700 3.200 6.200 0 2-.9 3.900-2.300 5.500H7.300A8 8 0 015 14.500c0-2.500 1.200-4.700 3.200-6.200z"/>', /funcional|functional|hyrox|metcon|crossfit|wod|estaciones|obstacul|kettlebell|circuito/],
  hiit: ['HIIT', '#d97a00', '<path class="s" d="M12.300 3c.7 3.200 5.700 5.300 5.700 10.700a6 6 0 01-12 0c0-2.200 1-3.900 2.200-5 .2 1.700 1 2.600 2 2.800-.3-3 .4-6 2.100-8.500z"/>', /hiit|tabata|interval|\bbox jump/],
  carrera: ['Carrera', '#0d8f6b', '<circle class="s" cx="15" cy="4.700" r="1.900"/><path d="M7 10.500l3.500-2.800 3.800 1.300 1.200 3 3 1M11.500 8.500L9.800 13.500l3.700 2.500v4.500M9.500 15.500L7.500 18H4.500"/>', /carrera|correr|running|\brun\b|rodaje|\bseries\b|trail|trote|maraton|atletismo/],
  caminata: ['Caminata', '#3a9a45', '<circle class="s" cx="12.800" cy="4.500" r="1.900"/><path d="M12.300 8.300L11 13.800l3 2.600 1.300 4.600M11 13.800l-.9 3.700L7.500 21M12.300 8.300L8.800 10.200 8 13.200M12.500 8.700l2.200 2.800 2.800.9"/>', /camin|paseo|walk|andar/],
  bici: ['Bici', '#2a6be0', '<circle class="s" cx="6" cy="15.800" r="3.600"/><circle class="s" cx="18" cy="15.800" r="3.600"/><path d="M6 15.800l3.500-6.600h5.300l3.200 6.600M9.500 9.200l3.200 6.600H6M12.700 15.800l2.100-6.600M13.700 6h2.600l-1.500 3.200M8 7h3"/>', /bici|cicl|cycl|spin|bike/],
  monte: ['Senderismo', '#7d7a1b', '<path class="s" d="M2.800 19.500L9.300 7.500l3.700 6.300 2.200-3.300 6 9z"/><path d="M7.300 11.200l2 1.700 2-1.700M17.500 4v4M17.500 4l3 1.200-3 1.300"/>', /sender|hiking|montan|trek|escalad|climb|esqui|\bski|snow|rucking/],
  agua: ['Natación', '#0f8fb0', '<circle class="s" cx="17" cy="8" r="2"/><path d="M4.500 12.700l5.300-4.900 4.200 4.900M3 16.300c1.500 1.200 3 1.200 4.500 0s3-1.200 4.500 0 3 1.200 4.500 0 3-1.200 4.500 0M3 20c1.500 1.200 3 1.200 4.500 0s3-1.200 4.500 0 3 1.200 4.500 0 3-1.200 4.500 0"/>', /nata|nadar|swim|surf|water|kayak|buceo|paddle/],
  remo: ['Remo', '#2b7f99', '<path class="s" d="M2.800 14.500h18.400l-2.700 4.700h-13z"/><path d="M7 5l7.500 9.500M5.200 3.300l3 1.200-1 2.300-2.600-1.300z"/>', /^remo$|rowing|remoergo|ergometro/],
  mente: ['Yoga y movilidad', '#8550d8', '<circle class="s" cx="12" cy="4.900" r="2.100"/><path d="M12 9v5M12 9.500c-3 0-4.500 2-5.600 5.200M12 9.500c3 0 4.500 2 5.600 5.200"/><path class="s" d="M4.500 19.300c2-3.300 4.700-5.300 7.500-5.300s5.500 2 7.500 5.300c-4.800 1.300-10.200 1.300-15 0z"/>', /yoga|pilates|estir|stretch|movilidad|mobility|medita|\bcore\b|respira/],
  pelota: ['Deporte de equipo', '#4c7a1e', '<circle class="s" cx="12" cy="12" r="8.500"/><path d="M12 8.200l3.700 2.700-1.400 4.300H9.700l-1.400-4.300zM12 3.500v4.700M20 9.500l-4.300 1.400M17 18.800l-2.700-3.600M7 18.800l2.700-3.600M4 9.500l4.300 1.400"/>', /futbol|soccer|basket|balon|volei|volley|rugby|hockey|equipo|futsal/],
  raqueta: ['Raqueta', '#96830a', '<ellipse class="s" cx="9.800" cy="9.300" rx="5.300" ry="6.300" transform="rotate(-38 9.800 9.300)"/><path d="M13.700 14.300l5.800 6M6.500 7.500l6 6M9.500 5l5 5.500"/><circle cx="19" cy="6" r="1.600"/>', /padel|tenis|tennis|squash|badminton|pickle|raqueta/],
  combate: ['Combate', '#a3302f', '<path class="s" d="M8 15.800c-2-1-3.200-3-3.200-5.500C4.800 6.400 7.300 4 11 4h3c3.200 0 5.200 2.200 5.200 5.300v1.900c0 2-1 3.600-2.700 4.600z"/><path d="M8 15.800h8.500V20H8zM9 9.700h5.500"/>', /box|combat|karate|judo|jiu|kick|mma|taekwondo|esgrima/],
  fuerza: ['Fuerza', '#d5432a', '<path d="M8 12h8"/><path class="s" d="M5.500 7h2.700v10H5.500zM15.800 7h2.700v10h-2.700z"/><path d="M3 9.700v4.600M21 9.700v4.600"/>', /fuerza|pesas|gimnas|strength|weight|power|torso|pierna|pecho|espalda|empuj|tiron|push|pull|legs|brazo|hombro|dominad|musculac|full body|calistenia/],
  otro: ['Actividad', '#5c6c84', '<path d="M3 12.500h3.700L9.500 6l4.300 12 2.700-5.500H21"/>', /^$/]
};
const KIND = { fuerza: 'fuerza', carrera: 'carrera', hibrido: 'funcional', core: 'mente' }, seen = new Map();
/** La familia de un entreno, por su título y, si no dice nada, por su tipo. */
export function fam(w) {
  const k = `${w.title}|${w.kind}`; if (seen.has(k)) return seen.get(k); const t = plain(w.title || '');
  const f = Object.keys(FAM).find(x => FAM[x][3].test(t) && x !== 'otro') || KIND[w.kind] || 'otro'; if (seen.size > 500) seen.clear(); seen.set(k, f); return f;
}
export const famName = f => FAM[f]?.[0] || FAM.otro[0];
export const FAMS = Object.keys(FAM);
export const hue = f => (FAM[f] || FAM.otro)[1];
const draw = f => new Safe(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${(FAM[f] || FAM.otro)[2]}</svg>`);
/** El dibujo en su cuadro de color. */
export const famIco = (f, c = '') => h`<span class="spi ${c}" style="--c:${hue(f)}">${draw(f)}</span>`;
export const sportIco = (w, c = '') => famIco(fam(w), c);
