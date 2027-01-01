// Comidas: estimación local, calidad y resúmenes. Funciones puras y sin conexión.
import { meal as plateOf } from './plate.js';
import { plain, sum, addDays, readNum } from './util.js';
import { TABLE } from './foodtable.js';
import { tidy, amount, speller, lean, bundle, TOPS, short } from './foodtext.js';

/** Señales de calidad. Las positivas y negativas son visibles y editables por el usuario. */
export const MTAG = { verdura: 'Verdura o fruta', proteina: 'Proteína', integral: 'Integral o legumbre', grasa: 'Grasa saludable', ultra: 'Ultraprocesado', azucar: 'Azúcar añadido', alcohol: 'Alcohol' };
export const MTYPE = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', snack: 'Entre horas' };
const TG = { v: 'verdura', p: 'proteina', i: 'integral', g: 'grasa', x: 'ultra', s: 'azucar', a: 'alcohol' };
const F = TABLE.split('\n').map(l => { const v = l.split('|'); if (v.length === 6) v.splice(1, 0, Math.round(4 * v[1] + 4 * v[2] + 9 * v[3])); const [n, k, p, c, f, g, t] = v; return { n: n.split(',').flatMap(w => w[0] === '*' ? [`salsa ${w.slice(1)}`, `salsa de ${w.slice(1)}`, `salsa al ${w.slice(1)}`, `salsa a la ${w.slice(1)}`, `salsa sabor ${w.slice(1)}`] : w), kcal: +k, p: +p, c: +c, f: +f, g: +g, t: [...(t || '')].map(x => TG[x]) }; });
// Lo que pesa una pieza cuando la ración de la tabla es un puñado o un plato: «6 gambas» no son seis platos.
const PIECE = { gambas: 'gamba', langostinos: 'langostino', mejillones: 'mejillon', boquerones: 'boqueron', sardinas: 'sardina', almendras: 'almendra', nueces: 'nuez', anacardos: 'anacardo', avellanas: 'avellana', cacahuetes: 'cacahuete', uvas: 'uva', fresas: 'fresa', aceitunas: 'aceituna', champinones: 'champinon', esparragos: 'esparrago', nuggets: 'nugget' };
const ONE = { picos: 4, 'huevos revueltos': 60, claras: 33, clara: 33, 'claras de huevo': 33, 'clara de huevo': 33, mandarina: 80, mandarinas: 80, kiwi: 75, kiwis: 75, cereza: 8, cerezas: 8, picotas: 8, arandanos: 1.5, frambuesas: 4, moras: 5, 'alitas de pollo': 40, alitas: 40, alita: 40, 'albondigas en salsa': 45, albondiga: 35, albondigas: 35, patata: 150, patatas: 150, zanahoria: 80, zanahorias: 80, pimiento: 150, pepino: 200, calabacin: 250, alcachofa: 60, alcachofas: 60, 'ciruelas pasas': 8, 'ciruela pasa': 8, ciruela: 60, ciruelas: 60, higo: 45, higos: 45, datil: 8, datiles: 8, pistacho: 1, pistachos: 1, salchicha: 45, salchichas: 45, 'costillas de cerdo': 50, chuletillas: 40, 'chuletilla de cordero': 40, 'chuletas de cordero': 60, sushi: 28, almejas: 4, almeja: 4, anchoa: 4, anchoas: 4, setas: 20, 'jamon york': 20, 'fiambre de pavo': 20, 'palito de surimi': 15, 'palitos de cangrejo': 15, 'varitas de merluza': 28, 'varitas de pescado': 28, 'palitos de pescado': 28, edamames: 2, chocolate: 6, 'chocolate negro': 6, 'chocolate con leche': 6 };
const INDEX = F.flatMap(x => x.n.map(n => [n, x])).sort((a, b) => b[0].length - a[0].length);
// Singular y plural valen igual, estén como estén en la tabla.
const flex = n => n.split(' ').map(w => w.length < 3 || /^(con|las|los|una)$/.test(w) ? w : /[^aeiou]es$/.test(w) && w.length > 5 ? w.slice(0, -2) + '(?:es?)?' : /s$/.test(w) && w.length > 4 ? w.slice(0, -1) + 's?' : w + '(?:e?s)?').join(' ');
const LAZY = new Map(), RE = { get: n => LAZY.get(n) || (LAZY.set(n, new RegExp(`(?<![a-z0-9])${flex(n)}(?![a-z0-9])`)), LAZY.get(n)) };
// Con miles de nombres solo se prueban los que empiezan como alguna palabra del texto.
const head3 = w => w.slice(0, 3), NEAR = new Map(); INDEX.forEach((x, i) => { const k = head3(x[0]); NEAR.has(k) || NEAR.set(k, []); NEAR.get(k).push([i, x]); });
const close = s => { const K = new Set((s.match(/[a-z0-9&]+/g) || []).map(head3)); let L = []; for (const k of NEAR.keys()) if (K.has(k) || K.has(k.split(' ')[0])) L = L.concat(NEAR.get(k)); return L.sort((a, b) => a[0] - b[0]).map(x => x[1]); };
// Otras formas de llamar a lo mismo.
const SAY = { 'cous cou': 'cuscu', 'cus cu': 'cuscu', 'cus cou': 'cuscu', 'cous cu': 'cuscu', rioja: 'vino', ribera: 'vino', verdejo: 'vino', albarino: 'vino', tagliatelle: 'pasta', linguine: 'pasta', penne: 'pasta', fusilli: 'pasta', rigatoni: 'pasta', papardelle: 'pasta', pappardelle: 'pasta', helice: 'pasta', cocreta: 'croqueta', almondiga: 'albondiga', yogurt: 'yogur', yoghurt: 'yogur', yogourt: 'yogur', yogure: 'yogur', yogurte: 'yogur', iogurt: 'yogur', beicon: 'bacon', tocineta: 'bacon', cocacola: 'coca cola', cocacolas: 'coca cola', hamburguer: 'hamburguesa', burguer: 'burger', papa: 'patata', choclo: 'maiz', palta: 'aguacate', frutilla: 'fresa', camarone: 'gamba', camaron: 'gamba', poroto: 'alubia', mani: 'cacahuete', jugo: 'zumo', torta: 'tarta', ananas: 'pina', durazno: 'melocoton', bistec: 'filete', bife: 'filete', spaguetti: 'espagueti', spagueti: 'espagueti', wisky: 'whisky', guisky: 'whisky', birra: 'cerveza', cervecita: 'cerveza', canita: 'cana', cafetito: 'cafe', cafelito: 'cafe', vinito: 'vino', copita: 'copa', tapita: 'tapa', bocata: 'bocadillo', sanwich: 'sandwich', sanduich: 'sandwich', sandwiche: 'sandwich', filetito: 'filete', panecillo: 'pan', bollito: 'bollo', galletita: 'galleta', chuche: 'gominola', chucheria: 'gominola', chuchi: 'gominola', platanito: 'platano', huevito: 'huevo' };
const ALT = new RegExp(`(?<![a-z])(?:${Object.keys(SAY).join('|')})s?(?![a-z])`, 'g');
const spell = speller(INDEX.map(x => x[0]));
/** Manda el alimento que se nombra primero («tarta de manzana» es tarta) y, a igual sitio, el nombre más largo. */
const find = s => { let best = null; for (const [n, x] of close(s)) { const m = RE.get(n).exec(s); if (m && (!best || m.index < best.i || m.index === best.i && m[0].length > best.m.length)) best = { n, x, i: m.index, m: m[0] }; } return best; };
/** Un nombre tal como lo buscaría el lector: sin erratas y con «0 %» como desnatado. */
const SAID = new Map(), fixed = n => { const k = plain(n); if (!SAID.has(k)) { if (SAID.size > 2000) SAID.clear(); SAID.set(k, spell(lean(k).replace(/-/g, ' '))); } return SAID.get(k); };
const W = { un: 1, una: 1, uno: 1, medio: .5, media: .5, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20 };
const NUM = new RegExp(`^(\\d+(?:\\.\\d+)?|(?:${Object.keys(W).join('|')})(?![a-z0-9]))\\s*(?:x\\s+)?`);
const UNIT = [[/^(kg|kilos?)\b/, 1000], [/^(g|gr|grs|gramos?|ml)\b/, 1], [/^(cucharaditas?)\b/, 5], [/^(cucharadas?)\b/, 12], [/^(cl)\b/, 10], [/^(vasos?|tazas?)\b/, 200], [/^(litros?|l)\b/, 1000], [/^(lonchas?|rodajas?)\b/, 20], [/^(rebanadas?)\b/, 30], [/^(punados?)\b/, 30], [/^(onzas?)\b/, 6], [/^(cazos?|scoops?)(?= de)/, 30]];
const DISH = /^(?:platos?|platitos?|raciones|racion|porciones|porcion|trozos?|bol(?:es)?|cuencos?|latas?|botell(?:a|as|in|ines)|bolsitas?|bolsas?|piezas?|unidad(?:es)?|copas?|poco|pelin|algo)\s+(?:(?:grandes?|pequen[oa]s?|buen[oa]s?)\s+)?de\s+/;
const SLICE = { pizza: 110, 'tortilla de patatas': 110, melon: 200, sandia: 250 };
const GLUE = new Set(INDEX.map(x => x[0]).filter(n => / (con|y|e) /.test(n))), JOIN = new Map(), join = n => JOIN.get(n) || (JOIN.set(n, new RegExp(`(?<![a-z0-9]|\\d (?:g|gr|gramos|ml) (?:de )?)${flex(n)}(?![a-z0-9]| (?:frit|integral|bravas|al |a la |de ))`, 'g')), JOIN.get(n));

// El buscador trabaja sin tildes; al mostrar se recuperan las que escribió la persona o las de esta lista.
const ACC = Object.fromEntries('plátano plátanos brócoli jamón ibérico salmón atún salchichón calabacín espárragos champiñones piña dátil dátiles arándanos maíz sandía melón té café azúcar proteína proteínas turrón polvorón bollería caña cañas lasaña ñoquis cuscús sándwich kéfir española infusión puré energética judías menta búlgara hígado melocotón melocotones albóndiga albóndigas tónica tónicas bombón limón champiñón mejillón boquerón tiramisú rúcula pudín cafés vienés padrón roscón mazapán chía flamenquín'.split(' ').map(w => [plain(w), w]));
export const accent = (s, own) => s.replace(/[a-z]+/g, w => w === 'mediopollo' ? 'medio pollo' : w === 'cuartopollo' ? 'cuarto de pollo' : own?.get(w) || (Object.hasOwn(ACC, w) ? ACC[w] : w));
const written = text => new Map((String(text || '').normalize('NFC').toLowerCase().match(/\p{L}+/gu) || []).filter(w => plain(w) !== w).map(w => [plain(w), w]));
const calc = (x, g) => { const k = g / 100; return { kcal: Math.round(x.kcal * k), p: +(x.p * k).toFixed(1), c: +(x.c * k).toFixed(1), f: +(x.f * k).toFixed(1) }; };
const FILL = /\b(?:enter[oa]s?|median[oa]s?|normal(?:es)?|variad[oa]s?|(?<!chocolate )calientes?|de (?:la|el|lo|los|las) de (?:ayer|anoche|siempre)|de (?:ayer|anoche|siempre)|que (?:sobro|habia|quedaba)|(?<!\b(?:hamburguesas?|burgers?|pizzas?|croquetas?) )caser[oa]s?|muy|tambien|grandes?|pequen[oa]s?|mas o menos|aprox(?:imadamente)?)\b/g;
/** Una ración de un alimento de la tabla; `one` es lo que pesa una pieza. */
const pieceOf = h => { const alt = PIECE[h.n]; return alt ? INDEX.find(([n]) => n === alt)[1].g : ONE[h.n] || h.x.g; };
// En plural y sin número: lo que se suele tomar.
const SOME = new Map(Object.entries({ huevos: 2, 'huevos fritos': 2, galletas: 4, oreo: 3, 'galletas principe': 3, digestive: 3, quesito: 2, 'kinder bueno': 1, chicle: 1, croquetas: 4, gominola: 6, churros: 4, gyoza: 5, falafel: 4, turron: 2, 'tortitas de arroz': 2, bombon: 3, caramelo: 2, tequeno: 4, nem: 2, taco: 3, empanada: 2, 'empanada de cochinita': 2, 'empanada de carne': 2, 'empanada de pollo': 2, 'empanada de queso': 2, tostada: 2, 'tostada integral': 2, donette: 3, torrezno: 1, montadito: 2, magdalena: 2 }));
// Lo que nunca se come de uno en uno: si solo se dice en plural, una ración corriente.
for (const [n, L] of [[4, 'croquetas de pollo,croquetas de cocido,croquetas de setas,croquetas de espinacas,croqueta de jamon y queso,galletas integrales,galletas de avena,galletas sin azucar,empanadillas,wantanes,crackers,huevos de codorniz'], [3, 'salchichas de pollo,rollitos de primavera,biscotes,tortitas de maiz inflado,palmeritas,ostras,barquillos,samosas,pakoras,rosquillas,rosquillas de anis,rosquillas fritas,pestinos,bunuelos,donettes,mochis'], [2, 'salchichas,sobaos,mantecados,cookies,tostas,huesitos']]) for (const w of L.split(',')) { const x = F.find(y => y.n.includes(w)); if (x && !SOME.has(x.n[0])) SOME.set(x.n[0], n); }
const CARRY = /^(?:tostad|tosta|pan\b|barra de pan|bocad|sandwich|tortitas|wrap|bagel|mollete|yogur|skyr|kefir|avena|gachas|porridge|queso batido|queso fresco|cereales|muesli|granola)/;
/** Rebozado, empanado o frito añade aceite y, si lleva, pan. */
const RAW = [[/^(?:arroz|risotto)/, { kcal: 355, p: 7, c: 79, f: .7 }], [/^(?:pasta|macarron|espagueti|tallarin|fideo|lazo|noquis)/, { kcal: 356, p: 12.5, c: 72, f: 1.5 }], [/^(?:lenteja|garbanzo|alubia|judias (?:pintas|blancas)|soja)/, { kcal: 330, p: 22, c: 48, f: 1.8 }], [/^(?:quinoa|cuscus|bulgur)/, { kcal: 365, p: 13, c: 68, f: 4 }]];
const sweet = (h, full) => /\b(?:sin azucar(?:es)?|light|zero|cero)\b/.test(full) && h.x.t.includes('azucar');
function cooked(h, full) {
  if (sweet(h, full)) return h.x.g >= 200 ? { kcal: 2, p: h.x.p > 1 ? h.x.p : 0, c: .3, f: 0 } : { ...h.x, kcal: h.x.kcal - 4 * h.x.c * .5, c: h.x.c * .5 };
  if (/\b(?:en crudo|crud[oa]s?|en seco|sec[oa]s?|sin cocer)\b/.test(full) && !/crud|sec/.test(h.n)) { const r = RAW.find(([r]) => r.test(h.n)); if (r) return { ...h.x, ...r[1] }; if (h.x.t.includes('proteina') && /^(?:pollo|pechuga|filete|pavo|ternera|cerdo|lomo|carne|salmon|merluza|pescado|bacalao|atun|entrecot|solomillo|hamburguesa|gambas)/.test(h.n)) return { ...h.x, kcal: h.x.kcal * .74, p: h.x.p * .74, c: h.x.c * .74, f: h.x.f * .74 }; }
  const x = h.x, add = (c, f) => ({ kcal: x.kcal + 4 * c + 9 * f, p: x.p, c: x.c + c, f: x.f + f }); if (/frit|roman|croquet|empanad|nugget|patatas|churr|jacobo|torrezn|gyoza|falafel|bravas/.test(h.n) || h.n.startsWith('tortilla') || h.n.startsWith('tomate')) return x;
  return /\b(?:empanad|rebozad|crujient)[oa]s?\b/.test(full) ? add(11, 8) : /\bfrit[oa]s?\b/.test(full) ? add(0, 6) : x;
}

/* ---------- Lo que la persona ya corrigió vale más que la tabla ---------- */
let mine = new Map(), eaten = new Map(), mark = '', mineWords = new Set();
const keyOf = s => plain(s).split(/[^a-z0-9]+/).filter(w => w && !/^(?:de|del|la|el|los|las|con|y|a|al|en|un|una|unos|unas)$/.test(w)).map(w => w.length > 4 ? w.replace(/([^aeiou])es$/, '$1').replace(/s$/, '') : w).join(' ');
/** Aprende de las comidas guardadas: peso por pieza y valores que se corrigieron a mano. Manda lo último. */
export function remember(meals) {
  const m = meals.length + '|' + Math.max(0, ...meals.map(x => x.updatedAt || 0)); if (m === mark) return; mark = m; mine = new Map(); eaten = new Map();
  for (const x of [...meals].sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0))) for (const i of x.items || []) { const k = keyOf(i.n || ''); if (k) { const o = eaten.get(k); eaten.set(k, { n: i.n, c: (o?.c || 0) + 1 }); } if (!i.fix || !k || !(i.kcal >= 0)) continue; const v = q => ({ kcal: i.kcal * q, p: (i.p || 0) * q, c: (i.c || 0) * q, f: (i.f || 0) * q }); mine.delete(k); if (i.g > 0) mine.set(k, { ...v(100 / i.g), g: true, ug: i.ug || i.g }); else if (i.ud > 0) mine.set(k, { ...v(1 / i.ud), g: false }); }
  mineWords = new Set([...mine.keys()].flatMap(k => k.split(' ')).flatMap(w => [w, w + 's', w + 'es']));
}
/** «De masa fina, elaborada con harina y aceite» describe el plato: no son más alimentos. */
const made = s => s.replace(/,?\s*(?:de|con) masa (?:fina|gruesa|crujiente|casera|madre)(?: y (?:fina|crujiente|esponjosa))*/g, '').replace(/,?\s*(?:elaborad|hech|preparad)[oa]s? (?:con|a base de) (?=[^.;\n]*\bharina\b)[^.;\n]*/g, '');
/** Lo que lleva dentro un plato que la tabla solo conoce por su base: «ensalada de pollo crujiente», «focaccia de jamón». */
const within = (full, h) => { const rest = full.slice(h.i + h.m.length), m = /^\s*(?:\w+\s)?(?:de|rellen[oa]s? de|con)\s+(.+)/.exec(rest), y = m && find(m[1]); return y && y.x !== h.x && y.x.kcal > 60 && !y.x.t.includes('verdura') ? y.x : null; };
/** Base y relleno juntos: un tercio es lo que lleva, y la ensalada va aliñada. */
const mixed = (h, full) => { const y = within(full, h), salad = h.n === 'ensalada'; if (!y) return cooked(h, full); const v = k => h.x[k] * (salad ? .6 : .67) + y[k] * (salad ? .36 : .33); return { kcal: v('kcal') + (salad ? 36 : 0), p: v('p'), c: v('c'), f: v('f') + (salad ? 4 : 0) }; };
/** Lee «2 huevos, 80 g de avena y un plátano». Lo que no reconoce se devuelve aparte, nunca se rellena. */
export function estimate(text, own = written(text)) {
  const fast = /hamburg|nugget|kebab|perrito|big mac|whopper|mcpollo/.test(plain(text));
  const pack = bundle(spell(lean(made(plain(text))).replace(/-/g, ' ').replace(ALT, w => SAY[w.replace(/s$/, '')] + (/s$/.test(w) && !/s$/.test(SAY[w.replace(/s$/, '')]) ? (/[aeiou]$/.test(SAY[w.replace(/s$/, '')]) ? 's' : 'es') : '')), mineWords), t => find(t)); let s = tidy(pack.s).replace(/-/g, ' ').replace(/\bclara(?: (?:de|con) (?:cerveza|limon|casera|gaseosa))?(?! de)\b/g, w => /huevo|tortill|revuelt/.test(plain(text)) ? w : 'clara de cerveza').replace(/\bbocatas?\b/g, 'bocadillo').replace(/\bmedio pollo\b/g, 'mediopollo').replace(/\b(?:un )?cuarto de pollo\b/g, 'cuartopollo').replace(/(\d)[.,](\d)/g, '$1·$2').replace(/\b1\/2\b/g, 'medio').replace(/\bun par de\b/g, 'dos').replace(/\bmedia docena( de)?\b/g, 'seis').replace(/\buna docena( de)?\b/g, 'doce'); for (const [n] of close(s)) if (GLUE.has(n)) s = s.replace(join(n), m => m.replace(/ /g, '_'));
  const items = [], unknown = []; let base = null, dish = null;
  for (const clause of s.split(/[,;+\n.]/)) { base = null; let side = false; const parts = clause.split(/\s(y|con|e|mas)\s/); for (let k = 0; k < parts.length; k += 2) {
    let raw = parts[k]; const own0 = NUM.test(raw.trim()); side = k > 0 && (parts[k - 1] === 'con' || side || /_con_/.test(parts[k - 2])) && !own0;
    raw = raw.replace(/_/g, ' ').replace(/·/g, '.').replace(FILL, m => /grande|peque/.test(m) ? m : ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:de|el|la|los|las|y|con|desayuno|comida|cena|merienda|snack|(?:me )?(?:he|hemos) (?:desayunado|comido|cenado|merendado|tomado)|me tome|tome|comi|cene|desayune|despues|luego)\s*:?\s+)*/, ''); if (!raw || /^(?:nada|nada mas|no he \w+( nada)?|sin nada)$/.test(raw)) continue; const pz = /\bpizzas?\b/.test(raw) ? pack.lists.shift() : null;
    let q = null, unit = 0, rest = raw.replace(/^(?:unas|unos|algunas|algunos)\s+/, ''), half = 1; const m = rest.match(NUM);
    if (!m && /^(?:loncha|rodaja|rebanada|cucharada|cucharadita|punado|onza)s? de /.test(rest)) rest = rest.replace(/^\w+/, w => { q = /s$/.test(w) ? 2 : 1; unit = UNIT.find(([r]) => r.test(w))[1]; return ''; }).trim();
    else if (m) { q = W[m[1]] ?? +m[1]; rest = rest.slice(m[0].length); for (const [r, g] of UNIT) if (r.test(rest)) { unit = g; rest = rest.replace(r, '').trim(); break; } }
    else { const e = rest.match(/\(?\b(\d+(?:\.\d+)?)\s*(g|gr|gramos|ml|piezas?|unidades|uds?)\)?$/); if (e) { q = +e[1]; unit = /^[gm]/.test(e[2]) ? 1 : 0; rest = rest.slice(0, e.index).trim().replace(/ (?:de|unas|unos|como|sobre)$/, ''); } }
    const rest0 = rest, at = amount(rest, m != null); let each = 0; if (at && !unit) { rest = at.rest; if (at.all) { q = at.all; unit = 1; } else if (at.each && q > 0 && q < 1 && !/\b(?:de|por|cada)\s+\d/.test(rest0) && !rest0.includes('@')) { q = at.each; unit = 1; } else each = at.each; }
    const h0 = find(rest), D = !unit && !(h0?.i === 0 && DISH.test(h0.m + ' ') ) && !(h0?.i === 0) && rest.match(DISH), cut = D && /^(?:porci|trozo|racion)/.test(D[0]); if (D) { rest = rest.slice(D[0].length); if (/^(?:poco|pelin|algo)/.test(D[0])) half = .5; } if (!unit) { if (/\b(?:familiar(?:es)?|xl|gigantes?)\b/.test(rest)) { half *= 1.7; rest = rest.replace(/\s*\b(?:familiar(?:es)?|xl|gigantes?)\b/g, '').trim(); } if (/\b(?:grandes?|dobles?)\b/.test(rest)) half *= /doble/.test(rest) ? 2 : 1.3; else if (/\bpequen[oa]s?\b/.test(rest)) half *= .7; rest = rest.replace(/\s*\b(?:grandes?|dobles?|pequen[oa]s?)\b\s*/g, ' ').trim(); }
    let h = find(rest); if (h && fast && h.m === 'patatas') h = find('patatas fritas'); if (h && unit === 20 && /^pavo|^pollo/.test(h.m)) h = { ...find('fiambre de pavo'), m: h.m, i: h.i };
    const full = pz ? pz.n : h ? rest.slice(h.i).replace(/\b(?:grandes?|dobles?|pequen[oa]s?)\b/g, '').replace(/\s+/g, ' ').trim() : rest, own1 = mine.get(keyOf(full)); if (!h && !own1) { unknown.push(accent(raw, own)); continue; }
    if (own1 && !(unit && !own1.g)) { const u = unit ? 0 : own1.g ? own1.ug : 0, n = q ?? (h && /^\w+s\b/.test(h.m) && SOME.get(h.x.n[0]) || 1), o = { n: accent(full, own), guess: false, said: q != null, tags: h?.x.t || [], mine: true }; items.push(own1.g ? { ...o, ...(unit ? {} : { ud: n * half, ug: u }), g: Math.max(1, Math.round(unit ? q * unit : n * half * u)), ...calc(own1, unit ? q * unit : n * half * u) } : portion({ ...o, g: null, ud: 1, kcal: own1.kcal, p: own1.p, c: own1.c, f: own1.f }, n * half)); if (CARRY.test(full)) base = full; items.at(-1).side = side; continue; }
    const one = /^(?:mandarina|kiwi|ciruela|higo)$/.test(h.m), many = one && q == null || q >= 1 && !unit && (!D || /^(?:pieza|unidad)/.test(D[0])), eggs = /^tortilla\b.*\bde (\d+|un|dos|tres|cuatro) huevos?/.exec(full);
    if (unit === 20 && /^(?:salmon|merluza|atun|bacalao|bonito|emperador|sandia|melon|pina)/.test(h.n) && !/ahumad/.test(full)) unit = 100;
    let ration = (D && /^(?:plat|racion)/.test(D[0]) && SOME.has(h.x.n[0]) && h.x.g < 60 ? h.x.g * SOME.get(h.x.n[0]) * 1.25 : D && /^trozo/.test(D[0]) && ONE[h.n] || cut && SLICE[h.x.n[0]] || (many && !(q === 1 && /^(?:chocolate|setas|sushi)/.test(h.m)) ? pieceOf(h) : h.x.g)) * half; if (each) ration = each; else if (q > 0 && q < 1 && !D && /^(?:sandia|melon|pina|focaccia)$/.test(h.m)) ration = { sandia: 3000, melon: 1500, pina: 900, focaccia: 250 }[h.m] * half; if (eggs && q == null) ration = 62 * (W[eggs[1]] ?? +eggs[1]);
    if (k > 0 && parts[k - 1] === 'con' && /alinad[oa]s?$/.test(parts[k - 2]) && /^aceite/.test(h.n) && items.at(-1) && /^ensalad/.test(plain(items.at(-1).n)) && items.at(-1).f > items.at(-1).g * .045) continue;   // esa ensalada ya cuenta su aceite
    if (pz && !unit && !each && !cut) ration = 400 * half;   // con sus ingredientes dichos, es una pizza de pizzería entera
    // Encima del pan, o en el yogur, va menos cantidad que en un plato.
    if (q == null && !each && /^(?:bocad|sandwich|hamburg)/.test(base || items.at(-1)?.side === false && plain(items.at(-1).n) || '') && side && h.x.t.includes('proteina') && /^(?:queso|cheddar|bacon|jamon)/.test(h.n)) ration = Math.min(ration, 25);
    if (q == null && base && !SOME.has(h.x.n[0])) { if (!/^(?:yogur|skyr|kefir|avena|gachas|porridge|queso|tortitas$|cereales|muesli|granola)/.test(base) && ration > 50 && h.x.g < 280 && h.x.t.some(k => k === 'proteina' || k === 'verdura') && !/^(?:ensalad|gazpacho|salmorejo|crema|verdur|lentej|garban|alubi|yogur|skyr|queso batido|queso fresco|kefir|manzana|naranja|mandarina|pera|kiwi|platano|macedonia|fruta)/.test(h.m)) ration = 50; else if (/^(?:yogur|skyr|kefir|avena|gachas|porridge|queso batido|queso fresco|tortitas|cereales|muesli|granola)/.test(base) && ration > 70 && h.x.t.includes('verdura') && !/^(?:platano|banana|manzana|naranja|mandarina|kiwi)/.test(h.m)) ration = 70; }
    // Lo que ya lleva dentro el plato («poke de salmón con arroz») casi no suma.
    const inside = side ? items.at(-1)?.main || items.at(-1)?.n : items.at(-1)?.main;
    if (q == null && !each && inside && /^(?:poke|bowl|burrito|wrap|kebab|durum|fajita|taco|pizza)/.test(plain(inside)) && !/^(?:patata|cerveza|coca|refresco|agua\b|fanta)/.test(h.n)) ration *= .3;
    const plural = (D && /^(?:plat|racion)/.test(D[0]) && q == null ? 1 : q) ?? (/^\w+s\b/.test(h.m) ? SOME.get(h.x.n[0]) : 0) ?? 1, count = plural || 1, ug = unit ? 0 : Math.round(ration * 10) / 10, g = Math.min(5000, Math.max(1, Math.round(unit ? q * unit : count * ug)));
    items.push({ n: accent(full.length > 42 && !pz ? h.m : full, own), ...(inside && (side || /^(?:poke|bowl)/.test(plain(inside))) ? { main: inside } : {}), g, guess: !unit, said: q != null, ...(unit ? {} : { ud: count, ug }), tags: sweet(h, full) ? signsOf(full) : h.x.t, side, ...(pz ? { has: pz.has, ...calc(topped(h.x, pz.n), g) } : calc(h.n === 'ensalada' ? mixed(h, full) : cooked(h, full), g)), ...(full.length > 42 && !pz ? { cut: true } : {}) });
    // «Ensalada de tomate, atún y huevo»: lo que sigue es de la ensalada mientras parezca un ingrediente.
    const it = items.at(-1); if (HOST.test(h.m)) dish = /\s(?:de|con)\s/.test(raw) || parts[k + 1] === 'con' ? it : null; else if (dish && q == null && !D && TOPS.test(full)) it.of = dish; else dish = null; if (CARRY.test(h.m)) base = h.m;
  } }
  return { items, unknown };
}
const HOST = /^(?:ensalad|bocad|sandwich|hamburg|wrap|burrito|poke|bowl|kebab|durum|taco|quesadilla|tosta|focaccia|pan\b|pasta|macarr|espagu|arroz|wok|revuelto|tortilla|salteado)/;
/** Cada embutido o queso de más sube algo la pizza, hasta un tope. */
const topped = (x, n) => { const f = Math.min(4, (n.match(/nduja|spianata|salam|pepperoni|salchich|chorizo|sobrasada|embutid|bacon|pancetta|guanciale|pesto|gorgonzola|burrata|nata|parmesano/g) || []).length * 1.3); return { kcal: x.kcal + f * 9, p: x.p, c: x.c, f: x.f + f }; };
/** El alimento de la tabla cuando el nombre es justo ese, quitando cómo se cocinó. */
const whole = name => { const s = plain(name).replace(/\s+(?:a la plancha|al horno|al vapor|a la brasa|a la parrilla|en airfryer|en freidora de aire|al microondas|al natural|de bolsa|congelad[oa]s?|fresc[oa]s?|caser[oa]s?|normal(?:es)?|enter[oa]s?|maduro|en rodajas|troceado|salteado|salteada|asad[oa]s?|asad[oa]s?|cocid[oa]s?|hervid[oa]s?|natural|crud[oa]s?|frit[oa]s?|rebozad[oa]s?|empanad[oa]s?)$/, ''), h = find(plain(name)); if (h?.i === 0 && (h.m.length === plain(name).length || /^salsa ./.test(h.n))) return h; const k = find(s); return k?.i === 0 && k.m.length === s.length ? k : null; };
/** ¿Sale de la tabla? Lo que no, es un cálculo de la IA y se marca como aproximado. */
export const known = name => { const h = find(plain(name || '')); return h?.i === 0 && (h.n !== 'salsa' || h.m.length === plain(name).length); };
/** Alimentos de la tabla que se parecen a lo escrito, para completar o cambiar uno a mano. */
export function search(text, n = 6) {
  const s = spell(plain(text).trim(), mineWords); if (s.length < 2) return []; const seen = new Set(), out = [];
  for (const [k, x] of INDEX.map(([k, x]) => [k, x, k.startsWith(s) ? 0 : k.includes(' ' + s) ? 1 : k.includes(s) ? 2 : s.split(' ').some(w => w.length > 3 && k.split(' ').some(z => z.startsWith(w.replace(/e?s$/, '')))) ? 3 : 9]).filter(z => z[2] < 9).sort((a, b) => a[2] - b[2] || a[0].length - b[0].length)) { if (seen.has(x)) continue; seen.add(x); out.push({ n: accent(k), g: x.g, ud: 1, ug: x.g, guess: true, tags: x.t, ...calc(x, x.g) }); if (out.length === n) break; }
  return out;
}
// Lo más corriente, para que salga antes que lo raro al completar.
const POP = new Map('huevo,huevos fritos,pan,pan integral,pan con tomate,tostada,tostada integral,tostada con tomate,cafe,cafe con leche,cafe solo,leche,yogur,yogur griego,avena,cereales,platano,manzana,naranja,mandarina,pera,fresas,kiwi,uvas,sandia,melon,melocoton,pina,aguacate,tomate,ensalada,ensalada mixta,ensalada cesar,ensaladilla,pollo,pollo asado,pechuga de pollo,pechuga,pavo,ternera,filete,filete de ternera,cerdo,lomo,solomillo,hamburguesa,hamburguesa con queso,albondigas,salchichas,chorizo,jamon serrano,jamon york,jamon,queso,queso fresco,queso curado,atun,salmon,merluza,bacalao,lubina,dorada,gambas,calamares,mejillones,arroz,arroz blanco,arroz integral,paella,pasta,pasta con tomate,macarrones,macarrones con tomate,espaguetis,espaguetis carbonara,lasana,pizza,pizza margarita,lentejas,lentejas con chorizo,garbanzos,alubias,cocido,fabada,tortilla,tortilla de patatas,tortilla francesa,patatas,patatas fritas,patatas bravas,croquetas,empanada,empanadilla,bocadillo,bocadillo de jamon,bocadillo de lomo,sandwich,sandwich mixto,wrap,wrap de pollo,kebab,tacos,burrito,sushi,ramen,poke,gazpacho,salmorejo,sopa,crema de verduras,crema de calabaza,verduras,brocoli,zanahoria,espinacas,esparragos,judias verdes,champinones,pimientos,calabacin,aceitunas,nueces,almendras,cacahuetes,aceite,mayonesa,ketchup,mermelada,mantequilla,miel,azucar,chocolate,galletas,croissant,donut,magdalena,tarta de queso,tarta,helado,flan,natillas,churros,cerveza,vino,vino tinto,vino blanco,copa,coca cola,coca cola zero,refresco,zumo,zumo de naranja,agua,te,batido de proteinas,batido,barrita,palomitas,cola cao'.split(',').map((w, i) => [w, i]));
/** Completa lo último que se escribe: «2 huevos y lentejas con ch» → lentejas con chorizo. Lo que ya se ha comido va primero. */
export function complete(text, n = 5) {
  const m = /(?:^|[,;:.\n]|\sy\s)([^,;:.\n]*)$/.exec(text); if (!m || !m[1] || /\s$/.test(m[1])) return []; const raw = m[1].split(/\sy\s/).pop(), W = raw.trim().split(/\s+/);
  for (let k = Math.max(0, W.length - 5); k < W.length; k++) {
    const tail = W.slice(k).join(' '), q = plain(tail); if (q.length < 3 || /^\d/.test(q)) continue; const seen = new Set(), out = [], add = (name, x) => { if (out.length < n && plain(name) !== q && !seen.has(x) && !seen.has(plain(name))) { seen.add(x); seen.add(plain(name)); out.push({ n: name, text: text.slice(0, text.length - tail.length) + name }); } };
    const hits = INDEX.filter(([z]) => z.startsWith(q)), own = hits.find(([z]) => z === q); if (own) seen.add(own[1]);
    [...eaten.values()].filter(v => plain(v.n).startsWith(q)).sort((a, b) => b.c - a.c).slice(0, 3).forEach(v => add(v.n, find(plain(v.n))?.x || v.n));
    const rank = z => POP.has(z) ? POP.get(z) - (z.startsWith(q + ' ') ? 500 : 0) : 1000 * z.split(' ').length + z.length - (z.startsWith(q + ' ') ? 2500 : 0); hits.sort((a, b) => rank(a[0]) - rank(b[0])).forEach(([z, x]) => add(accent(z), x)); if (out.length || own) return out;
  }
  return [];
}
/** «Lo mismo que ayer» en una comida del día: trae los alimentos de esa misma comida. */
export function again(m, meals, date, type = m.type) {
  const left = []; let hit = false; for (const u of m.unknown) {
    const t = /\b(ayer|anteayer|antes de ayer)$/.exec(plain(u)), L = t && /^(?:lo|igual|repeti|repito|repetido|mismo)\b/.test(plain(u)) ? meals.filter(x => x.date === addDays(date, t[1] === 'ayer' && !/antes de/.test(plain(u)) ? -1 : -2) && x.type === type && x.items?.length) : [];
    if (L.length) { hit = true; m.items.push(...L.flatMap(x => x.items.map(i => ({ ...i, tags: tagFor(i.n), said: true })))); } else left.push(u); }
  if (hit) { m.unknown = left; m.tags = tagsOf(m.items); m.title = cap1(nameOf([...m.items, ...left.map(n => ({ n }))])); } return m;
}
/** Otra cantidad en piezas; vale también para lo que solo tiene calorías puestas a mano. */
/** Cambiar los gramos dice lo que pesa cada pieza, no cuántas hay. */
export const weigh = (it, g) => ({ ...scale(it, g), ...(it.ud > 0 ? { ud: it.ud, ug: Math.round(g / it.ud * 10) / 10 } : {}) });
export const portion = (it, ud) => it.ug ? { ...scale(it, Math.max(1, Math.round(ud * it.ug))), ud } : { ...it, ud, ...Object.fromEntries(['kcal', 'p', 'c', 'f'].map(k => [k, k === 'kcal' ? Math.round(it[k] * ud / it.ud) : +(it[k] * ud / it.ud).toFixed(1)])) };
/** Las señales de un alimento por su nombre; null si la tabla no lo tiene. */
export const signsOf = name => { const s = plain(name || ''), h = find(s); return h ? sweet(h, s) ? h.x.t.filter(t => t !== 'azucar') : h.x.t : null; };
export const tagFor = name => signsOf(name) || [];
export const scale = (it, g) => { const k = it.g ? g / it.g : 0, f = v => +(v * k).toFixed(1); return { ...it, g, guess: false, ...(it.ug ? { ud: Math.round(g / it.ug * 100) / 100 } : {}), kcal: Math.round(it.kcal * k), p: f(it.p), c: f(it.c), f: f(it.f) }; };
export const total = items => ({ kcal: Math.round(sum(items, x => x.kcal)), prot: Math.round(sum(items, x => x.p)), carb: Math.round(sum(items, x => x.c)), fat: Math.round(sum(items, x => x.f)) });
/** Una señal cuenta si pesa algo en el plato: una cucharada de aceite no convierte una comida en otra cosa. */
export const tagsOf = items => { const K = sum(items, x => x.kcal) || 1; return Object.keys(MTAG).filter(t => items.some(x => x.tags?.includes(t) && (['ultra', 'azucar'].includes(t) ? x.kcal / K > .2 : t === 'proteina' ? x.p >= 8 : true))); };

/* ---------- Calidad: regla fija, sin caja negra ---------- */
export const QL = ['', 'De capricho', 'Básica', 'Equilibrada', 'Completa', 'Muy completa'];
const QCUT = [0, 34, 54, 72, 87];
/** La calidad de una comida entera: la misma medida que usa la nota del día. */
export const mealQ = m => { const x = plateOf(m); if (!x) return null; const q = quality(m.tags?.length ? m.tags : tagsOf(m.items || []), m.type) || { good: [], bad: [], miss: m.type === 'snack' ? [] : ['verdura', 'proteina', 'integral'] }; const n = QCUT.filter(c => x.v >= c).length; return { ...q, q: n, label: QL[n], v: x.v }; };
export function quality(tags, type) {
  if (!tags?.length) return null; const h = t => tags.includes(t), good = ['verdura', 'proteina', 'integral', 'grasa'].filter(h), bad = ['ultra', 'azucar', 'alcohol'].filter(h);
  const s = (type === 'snack' ? 3 : 2) + (h('verdura') ? 1 : 0) + (h('proteina') ? 1 : 0) + (h('integral') ? 1 : 0) + (h('grasa') ? .5 : 0) - (h('ultra') ? 1.5 : 0) - (h('azucar') ? 1 : 0) - (h('alcohol') ? 1 : 0);
  const q = Math.max(1, Math.min(5, Math.floor(s))), miss = type === 'snack' ? [] : ['verdura', 'proteina', 'integral'].filter(t => !h(t));
  return { q, label: QL[q], good, bad, miss };
}
export const typeAt = min => min < 690 ? 'desayuno' : min < 1005 && min >= 750 ? 'comida' : min >= 1200 ? 'cena' : 'snack';

/** Calidad del día: la media de sus comidas, con lo que ha tenido y lo que falta. */
export function dayQuality(list) {
  const Q = list.map(mealQ).filter(Boolean); if (!Q.length) return null; const all = new Set(list.flatMap(m => m.tags || [])), mean = (L => sum(L, m => plateOf(m).v * (m.kcal > 0 ? m.kcal : 400)) / sum(L, m => m.kcal > 0 ? m.kcal : 400))(list.filter(m => mealQ(m))), q = QCUT.filter(c => mean >= c).length;
  return { q, label: QL[q], good: ['verdura', 'proteina', 'integral', 'grasa'].filter(t => all.has(t)), bad: ['ultra', 'azucar', 'alcohol'].filter(t => all.has(t)), miss: ['verdura', 'proteina', 'integral'].filter(t => !all.has(t)) };
}

/* ---------- Un mensaje con todo el día ---------- */
const WHEN = [['snack', 'media manana|media tarde|merend[a-z]*|meriend[a-z]*|snack|picote[a-z]*|entre horas|de postre tarde'], ['desayuno', 'desayun[a-z]*'], ['cena', 'cen(?:a|e|o|ado|ar|amos|aba)|por la noche|noche(?= ?:)'], ['comida', 'almorz[a-z]*|almuerz[a-z]*|(?:a |al )?mediodia|para comer|comido|comi|comida|comimos']].map(([k, r]) => [k, new RegExp(`(^|[^a-z0-9])(?:(?:para|de|a|al|en|por|la|el|he|lo de)\\s+)*(?:${r})(?![a-z0-9])\\s*:?`)]);
const markOf = s => WHEN.map(([k, r]) => { const m = r.exec(s); return m && { k, i: m.index + m[1].length, n: m[0].length - m[1].length }; }).filter(Boolean).sort((a, b) => a.i - b.i)[0];
/** Cuántas comidas distintas menciona un texto. */
export const moments = text => { const s = plain(text); return WHEN.filter(([, r]) => r.test(s)).length; };
/** Reparto sin IA: el momento puede ir delante («cena: tortilla») o detrás («lentejas a mediodía»). */
export function splitDay(text, first = 'desayuno') {
  const out = new Map(), own = written(text); let cur = first; const add = (k, s) => { s = s.replace(/^[\s:,]*(?:(?:y|luego|despues|mas tarde|tambien|he tomado|tome)\s+)*/, '').replace(/[\s:,]+$/, ''); if (s) out.set(k, [...(out.get(k) || []), s]); };
  for (const sentence of made(plain(text)).replace(/(\d)[.,](\d)/g, '$1·$2').split(/[.\n;]+/)) for (let c of sentence.split(/,|\sy (?=(?:para|de|a|por|en|la|he|luego)\s)/)) {
    const m = markOf(c); c = c.replace(/·/g, '.'); if (!m) { add(cur, c); continue; } const before = c.slice(0, m.i).replace(/^(?:\s|y |luego |despues )+/, ''), after = c.slice(m.i + m.n); if (before.trim()) { add(m.k, before + ' ' + after); } else { cur = m.k; add(cur, after); }
  }
  return Object.keys(MTYPE).filter(k => out.has(k)).map(k => { const t = out.get(k).join(', '), e = estimate(t, own); return { type: k, title: cap1(accent(t, own)), items: e.items, unknown: e.unknown, tags: tagsOf(e.items) }; });
}
/** Una comida contada en dos frases sigue siendo una. Entre horas sí puede haber varias. */
const joined = list => { const out = []; for (const m of list) { const o = m.type !== 'snack' && out.find(x => x.type === m.type); if (!o) { out.push({ ...m, items: [...m.items] }); continue; } o.items.push(...m.items); o.unknown = [...(o.unknown || []), ...(m.unknown || [])]; o.title = [o.title, m.title].filter(Boolean).join(', ').slice(0, 200); o.tags = o.tags && m.tags ? [...new Set([...o.tags, ...m.tags])] : null; } return out; };
/** La tabla repasa a la IA: las cantidades escritas se respetan y ningún alimento reconocido se queda fuera. */
export function refine(list, own) {
  list = joined(list);
  const word = i => { const [a, b] = keyOf(i.n).split(' '); return a === 'salsa' && b ? `${a} ${b}` : a; }, key = i => keyOf(fixed(i.n)), twin = (a, b) => key(a) === key(b) || word(a) === word(b) || (x => x && x === find(fixed(b.n))?.x)(find(fixed(a.n))?.x), alike = (a, b) => { const A = key(a).split(' '), B = new Set(key(b).split(' ')); return A.filter(w => B.has(w)).length; }, met = new Set(), used = new Set(), out = list.map(m => ({ ...m, items: [...m.items] }));
  for (const m of own) for (const it of m.items) {
    const all = out.flatMap(o => o.items.map((x, j) => ({ o, x, j }))).filter(z => !used.has(z.x) && twin(z.x, it)).sort((a, b) => alike(b.x, it) - alike(a.x, it)), hit = all.find(z => z.o.type === m.type) || (all.length === 1 ? all[0] : null);
    if (hit) { let x = hit.x; met.add(it); if (it.has) x = { ...it }; if (it.said) x = it.ud == null ? { ...scale(x, it.g), ud: undefined, ug: undefined } : x.ud > 0 && x.ud !== it.ud ? x.ug ? portion(x, it.ud) : x : x; if (it.ud != null && x.ug && !it.cut && whole(it.n) && (x.ug > it.ug * 1.7 || x.ug < it.ug * .6)) x = weigh(x, Math.round(x.ud * it.ug)); hit.o.items[hit.j] = x; used.add(x); continue; }
    if (it.side || met.has(it.of) || !it.kcal || out.some(o => o.items.some(x => (' ' + keyOf(x.n) + ' ').includes(' ' + word(it) + ' ')))) continue;
    const to = out.find(o => o.type === m.type); if (to) to.items.push(it); else out.push({ type: m.type, title: '', items: [it], unknown: [], tags: null }); used.add(it);
  }
  // Un ingrediente de la pizza o una aclaración no es otro alimento, y lo escrito una vez no sale dos.
  // «Ensalada de pulpo con patatas» ya lleva las patatas: si la IA las saca aparte, sobran.
  const held = [...met].filter(i => / (?:con|y) /.test(i.n)).map(i => keyOf(i.n).split(' ').slice(1)); if (held.length) for (const m of out) m.items = m.items.filter(x => used.has(x) || !held.some(G => G.includes(word(x))));
  const inside = own.flatMap(m => m.items).flatMap(i => i.has || []).map(t => new Set(keyOf(fixed(t)).split(' '))), once = own.flatMap(m => m.items.map(key));
  for (const m of out) m.items = m.items.filter((x, j, L) => used.has(x) || !inside.some(G => key(x).split(' ').every(w => G.has(w))) && !(once.filter(k => k === key(x)).length === 1 && L.some((y, i) => i !== j && used.has(y) && key(y) === key(x))));
  return out.filter(m => m.items.length || m.unknown?.length).map(m => ({ ...m, tags: !m.tags || m.items.every(i => find(plain(i.n))) ? tagsOf(m.items) : m.tags }));
}
/** El día anotado, otra vez en palabras: lleva piezas o gramos para que recalcular respete lo corregido. */
export const dayText = list => Object.entries(MTYPE).map(([k, n]) => [n, list.filter(m => m.type === k)]).filter(x => x[1].length).map(([n, M]) => `${n}: ${M.map(m => m.items?.length ? [...m.items.map(i => i.ud > 1 && Number.isInteger(i.ud) || i.ud === .5 ? `${i.ud === .5 ? 'medio' : i.ud} ${i.n}` : i.ud === 1 || !i.g ? i.n : `${i.g} g de ${i.n}`), ...(m.miss || m.unknown || [])].join(', ') : m.title).join(', ')}.`).join('\n');
/** Lo que se escribió aquel día, para recalcular desde ahí. Lo que no vino de un mensaje se añade en palabras. `all` son todas las comidas del día. */
export function saidOf(list, all = list) {
  const ids = new Set(list.map(m => m.id)), ok = m => m.said && all.every(x => x.said !== m.said || ids.has(x.id)), T = [...new Set(list.filter(ok).map(m => m.said))].map(t => { const L = list.filter(m => m.said === t); return moments(t) ? t : L.length === 1 ? `${MTYPE[L[0].type]}: ${t}` : dayText(L); }), rest = list.filter(m => !ok(m));
  return [...T, rest.length && dayText(rest)].filter(Boolean).join('\n');
}
const many = w => /s$/i.test(w) ? w : /[áéíóú]n$/.test(w) ? w.slice(0, -2) + { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }[w.at(-2)] + 'nes' : /z$/.test(w) ? w.slice(0, -1) + 'ces' : /[nlrd]$/.test(w) ? w + 'es' : w + 's';
/** Nombre de una comida a partir de lo que lleva. */
export const nameOf = items => { const L = items.map(i => i.ud > 1 && Number.isInteger(i.ud) && !/^\d/.test(i.n) ? `${i.ud} ${i.n.replace(/^\p{L}+/u, many)}` : i.n); return cap1(L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L.at(-1) : L[0] || ''); };
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
/** Comprueba lo que devuelve la IA antes de enseñarlo: cifras posibles, etiquetas conocidas y calorías que cuadren con los macros. */
export function readDay(o) {
  const n = (v, max) => { const x = readNum(v); return x != null && x >= 0 && x <= max ? x : null; };
  const out = (Array.isArray(o?.comidas) ? o.comidas : []).slice(0, 10).map(m => {
    const tags = (Array.isArray(m?.tags) ? m.tags : []).filter((t, i, a) => Object.hasOwn(MTAG, String(t)) && a.indexOf(t) === i), items = (Array.isArray(m?.items) ? m.items : []).slice(0, 25).flatMap(i => {
      const name = short(String(i?.n || '').trim()).replace(/focc?acc?h?ia/gi, w => w[0] === 'F' ? 'Focaccia' : 'focaccia'); let g = n(i?.g, 3000), p = n(i?.p, 400), c = n(i?.c, 800), f = n(i?.f, 500), kcal = n(i?.kcal, 5000); if (!name || !(g > 0) || kcal == null || p == null || c == null || f == null) return [];
      const mk = 4 * p + 4 * c + 9 * f; if (!tags.includes('alcohol') && mk > 0 && Math.abs(kcal - mk) > Math.max(40, mk * .35)) kcal = Math.round(mk); if (kcal / g > 9.3 || p + c + f > g * 1.05) return []; let ud = n(i?.ud, 100), ug = n(i?.ug, 3000); let parts = false; const fx = fixed(name), same = whole(fx), known = same && cooked(same, fx), got = mine.get(keyOf(name));
      // El plato no está tal cual, pero sí su base: si la IA se aleja demasiado de ella, vale la base.
      const near = !same && !got && !/ (?:con|y) /.test(plain(name)) && find(fx), z = near?.i === 0 && near.n !== 'salsa' && !/\b0 ?%|\b(?:desnatad|light|sin grasa|magr|baj[oa] en|proteic|zero|cero)/.test(fx) ? near.x : null, w2 = z && within(fx, near), hi = Math.max(z?.kcal || 0, w2?.kcal || 0), far = z && (z.kcal < 20 && !w2 ? kcal / g * 100 > 60 : kcal / g * 100 > hi * 1.8 || kcal / g * 100 < z.kcal * .55);
      if (far) ({ kcal, p, c, f } = calc(mixed(near, fx), g));
      // Un plato que la tabla no tiene se calcula con sus ingredientes, si casi todos sí están.
      if (!same && !got && !near && Array.isArray(i.partes)) { const P = i.partes.slice(0, 12).map(x => ({ g: n(x?.g, 1500), h: find(plain(x?.n || '')) })), all = sum(P, x => x.g || 0), ok = P.filter(x => x.g > 0 && x.h?.i === 0), w = sum(ok, x => x.g), u = ug || g; if (P.length > 1 && w >= all * .8 && all > u * .5 && all < u * 1.8) { const V = ok.map(x => calc(x.h.x, x.g)), k = all / w * g / Math.max(all, u); [kcal, p, c, f] = ['kcal', 'p', 'c', 'f'].map(q => sum(V, v => v[q]) * k); parts = true; } }
      // Si el alimento está en la tabla, mandan sus valores y, si no dijo cuánto, su ración; si se corrigió antes, manda esa corrección.
      if (!i.dicho || got) { const want = got?.g ? got.ug : same ? ud > 1 ? pieceOf(same) : same.x.g : 0, u = ug || g; if (want && !(i.dicho && ud === 1 && !got) && (got || u > want * 1.7 || u < want * .6)) { const k = want / u; ug = want; g = want * (ud || 1); p *= k; c *= k; f *= k; kcal *= k; } }
      if (got?.g || known) ({ kcal, p, c, f } = calc(got?.g ? got : known, g)); if (kcal / g > 9.3 || p + c + f > g * 1.05) return []; [p, c, f] = [p, c, f].map(v => +v.toFixed(1)); return [{ n: name.toLowerCase() === name.toUpperCase() ? name : name.charAt(0).toLowerCase() + name.slice(1), g: Math.round(g), kcal: Math.round(kcal), p, c, f, guess: i.dicho !== true, tags: tagFor(name), ...(parts ? { parts } : {}), ...(ud > 0 && ug > 0 && Math.abs(ud * ug - g) <= g * .05 + 1 ? { ud, ug } : {}) }];
    });
    return { type: Object.hasOwn(MTYPE, String(m?.momento)) ? m.momento : 'snack', title: String(m?.titulo || items.map(i => i.n).join(', ')).trim().slice(0, 200), items, unknown: [], tags };
  }).filter(m => m.items.length);
  const lost = (Array.isArray(o?.sin) ? o.sin : []).map(x => String(x || '').trim().slice(0, 60)).filter(x => x.length > 2).slice(0, 8); if (out.length && lost.length) out.at(-1).unknown = lost; return out;
}

/* ---------- Resúmenes: solo con lo registrado ---------- */
export function day(meals, d) {
  const M = meals.filter(m => m.date === d).sort((a, b) => (a.time || '') < (b.time || '') ? -1 : 1), k = M.filter(m => m.kcal != null), Q = M.map(mealQ).filter(Boolean);
  return { list: M, n: M.length, kcal: k.length ? Math.round(sum(k, m => m.kcal)) : null, partial: k.length < M.length, prot: k.length ? Math.round(sum(M, m => m.prot)) : null, carb: Math.round(sum(M, m => m.carb)), fat: Math.round(sum(M, m => m.fat)), q: Q.length ? sum(Q, x => x.q) / Q.length : null, veg: M.filter(m => m.tags?.includes('verdura')).length, ultra: M.filter(m => m.tags?.includes('ultra')).length };
}
/** Un día cuenta para las medias si tiene al menos dos comidas con calorías. */
export function week(meals, ref, n = 7) {
  const D = Array.from({ length: n }, (_, i) => { const d = addDays(ref, i - n + 1); return { d, ...day(meals, d) }; }), ok = D.filter(x => x.d !== ref && x.list.filter(m => m.kcal != null).length >= 2), avg = k => ok.length ? sum(ok, x => x[k]) / ok.length : null, qs = D.filter(x => x.q != null);
  return { days: D, full: ok.length, kcal: avg('kcal'), prot: avg('prot'), q: qs.length ? sum(qs, x => x.q) / qs.length : null, veg: sum(D, x => x.veg), logged: D.filter(x => x.n).length };
}
export function usual(meals, type, n = 6) {
  const c = new Map(); for (const m of [...meals].sort((a, b) => a.updatedAt - b.updatedAt)) { const k = plain(m.title), o = c.get(k); c.set(k, { m, n: (o?.n || 0) + 1 + (m.type === type ? .5 : 0) }); }
  return [...c.values()].sort((a, b) => b.n - a.n || b.m.updatedAt - a.m.updatedAt).slice(0, n).map(x => x.m);
}
/** Fuera de casa no se saben los gramos: se da un margen del 30 %, redondeado a cincuentenas. */
export const range = kcal => kcal > 0 ? { lo: Math.max(50, Math.floor(kcal * .7 / 50) * 50), hi: Math.ceil(kcal * 1.3 / 50) * 50 } : {};
/** Gasto en reposo (Mifflin-St Jeor), o null si falta algún dato. */
export const resting = ({ sex, kg, cm, age }) => [kg, cm, age].every(v => v > 0) && ['h', 'm'].includes(sex) ? 10 * kg + 6.25 * cm - 5 * age + (sex === 'h' ? 5 : -161) : null;
/** Objetivos: `k` multiplica el gasto del día y `p` son gramos de proteína por kilo. Cambios suaves a propósito. */
export const AIMS = { ganar: { n: 'Ganar músculo', icon: 'gym', k: 1.08, p: 1.8 }, definir: { n: 'Perder grasa', icon: 'target', k: .9, p: 2 }, mantener: { n: 'Mantenerme', icon: 'heart', k: 1, p: 1.6 }, rendir: { n: 'Rendir más', icon: 'bolt', k: 1, p: 1.6 } };
/** Orientación energética. Nunca propone menos que el gasto en reposo ni un recorte mayor del 10 %. */
export function guide({ sex, kg, cm, age, act, aim }) {
  const rest = resting({ sex, kg, cm, age }); if (!rest) return null;
  const keep = rest * ({ baja: 1.375, media: 1.55, alta: 1.725 }[act] || 1.55), r = v => Math.round(v / 50) * 50;
  return { rest: r(rest), keep: r(keep), kcal: r(Math.max(rest, keep * (AIMS[aim]?.k || 1))), prot: Math.round(kg * 1.8 / 5) * 5 };
}
/** Reparto del día: la proteína manda, la grasa cubre un mínimo y el resto son hidratos. */
export function macros(kcal, prot, kg, aim) {
  if (!(kcal > 0) || !(prot > 0)) return null; const r = v => Math.max(0, Math.round(v / 5) * 5), fat = r(Math.max((kg || 0) * .8, kcal * (aim === 'rendir' ? .25 : .28) / 9)); return { prot, fat, carb: r((kcal - prot * 4 - fat * 9) / 4) };
}

/* ---------- Ideas para lo que falta ---------- */
export const MENU = {
  desayuno: ['Yogur griego, 60 g de avena y un plátano', '3 huevos, tostada integral y aguacate', 'Tostada integral, pavo y una naranja', 'Skyr, frutos rojos y 30 g de nueces', 'Batido de proteínas, plátano y 50 g de avena', 'Pan con tomate, jamón serrano y un kiwi', 'Gachas de avena, arándanos y 20 g de almendras', 'Tostada integral, queso fresco y tomate', 'Tortilla francesa, pan integral y una mandarina', 'Queso fresco batido, granola y fresas', 'Tostada integral, salmón ahumado y aguacate', 'Requesón, miel y nueces', 'Tostada integral, crema de cacahuete y plátano', 'Kéfir, muesli y una pera', 'Tostada integral, hummus y un huevo duro', 'Tortitas de avena, yogur y frutos rojos'],
  comida: ['200 g de pechuga de pollo, arroz y brócoli', 'Lentejas, ensalada y un huevo duro', 'Salmón, patata cocida y ensalada', 'Pasta, atún y tomate', 'Ternera, quinoa y verduras', 'Garbanzos, espinacas y 2 huevos', 'Merluza, arroz integral y calabacín', 'Alubias, verduras y una naranja', 'Pavo, cuscús y pimientos', 'Solomillo de cerdo, boniato y ensalada', 'Poke de salmón', 'Pasta integral, pollo y champiñones', 'Bacalao, patata cocida y judías verdes', 'Fajitas de pollo y ensalada', 'Conejo, patata cocida y pimientos', 'Arroz integral, gambas y verduras', 'Ensalada de garbanzos y atún', 'Pisto, 2 huevos y pan integral'],
  cena: ['Merluza, patata cocida y ensalada', 'Tortilla francesa, ensalada y pan integral', '180 g de pavo, boniato y verduras', 'Salmón, espárragos y arroz', 'Tofu, arroz integral y verduras', '200 g de pechuga de pollo y crema de verduras', 'Sepia, ensalada y pan integral', 'Lubina, calabacín y patata cocida', 'Revuelto de setas, pan integral y ensalada', 'Dorada, verduras y arroz integral', 'Wrap de pollo y gazpacho', 'Hamburguesa de pavo, ensalada y boniato', 'Gambas, espárragos y quinoa', 'Crema de calabaza, 2 huevos y pan integral', 'Ensalada de atún y pan integral', 'Sardinas, pan con tomate y ensalada', 'Mejillones, patata cocida y tomate', 'Berenjena rellena y ensalada'],
  snack: ['Skyr y un plátano', 'Batido de proteínas y un plátano', 'Yogur griego y 30 g de nueces', 'Queso fresco batido y frutos rojos', '30 g de almendras y una manzana', 'Tostada integral y pavo', 'Hummus y zanahoria', 'Un huevo duro y una mandarina', 'Edamame', 'Tostada integral y crema de cacahuete', 'Kéfir y una pera', 'Requesón y fresas', '2 onzas de chocolate negro y 30 g de nueces', 'Tortitas de arroz, pavo y tomate', 'Una lata de atún, tomate y una rebanada de pan integral', 'Queso fresco y uvas']
};
/** Las ideas que mejor cubren lo que queda del día. `left` = {kcal, prot}. */
export function ideas(type, left, aim, skip = [], n = 3, page = 0) {
  if (!(left?.kcal >= 150)) return []; const share = { desayuno: .25, comida: .45, snack: .3, cena: .85 }[type] || .4, wk = Math.max(150, Math.min(900, left.kcal * share)), wp = Math.max(0, Math.min(55, (left.prot || 0) * share)), no = new Set(skip.map(plain)), first = t => keyOf(t.replace(/^[\d\s]*(?:g de )?/, '')).split(' ')[0];
  let L = (MENU[type] || []).filter(t => !no.has(plain(t))).map(t => { const e = estimate(t).items, T = total(e), tags = tagsOf(e); return { text: t, type, ...T, s: Math.abs(T.kcal - wk) / wk + (wp ? Math.max(0, wp - T.prot) / wp : 0) - (aim === 'rendir' ? T.carb / 400 : aim === 'definir' && tags.includes('verdura') ? .15 : 0) }; }).filter(x => x.kcal <= left.kcal * 1.15).sort((a, b) => a.s - b.s);
  // Cada tanda mezcla platos distintos: no dos que empiecen por lo mismo.
  const P = []; while (L.length) { const used = new Set(), now = [], rest = []; for (const x of L) (now.length < n && !used.has(first(x.text)) ? (used.add(first(x.text)), now) : rest).push(x); P.push(now); L = rest; }
  return P.length ? P[page % P.length] : [];
}
export { readNum };
