// Comidas: estimación local, calidad y resúmenes. Funciones puras y sin conexión.
// Valores medios aproximados por 100 g de alimento listo para comer. Todo lo que sale de aquí es una ESTIMACIÓN.
import { plain, sum, addDays, readNum } from './util.js';

/** Señales de calidad. Las positivas y negativas son visibles y editables por el usuario. */
export const MTAG = { verdura: 'Verdura o fruta', proteina: 'Proteína', integral: 'Integral o legumbre', grasa: 'Grasa saludable', ultra: 'Ultraprocesado', azucar: 'Azúcar añadido', alcohol: 'Alcohol' };
export const MTYPE = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', snack: 'Entre horas' };
const TG = { v: 'verdura', p: 'proteina', i: 'integral', g: 'grasa', x: 'ultra', s: 'azucar', a: 'alcohol' };
// nombres | kcal | proteína | hidratos | grasa | gramos de una ración o unidad | señales
const F = `clara de cerveza,cerveza con limon,cerveza con gaseosa,radler|35|0.2|5.5|0|330|as
chicle,chicles|200|0|80|0|2|
sacarina,edulcorante,stevia,eritritol|0|0|0|0|1|
pastel de carne|215|14|10|13|250|p
pastel de pescado,pudin de pescado,pastel de cabracho|165|11|6|11|120|p
tarta de manzana|240|2.5|34|10.5|120|s
tarta de chocolate|390|5|46|20.5|110|s
tarta de zanahoria|400|4.5|47|21.5|110|s
tartar de atun|150|22|2|6|150|p
tartar de salmon|185|18|2|11.5|150|p
steak tartar|160|20|1.5|8.2|180|p
carpaccio,carpaccio de ternera|150|21|1|7|100|p
atun encebollado,bonito encebollado|150|18|5|6.5|230|p
varitas de merluza,varitas de pescado,palitos de pescado,palitos de merluza|220|12|20|10|110|px
pollo al ajillo,pollo al chilindron,pollo en pepitoria,pollo guisado,pollo en salsa|165|19|3.5|8.3|280|p
pollo agridulce,cerdo agridulce|190|13|20|6.5|280|ps
pollo al limon|205|15|16|9|250|p
macarrones a la bolonesa,macarrones bolonesa,pasta bolonesa,pasta a la bolonesa,macarrones con carne,macarrones con tomate y carne|150|8|18|5|320|p
macarrones con chorizo|185|7|22|7.7|300|x
macarrones con queso,mac and cheese|190|8|21|8|300|
macarrones gratinados|175|8|19|7.5|320|
pasta al pesto,espaguetis al pesto,macarrones al pesto|230|7|27|10.5|280|
pasta carbonara,macarrones carbonara,pasta a la carbonara|205|8|22|9.5|300|p
arroz con pollo|155|9|19|4.8|350|p
arroz con verduras|125|3|21|3.2|300|v
arroz con costillas,arroz al horno|190|8|22|7.8|350|p
arroz negro,arroz a banda,arroz caldoso,arroz meloso,arroz del senyoret|155|7|22|4.3|320|p
arroz frito,arroz chino|165|5|25|5|280|
sopa castellana,sopa de ajo|75|3.5|8|3.2|300|
sopa de pescado,sopa de marisco|50|5.5|3.5|1.6|300|p
gachas manchegas|170|5|17|9|250|
coliflor gratinada,brocoli gratinado,verduras gratinadas|110|5|6|7.4|250|v
ensalada caprese,caprese|160|9|3|12.5|250|pv
ensalada de garbanzos,ensalada de lentejas,ensalada de legumbres|130|5.5|15|5|280|vi
ensalada de atun|85|8|4|4|280|vp
ensalada de pollo|110|10|5|5.5|300|vp
ensalada de queso de cabra|160|7|8|11|280|v
patatas alioli,patatas ali oli,patatas con alioli|210|2|15|15.8|200|
patatas deluxe,patatas gajo,gajos de patata,patatas en gajos|240|3.3|31|11|150|x
patatas fritas congeladas,patatas congeladas|230|3.3|31|10|130|x
pulpo a la gallega,pulpo a feira|155|19|3|7.4|180|p
berberechos,berberechos al natural|55|10|2|0.7|60|p
almejas al natural|60|11|2|0.8|60|p
navajas|85|15|3.5|1.2|100|p
mejillones en escabeche,lata de mejillones|170|14|4.5|10.5|70|p
calamares en su tinta,chipirones en su tinta|130|12|5|7|200|p
puntillitas,chopitos|235|13|15|13.5|150|p
pescaito frito,fritura de pescado,adobo,cazon en adobo|220|17|10|12.5|200|p
marmitako|95|8|8|3.5|350|p
gazpachuelo|85|6|6|4|300|p
bacalao al pil pil|200|18|0.5|14|220|p
bacalao a la vizcaina,bacalao con tomate|120|15|5|4.5|250|p
esqueixada|110|12|4|5|200|pv
merluza en salsa verde,merluza a la vasca|105|15|3|3.7|250|p
brandada de bacalao,brandada|230|13|7|16.7|80|p
huevas|140|22|2|5|80|p
sashimi|140|22|0|5.5|150|p
maki,makis,uramaki,uramakis|160|6|27|3|200|p
nigiri,nigiris|150|8|24|2.3|180|p
tempura,tempura de verduras|210|4|20|12.5|150|
tempura de langostinos|225|12|17|12|150|p
rabo de toro,rabo de ternera|220|22|4|13|300|p
carrilleras,carrillada,carrillera|175|20|4|8.5|280|p
ossobuco|165|19|4|8|300|p
ragut,ragut de ternera|130|12|6|6.5|320|p
lechazo,cochinillo,cabrito|260|24|0|18|220|p
chanfaina|180|12|12|9|250|p
farinato|430|8|28|32|60|x
hornazo|340|14|28|19|120|p
lacon|185|24|1|9.4|100|p
codillo,codillo asado|230|24|0.5|14.6|280|p
roast beef,rosbif|140|24|1|4.5|100|p
escalope,milanesa,milanesa de pollo,milanesa de ternera,cachopo de pollo|250|20|14|12.7|180|p
cachopo|255|19|11|15|350|p
pepito de ternera,pepito|240|15|25|8.9|220|p
musaka,moussaka|150|8|9|9|300|p
chili con carne|125|9|10|5.4|320|pi
shawarma|215|13|18|10|330|p
calzone|255|11|31|9.7|300|
mcnuggets,chicken mcnuggets|260|15|17|14.7|100|px
menu del dia|150|8|15|6.4|700|
focaccia|290|7|42|10|80|
naan|300|9|50|7|90|
pan pita,pan de pita|265|9|54|1.4|60|
biscote,biscotes|390|11|72|6|9|
colines,picos,picos de pan,regana,reganas|400|11|72|7.5|20|
tostada francesa|230|8|28|9.5|100|s
quiche,quiche lorraine|280|9|19|18.7|140|
oreo,oreos|475|5|68|20|11|sx
galletas principe,galletas de chocolate,galletas rellenas|480|6|66|21|15|sx
digestive,galletas digestive|470|7|64|20.5|15|s
galletas de avena|450|7|62|19|15|s
cookie,cookies|480|5.5|63|23|50|sx
coulant,volcan de chocolate|390|6|42|22|100|s
torrija,torrijas|250|6|32|10.8|120|s
panettone|360|7|52|13.8|90|s
pestinos,bunuelos,rosquillas|420|6|50|22|30|s
corn flakes,copos de maiz|375|7.5|84|0.9|40|s
special k|375|10|78|1.8|40|s
overnight oats,avena nocturna|125|5|18|3.6|250|i
cuajada|95|5|7|5.2|125|
brie,camembert|320|19|0.5|27|40|p
emmental,queso suizo,queso gruyere,gruyere|385|28|0.5|30|30|p
babybel|300|22|0.5|23.5|20|p
quesito,quesitos,queso en porciones|230|10|6|18.4|16|p
provolone,queso provolone|350|26|2|26.5|100|p
queso light,queso bajo en grasa|240|29|2|13|40|p
vinagre,vinagre de modena|60|0.3|14|0|10|
vinagreta|350|0.5|6|36|15|
caqui,caquis|70|0.7|17|0.2|180|v
chirimoya|85|1.6|19|0.7|200|v
nispero,nisperos|45|0.5|11|0.2|100|v
papaya|42|0.5|10|0.3|200|v
tabule|130|3.5|16|5.8|200|vi
heura|170|21|4|7.8|120|pi
soja texturizada|345|50|30|2|30|pi
crema de arroz|365|7|80|1|50|
caseina|370|80|5|3|30|p
pancakes de avena,tortitas de avena y platano,pancakes|200|9|26|6.7|150|
kinder bueno|570|8.5|49.5|37|43|sx
huesito,huesitos,kit kat blanco|520|6.5|61|28|20|sx
kinder,kinder chocolate,chocolate kinder|565|8.7|53.5|35|25|sx
ferrero rocher,ferrero|600|8|44|43|12.5|sx
conguitos|540|13|46|34|30|sx
lacasitos,m&ms,m y ms|490|5.5|70|21|25|sx
magnum,bombon helado,helado de palo|315|4|30|20|80|sx
cornete,cono de helado,helado de cucurucho|300|4|36|15.5|75|sx
polo,polo de hielo,flash|80|0|20|0|80|s
mousse de chocolate|225|4.5|25|12|100|s
kikos,maiz frito|440|8|68|15|30|x
encurtidos,banderilla,banderillas,gilda,gildas|70|2|3|5.5|30|
frappuccino|75|1.5|13|2|350|s
mojito,caipirinha,daiquiri|85|0|10|0|250|as
pina colada|175|0.5|23|2|250|as
aperol spritz,spritz|75|0|9|0|250|as
sidra|45|0|3|0|200|a
carajillo|60|0.1|2|0|60|a
baileys,crema de orujo|320|3|25|13|50|as
tequila,orujo,brandy,conac,pacharan|230|0|3|0|40|a
ron cola,ron con cola,vodka con limon,whisky cola,whisky con cola|85|0|7|0|250|as
granizado,granizado de limon|65|0|16|0|250|s
leche merengada|95|3|15|2.6|250|s
yogur liquido,danone,danone de fresa|85|3|13.5|2.1|125|s
petit suisse|120|6|12|5.2|55|s
yogur griego azucarado,yogur griego con azucar|135|4|14|7|125|s
yogur desnatado|45|4.5|6|0.1|125|
leche con cacao,leche con cola cao,cola cao con leche|80|3.3|12|2.2|230|s
croqueta de jamon y queso|235|8|21|13.3|35|x
huevos rellenos|200|10|3|16.4|140|p
tortilla de atun|175|17|1|11.5|150|p
tortilla de claras|65|11|1|1.9|150|p
huevos benedictinos|230|11|12|15.3|220|p
patatas revolconas,patatas meneas,patatas machaconas|150|3|16|8.2|250|
patatas a la riojana,patatas guisadas,patatas con costillas,patatas con carne|115|5|12|5.2|350|p
judias verdes con jamon|65|4.5|5|3|250|v
espinacas a la crema|95|3|5|7|200|v
wok de pollo con verduras,pollo con verduras|115|13|6|4.3|350|pv
ternera con verduras,ternera con brocoli|120|12|6|5.3|350|pv
pollo teriyaki|165|19|9|5.7|230|p
pollo korma,butter chicken,pollo tikka masala,tikka masala|150|12|6|8.6|300|p
bibimbap|140|7|19|4|400|p
donburi|155|8|21|4.3|400|p
udon,soba,yakisoba con pollo|130|6|20|2.9|350|
pizza de jamon y queso,pizza prosciutto|255|12|30|9.7|350|p
pizza barbacoa,pizza carbonara,pizza cuatro quesos,pizza 4 quesos,pizza pepperoni,pizza de pepperoni|280|12|31|12|350|x
pechuga de pollo,filete de pollo,pechuga,pollo,pechugas,brocheta de pollo|165|31|0|3.6|150|p
pollo asado|200|27|0|10|180|p
mediopollo|215|26|0|12|350|p
cuartopollo|215|26|0|12|180|p
pechuga de pavo,pavo|135|29|0|1.700|150|p
fiambre de pavo,jamon york,jamon cocido|105|17|2|3|60|px
ternera,filete,carne de ternera,carne,entrecot,solomillo|205|27|0|10|150|p
chuleton,chuletillon|250|25|0|17|300|p
solomillo de cerdo|150|26|0|5|160|p
carne picada|230|24|0|15|150|p
cerdo,lomo de cerdo,lomo,lomo adobado,pincho moruno,brocheta|195|27|0|9|150|p
cinta de lomo,lomo embuchado|230|38|1|8|40|p
jamon serrano,jamon iberico,jamon|240|31|0|13|40|p
chorizo,salchichon,embutido|440|24|2|38|40|px
salchicha,salchichas,frankfurt|275|12|3|24|50|px
bacon,panceta|500|34|1|40|30|x
hamburguesa|250|15|18|13|220|px
hamburguesa con queso,cheeseburger,hamburguesa completa,hamburguesa con bacon|262|15|17|15|250|px
hamburguesa vegetal,hamburguesa vegana|200|11|20|8|200|
big mac|237|12|19|12.500|215|px
whopper|233|10.400|18|13|270|px
mcpollo,hamburguesa de pollo crujiente|240|11.500|22|12|200|px
menu de mcdonalds,menu de burger king,menu de hamburguesa,menu mcdonalds,menu burger|170|6.500|20|7|650|px
salmon|205|22|0|13|150|pg
atun en lata,lata de atun,atun,atun al natural|115|25|0|1.500|60|p
atun en aceite,lata de atun en aceite|190|27|0|9|60|p
atun a la plancha,atun fresco,atun rojo,lomo de atun,tataki de atun,filete de atun|150|29|0|3.500|150|p
merluza,pescado blanco,bacalao,lubina,dorada,pescado|105|21|0|2|160|p
sardinas,caballa,boquerones|210|23|0|13|90|pg
gambas,langostinos,marisco|105|22|1|1.300|120|p
mejillones|150|21|6|4|100|p
sepia,calamares,pulpo,chipirones|130|22|4|2.500|150|p
calamares a la romana,calamares fritos,rabas,chipirones fritos|225|12|17|12|150|p
huevos,huevo,huevo duro,huevo cocido,huevo poche|150|12.500|1|11|60|p
huevos fritos,huevo frito,huevo a la plancha|195|13.500|1|15|60|p
huevos revueltos|165|11.500|1.500|12.500|130|p
claras,clara de huevo,claras de huevo|50|11|1|0|100|p
tortilla de patatas,tortilla espanola|185|7|15|11|180|p
tortilla francesa,tortilla|175|11.500|1|14|130|p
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
patatas fritas de bolsa,patatas de bolsa,chips,bolsa de patatas,patatas chips,patatas de paquete|535|6.500|50|34|40|x
patata cocida,patata asada,patatas asadas,patata,patatas|90|2|20|0.200|200|
boniato,batata|88|1.600|20|0.100|200|i
pan integral|245|9|42|3|50|i
pan de molde|260|8|48|4|30|
tostada integral,tostadas integrales|245|9|42|3|45|i
tostada,tostadas|265|9|51|3|45|
pan,rebanada de pan|265|9|53|2|50|
barra de pan,baguette|265|9|53|2|250|
pan de ajo|340|8|42|15|60|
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
gazpacho|55|0.900|4.500|3.700|250|v
salmorejo,porra antequerana|110|2.200|9|7.500|250|v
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
miel,mermelada,sirope,sirope de agave,dulce de leche|300|0.400|75|0|15|s
azucar|400|0|100|0|7|s
proteina en polvo,batido de proteinas,batido de proteina,proteina whey,whey,proteina,scoop de proteina,scoop,cazo de proteina|385|78|7|6|30|p
barrita de proteinas,barrita proteica,barrita|370|30|35|12|55|px
cafe con leche|40|2.500|4|1.500|180|
cafe solo,cafe americano,cafe,te,infusion,descafeinado,americano,espresso,manzanilla,cafe con hielo|2|0.200|0|0|150|
capuchino,latte|50|3|4.500|2|200|
cola cao,colacao,cola cao con leche,colacao con leche,leche con cola cao,leche con colacao,leche con cacao,vaso de cacao,nesquik|78|3|12|1.900|230|s
cacao en polvo,cacao puro,cacao|350|20|20|15|8|
chocolate a la taza,chocolate caliente|110|3.500|16|3.700|180|s
churros con chocolate,porras con chocolate|215|4.200|26|10.500|250|sx
zumo de naranja,zumo|45|0.700|10|0.200|200|
coca cola zero,coca zero,refresco zero,coca cola light,agua,agua con gas,hielo,chicle,sacarina,edulcorante|0|0|0|0|330|
coca cola,refresco,fanta,sprite,pepsi|42|0|10.500|0|330|sx
nestea,te frio,aquarius,isotonica,bebida isotonica,gatorade,powerade|24|0|6|0|330|s
bebida energetica,monster,red bull|46|0|11|0|250|sx
cana,canas,cerveza,cervezas,tercio,doble de cerveza|43|0.500|3.500|0|250|a
vino,copa de vino,copas de vino|83|0.100|2.500|0|150|a
copa,copas,gin tonic,cubata|90|0|6|0|250|as
pizza|265|11|32|10|300|x
kebab,durum|215|13|18|10|350|px
nuggets,fingers de pollo,tiras de pollo,alitas rebozadas|270|15|16|16|120|px
croquetas,croqueta|225|7|19|13|35|x
empanada,empanadilla|290|8|30|15|120|
sushi|150|6|28|1.500|220|p
ramen|75|5|9|2.500|500|p
poke,poke bowl|140|9|18|4|380|pv
curry de pollo,pollo al curry|140|14|6|7|300|p
bizcocho|370|6|50|16|60|sx
croissant,napolitana,bolleria,bollo,caracola|410|7|46|21|65|sx
donut|420|5|50|22|55|sx
galletas,galleta|470|6|68|19|10|sx
magdalena,magdalenas|400|6|50|19|35|sx
tarta de queso,tarta,pastel|320|5|32|19|110|s
flan,natillas|130|4|20|3.500|125|s
helado|210|3.500|24|11|100|sx
chocolate negro|570|8|40|42|20|g
chocolate con leche,chocolate|535|7|58|30|25|sx
churros,porras|380|5|42|21|30|x
turron,polvorones,polvoron|480|9|50|27|30|s
palomitas|400|10|60|13|40|
conejo guisado,conejo,conejo al horno|206|30.4|0|8.4|200|p
chuletas de cordero,chuletilla de cordero,chuletillas|332|21.5|0.4|27.1|150|p
cordero asado,pierna de cordero,paletilla de cordero|225|26.4|0|12.5|150|p
costillas de cerdo,costillas,costilla,costillar,costilla asada|361|20.9|0|30.9|200|p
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
cafe bombon,cafe con leche condensada|107|2.6|18|2.9|90|s
gominola,golosina,chuche,osito de gominola,regaliz,nube|335|6|77|0.2|5|sx
caramelo|390|0|97|0.2|5|sx
bombon|530|6|55|31|12|sx
barrita de avena,barrita de cereales,barrita energetica,barrita de muesli|420|8|62|15|40|sx
barrita de avena proteica,barrita proteica de avena,barrita de avena y proteinas|385|25|42|12|50|px
empanada de cochinita,empanada de cochinita pibil,empanada de carnitas|260|12|25|12.500|90|p
empanada de carne,empanada argentina,empanada criolla|280|11|27|14|100|p
empanada de atun,empanada gallega|270|10|28|13|130|p
empanada de pollo|265|12|27|12|100|p
empanada de queso,empanada de jamon y queso|310|12|27|17|100|
cochinita pibil,cochinita,carnitas,pulled pork|215|20|4|13|150|p
taco,tacos de carne|210|11|20|10|90|p
quesadilla|300|13|27|16|110|p
enchilada|170|9|16|8|180|p
guacamole|155|2|8|14|60|vg
arepa|220|5|38|5|120|
tequeno|330|10|33|18|35|x
nem,rollito de primavera,rollito|230|6|26|11|60|x
gyoza,dumpling,empanadilla china|200|8|24|8|22|p
tallarines fritos,pad thai,yakisoba,chow mein|165|7|21|6|350|
falafel|330|13|32|18|20|i
merienda proteica,natillas proteicas,pudin proteico,flan proteico,mousse proteica|80|10|7|1.500|180|p
batido proteico,batido de proteina listo|60|10|5|0.800|330|p
cacahuete tostado,almendras tostadas,semillas,semillas de chia,semillas de lino,chia,lino|580|20|20|48|25|g
nuez|655|15|14|65|5|g
almendra|600|21|10|52|1.300|g
anacardo|570|18|30|45|1.600|g
avellana|640|15|10|62|1.200|g
cacahuete|600|26|14|50|1|g
uva|68|0.700|16|0.200|5|v
fresa|35|0.700|7|0.400|15|v
aceituna|150|1|2|15|4|g
gamba,langostino|105|22|1|1.300|12|p
mejillon|150|21|6|4|8|p
boqueron|140|20|0|6.500|15|p
boquerones en vinagre|130|18|1|6|60|p
fritura de pescado,pescaito frito,pescadito frito|230|17|12|13|180|p
sardina|205|24|0|12|45|p
champinon|28|3|3|0.400|18|v
esparrago|25|2.500|3|0.300|18|v
tomate cherry,tomates cherry|20|1|3.500|0.200|15|v
nugget|270|15|16|16|18|px
pate,foie|320|13|4|28|30|x
sobrasada|590|13|3|58|20|x
fuet,longaniza|440|28|2|36|40|px
cecina|250|39|0|10|40|p
secreto iberico,secreto,presa iberica,presa,pluma iberica|270|18|0|22|180|p
muslo de pollo,contramuslo de pollo,contramuslo,muslo|210|25|0|12|120|p
rape,rodaballo|85|18|0|1|160|p
langosta,bogavante,cangrejo|95|19.500|0.500|1.500|150|p
ensalada mixta,ensalada completa|70|4|5|4|280|v
ensalada griega|110|4|5|8.500|250|v
burrata|265|15|2|22|125|p
huevos rotos|190|7|16|11|280|p
revuelto de setas,revuelto|150|10|3|11|180|pv
migas|280|7|33|13|200|
callos|130|13|3|7|250|p
estofado de ternera,estofado,guiso de carne,guiso,carne guisada,carne estofada,carne en salsa|125|11|7|6|320|p
fideua|165|8|21|5.500|320|p
risotto|160|4|22|6|300|
espaguetis carbonara,pasta carbonara,carbonara|205|8|24|8.500|300|p
espaguetis bolonesa,pasta bolonesa,bolonesa|150|8|19|4.500|320|p
sopa,caldo,consome|30|2|3.500|1|300|
fideos|140|5|28|0.700|180|
hamburguesa de pollo|245|14|20|12|200|px
perrito caliente,perrito,hot dog|270|10|22|16|150|px
sandwich mixto,bikini|270|13|26|13|140|p
bocadillo de tortilla|230|8|29|9|230|p
bocadillo de jamon|255|15|32|7.500|170|p
montadito,pincho,pintxo|240|10|26|10|70|
pulguita|255|12|32|8|80|
hojaldre|480|6|42|32|60|x
bagel|265|10|52|1.500|95|
brioche|350|9|50|13|50|s
ensaimada,palmera,berlina,cruasan|430|6|48|24|75|sx
palmera de chocolate|480|6|55|26|110|sx
brownie|430|5|52|23|60|sx
tiramisu|290|5|30|16|120|s
gelatina|62|1.500|14|0|100|s
gelatina sin azucar,gelatina zero|8|1.500|0.300|0|100|
batido de chocolate|85|3.300|13|2.200|250|s
batido,smoothie,licuado|70|2|12|1.500|300|v
horchata|70|0.600|12|2.300|250|s
cortado|30|1.800|2.500|1.300|60|
te matcha,matcha latte,matcha|45|2.500|4.500|1.800|220|
kombucha|18|0|4|0|330|
cerveza sin alcohol,cerveza 0 0,cerveza cero|22|0.300|4.800|0|330|
sangria|85|0.100|9|0|250|as
whisky,ron,ginebra,vodka,chupito,licor|235|0|1|0|40|a
vermut,vermu|150|0|14|0|100|as
cava,champan,prosecco|78|0.200|2|0|120|a
tomate frito,salsa de tomate|80|1.500|10|3.500|50|v
salsa de soja,soja|55|8|5|0|10|
mostaza|70|4|5|4|10|
alioli|650|1|2|71|15|x
salsa barbacoa,salsa bbq,barbacoa,salsa de barbacoa|170|1|40|0.500|20|s
*bacon y cheddar,*bacon y queso,*queso y bacon,*cheddar y bacon|360|2.5|8|35.5|20|x
*bacon,*bacon ahumado|450|1.5|8|45.5|20|x
*queso cheddar,*cheddar,*queso|275|3.5|8|25.5|20|x
*hamburguesa,*burger,*big mac|290|1|14|25.5|20|x
*cesar|300|2|7|29.5|25|x
*kebab,*blanca,*ajo|300|1.5|7|29.5|25|x
*mostaza y miel,*miel y mostaza,mostaza y miel,miel y mostaza|290|1|22|22|20|xs
*brava|130|1.5|13|8|40|
*rosa,*cocktail,*coctel|390|1|13|37|20|x
*tartara|450|1|5|47.5|20|x
*mil islas|370|1|15|34|20|x
*trufa,mayonesa de trufa,mayonesa trufada|500|1|5|53|15|x
*mayonesa|690|1|1.5|75|15|x
mayonesa light,mayonesa ligera|270|0.7|8|26|15|x
*roquefort,*queso azul,*gorgonzola,*cabrales|300|4|5|29|40|
*cuatro quesos,*4 quesos|190|5.5|6|16|60|
*carbonara|145|4|5|12|80|
*pimienta,*pimienta verde|110|2|7|8|50|
*bechamel,bechamel|125|3.5|10|8|80|
*champinones,*setas|100|2.5|6|7.5|60|
*bolonesa|106|7|6|6|120|p
*verde|90|1|5|7|40|
*romesco,romesco,*calcots|350|5|9|33|30|
*curry|200|1.5|14|15|30|
*agridulce|160|0.5|38|0.3|30|s
*sweet chili,*chili dulce,sweet chili|200|0.4|49|0.3|20|s
*teriyaki,teriyaki|110|5|21|0.2|20|s
*picante,sriracha,*sriracha,tabasco|90|2|19|1|10|
*mexicana,pico de gallo|35|1.3|6.5|0.3|40|v
tzatziki,*tzatziki|95|4|4|7|40|
*guacamole|150|2|6|13|40|vg
cebolla caramelizada|140|1.5|25|4|40|v
cebolla crujiente,cebolla frita crujiente|570|6|40|43|10|x
aros de cebolla|330|4|36|19|100|x
tranchete,queso en lonchas,queso de sandwich,queso tranchete|290|15|6|23|20|px
chocolatina,chocolatina de chocolate|535|7|58|30|25|sx
mazorca,mazorca de maiz|96|3.4|19|1.5|150|v
coleslaw,ensalada coleslaw|150|1|12|11|120|v
noodles,fideos chinos,yakisoba|140|5|22|3.5|280|
pan de gambas|530|3|60|31|20|x
smash burger,smash|280|16|15|17|220|px
salsa|250|1.5|12|22|20|
queso cheddar,cheddar,queso americano,queso fundido|400|23|3|33|20|p
crema agria,salsa de yogur|140|3|5|12|30|
queso havarti,queso mozzarella rallado,queso rallado|340|24|2|27|25|p
queso burgos,queso de burgos|175|13|3|12.500|75|p
queso feta,feta|265|15|2|22|50|p
yogur de sabores,yogur de fresa,yogur azucarado|90|3.500|14|2.300|125|s
yogur bebible,actimel,danonino|75|3|12|1.500|100|s
creatina|0|0|0|0|5|
doritos,nachos de bolsa,triangulos de maiz|500|7|58|27|45|x
roscon de reyes,roscon|370|8|52|14|90|sx
mazapan|460|9|56|22|25|s
tempeh|190|20|8|11|125|pi
raviolis,tortellini,tortelinis|180|7|27|5|250|
ropa vieja|180|17|5|10|250|p
ceviche|95|14|6|1.500|250|p
donette|460|5|50|26|15|sx
kit kat,kitkat,twix,mars,snickers|505|6.500|61|26|42|sx
membrillo|220|0.300|55|0|30|s
serranito|240|14|24|10|280|p
san jacobo,cachopo,flamenquin,cordon bleu|255|15|15|15|150|px
ajoblanco|180|3.500|8|15|250|g
torrezno|560|28|0|50|50|x
oreja,oreja a la plancha|230|22|0|16|150|p
crepe,creps|225|6|27|10|90|
crepe de nutella,crepe de chocolate|320|6|41|14.500|130|sx
pimientos de padron,pimientos fritos|75|1.500|5|5.500|100|v
pan bao,bao|230|10|30|8|120|p
tosta de salmon,tostada de salmon|215|12|22|9|120|p
tosta,montado|235|10|27|10|110|
wok de pollo,pollo con verduras,pollo salteado|115|14|6|4|350|pv
ensalada de pollo|130|10|6|7.500|300|vp
ensalada de quinoa,ensalada de lentejas,ensalada de garbanzos|125|5|16|4.500|300|vi
sandwich vegetal,sandwich club|230|8|24|11|200|v
bizcocho de zanahoria,tarta de zanahoria|400|4.500|45|22|110|s
patata rellena,patatas asadas con queso|150|5|18|6.500|350|
berenjena rellena,berenjenas rellenas,calabacin relleno|120|7|7|7|300|vp
pimiento relleno,pimientos rellenos|140|7|11|7.500|250|vp
setas al ajillo,champinones al ajillo|85|3|3|7|180|v
gambas al ajillo|190|17|1.500|13|150|p
limon,lima|30|1|7|0.300|60|v
pomelo|40|0.800|9|0.100|200|v
papaya|42|0.500|10|0.200|200|v
granada|75|1.500|16|1|130|v
coco|355|3.500|7|34|40|g
nectarina,albaricoque|45|1|10|0.300|140|v
mora|42|1.300|7|0.500|100|v
orejon|240|3.400|55|0.500|30|v
kale,col rizada,rucula,canonigos,lechuga|22|2|2.500|0.500|80|v
coles de bruselas,col,repollo,lombarda|35|2.800|5|0.300|180|v
pepinillo|18|0.700|3|0.200|15|v
tortilla de trigo,tortita de trigo|310|8|51|8|45|
tortilla de maiz,tortita de maiz|225|6|45|3|28|i
bulgur|85|3.100|18.500|0.200|180|i
harina de avena,harina de arroz|370|11|65|6|50|i`.split('\n').map(l => { const [n, k, p, c, f, g, t] = l.split('|'); return { n: n.split(',').flatMap(w => w[0] === '*' ? [`salsa ${w.slice(1)}`, `salsa de ${w.slice(1)}`, `salsa al ${w.slice(1)}`, `salsa a la ${w.slice(1)}`, `salsa sabor ${w.slice(1)}`] : w), kcal: +k, p: +p, c: +c, f: +f, g: +g, t: [...(t || '')].map(x => TG[x]) }; });
// Lo que pesa una pieza cuando la ración de la tabla es un puñado o un plato: «6 gambas» no son seis platos.
const PIECE = { gambas: 'gamba', langostinos: 'langostino', mejillones: 'mejillon', boquerones: 'boqueron', sardinas: 'sardina', almendras: 'almendra', nueces: 'nuez', anacardos: 'anacardo', avellanas: 'avellana', cacahuetes: 'cacahuete', uvas: 'uva', fresas: 'fresa', aceitunas: 'aceituna', champinones: 'champinon', esparragos: 'esparrago', nuggets: 'nugget' };
const ONE = { mandarina: 80, mandarinas: 80, kiwi: 75, kiwis: 75, cereza: 8, cerezas: 8, picotas: 8, arandanos: 1.5, frambuesas: 4, moras: 5, 'alitas de pollo': 40, alitas: 40, alita: 40, 'albondigas en salsa': 45, albondiga: 35, albondigas: 35, patata: 150, patatas: 150, zanahoria: 80, zanahorias: 80, pimiento: 150, pepino: 200, calabacin: 250, alcachofa: 60, alcachofas: 60, 'ciruelas pasas': 8, 'ciruela pasa': 8, ciruela: 60, ciruelas: 60, higo: 45, higos: 45, datil: 8, datiles: 8, pistacho: 1, pistachos: 1, salchicha: 45, salchichas: 45, 'costillas de cerdo': 50, chuletillas: 40, 'chuletilla de cordero': 40, 'chuletas de cordero': 60, sushi: 28, almejas: 4, almeja: 4, anchoa: 4, anchoas: 4, setas: 20, 'jamon york': 20, 'fiambre de pavo': 20, 'palito de surimi': 15, 'palitos de cangrejo': 15, 'varitas de merluza': 28, 'varitas de pescado': 28, 'palitos de pescado': 28, edamames: 2, chocolate: 6, 'chocolate negro': 6, 'chocolate con leche': 6 };
const INDEX = F.flatMap(x => x.n.map(n => [n, x])).sort((a, b) => b[0].length - a[0].length);
// Singular y plural valen igual, estén como estén en la tabla.
const flex = n => n.split(' ').map(w => w.length < 3 || /^(con|las|los|una)$/.test(w) ? w : /[^aeiou]es$/.test(w) && w.length > 5 ? w.slice(0, -2) + '(?:es?)?' : /s$/.test(w) && w.length > 4 ? w.slice(0, -1) + 's?' : w + '(?:e?s)?').join(' ');
const RE = new Map(INDEX.map(([n]) => [n, new RegExp(`(?<![a-z0-9])${flex(n)}(?![a-z0-9])`)]));
/** Manda el alimento que se nombra primero («tarta de manzana» es tarta) y, a igual sitio, el nombre más largo. */
const find = s => { let best = null; for (const [n, x] of INDEX) { const m = RE.get(n).exec(s); if (m && (!best || m.index < best.i || m.index === best.i && m[0].length > best.m.length)) best = { n, x, i: m.index, m: m[0] }; } return best; };
const W = { un: 1, una: 1, uno: 1, medio: .5, media: .5, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20 };
const NUM = new RegExp(`^(\\d+(?:\\.\\d+)?|(?:${Object.keys(W).join('|')})(?![a-z0-9]))\\s*(?:x\\s+)?`);
const UNIT = [[/^(kg|kilos?)\b/, 1000], [/^(g|gr|grs|gramos?|ml)\b/, 1], [/^(cucharaditas?)\b/, 5], [/^(cucharadas?)\b/, 12], [/^(cl)\b/, 10], [/^(vasos?|tazas?)\b/, 200], [/^(litros?|l)\b/, 1000], [/^(lonchas?|rodajas?)\b/, 20], [/^(rebanadas?)\b/, 30], [/^(punados?)\b/, 30], [/^(onzas?)\b/, 6], [/^(cazos?|scoops?)(?= de)/, 30]];
const DISH = /^(?:platos?|platitos?|raciones|racion|porciones|porcion|trozos?|bol(?:es)?|cuencos?|latas?|botell(?:a|as|in|ines)|bolsitas?|bolsas?|piezas?|unidad(?:es)?|copas?|poco|pelin|algo)\s+(?:(?:grandes?|pequen[oa]s?|buen[oa]s?)\s+)?de\s+/;
const SLICE = { pizza: 110, 'tortilla de patatas': 110, melon: 200, sandia: 250 };
const GLUE = INDEX.map(x => x[0]).filter(n => / (con|y) /.test(n));

// El buscador trabaja sin tildes; al mostrar se recuperan las que escribió la persona o las de esta lista.
const ACC = Object.fromEntries('plátano plátanos brócoli jamón ibérico salmón atún salchichón calabacín espárragos champiñones piña dátil dátiles arándanos maíz sandía melón té café azúcar proteína proteínas turrón polvorón bollería caña cañas lasaña ñoquis cuscús sándwich kéfir española infusión puré energética judías menta búlgara hígado melocotón melocotones albóndiga albóndigas tónica tónicas bombón limón champiñón mejillón boquerón tiramisú rúcula pudín padrón roscón mazapán chía flamenquín'.split(' ').map(w => [plain(w), w]));
export const accent = (s, own) => s.replace(/[a-z]+/g, w => w === 'mediopollo' ? 'medio pollo' : w === 'cuartopollo' ? 'cuarto de pollo' : own?.get(w) || (Object.hasOwn(ACC, w) ? ACC[w] : w));
const written = text => new Map((String(text || '').normalize('NFC').toLowerCase().match(/\p{L}+/gu) || []).filter(w => plain(w) !== w).map(w => [plain(w), w]));
const calc = (x, g) => { const k = g / 100; return { kcal: Math.round(x.kcal * k), p: +(x.p * k).toFixed(1), c: +(x.c * k).toFixed(1), f: +(x.f * k).toFixed(1) }; };
const FILL = /\b(?:de (?:la|el|lo|los|las) de (?:ayer|anoche|siempre)|de (?:ayer|anoche|siempre)|que (?:sobro|habia|quedaba)|caser[oa]s?|muy|tambien|grandes?|pequen[oa]s?|mas o menos|aprox(?:imadamente)?)\b/g;
/** Una ración de un alimento de la tabla; `one` es lo que pesa una pieza. */
const pieceOf = h => { const alt = PIECE[h.n]; return alt ? INDEX.find(([n]) => n === alt)[1].g : ONE[h.n] || h.x.g; };
// En plural y sin número: lo que se suele tomar.
const SOME = new Map(Object.entries({ huevos: 2, 'huevos fritos': 2, galletas: 4, oreo: 3, 'galletas principe': 3, digestive: 3, quesito: 2, 'kinder bueno': 1, chicle: 1, croquetas: 4, gominola: 6, churros: 4, gyoza: 5, falafel: 4, turron: 2, 'tortitas de arroz': 2, bombon: 3, caramelo: 2, tequeno: 4, nem: 2, taco: 3, empanada: 2, 'empanada de cochinita': 2, 'empanada de carne': 2, 'empanada de pollo': 2, 'empanada de queso': 2, tostada: 2, 'tostada integral': 2, donette: 3, torrezno: 1, montadito: 2, magdalena: 2 }));
const CARRY = /^(?:tostad|tosta|pan\b|barra de pan|bocad|sandwich|tortitas|wrap|bagel|mollete|yogur|skyr|kefir|avena|gachas|porridge|queso batido|queso fresco|cereales|muesli|granola)/;
/** Rebozado, empanado o frito añade aceite y, si lleva, pan. */
function cooked(h, full) {
  const x = h.x, add = (c, f) => ({ kcal: x.kcal + 4 * c + 9 * f, p: x.p, c: x.c + c, f: x.f + f }); if (/frit|roman|croquet|empanad|nugget|patatas|churr|jacobo|torrezn|gyoza|falafel|bravas/.test(h.n) || h.n.startsWith('tortilla') || h.n.startsWith('tomate')) return x;
  return /\b(?:empanad|rebozad|crujient)[oa]s?\b/.test(full) ? add(11, 8) : /\bfrit[oa]s?\b/.test(full) ? add(0, 6) : x;
}

/* ---------- Lo que la persona ya corrigió vale más que la tabla ---------- */
let mine = new Map(), mark = '';
const keyOf = s => plain(s).split(/[^a-z0-9]+/).filter(w => w && !/^(?:de|del|la|el|los|las|con|y|a|al|en|un|una|unos|unas)$/.test(w)).map(w => w.length > 4 ? w.replace(/([^aeiou])es$/, '$1').replace(/s$/, '') : w).join(' ');
/** Aprende de las comidas guardadas: peso por pieza y valores que se corrigieron a mano. Manda lo último. */
export function remember(meals) {
  const m = meals.length + '|' + Math.max(0, ...meals.map(x => x.updatedAt || 0)); if (m === mark) return; mark = m; mine = new Map();
  for (const x of [...meals].sort((a, b) => (a.updatedAt || 0) - (b.updatedAt || 0))) for (const i of x.items || []) { const k = keyOf(i.n || ''); if (!i.fix || !k || !(i.kcal >= 0)) continue; const v = q => ({ kcal: i.kcal * q, p: (i.p || 0) * q, c: (i.c || 0) * q, f: (i.f || 0) * q }); mine.delete(k); if (i.g > 0) mine.set(k, { ...v(100 / i.g), g: true, ug: i.ug || i.g }); else if (i.ud > 0) mine.set(k, { ...v(1 / i.ud), g: false }); }
}
/** Lee «2 huevos, 80 g de avena y un plátano». Lo que no reconoce se devuelve aparte, nunca se rellena. */
export function estimate(text, own = written(text)) {
  const fast = /hamburg|nugget|kebab|perrito|big mac|whopper|mcpollo/.test(plain(text));
  let s = plain(text).replace(/-/g, ' ').replace(/\bclara(?: (?:de|con) (?:cerveza|limon|casera|gaseosa))?(?! de)\b/g, w => /huevo|tortill|revuelt/.test(plain(text)) ? w : 'clara de cerveza').replace(/\bbocatas?\b/g, 'bocadillo').replace(/\bmedio pollo\b/g, 'mediopollo').replace(/\b(?:un )?cuarto de pollo\b/g, 'cuartopollo').replace(/(\d)[.,](\d)/g, '$1·$2').replace(/\b1\/2\b/g, 'medio').replace(/\bun par de\b/g, 'dos').replace(/\bmedia docena( de)?\b/g, 'seis').replace(/\buna docena( de)?\b/g, 'doce'); for (const n of GLUE) s = s.replace(new RegExp(`(?<![a-z0-9])${flex(n)}(?![a-z0-9])`, 'g'), m => m.replace(/ /g, '_'));
  const items = [], unknown = []; let base = null;
  for (const clause of s.split(/[,;+\n.]/)) { base = null; let side = false; const parts = clause.split(/\s(y|con|e|mas)\s/); for (let k = 0; k < parts.length; k += 2) {
    let raw = parts[k]; const own0 = NUM.test(raw.trim()); side = k > 0 && (parts[k - 1] === 'con' || side || /_con_/.test(parts[k - 2])) && !own0;
    raw = raw.replace(/_/g, ' ').replace(/·/g, '.').replace(FILL, m => /grande|peque/.test(m) ? m : ' ').replace(/\s+/g, ' ').trim().replace(/^(?:(?:de|el|la|los|las|y|con|desayuno|comida|cena|merienda|snack|(?:me )?(?:he|hemos) (?:desayunado|comido|cenado|merendado|tomado)|me tome|tome|comi|cene|desayune|despues|luego)\s*:?\s+)*/, ''); if (!raw || /^(?:nada|nada mas|no he \w+( nada)?|sin nada)$/.test(raw)) continue;
    let q = null, unit = 0, rest = raw.replace(/^(?:unas|unos|algunas|algunos)\s+/, ''), half = 1; const m = rest.match(NUM);
    if (!m && /^(?:loncha|rodaja|rebanada|cucharada|cucharadita|punado|onza)s? de /.test(rest)) rest = rest.replace(/^\w+/, w => { q = /s$/.test(w) ? 2 : 1; unit = UNIT.find(([r]) => r.test(w))[1]; return ''; }).trim();
    else if (m) { q = W[m[1]] ?? +m[1]; rest = rest.slice(m[0].length); for (const [r, g] of UNIT) if (r.test(rest)) { unit = g; rest = rest.replace(r, '').trim(); break; } }
    else { const e = rest.match(/\(?\b(\d+(?:\.\d+)?)\s*(g|gr|gramos|ml|piezas?|unidades|uds?)\)?$/); if (e) { q = +e[1]; unit = /^[gm]/.test(e[2]) ? 1 : 0; rest = rest.slice(0, e.index).trim(); } }
    const h0 = find(rest), D = !unit && !(h0?.i === 0 && DISH.test(h0.m + ' ') ) && !(h0?.i === 0) && rest.match(DISH), cut = D && /^(?:porci|trozo|racion)/.test(D[0]); if (D) { rest = rest.slice(D[0].length); if (/^(?:poco|pelin|algo)/.test(D[0])) half = .5; } if (!unit) { if (/\b(?:grandes?|dobles?)\b/.test(rest)) half *= /doble/.test(rest) ? 2 : 1.3; else if (/\bpequen[oa]s?\b/.test(rest)) half *= .7; rest = rest.replace(/\s*\b(?:grandes?|dobles?|pequen[oa]s?)\b\s*/g, ' ').trim(); }
    let h = find(rest); if (h && fast && h.m === 'patatas') h = find('patatas fritas'); if (h && unit === 20 && /^pavo|^pollo/.test(h.m)) h = { ...find('fiambre de pavo'), m: h.m, i: h.i };
    const full = h ? rest.slice(h.i).replace(/\b(?:grandes?|dobles?|pequen[oa]s?)\b/g, '').replace(/\s+/g, ' ').trim() : rest, own1 = mine.get(keyOf(full)); if (!h && !own1) { unknown.push(accent(raw, own)); continue; }
    if (own1 && !(unit && !own1.g)) { const u = unit ? 0 : own1.g ? own1.ug : 0, n = q ?? (h && /^\w+s\b/.test(h.m) && SOME.get(h.x.n[0]) || 1), o = { n: accent(full, own), guess: false, said: q != null, tags: h?.x.t || [], mine: true }; items.push(own1.g ? { ...o, ...(unit ? {} : { ud: n * half, ug: u }), g: Math.max(1, Math.round(unit ? q * unit : n * half * u)), ...calc(own1, unit ? q * unit : n * half * u) } : portion({ ...o, g: null, ud: 1, kcal: own1.kcal, p: own1.p, c: own1.c, f: own1.f }, n * half)); if (CARRY.test(full)) base = full; items.at(-1).side = side; continue; }
    const one = /^(?:mandarina|kiwi|ciruela|higo)$/.test(h.m), many = one && q == null || q >= 1 && !unit && (!D || /^(?:pieza|unidad)/.test(D[0])), eggs = /^tortilla\b.*\bde (\d+|un|dos|tres|cuatro) huevos?/.exec(full);
    let ration = (cut && SLICE[h.x.n[0]] || (many && !(q === 1 && /^(?:chocolate|setas|sushi)/.test(h.m)) ? pieceOf(h) : h.x.g)) * half; if (eggs && q == null) ration = 62 * (W[eggs[1]] ?? +eggs[1]);
    // Encima del pan, o en el yogur, va menos cantidad que en un plato.
    if (q == null && base && !SOME.has(h.x.n[0])) { if (!/^(?:yogur|skyr|kefir|avena|gachas|porridge|queso|tortitas$|cereales|muesli|granola)/.test(base) && ration > 50 && h.x.t.some(k => k === 'proteina' || k === 'verdura') && !/^(?:ensalad|gazpacho|salmorejo|crema|verdur|lentej|garban|alubi|yogur|skyr|queso batido|queso fresco|kefir|manzana|naranja|mandarina|pera|kiwi|platano|macedonia|fruta)/.test(h.m)) ration = 50; else if (/^(?:yogur|skyr|kefir|avena|gachas|porridge|queso batido|queso fresco|tortitas|cereales|muesli|granola)/.test(base) && ration > 70 && h.x.t.includes('verdura') && !/^(?:platano|banana|manzana|naranja|mandarina|kiwi)/.test(h.m)) ration = 70; }
    const plural = q ?? (/^\w+s\b/.test(h.m) ? SOME.get(h.x.n[0]) : 0) ?? 1, count = plural || 1, ug = unit ? 0 : Math.round(ration * 10) / 10, g = Math.min(5000, Math.max(1, Math.round(unit ? q * unit : count * ug)));
    items.push({ n: accent(full.length > 42 ? h.m : full, own), g, guess: !unit, said: q != null, ...(unit ? {} : { ud: count, ug }), tags: h.x.t, side, ...calc(cooked(h, full), g) }); if (CARRY.test(h.m)) base = h.m;
  } }
  return { items, unknown };
}
/** El alimento de la tabla cuando el nombre es justo ese, quitando cómo se cocinó. */
const whole = name => { const s = plain(name).replace(/\s+(?:a la plancha|al horno|al vapor|a la brasa|a la parrilla|en airfryer|en freidora de aire|al microondas|al natural|de bolsa|congelad[oa]s?|fresc[oa]s?|caser[oa]s?|normal(?:es)?|enter[oa]s?|maduro|en rodajas|troceado|salteado|salteada|asad[oa]s?|asad[oa]s?|cocid[oa]s?|hervid[oa]s?|natural|crud[oa]s?|frit[oa]s?|rebozad[oa]s?|empanad[oa]s?)$/, ''), h = find(plain(name)); if (h?.i === 0 && (h.m.length === plain(name).length || /^salsa ./.test(h.n))) return h; const k = find(s); return k?.i === 0 && k.m.length === s.length ? k : null; };
/** ¿Sale de la tabla? Lo que no, es un cálculo de la IA y se marca como aproximado. */
export const known = name => { const h = find(plain(name || '')); return h?.i === 0 && (h.n !== 'salsa' || h.m.length === plain(name).length); };
/** Alimentos de la tabla que se parecen a lo escrito, para completar o cambiar uno a mano. */
export function search(text, n = 6) {
  const s = plain(text).trim(); if (s.length < 2) return []; const seen = new Set(), out = [];
  for (const [k, x] of INDEX.map(([k, x]) => [k, x, k.startsWith(s) ? 0 : k.includes(' ' + s) ? 1 : k.includes(s) ? 2 : s.split(' ').some(w => w.length > 3 && k.split(' ').some(z => z.startsWith(w.replace(/e?s$/, '')))) ? 3 : 9]).filter(z => z[2] < 9).sort((a, b) => a[2] - b[2] || a[0].length - b[0].length)) { if (seen.has(x)) continue; seen.add(x); out.push({ n: accent(k), g: x.g, ud: 1, ug: x.g, guess: true, tags: x.t, ...calc(x, x.g) }); if (out.length === n) break; }
  return out;
}
/** Otra cantidad en piezas; vale también para lo que solo tiene calorías puestas a mano. */
/** Cambiar los gramos dice lo que pesa cada pieza, no cuántas hay. */
export const weigh = (it, g) => ({ ...scale(it, g), ...(it.ud > 0 ? { ud: it.ud, ug: Math.round(g / it.ud * 10) / 10 } : {}) });
export const portion = (it, ud) => it.ug ? { ...scale(it, Math.max(1, Math.round(ud * it.ug))), ud } : { ...it, ud, ...Object.fromEntries(['kcal', 'p', 'c', 'f'].map(k => [k, k === 'kcal' ? Math.round(it[k] * ud / it.ud) : +(it[k] * ud / it.ud).toFixed(1)])) };
export const tagFor = name => find(plain(name))?.x.t || [];
export const scale = (it, g) => { const k = it.g ? g / it.g : 0, f = v => +(v * k).toFixed(1); return { ...it, g, guess: false, ...(it.ug ? { ud: Math.round(g / it.ug * 100) / 100 } : {}), kcal: Math.round(it.kcal * k), p: f(it.p), c: f(it.c), f: f(it.f) }; };
export const total = items => ({ kcal: Math.round(sum(items, x => x.kcal)), prot: Math.round(sum(items, x => x.p)), carb: Math.round(sum(items, x => x.c)), fat: Math.round(sum(items, x => x.f)) });
/** Una señal cuenta si pesa algo en el plato: una cucharada de aceite no convierte una comida en otra cosa. */
export const tagsOf = items => { const K = sum(items, x => x.kcal) || 1; return Object.keys(MTAG).filter(t => items.some(x => x.tags?.includes(t) && (['ultra', 'azucar'].includes(t) ? x.kcal / K > .2 : t === 'proteina' ? x.p >= 8 : true))); };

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
  const out = new Map(), own = written(text); let cur = first; const add = (k, s) => { s = s.replace(/^[\s:,]*(?:(?:y|luego|despues|mas tarde|tambien|he tomado|tome)\s+)*/, '').replace(/[\s:,]+$/, ''); if (s) out.set(k, [...(out.get(k) || []), s]); };
  for (const sentence of plain(text).replace(/(\d)[.,](\d)/g, '$1·$2').split(/[.\n;]+/)) for (let c of sentence.split(/,|\sy (?=(?:para|de|a|por|en|la|he|luego)\s)/)) {
    const m = markOf(c); c = c.replace(/·/g, '.'); if (!m) { add(cur, c); continue; } const before = c.slice(0, m.i).replace(/^(?:\s|y |luego |despues )+/, ''), after = c.slice(m.i + m.n); if (before.trim()) { add(m.k, before + ' ' + after); } else { cur = m.k; add(cur, after); }
  }
  return Object.keys(MTYPE).filter(k => out.has(k)).map(k => { const t = out.get(k).join(', '), e = estimate(t, own); return { type: k, title: cap1(accent(t, own)), items: e.items, unknown: e.unknown, tags: tagsOf(e.items) }; });
}
/** La tabla repasa a la IA: las cantidades escritas se respetan y ningún alimento reconocido se queda fuera. */
export function refine(list, own) {
  const word = i => { const [a, b] = keyOf(i.n).split(' '); return a === 'salsa' && b ? `${a} ${b}` : a; }, twin = (a, b) => keyOf(a.n) === keyOf(b.n) || word(a) === word(b) || (x => x && x === find(plain(b.n))?.x)(find(plain(a.n))?.x), used = new Set(), out = list.map(m => ({ ...m, items: [...m.items] }));
  for (const m of own) for (const it of m.items) {
    const all = out.flatMap(o => o.items.map((x, j) => ({ o, x, j }))).filter(z => !used.has(z.x) && twin(z.x, it)), hit = all.find(z => z.o.type === m.type) || (all.length === 1 ? all[0] : null);
    if (hit) { let x = hit.x; if (it.said) x = it.ud == null ? { ...scale(x, it.g), ud: undefined, ug: undefined } : x.ud > 0 && x.ud !== it.ud ? x.ug ? portion(x, it.ud) : x : x; if (it.ud != null && x.ug && whole(it.n) && (x.ug > it.ug * 1.7 || x.ug < it.ug * .6)) x = weigh(x, Math.round(x.ud * it.ug)); hit.o.items[hit.j] = x; used.add(x); continue; }
    if (it.side || !it.kcal || out.some(o => o.items.some(x => (' ' + keyOf(x.n) + ' ').includes(' ' + word(it) + ' ')))) continue;
    const to = out.find(o => o.type === m.type); if (to) to.items.push(it); else out.push({ type: m.type, title: '', items: [it], unknown: [], tags: null }); used.add(it);
  }
  return out.map(m => ({ ...m, tags: !m.tags || m.items.every(i => find(plain(i.n))) ? tagsOf(m.items) : m.tags }));
}
/** El día anotado, otra vez en palabras: lleva piezas o gramos para que recalcular respete lo corregido. */
export const dayText = list => Object.entries(MTYPE).map(([k, n]) => [n, list.filter(m => m.type === k)]).filter(x => x[1].length).map(([n, M]) => `${n}: ${M.map(m => m.items?.length ? [...m.items.map(i => i.ud > 1 && Number.isInteger(i.ud) || i.ud === .5 ? `${i.ud === .5 ? 'medio' : i.ud} ${i.n}` : i.ud === 1 || !i.g ? i.n : `${i.g} g de ${i.n}`), ...(m.miss || m.unknown || [])].join(', ') : m.title).join(', ')}.`).join('\n');
const many = w => /s$/i.test(w) ? w : /[áéíóú]n$/.test(w) ? w.slice(0, -2) + { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }[w.at(-2)] + 'nes' : /z$/.test(w) ? w.slice(0, -1) + 'ces' : /[nlrd]$/.test(w) ? w + 'es' : w + 's';
/** Nombre de una comida a partir de lo que lleva. */
export const nameOf = items => { const L = items.map(i => i.ud > 1 && Number.isInteger(i.ud) && !/^\d/.test(i.n) ? `${i.ud} ${i.n.replace(/^\p{L}+/u, many)}` : i.n); return cap1(L.length > 1 ? L.slice(0, -1).join(', ') + ' y ' + L.at(-1) : L[0] || ''); };
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
/** Comprueba lo que devuelve la IA antes de enseñarlo: cifras posibles, etiquetas conocidas y calorías que cuadren con los macros. */
export function readDay(o) {
  const n = (v, max) => { const x = readNum(v); return x != null && x >= 0 && x <= max ? x : null; };
  const out = (Array.isArray(o?.comidas) ? o.comidas : []).slice(0, 10).map(m => {
    const tags = (Array.isArray(m?.tags) ? m.tags : []).filter((t, i, a) => Object.hasOwn(MTAG, String(t)) && a.indexOf(t) === i), items = (Array.isArray(m?.items) ? m.items : []).slice(0, 25).flatMap(i => {
      const name = String(i?.n || '').trim().slice(0, 60); let g = n(i?.g, 3000), p = n(i?.p, 400), c = n(i?.c, 800), f = n(i?.f, 500), kcal = n(i?.kcal, 5000); if (!name || !(g > 0) || kcal == null || p == null || c == null || f == null) return [];
      const mk = 4 * p + 4 * c + 9 * f; if (!tags.includes('alcohol') && mk > 0 && Math.abs(kcal - mk) > Math.max(40, mk * .35)) kcal = Math.round(mk); if (kcal / g > 9.3 || p + c + f > g * 1.05) return []; let ud = n(i?.ud, 100), ug = n(i?.ug, 3000); const same = whole(name), known = same && cooked(same, plain(name)), got = mine.get(keyOf(name));
      // El plato no está tal cual, pero sí su base: si la IA se aleja demasiado de ella, vale la base.
      const near = !same && !got && !/ (?:con|y) /.test(plain(name)) && find(plain(name)), z = near?.i === 0 && near.n !== 'salsa' ? near.x : null, far = z && (z.kcal < 20 ? kcal / g * 100 > 60 : kcal / g * 100 > z.kcal * 1.8 || kcal / g * 100 < z.kcal * .55);
      if (far) ({ kcal, p, c, f } = calc(z, g));
      // Si el alimento está en la tabla, mandan sus valores y, si no dijo cuánto, su ración; si se corrigió antes, manda esa corrección.
      if (!i.dicho || got) { const want = got?.g ? got.ug : same ? ud > 1 ? pieceOf(same) : same.x.g : 0, u = ug || g; if (want && !(i.dicho && ud === 1 && !got) && (got || u > want * 1.7 || u < want * .6)) { const k = want / u; ug = want; g = want * (ud || 1); p *= k; c *= k; f *= k; kcal *= k; } }
      if (got?.g || known) ({ kcal, p, c, f } = calc(got?.g ? got : known, g)); [p, c, f] = [p, c, f].map(v => +v.toFixed(1)); return [{ n: name.toLowerCase() === name.toUpperCase() ? name : name.charAt(0).toLowerCase() + name.slice(1), g: Math.round(g), kcal: Math.round(kcal), p, c, f, guess: i.dicho !== true, tags: tagFor(name), ...(ud > 0 && ug > 0 && Math.abs(ud * ug - g) <= g * .05 + 1 ? { ud, ug } : {}) }];
    });
    return { type: Object.hasOwn(MTYPE, String(m?.momento)) ? m.momento : 'snack', title: String(m?.titulo || items.map(i => i.n).join(', ')).trim().slice(0, 200), items, unknown: [], tags };
  }).filter(m => m.items.length);
  const lost = (Array.isArray(o?.sin) ? o.sin : []).map(x => String(x || '').trim().slice(0, 60)).filter(x => x.length > 2).slice(0, 8); if (out.length && lost.length) out.at(-1).unknown = lost; return out;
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
