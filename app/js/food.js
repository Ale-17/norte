// Comidas: estimación local, calidad y resúmenes. Funciones puras y sin conexión.
// Valores medios aproximados por 100 g de alimento listo para comer. Todo lo que sale de aquí es una ESTIMACIÓN.
import { plain, sum, addDays, readNum } from './util.js';

/** Señales de calidad. Las positivas y negativas son visibles y editables por el usuario. */
export const MTAG = { verdura: 'Verdura o fruta', proteina: 'Proteína', integral: 'Integral o legumbre', grasa: 'Grasa saludable', ultra: 'Ultraprocesado', azucar: 'Azúcar añadido', alcohol: 'Alcohol' };
export const MTYPE = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', snack: 'Entre horas' };
const TG = { v: 'verdura', p: 'proteina', i: 'integral', g: 'grasa', x: 'ultra', s: 'azucar', a: 'alcohol' };
// nombres | kcal | proteína | hidratos | grasa | gramos de una ración o unidad | señales
const F = `pechuga de pollo,pollo|165|31|0|3.6|150|p
pechuga de pavo,pavo|135|29|0|1.700|150|p
fiambre de pavo,jamon york,jamon cocido|105|17|2|3|60|px
ternera,filete,carne de ternera,entrecot|205|27|0|10|150|p
carne picada|230|24|0|15|150|p
cerdo,lomo de cerdo,lomo|195|27|0|9|150|p
cinta de lomo,lomo embuchado|230|38|1|8|40|p
jamon serrano,jamon iberico,jamon|240|31|0|13|40|p
chorizo,salchichon,embutido|440|24|2|38|40|px
salchicha,salchichas,frankfurt|275|12|3|24|50|px
bacon,panceta|420|25|1|35|40|x
hamburguesa|250|15|18|13|220|px
salmon|205|22|0|13|150|pg
atun en lata,lata de atun,atun|130|26|0|3|60|p
merluza,pescado blanco,bacalao,lubina,dorada,pescado|105|21|0|2|160|p
sardinas,caballa,boquerones|210|23|0|13|90|pg
gambas,langostinos,marisco,mejillones|95|20|1|1|120|p
sepia,calamares,pulpo|95|17|3|1.500|150|p
huevos,huevo,huevos fritos,huevo frito,huevos revueltos,huevo duro|150|12.500|1|11|60|p
claras,clara de huevo,claras de huevo|50|11|1|0|100|p
tortilla de patatas,tortilla espanola|185|7|15|11|180|p
tortilla francesa,tortilla|190|12|1|15|130|p
tofu|125|13|3|7|125|pi
seitan|130|24|5|2|125|p
lentejas|115|9|18|1.500|300|pi
garbanzos,cocido|140|8|20|3|300|pi
alubias,judias pintas,judias blancas,fabada|130|8|20|2|300|pi
hummus|240|8|16|16|60|ig
leche desnatada|35|3.500|5|0|200|
leche semidesnatada,leche|47|3.300|5|1.600|200|
leche entera|63|3.200|4.700|3.600|200|
bebida de avena,leche de avena|46|1|7|1.500|200|
bebida de soja,leche de soja|40|3.300|2.500|2|200|p
yogur griego|115|6|4|9|125|p
yogur natural,yogur|60|4|5|3|125|
skyr,yogur proteico,yogur de proteinas,queso batido,queso fresco batido|62|10|4|0.300|150|p
kefir|60|3.500|4.500|3.200|200|
requeson,cottage,queso fresco|110|11|3|6|100|p
queso curado,queso manchego,queso|390|26|1|32|40|p
mozzarella|255|20|2|19|125|p
arroz con leche|130|3.500|21|3.500|180|s
arroz integral|125|2.700|26|1|180|i
arroz blanco,arroz|130|2.700|28|0.300|180|
paella|155|8|20|5|320|p
pasta integral|140|5.500|27|1|200|i
macarrones,espaguetis,pasta,tallarines|155|5.500|31|1|200|
lasana,canelones|150|8|13|7|300|p
noquis|150|4|33|0.500|200|
quinoa|120|4.400|21|2|180|i
cuscus|112|3.800|23|0.200|180|
patatas fritas|290|3.500|37|14|130|x
patatas de bolsa,chips|535|6.500|50|34|40|x
patata cocida,patata asada,patatas asadas,patata,patatas|90|2|20|0.200|200|
boniato,batata|88|1.600|20|0.100|200|i
pan integral|245|9|42|3|50|i
pan de molde|260|8|48|4|30|
tostada integral,tostadas integrales|245|9|42|3|45|i
tostada,tostadas|265|9|51|3|45|
pan,barra de pan,bocadillo de pan|265|9|53|2|50|
bocadillo|255|12|33|8|220|
sandwich|245|11|28|10|160|
wrap,fajita,burrito|210|10|24|8|230|p
avena,copos de avena,gachas,porridge|375|13|60|7|50|i
muesli,granola|430|10|62|15|50|is
cereales|380|7|82|2|40|sx
tortitas de arroz,tortita de arroz|385|8|81|3|9|
tortitas de avena,tortitas|200|10|26|6|150|
ensalada|45|1.500|5|2.200|200|v
ensalada cesar|170|10|8|11|300|vp
ensaladilla rusa,ensaladilla|165|4|11|12|200|
brocoli,coliflor|35|3|5|0.400|200|v
espinacas,acelgas|25|3|2|0.400|200|v
judias verdes,espinaca|35|2|6|0.300|200|v
calabacin,berenjena,esparragos|25|1.600|4|0.300|200|v
verduras,verdura,menestra,wok de verduras,pisto|60|2|8|2.200|200|v
gazpacho,salmorejo|60|1|5|4|250|v
crema de verduras,pure de verduras,crema de calabacin|50|1.500|6|2.200|300|v
tomate,tomates|20|1|3.500|0.200|120|v
zanahoria,zanahorias,pimiento,pepino|35|1|7|0.200|90|v
champinones,setas|28|3|3|0.400|150|v
guisantes|80|5.500|11|0.500|150|vi
maiz|95|3.200|18|1.300|80|v
aguacate|165|2|3|15|80|vg
platano,platanos,banana|92|1.100|20|0.300|120|v
manzana,manzanas,pera,peras|55|0.300|12|0.200|170|v
naranja,naranjas,mandarina,mandarinas|46|0.900|9.500|0.200|150|v
fresas,frambuesas,arandanos,frutos rojos|40|0.900|7|0.400|125|v
kiwi,kiwis|58|1.100|11|0.500|80|v
uvas|68|0.700|16|0.200|120|v
sandia,melon|32|0.600|7|0.200|250|v
pina,mango|55|0.600|12|0.300|150|v
macedonia,fruta|52|0.700|12|0.200|160|v
datiles,datil,pasas|290|2.500|68|0.400|25|v
nueces,almendras,frutos secos,anacardos,avellanas,cacahuetes|605|20|14|52|30|g
crema de cacahuete,mantequilla de cacahuete|600|25|15|49|20|g
aceite de oliva,aceite,aove|884|0|0|100|10|g
aceitunas|150|1|2|15|30|g
mantequilla|735|0.700|0.700|81|10|
mayonesa|690|1|1.500|75|15|x
ketchup|105|1.200|24|0.200|15|s
miel,mermelada|300|0.400|75|0|15|s
azucar|400|0|100|0|7|s
proteina en polvo,batido de proteinas,batido de proteina,proteina whey,whey,scoop de proteina,scoop,cazo de proteina|385|78|7|6|30|p
barrita de proteinas,barrita proteica,barrita|370|30|35|12|55|px
cafe con leche|40|2.500|4|1.500|180|
cafe solo,cafe americano,cafe,te,infusion|2|0.200|0|0|150|
capuchino,latte|50|3|4.500|2|200|
cola cao,colacao,cacao|60|3|9|1.500|220|s
zumo de naranja,zumo|45|0.700|10|0.200|200|
coca cola zero,coca zero,refresco zero,coca cola light,agua,agua con gas|0|0|0|0|330|
coca cola,refresco,fanta|42|0|10.500|0|330|sx
bebida energetica,monster,red bull|46|0|11|0|250|sx
cana,canas,cerveza,cervezas,tercio,doble de cerveza|43|0.500|3.500|0|250|a
vino,copa de vino,copas de vino|83|0.100|2.500|0|150|a
copa,copas,gin tonic,cubata|90|0|6|0|250|as
pizza|265|11|32|10|300|x
kebab,durum|215|13|18|10|350|px
nuggets|270|15|16|16|120|px
croquetas,croqueta|225|7|19|13|35|x
empanada,empanadilla|290|8|30|15|120|x
sushi|150|6|28|1.500|220|p
ramen|75|5|9|2.500|500|p
poke,poke bowl|140|9|18|4|380|pv
curry de pollo,pollo al curry|140|14|6|7|300|p
bizcocho|370|6|50|16|60|sx
croissant,napolitana,bolleria|410|7|46|21|65|sx
donut|420|5|50|22|55|sx
galletas,galleta|470|6|68|19|10|sx
magdalena,magdalenas|400|6|50|19|35|sx
tarta de queso,tarta,pastel|320|5|32|19|110|s
flan,natillas|130|4|20|3.500|125|s
helado|210|3.500|24|11|100|sx
chocolate negro|570|8|40|42|20|g
chocolate con leche,chocolate|535|7|58|30|25|sx
churros|380|5|42|21|30|x
turron,polvorones,polvoron|480|9|50|27|30|s
palomitas|400|10|60|13|40|`.split('\n').map(l => { const [n, k, p, c, f, g, t] = l.split('|'); return { n: n.split(','), kcal: +k, p: +p, c: +c, f: +f, g: +g, t: [...(t || '')].map(x => TG[x]) }; });
const INDEX = F.flatMap(x => x.n.map(n => [n, x])).sort((a, b) => b[0].length - a[0].length);
const RE = new Map(INDEX.map(([n]) => [n, new RegExp(`(^|[^a-z0-9])${n}(?![a-z0-9])`)]));
const W = { un: 1, una: 1, uno: 1, medio: .5, media: .5, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
const UNIT = [[/^(kg|kilos?)\b/, 1000], [/^(g|gr|grs|gramos?|ml)\b/, 1], [/^(cucharaditas?)\b/, 5], [/^(cucharadas?)\b/, 12], [/^(cl)\b/, 10], [/^(vasos?|tazas?)\b/, 200], [/^(litros?|l)\b/, 1000], [/^(lonchas?|rodajas?)\b/, 20], [/^(rebanadas?)\b/, 30], [/^(punados?)\b/, 30]];
const GLUE = INDEX.map(x => x[0]).filter(n => / (con|y) /.test(n));

// El buscador trabaja sin tildes; al mostrar se recuperan.
const ACC = Object.fromEntries('plátano plátanos brócoli jamón ibérico salmón atún salchichón calabacín espárragos champiñones piña dátil dátiles arándanos maíz sandía melón té café azúcar proteína proteínas turrón polvorón bollería caña cañas lasaña ñoquis cuscús sándwich kéfir española infusión puré energética judías menta búlgara'.split(' ').map(w => [plain(w), w]));
export const accent = s => s.replace(/[a-z]+/g, w => Object.hasOwn(ACC, w) ? ACC[w] : w);
const calc = (x, g) => { const k = g / 100; return { kcal: Math.round(x.kcal * k), p: +(x.p * k).toFixed(1), c: +(x.c * k).toFixed(1), f: +(x.f * k).toFixed(1) }; };
/** Lee «2 huevos, 80 g de avena y un plátano». Lo que no reconoce se devuelve aparte, nunca se rellena. */
export function estimate(text) {
  let s = plain(text).replace(/(\d)[.,](\d)/g, '$1·$2'); for (const n of GLUE) s = s.split(n).join(n.replace(/ /g, '_'));
  const items = [], unknown = [];
  for (let raw of s.split(/[,;+\n.]|\s(?:y|con|e|mas)\s/)) {
    raw = raw.replace(/_/g, ' ').replace(/·/g, '.').trim().replace(/^(de|el|la|los|las|desayuno|comida|cena|merienda|snack|he (desayunado|comido|cenado|merendado|tomado))\s*:?\s+/, ''); if (!raw) continue;
    let q = null, unit = 0, rest = raw; const m = raw.match(/^(\d+(?:\.\d+)?|un|una|uno|medio|media|dos|tres|cuatro|cinco|seis)\s*/);
    if (m) { q = W[m[1]] ?? +m[1]; rest = raw.slice(m[0].length); for (const [r, g] of UNIT) if (r.test(rest)) { unit = g; rest = rest.replace(r, '').trim(); break; } }
    else { const e = raw.match(/\(?\b(\d+(?:\.\d+)?)\s*(g|gr|gramos|ml)\)?$/); if (e) { q = +e[1]; unit = 1; rest = raw.slice(0, e.index).trim(); } }
    const hit = INDEX.find(([n]) => RE.get(n).test(rest)); if (!hit) { unknown.push(raw); continue; }
    const g = Math.min(5000, Math.round(q == null ? hit[1].g : unit ? q * unit : q * hit[1].g));
    items.push({ n: accent(hit[0]), g, guess: !unit, tags: hit[1].t, ...calc(hit[1], g) });
  }
  return { items, unknown };
}
export const scale = (it, g) => { const k = it.g ? g / it.g : 0, f = v => +(v * k).toFixed(1); return { ...it, g, guess: false, kcal: Math.round(it.kcal * k), p: f(it.p), c: f(it.c), f: f(it.f) }; };
export const total = items => ({ kcal: Math.round(sum(items, x => x.kcal)), prot: Math.round(sum(items, x => x.p)), carb: Math.round(sum(items, x => x.c)), fat: Math.round(sum(items, x => x.f)) });
/** Una señal cuenta si pesa algo en el plato: una cucharada de aceite no convierte una comida en otra cosa. */
export const tagsOf = items => { const K = sum(items, x => x.kcal) || 1; return Object.keys(MTAG).filter(t => items.some(x => x.tags?.includes(t) && (['ultra', 'azucar'].includes(t) ? x.kcal / K > .12 : t === 'proteina' ? x.p >= 8 : true))); };

/* ---------- Calidad: regla fija, sin caja negra ---------- */
export const QL = ['', 'De capricho', 'Básica', 'Equilibrada', 'Completa', 'Muy completa'];
export function quality(tags, type) {
  if (!tags?.length) return null; const h = t => tags.includes(t), good = ['verdura', 'proteina', 'integral', 'grasa'].filter(h), bad = ['ultra', 'azucar', 'alcohol'].filter(h);
  const s = (type === 'snack' ? 3 : 2) + (h('verdura') ? 1 : 0) + (h('proteina') ? 1 : 0) + (h('integral') ? 1 : 0) + (h('grasa') ? .5 : 0) - (h('ultra') ? 1.5 : 0) - (h('azucar') ? 1 : 0) - (h('alcohol') ? 1 : 0);
  const q = Math.max(1, Math.min(5, Math.floor(s))), miss = type === 'snack' ? [] : ['verdura', 'proteina', 'integral'].filter(t => !h(t));
  return { q, label: QL[q], good, bad, miss };
}
export const typeAt = min => min < 690 ? 'desayuno' : min < 1005 && min >= 750 ? 'comida' : min >= 1200 ? 'cena' : 'snack';

/* ---------- Resúmenes: solo con lo registrado ---------- */
export function day(meals, d) {
  const M = meals.filter(m => m.date === d).sort((a, b) => (a.time || '') < (b.time || '') ? -1 : 1), k = M.filter(m => m.kcal != null), Q = M.map(m => quality(m.tags, m.type)).filter(Boolean);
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
/** Gasto en reposo (Mifflin-St Jeor), o null si falta algún dato. */
export const resting = ({ sex, kg, cm, age }) => [kg, cm, age].every(v => v > 0) && ['h', 'm'].includes(sex) ? 10 * kg + 6.25 * cm - 5 * age + (sex === 'h' ? 5 : -161) : null;
/** Orientación energética. Nunca propone menos que el gasto en reposo ni un recorte mayor del 10 %. */
export function guide({ sex, kg, cm, age, act, aim }) {
  const rest = resting({ sex, kg, cm, age }); if (!rest) return null;
  const keep = rest * ({ baja: 1.375, media: 1.55, alta: 1.725 }[act] || 1.55), r = v => Math.round(v / 50) * 50;
  return { rest: r(rest), keep: r(keep), kcal: r(Math.max(rest, keep * ({ definir: .9, ganar: 1.08 }[aim] || 1))), prot: Math.round(kg * 1.8 / 5) * 5 };
}
export { readNum };
