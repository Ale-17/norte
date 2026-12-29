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
palomitas|400|10|60|13|40|
conejo guisado,conejo,conejo al horno|206|30.4|0|8.4|200|p
chuletas de cordero,chuletilla de cordero,chuletillas|332|21.5|0.4|27.1|150|p
cordero asado,pierna de cordero,paletilla de cordero|225|26.4|0|12.5|150|p
costillas de cerdo,costillar,costilla asada|361|20.9|0|30.9|200|p
alitas de pollo,alitas fritas,alita|321|26.1|2.4|22.2|150|p
higado de pollo,higaditos,higaditos de pollo|172|25.8|1.1|6.4|120|p
morcilla,morcillas,morcilla frita|379|14.6|1.3|34.5|60|x
salami,salame,salamis|407|22.6|1.6|33.7|30|x
mortadela,mortadelas,chopped de mortadela|311|16.4|3.1|25.4|30|x
pato asado,magret sin piel,carne de pato|201|23.5|0|11.2|150|p
trucha,truchas,trucha a la plancha|168|23.8|0|7.4|150|p
lenguado,gallo a la plancha,lenguados|86|15.2|0|2.4|150|p
pez espada,emperador,pez espada a la plancha|172|23.5|0|7.9|150|p
anchoas en aceite,anchoa,anchoas|210|28.9|0|9.7|20|p
almejas,almeja,berberechos|148|25.6|5.1|2|100|p
palitos de cangrejo,surimi,palito de surimi|95|7.6|15|0.5|80|x
salmon ahumado,salmon marinado ahumado,lonchas de salmon ahumado|117|18.3|0|4.3|50|p
queso de cabra,rulo de cabra,queso de rulo|264|18.5|0|21.1|30|
queso gouda,gouda,queso edam|356|24.9|2.2|27.4|30|p
queso parmesano,parmesano,grana padano|392|35.8|3.2|25|15|p
queso de untar,queso crema,queso philadelphia|350|6.2|5.5|34.4|30|x
nata para montar,nata,nata liquida para montar|340|2.8|2.8|36.1|30|
remolacha,remolachas,remolacha cocida|44|1.7|10|0.2|80|v
puerros,puerro,puerros cocidos|31|0.8|7.6|0.2|120|v
calabaza,calabaza asada,calabaza cocida|20|0.7|4.9|0.1|150|v
cebolla,cebollas,cebolla cruda|40|1.1|9.3|0.1|80|v
alcachofas,alcachofa,alcachofas cocidas|53|2.9|12|0.3|150|v
habas,habas tiernas,haba|62|4.8|10.1|0.5|150|vi
edamame,edamames,soja verde|141|12.4|11.1|6.4|100|vpi
cerezas,cereza,picotas|63|1.1|16|0.2|150|v
melocoton,melocotones,paraguaya|39|0.9|9.5|0.3|150|v
ciruelas,ciruela,ciruelas frescas|46|0.7|11.4|0.3|130|v
higos,higo,brevas|74|0.8|19.2|0.3|100|v
ciruelas pasas,ciruela pasa,ciruela seca|240|2.2|63.9|0.4|30|v
pistachos,pistacho,pistachos tostados|569|21.1|27.6|45.8|30|g
pipas de girasol,pipas,pipas peladas|619|17.2|20.6|56.8|30|g
pan de centeno,pan centeno,rebanada de centeno|259|8.5|48.3|3.3|40|i
pan de pita,pita,panes de pita|275|9.1|55.7|1.2|60|
picos de pan,colines,palitos de pan|412|12|68.4|9.5|25|
gofre,gofres,waffle|291|7.9|32.9|14.1|75|
crema de cacao y avellanas,nocilla,nutella|539|5.4|62.4|29.7|20|xs
leche condensada,leche condensada azucarada,chorro de condensada|321|7.9|54.4|8.7|30|s
bebida de almendras,leche de almendras,bebida de almendra|15|0.4|1.3|1|250|
salsa pesto,pesto,salsa de pesto|426|5|6.1|42.4|30|x
tonica,tonicas,agua tonica|34|0|8.8|0|200|s
nachos con queso,nachos,plato de nachos|343|4.3|34.9|21.5|150|x
varitas de merluza,palitos de pescado,varitas de pescado|277|11|21.7|16.2|100|x
pure de patata,pure de patatas,pure casero de patata|113|1.9|16.8|4.2|250|
albondigas en salsa,albondiga,albondigas con tomate|215|11.4|6.8|15.7|250|p
patatas bravas,bravas,racion de bravas|164|1.8|19.5|9.3|200|
arroz a la cubana,arroz cubana,arroz con tomate y huevo|128|3.5|18.2|4.6|400|
arroz tres delicias,arroz 3 delicias,arroz frito|154|5.7|19.4|5.7|300|
ensalada de pasta,ensalada de macarrones,pasta fria con atun|127|5.6|14.9|5.2|300|
sopa de fideos,sopa de pollo,sopa de ave con fideos|29|2.7|3.4|0.5|300|
crema de calabaza,pure de calabaza,sopa de calabaza|50|0.9|7.1|2.4|300|v
pan con tomate,pa amb tomaquet,tostada con tomate y aceite|211|6.1|29.2|8|150|
tosta de aguacate,pan con aguacate,aguacate con pan|237|5.8|27.5|12.4|135|vg
batido de platano,batido de platano con leche,licuado de platano|70|2.5|10.6|2.3|370|v
patatas a lo pobre,patatas panaderas,patata al horno con cebolla|152|1.7|18.7|8.2|200|
tinto de verano,vino con gaseosa,tintos de verano|63|0.1|6.5|0|300|as
calimocho,kalimotxo,vino con cola|64|0.1|6.5|0.1|300|as
cafe bombon,cafe con leche condensada|107|2.6|18|2.9|90|s`.split('\n').map(l => { const [n, k, p, c, f, g, t] = l.split('|'); return { n: n.split(','), kcal: +k, p: +p, c: +c, f: +f, g: +g, t: [...(t || '')].map(x => TG[x]) }; });
const INDEX = F.flatMap(x => x.n.map(n => [n, x])).sort((a, b) => b[0].length - a[0].length);
const RE = new Map(INDEX.map(([n]) => [n, new RegExp(`(^|[^a-z0-9])${n}(?![a-z0-9])`)]));
const W = { un: 1, una: 1, uno: 1, medio: .5, media: .5, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
const UNIT = [[/^(kg|kilos?)\b/, 1000], [/^(g|gr|grs|gramos?|ml)\b/, 1], [/^(cucharaditas?)\b/, 5], [/^(cucharadas?)\b/, 12], [/^(cl)\b/, 10], [/^(vasos?|tazas?)\b/, 200], [/^(litros?|l)\b/, 1000], [/^(lonchas?|rodajas?)\b/, 20], [/^(rebanadas?)\b/, 30], [/^(punados?)\b/, 30]];
const GLUE = INDEX.map(x => x[0]).filter(n => / (con|y) /.test(n));

// El buscador trabaja sin tildes; al mostrar se recuperan.
const ACC = Object.fromEntries('plátano plátanos brócoli jamón ibérico salmón atún salchichón calabacín espárragos champiñones piña dátil dátiles arándanos maíz sandía melón té café azúcar proteína proteínas turrón polvorón bollería caña cañas lasaña ñoquis cuscús sándwich kéfir española infusión puré energética judías menta búlgara hígado melocotón melocotones albóndiga albóndigas tónica tónicas bombón'.split(' ').map(w => [plain(w), w]));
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

/** Calidad del día: la media de sus comidas, con lo que ha tenido y lo que falta. */
export function dayQuality(list) {
  const Q = list.map(m => quality(m.tags, m.type)).filter(Boolean); if (!Q.length) return null; const all = new Set(list.flatMap(m => m.tags || [])), q = Math.max(1, Math.min(5, Math.round(sum(Q, x => x.q) / Q.length)));
  return { q, label: QL[q], good: ['verdura', 'proteina', 'integral', 'grasa'].filter(t => all.has(t)), bad: ['ultra', 'azucar', 'alcohol'].filter(t => all.has(t)), miss: ['verdura', 'proteina', 'integral'].filter(t => !all.has(t)) };
}

/* ---------- Un mensaje con todo el día ---------- */
const WHEN = [['snack', 'media manana|media tarde|merend[a-z]*|meriend[a-z]*|snack|picote[a-z]*|entre horas|de postre tarde'], ['desayuno', 'desayun[a-z]*'], ['cena', 'cen(?:a|e|o|ado|ar|amos|aba)|por la noche'], ['comida', 'almorz[a-z]*|almuerz[a-z]*|(?:a |al )?mediodia|para comer|comido|comi|comida|comimos']].map(([k, r]) => [k, new RegExp(`(^|[^a-z0-9])(?:(?:para|de|a|al|en|por|la|el|he|lo de)\\s+)*(?:${r})(?![a-z0-9])\\s*:?`)]);
const markOf = s => WHEN.map(([k, r]) => { const m = r.exec(s); return m && { k, i: m.index + m[1].length, n: m[0].length - m[1].length }; }).filter(Boolean).sort((a, b) => a.i - b.i)[0];
/** Cuántas comidas distintas menciona un texto. */
export const moments = text => { const s = plain(text); return WHEN.filter(([, r]) => r.test(s)).length; };
/** Reparto sin IA: el momento puede ir delante («cena: tortilla») o detrás («lentejas a mediodía»). */
export function splitDay(text, first = 'desayuno') {
  const out = new Map(); let cur = first; const add = (k, s) => { s = s.replace(/^[\s:,]*(?:(?:y|luego|despues|mas tarde|tambien|he tomado|tome)\s+)*/, '').replace(/[\s:,]+$/, ''); if (s) out.set(k, [...(out.get(k) || []), s]); };
  for (const sentence of plain(text).replace(/(\d)[.,](\d)/g, '$1·$2').split(/[.\n;]+/)) for (let c of sentence.split(/,|\sy (?=(?:para|de|a|por|en|la|he|luego)\s)/)) {
    const m = markOf(c); c = c.replace(/·/g, '.'); if (!m) { add(cur, c); continue; } const before = c.slice(0, m.i).replace(/^(?:\s|y |luego |despues )+/, ''), after = c.slice(m.i + m.n); if (before.trim()) { add(m.k, before + ' ' + after); } else { cur = m.k; add(cur, after); }
  }
  return Object.keys(MTYPE).filter(k => out.has(k)).map(k => { const t = out.get(k).join(', '), e = estimate(t); return { type: k, title: cap1(accent(t)), items: e.items, unknown: e.unknown, tags: tagsOf(e.items) }; });
}
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
/** Comprueba lo que devuelve la IA antes de enseñarlo: cifras posibles, etiquetas conocidas y calorías que cuadren con los macros. */
export function readDay(o) {
  const n = (v, max) => { const x = readNum(v); return x != null && x >= 0 && x <= max ? x : null; };
  return (Array.isArray(o?.comidas) ? o.comidas : []).slice(0, 10).map(m => {
    const tags = (Array.isArray(m?.tags) ? m.tags : []).filter((t, i, a) => Object.hasOwn(MTAG, String(t)) && a.indexOf(t) === i), items = (Array.isArray(m?.items) ? m.items : []).slice(0, 25).flatMap(i => {
      const name = String(i?.n || '').trim().slice(0, 60), g = n(i?.g, 3000), p = n(i?.p, 400), c = n(i?.c, 800), f = n(i?.f, 500); let kcal = n(i?.kcal, 5000); if (!name || !(g > 0) || kcal == null || p == null || c == null || f == null) return [];
      const mk = 4 * p + 4 * c + 9 * f; if (!tags.includes('alcohol') && mk > 0 && Math.abs(kcal - mk) > Math.max(40, mk * .35)) kcal = Math.round(mk); return kcal / g > 9.3 || p + c + f > g * 1.05 ? [] : [{ n: name, g: Math.round(g), kcal: Math.round(kcal), p, c, f, guess: i.dicho !== true }];
    });
    return { type: Object.hasOwn(MTYPE, String(m?.momento)) ? m.momento : 'snack', title: String(m?.titulo || items.map(i => i.n).join(', ')).trim().slice(0, 200), items, unknown: [], tags };
  }).filter(m => m.items.length);
}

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
  desayuno: ['Yogur griego, 60 g de avena y un plátano', '3 huevos, tostada integral y aguacate', 'Tostada integral, pavo y una naranja', 'Skyr, frutos rojos y 30 g de nueces', 'Batido de proteínas, plátano y 50 g de avena', 'Pan con tomate, jamón serrano y un kiwi'],
  comida: ['200 g de pechuga de pollo, arroz y brócoli', 'Lentejas, ensalada y un huevo duro', 'Salmón, patata cocida y ensalada', 'Pasta, atún y tomate', 'Ternera, quinoa y verduras', 'Garbanzos, espinacas y 2 huevos'],
  cena: ['Merluza, patata cocida y ensalada', 'Tortilla francesa, ensalada y pan integral', '180 g de pavo, boniato y verduras', 'Salmón, espárragos y arroz', 'Tofu, arroz integral y verduras', '200 g de pechuga de pollo y crema de verduras'],
  snack: ['Skyr y un plátano', 'Batido de proteínas', 'Yogur griego y 30 g de nueces', 'Queso fresco batido y frutos rojos', '30 g de almendras y una manzana', 'Tostada integral y pavo']
};
/** Las ideas que mejor cubren lo que queda del día. `left` = {kcal, prot}. */
export function ideas(type, left, aim, skip = [], n = 3) {
  if (!(left?.kcal >= 150)) return []; const share = { desayuno: .25, comida: .45, snack: .3, cena: .85 }[type] || .4, wk = Math.max(150, Math.min(900, left.kcal * share)), wp = Math.max(0, Math.min(55, (left.prot || 0) * share)), no = new Set(skip.map(plain));
  return (MENU[type] || []).filter(t => !no.has(plain(t))).map(t => { const e = estimate(t).items, T = total(e), tags = tagsOf(e); return { text: t, type, ...T, s: Math.abs(T.kcal - wk) / wk + (wp ? Math.max(0, wp - T.prot) / wp : 0) - (aim === 'rendir' ? T.carb / 400 : aim === 'definir' && tags.includes('verdura') ? .15 : 0) }; }).filter(x => x.kcal <= left.kcal * 1.15).sort((a, b) => a.s - b.s).slice(0, n);
}
export { readNum };
