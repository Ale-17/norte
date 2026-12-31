// Lo sano que es lo que se come, de 0 a 100. Puro: mira cada alimento, su peso en el plato y cómo viene hecho. Siempre es una ESTIMACIÓN.
import { plain, sum } from './util.js';
import { estimate, signsOf, MTAG } from './food.js';

/** Lo que baja el techo de un alimento por cómo es, aunque lleve proteína: de lo peor a lo menos malo. */
const CAP = [
  [/\b(hamburguesas?|burgers?|cheeseburger|whopper|big mac|mc ?\w+|nuggets?|fingers?|kfc|perritos?|hot ?dogs?|menu de|donuts?|napolitanas?|bolleria|palmeras?|chuches?|gominolas?|golosinas?)\b/, 22], [/\b(pizzas?|kebabs?|durum|nachos?|croquetas?|empanadillas?|san jacobo|cachopo|flamenquin|torreznos?|panceta|bacon|chorizo|salchich\w*|frankfurt|longaniza|butifarra|morcilla|fuet|salami|pepperoni|mortadela|foie|pate)\b/, 34],
  [/\b(patatas? (fritas?|bravas?|chips?|deluxe)|chips|churros?|porras?|gofres?|crepes?|tortitas? con|helados?|brownies?|tartas?|galletas?|chocolatinas?)\b/, 26], [/\b(frit[oa]s?|rebozad[oa]s?|empanad[oa]s?|tempura|crujientes?|carbonara|alfredo|quesadillas?|alioli|croissants?|alitas|macarrones con queso|gratinad[oa]s?)\b/, 48],
  [/\b(jamon (serrano|iberico|curado)|cecina|lomo embuchado|fabada|cocido|callos|chocolate negro|ensalada (cesar|rusa|de pasta))\b/, 74]
], FLOOR = /\b(poke|sushi|sashimi|nigiris?|makis?|arroz con (pollo|verduras|atun|marisco)|paella|cuscus|fajitas?)\b/, SAUCE = /^(salsa|mayonesa|alioli|ketchup|barbacoa|nata|crema agria)\b/, OKSAUCE = /tomate|pico de gallo|yogur|tzatziki|soja|verde|guacamole|bolones|romesco|champinon|curry|pimienta/, HOME = /\b(caser[oa]s?|vegetal|vegan[oa]s?|fit|proteic[oa]s?|integral|de avena|de lentejas|a la plancha|al horno)\b/;
/** Alimentos normales que las señales juzgan mal: grasos o envasados, pero ni ultraprocesados ni un capricho. */
const FAIR = [
  [/^(salsa (de )?)?pesto\b/, 70], [/^(tzatziki|encurtidos?|pepinillos?|mostaza|gildas?|bebida de (almendras?|avena|soja|coco)|leche de coco)\b/, 76], [/^yogur griego( natural)?$/, 84], [/^(vinagreta|mojo)\b/, 66],
  [/^(queso (?!vegano|frito|cheddar|fundido|en lonchas)|rulo de cabra|brie|camembert|emmental|gruyere|gouda|feta|burrata|mozzarella|provolone|parmesano|roquefort|gorgonzola|cabrales|quesitos?$)/, 68], [/^(quiche|mantequilla|pan de hamburguesa|coliflor gratinada|lasana de verduras|canelones de espinacas)\b/, 58], [/a la napolitana$/, 62], [/^crepes? salad/, 56], [/^(tarta|brownie|cookie|galleta) (de protein|proteic)/, 60]
], fair = n => FAIR.find(([r]) => r.test(n))?.[1];
const cap = (name, tags, base) => {
  const n = plain(name); if (/huevos? fritos?/.test(n)) return 74; if (/tomate frito|cebolla frita/.test(n)) return 62; if (SAUCE.test(n)) return OKSAUCE.test(n) ? 55 : 15;
  // Lo que solo acompaña («lentejas con chorizo») baja el plato una parte; no lo condena entero.
  const L = CAP.map(([r, c]) => { const m = r.exec(n); return m ? /\s(?:con|y)\s/.test(n.slice(0, m.index)) ? base * .6 + c * .4 : c : 100; }), c = Math.min(...L); return c === 100 ? 100 : tags.includes('integral') ? Math.max(c, 72) : HOME.test(n) && !/chorizo|salchich|frit|croquet|rebozad|nugget/.test(n) ? Math.max(c, 58) : c;
};
const HOMEMADE = /\b(hamburguesas?|pizzas?)( de \w+)? (caser[oa]s?|a la plancha|hech[oa]s? en casa|sin pan)\b/;
/** Un alimento. Las señales dan el punto de partida, los macros lo afinan y la forma de hacerlo pone el techo. */
export function health(it) {
  const T = it.tags || [], h = t => T.includes(t), k = it.kcal || 0, own = fair(plain(it.n || '')), prot = k ? Math.min(1, 4 * (it.p || 0) / k) : 0, fat = k ? Math.min(1, 9 * (it.f || 0) / k) : 0; let v;
  if (h('verdura')) v = 100; else if (h('integral')) v = 92; else if (h('grasa')) v = 90;
  else if (h('proteina')) v = prot >= .45 ? 96 : prot >= .32 ? 88 : prot >= .24 ? 74 : prot >= .17 ? 60 : 55;
  else v = fat > .5 ? 58 : 66;   // tener grasa no es ser malo: sin otra señal se queda en normal
  if (own != null && !h('azucar') && !h('alcohol')) return h('verdura') ? Math.max(own, v) : Math.max(own, h('ultra') ? 0 : Math.min(v, 88));
  if (h('ultra')) v = Math.min(v, h('proteina') && prot > .45 ? 55 : 24); if (h('azucar')) v = Math.min(v, h('integral') ? 55 : h('ultra') ? 12 : 30); if (h('alcohol')) v = Math.min(v, 15);
  if (FLOOR.test(plain(it.n || '')) && !h('ultra')) v = Math.max(v, 74); return HOMEMADE.test(plain(it.n || '')) ? 62 : Math.min(v, cap(it.n || '', T, v));
}
/** Lo que pesa cada cosa en el plato: sus calorías, y en la verdura también los gramos, que casi no lleva calorías. */
const heft = it => it.tags?.includes('verdura') ? Math.max(it.kcal || 0, Math.min(it.g || 0, 300) * .7) : it.kcal || 0;
const treatOf = (v, T) => v < JUNK || T.includes('alcohol') || T.includes('azucar') ? 1 : v < 51 ? .4 : 0;   // un frito o una carbonara cuentan como medio capricho
/** Gramos de verdura y fruta. En un plato mixto («pollo con brócoli») o en una tosta solo lo es una parte. */
const PURE = /^(aguacate|guacamole|platanos?|bananas?|datil(es)?|pasas|higos?|chirimoya|mango|coco|aceitunas|edamame|guisantes|maiz|salmorejo|pisto|habas)\b/, share = x => { const T = x.tags || [], k = x.g ? x.kcal / x.g : 0; return PURE.test(plain(x.n || '')) || k <= .85 && !['proteina', 'integral'].some(t => T.includes(t)) ? 1 : k <= 1.1 || /^ensalada/.test(plain(x.n || '')) ? .5 : .3; };
const greens = L => sum(L, x => x.tags?.includes('verdura') ? (x.g || 0) * share(x) : 0), JUNK = 45;
/* Lo guardado no lleva las señales de cada alimento: se buscan por su nombre. Lo escrito junto («tortilla, aguacate, empanada») se separa y se reparten sus calorías. */
const KNOW = new Map(), once = (k, f) => { if (!KNOW.has(k)) { if (KNOW.size > 3000) KNOW.clear(); KNOW.set(k, f()); } return KNOW.get(k); };
const signs = x => { if (x.tags?.length) return x.tags; const T = once('t|' + x.n, () => signsOf(x.n)); return T || (x.p >= 8 && 4 * x.p / (x.kcal || 1) >= .17 ? ['proteina'] : []); };
const split = (text, x) => { const L = once('s|' + text, () => estimate(text).items.filter(i => i.kcal > 0)), k = x.kcal / (sum(L, i => i.kcal) || 1); return L.map(i => ({ n: i.n, tags: i.tags, g: (i.g || 0) * k, kcal: i.kcal * k, p: (i.p || 0) * k, c: (i.c || 0) * k, f: (i.f || 0) * k })); };
/** Los alimentos de una comida, cada uno con sus señales. */
export const foods = m => (m.items || []).filter(x => x.kcal > 0).flatMap(x => { const P = /[,;+\n]/.test(x.n || '') ? split(x.n, x) : []; return P.length > 1 ? P : [{ ...x, tags: signs(x) }]; });
/** Una comida: `v` de 0 a 100, las calorías que vienen de cosas poco sanas y cuáles son. Sin nada que mirar, null. */
export function meal(m) {
  const T = m.tags || [], h = t => T.includes(t), all = m.kcal > 0 ? m.kcal : 500; let L = foods(m);
  // Solo hay un texto: se juzga por los alimentos que nombra, salvo que lleve puesta una señal mala que ellos no explican.
  if (!L.length && m.title) { const P = split(m.title, { kcal: all }), low = P.some(x => health(x) < 51); if (P.length && (low || !['ultra', 'azucar', 'alcohol'].some(h))) L = P; }
  if (!L.length) {
    if (!T.length) return null; const good = 48 + (h('verdura') ? 20 : 0) + (h('proteina') ? 18 : 0) + (h('integral') ? 14 : 0) + (h('grasa') ? 6 : 0), v = Math.max(0, Math.min(100, cap(m.title || '', T), good - (h('ultra') ? 50 : 0) - (h('azucar') ? 28 : 0) - (h('alcohol') ? 25 : 0)));
    const q = h('ultra') || h('azucar') || h('alcohol') || v < JUNK; return { v, grams: h('verdura') && !h('ultra') ? 130 : 0, veg: h('verdura') && !h('ultra'), kcal: all, junk: q ? v < JUNK ? all : all * .35 : 0, bad: q ? ['ultra', 'azucar', 'alcohol'].filter(h).map(t => MTAG[t]) : [] };
  }
  const W = sum(L, heft) || 1, k = sum(L, x => x.kcal), own = HOMEMADE.test(plain(m.title || '')), S = L.map(x => ({ x, v: own && /hamburguesa|pizza/.test(plain(x.n)) ? Math.max(health(x), 62) : health(x) })), low = S.map(s => ({ ...s, j: treatOf(s.v, s.x.tags || []) })).filter(s => s.j).sort((a, b) => b.x.kcal * b.j - a.x.kcal * a.j), junk = sum(low, s => s.x.kcal * s.j), grams = greens(L), veg = grams >= 60, p = sum(L, x => x.p || 0);
  const v = sum(S, s => s.v * heft(s.x)) / W + (junk / k < .15 ? (veg ? 7 : 0) + (p >= 15 ? 5 : 0) : 0) - (m.type !== 'snack' && !veg && k > 250 && junk / k < .5 && m.type !== 'desayuno' ? 8 : 0);
  return { v: Math.max(0, Math.min(100, v)), grams: grams >= 30 ? grams : 0, veg, kcal: k, junk, bad: low.filter(s => s.x.kcal >= 25).map(s => s.x.n) };
}
