// Tabla de alimentos. Valores medios aproximados por 100 g, listos para comer salvo que diga otra cosa. Todo lo que sale de aquí es una ESTIMACIÓN.
// nombres | kcal | proteína | hidratos | grasa | gramos de una ración o unidad | señales. Sin kcal (seis columnas) salen de los macros.
// Si un nombre se repite manda la primera línea. «*x» vale por «salsa x», «salsa de x»…
export const TABLE = `mochi,mochis,mochi helado|255|4|48|5|40|s
gofio|370|11|72|4|30|i
cafe cortado|30|1.800|2.500|1.300|60|
espaguetis a la carbonara,macarrones a la carbonara,tallarines a la carbonara|205|8|22|9.500|300|p
espaguetis a la bolonesa,tallarines a la bolonesa,espaguetis con carne,tallarines con carne|150|8|18|5|320|p
espaguetis a la napolitana,macarrones a la napolitana,espaguetis con tomate frito,macarrones con tomate frito|155|5|25|3.500|300|
patatas arrugadas,patatas arrugadas con mojo|135|2|20|5|220|
mojo,mojo picon,mojo verde,*mojo|300|1|5|31|20|
pan bimbo,pan de molde blanco|260|8|48|3.500|30|
entrecot,entrecot de ternera,lomo alto,lomo bajo,ribeye|248|26|0|16|220|p
longaniza,butifarra,salchicha fresca|300|17|2|25|90|p
semillas de chia,chia,semillas de lino,linaza,semillas de sesamo,sesamo,semillas|500|18|28|38|10|g
pincho moruno,pinchos morunos|195|24|2|10|90|p
coca cola zero,cocacola zero,coca cola light,coca zero,refresco zero,pepsi max,pepsi zero,fanta zero,nestea zero,aquarius zero,monster zero,red bull zero,tonica zero|1|0|0.100|0|330|
clara de cerveza,cerveza con limon,cerveza con gaseosa,radler|35|0.2|5.5|0|330|as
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
macarrones con chorizo|185|7|22|7.7|300|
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
yogur griego desnatado|57|10|4|0.3|125|p
nduja,embutido picante italiano,embutido picante|545|11|2|55|20|x
spianata,spianata calabra,salami picante|429|22|2|37|30|px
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
queso de cabra,rulo de cabra,queso de rulo|264|18.5|0|21.1|30|p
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
salsa pesto,pesto,salsa de pesto|426|5|6.1|42.4|30|
tonica,tonicas,agua tonica|34|0|8.8|0|200|s
nachos con queso,nachos,plato de nachos|343|4.3|34.9|21.5|150|x
varitas de merluza,palitos de pescado,varitas de pescado|277|11|21.7|16.2|100|x
pure,pure de patata,pure de patatas,pure casero de patata|113|1.9|16.8|4.2|250|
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
harina de avena,harina de arroz|370|11|65|6|50|i
sal,especias,oregano,perejil,canela,hierbas,albahaca,comino,pimenton,cilantro,hielo|0|0|0|1|
ajo,ajos|6|28|0.5|5|
limon,lima|1|7|0.3|50|v
cebolleta,puerro,puerros,chalota|1.7|8|0.3|80|v
apio,hinojo,rabanos,rabano,endivia,endivias,escarola,cogollo,cogollos|1.1|2.5|0.2|100|v
nabo,chirivia|1.2|9|0.2|100|v
pimientos asados,pimiento asado,pimientos del piquillo,piquillos|1.2|6|2.5|80|v
tomates secos,tomate seco|10|30|8|20|v
tomate rallado,tomate triturado|0.9|4|0.2|80|v
brotes de soja,germinados|3|5|0.2|60|v
algas,alga wakame,ensalada de wakame,wakame|1.5|9|3.5|60|v
okra,quimbombo|2|7|0.2|100|v
yuca,yuca frita|1.5|38|9|150|
platano macho,platano frito,tostones,patacones,tajadas|1.3|36|10|120|
platano maduro frito,maduros|1.3|36|8|120|
remolacha cocida,ensalada de remolacha|1.6|9|1.5|150|v
judias verdes con tomate,verdura con tomate|2|7|3|250|v
calabaza asada,calabaza|1|8|0.3|200|v
berenjena a la miel,berenjenas con miel,berenjenas fritas,berenjena frita|2|20|14|150|v
berenjenas a la parmesana,parmigiana|7|8|11|300|v
calabacin frito,calabacines fritos|2|14|12|150|v
escalivada|1.5|7|5|200|v
samfaina,ratatouille,fritada,titaina|1.2|7|4|200|v
alboronia,zarangollo|4|6|7|200|v
trinxat|4|11|7|250|v
tumbet|2|10|8|250|v
pencas rellenas,acelgas rebozadas|5|12|10|200|v
esparragos blancos,esparragos en lata|1.8|2.5|0.2|125|v
esparragos con mayonesa|1.7|3|13|180|v
corazones de alcachofa,alcachofas fritas|3|8|7|120|v
tomate con atun,tomate alinado con atun|8|4|6|220|vp
tomate con mozzarella|8|3|11|220|vp
ensalada rusa|3|9|12|200|
ensalada campera|4|10|7|300|v
ensalada de arroz|4|18|5|280|
ensalada murciana,moje|5|4|7|250|v
ensalada malaguena,remojon|6|9|6|250|v
ensalada waldorf|2|10|13|200|v
ensalada de quinoa|5|16|5|280|vi
ensalada de canonigos,ensalada verde,ensalada de rucula|1.5|3|6|150|v
ensalada de burrata|8|4|14|250|vp
ensalada de salmon|10|4|8|300|vp
ensalada de aguacate|2|5|12|220|vg
ensalada de cangrejo,ensalada de surimi|5|8|9|200|
ensalada de marisco,salpicon,salpicon de marisco|10|4|6|200|p
ensalada de frutas,ensalada de fruta|0.8|12|0.3|200|v
ensalada de pepino,pepino con yogur|2|4|3|200|v
gazpacho manchego,galianos|12|15|7|350|p
porrusalda,purrusalda|1.5|9|2|350|v
crema de champinones,crema de setas|2|5|4.5|300|v
crema de marisco,bisque|4|5|5|300|p
crema de esparragos,crema de puerros,vichyssoise|1.5|6|4.5|300|v
crema de calabaza,pure de calabaza,crema de zanahoria|1.2|8|2.5|300|v
crema de guisantes,crema de lentejas,crema de garbanzos|4.5|12|2.5|300|i
crema de tomate,sopa de tomate|1|8|2.5|300|v
sopa de cebolla|3|8|3.5|300|
sopa juliana,sopa de verduras,minestrone|1.5|6|1|300|v
sopa de picadillo,sopa de cocido,consome|3.5|5|1.8|300|
sopa miso,sopa de miso|2.2|2.5|1.2|250|
sopa de sobre|0.8|6|0.8|250|x
sopa de noodles,fideos instantaneos,yatekomo,noodles instantaneos|2.2|13|4.5|350|x
sancocho,ajiaco|7|9|3|400|p
pozole|8|9|4|400|p
caldo gallego,pote gallego,pote asturiano|5|9|5|350|i
olla podrida,olla gitana,puchero,escudella,berza|7|11|6|350|pi
cocido montanes,cocido lebaniego,cocido maragato|9|12|8|400|pi
fabes con almejas,alubias con almejas,verdinas con marisco|8|14|3.5|350|pi
judiones,judiones de la granja,alubias con chorizo,alubias de tolosa,caparrones,michirones|8|15|7|350|pi
lentejas con chorizo,lentejas estofadas con chorizo|8|14|6|350|pi
lentejas con arroz|6|20|2|350|i
lentejas con verduras,lentejas estofadas|6.5|15|2.5|350|vi
garbanzos con espinacas,potaje,potaje de vigilia,garbanzos con bacalao|7.5|14|4.5|350|vi
garbanzos tostados|19|55|8|30|i
habas con jamon,habitas con jamon,habas|7|9|7|200|vp
guisantes con jamon|7|10|4|250|vp
menestra de verduras,menestra con jamon|3|7|3|300|v
soja,habas de soja cocidas|14|8|7|150|pi
dal,dhal,curry de lentejas,curry de garbanzos,chana masala|6|14|4.5|300|i
rajma,frijoles,frijoles refritos,judias refritas|6|18|3|200|i
huevos rotos,huevos rotos con jamon,huevos estrellados|9|13|12.5|300|p
huevos a la flamenca,shakshuka,huevos al plato|7|6|7|300|p
huevos con bacon,huevos con beicon|14|1|21|150|p
huevos fritos con patatas,huevos con patatas|6|17|12|300|p
huevos revueltos con jamon,revuelto de jamon,revuelto de gambas,revuelto de esparragos,revuelto de setas,revuelto|11|2.5|11|200|p
huevo de codorniz,huevos de codorniz|13|0.5|11|10|p
tortilla de patatas con cebolla|6.5|14|11|180|p
tortilla de patatas sin cebolla|7|15|11|180|p
tortilla de bacalao|14|3|11|180|p
tortilla de jamon y queso,tortilla de queso,tortilla con queso|15|1.5|15|160|p
tortilla de champinones,tortilla de espinacas,tortilla de calabacin,tortilla de verduras,tortilla paisana|9|4|9.5|200|vp
tortilla rellena|9|10|13|250|p
frittata|11|3|12|200|p
solomillo de ternera,filete de solomillo|28|0|8|180|p
entrecot,entrecot de ternera,lomo alto,lomo bajo,t bone,ribeye|26|0|16|250|p
chuleton de ternera,chuleton de vaca,txuleton|25|0|18|350|p
secreto con patatas,secreto iberico con patatas|13|12|16|350|p
ternera estofada,ternera guisada,ternera en salsa,estofado de ternera con patatas,carne guisada con patatas|13|7|6|350|p
ternera a la jardinera,ternera con setas,ternera con champinones|14|5|6|320|p
ternera stroganoff,strogonoff|13|6|10|300|p
carne mechada,ropa vieja con arroz|21|4|9|180|p
carne en su jugo,carne al jugo|17|4|7|300|p
filete ruso,filetes rusos,albondigas al horno|17|8|13|120|p
redondo de ternera,redondo|22|3|7|180|p
lengua,lengua en salsa|16|3|14|200|p
higado,higado encebollado,higado de ternera|22|6|6|150|p
rinones,rinones al jerez|17|3|5|180|p
mollejas|20|1|10|120|p
criadillas,sesos,gallinejas,zarajos|14|6|16|120|p
callos con garbanzos|11|8|8|300|p
manitas de cerdo,oreja,oreja a la plancha,oreja de cerdo,morro|20|2|18|150|p
lomo con patatas,lomo con pimientos|15|10|10|300|p
lomo en salsa,cerdo en salsa,solomillo al whisky,solomillo en salsa|18|4|9|250|p
solomillo wellington|16|14|17|220|p
cinta de lomo a la plancha|28|0|8|130|p
cochinita pibil,carnitas,carne al pastor|18|4|13|180|p
costillas a la barbacoa,costillas bbq,costillas con barbacoa|20|9|20|300|p
churrasco,churrasco de cerdo,parrillada de carne,parrillada,barbacoa de carne|24|1|18|300|p
asado,asado argentino,vacio,matambre|24|0|18|250|p
choripan|13|25|20|180|p
chistorra,txistorra|15|2|42|60|px
longaniza,butifarra,morcon,salchicha fresca|17|2|25|90|p
butifarra con judias,butifarra con alubias|12|13|14|300|p
morcilla de arroz,morcilla de burgos|11|20|18|60|p
lomo de orza|26|1|18|80|p
jamon asado,jamon al horno|24|1|8|100|p
pechuga de pavo en lonchas,pavo en lonchas,pechuga de pollo en lonchas|19|1.5|1.5|60|px
jamon de bellota,jamon de pata negra|32|0|22|40|p
salami,pepperoni,chorizo en lonchas|22|2|37|30|px
chicharrones,cortezas,cortezas de cerdo|55|1|33|25|px
pollo relleno|21|5|9|200|p
pollo a la cerveza,pollo con tomate,pollo a la jardinera,pollo estofado,pollo con setas,pollo con champinones|17|4|7|300|p
pollo a la naranja,pollo a la miel,pollo con miel y mostaza|18|11|7|280|p
pollo con curry,curry de pollo con arroz,pollo al curry con arroz|10|18|5.5|400|p
pollo con patatas,pollo asado con patatas,pollo al horno con patatas|14|10|7.5|400|p
pollo con almendras,pollo kung pao,pollo con anacardos|14|8|10|300|p
pollo a la brasa,pollo a la parrilla,pollo peruano|26|1|9|250|p
pollo rebozado,pechuga empanada,pechuga rebozada,filete empanado,filete de pollo empanado,schnitzel|22|13|12.5|180|p
pollo crujiente,pollo kfc,kfc,cubo de pollo,pollo frito kfc|18|11|17|200|px
tiras de pollo,crispy chicken,fingers|18|16|14|130|px
alitas barbacoa,alitas de pollo barbacoa,alitas picantes,alitas buffalo|22|8|20|200|p
muslo de pollo asado,contramuslo asado,jamoncitos de pollo|25|0|12|140|p
pavo en salsa,pavo guisado,pavo relleno,pavita|19|5|7|250|p
pato a la naranja,magret,magret de pato,confit de pato|22|4|18|200|p
codorniz,codornices,perdiz,perdiz escabechada|22|1|13|150|p
conejo,conejo guisado,conejo con tomate|22|3|8|250|p
caza,ciervo,jabali,venado|26|2|5|200|p
cordero,pierna de cordero,paletilla de cordero,cordero lechal|24|0|17|220|p
caldereta,caldereta de cordero,cordero guisado|16|5|11|320|p
kofta,kefta,kebab al plato|17|6|18|200|p
salmon ahumado con queso|17|2|14|80|p
salmon con verduras,salmon al horno con verduras|13|4|9|350|vpg
salmon a la naranja,salmon teriyaki,salmon en salsa|18|7|11|220|pg
trucha a la navarra,trucha con jamon|21|2|10|220|p
bacalao frito,bacalao rebozado,bunuelos de bacalao|17|12|11|160|p
bacalao dorado,bacalao a bras|11|11|13|250|p
merluza rebozada,merluza a la romana,merluza frita,pescado rebozado,pescado frito,fish and chips|15|12|10.5|200|p
merluza al horno,pescado al horno,lubina al horno,dorada al horno,dorada a la espalda|19|4|6|250|p
bonito con tomate,atun con tomate,bonito a la plancha,bonito|21|3|7|200|p
atun claro,lata de atun claro,bonito en aceite,atun en aceite de oliva|25|0|10|56|p
sardinas en aceite,sardinillas,sardinas en lata,caballa en aceite|23|0|15|80|p
boquerones,boquerones a la plancha,anchoas frescas|22|0|6|100|p
boquerones en vinagre|18|1.5|8|70|p
anchoas,anchoas en aceite,filetes de anchoa|26|0|12|20|p
arenque,arenques,salazones,mojama|24|1|12|40|p
suquet,suquet de peix,caldereta de pescado,zarzuela,cazuela de pescado|11|5|5|350|p
paella de marisco,paella de verduras,paella mixta,paella valenciana|7|21|5|350|p
arroz de marisco,arroz con marisco,arroz con bogavante|7|20|4|400|p
arroz con conejo,arroz con setas,arroz con bacalao|7|21|5|350|p
arroz a la cubana|5|20|6|400|
arroz tres delicias|5|22|5|280|
arroz con curry,arroz con salsa|3|26|4|250|
arroz con lentejas|6|22|1.5|300|i
arroz con atun|8|21|4|300|p
arroz con tomate|2.5|24|3|280|
arroz con huevo|5|24|5|280|p
arroz con frijoles,arroz congri,gallo pinto,moros y cristianos|5|24|3|300|i
arroz basmati,arroz jazmin,arroz largo|3|28|0.4|180|
risotto de setas,risotto de champinones|4|22|7|320|
fideos,fideos a la cazuela|6|17|5|320|
sopa de fideos,sopa de estrellitas|2|6|1|300|
pasta con verduras,macarrones con verduras,espaguetis con verduras|5|22|4|320|v
pasta con tomate,macarrones con tomate,espaguetis con tomate,pasta con tomate frito|5|25|3.5|300|
pasta con atun,macarrones con atun,espaguetis con atun|9|23|5|320|p
pasta con pollo,macarrones con pollo|11|21|5|330|p
pasta con gambas,espaguetis con gambas,espaguetis frutti di mare,pasta con marisco|9|22|5|330|p
pasta con salmon|10|21|9|330|p
pasta alfredo,fettuccine alfredo,pasta con nata,pasta cuatro quesos,pasta a los cuatro quesos|8|24|12|300|
pasta al ajo,espaguetis aglio e olio,espaguetis al ajillo|6|28|9|250|
pasta cacio e pepe,pasta amatriciana|9|27|10|280|
pasta fresca,pasta rellena|8|30|5|220|
lasana de carne,lasana bolonesa,lasana|8.5|13|8|350|p
lasana de verduras,lasana vegetal,lasana de espinacas|5.5|13|6.5|350|v
canelones de carne,canelones|8|13|8|300|p
canelones de espinacas,canelones de atun|6|13|7|300|
pizza hawaiana,pizza de atun,pizza de pollo,pizza vegetal,pizza de verduras|11|29|8|350|x
pizza margarita,pizza de queso,pizza|11|32|9|350|x
pizza casera|10|30|8|300|
pizza proteica,pizza fit|18|25|7|300|p
panini,piadina,porcion de pizza de pan|11|33|10|180|
coca,coca de verduras,coca de recapte,coca de trampo|6|32|11|150|
empanada argentina,empanada criolla|10|26|15|90|p
empanada de atun,empanada gallega,empanada de bonito|9|27|14|130|p
empanadilla,empanadillas|7|28|16|40|
pastel de verduras,quiche de verduras,tarta salada,quiche de espinacas|7|17|15|150|v
croquetas de pollo,croquetas de boletus,croquetas de queso,croquetas caseras|7|20|13|35|
bunuelos de queso,palitos de mozzarella,fingers de queso,mozzarella sticks,bolas de queso|12|24|18|100|x
patatas bravas,bravas|2.5|22|12|200|
patatas con mojo,papas arrugadas,papas con mojo,papas arrugas|2|20|5|220|
patatas con queso,patatas con bacon y queso,patatas con cheddar,patatas bacon cheese|6|24|16|250|x
patatas con huevo,patatas con jamon|6|18|10|280|p
patatas a la importancia,patatas en salsa verde,patatas viudas|3|16|6|300|
patatas al horno,patatas asadas con especias|2.5|22|4|200|
patatas paja|5|50|36|30|x
tortilla chips,totopos|7|60|25|40|x
ensaladilla de gambas|5|9|12|200|
sandwich de jamon y queso,sandwich mixto,bikini,croque monsieur|15|24|13|150|p
sandwich mixto con huevo,croque madame|15|20|15|200|p
sandwich de atun,sandwich de pollo,sandwich de pavo,sandwich de salmon|13|23|9|170|p
sandwich vegetal,sandwich club|9|20|12|220|
sandwich de nocilla,sandwich de crema de cacahuete,sandwich de mermelada|8|50|15|90|s
bocadillo de lomo,bocadillo de pollo,bocadillo de ternera|16|28|7|230|p
bocadillo de lomo con queso,bocadillo de pollo con queso,bocadillo de ternera con queso|17|26|11|250|p
bocadillo de queso,bocadillo de fuet,bocadillo de chorizo,bocadillo de salchichon|14|32|17|170|
bocadillo de bacon,bocadillo de bacon con queso,bocadillo de panceta|15|28|18|190|x
bocadillo de calamares|10|33|9|230|
bocadillo vegetal|8|26|8|250|
bocadillo de jamon con tomate,catalana,mollete con jamon,mollete|13|32|8|160|p
bocadillo de jamon y queso|16|31|12|180|p
bocadillo de salchichas,bocadillo de albondigas|11|29|12|220|
bocadillo de mortadela,bocadillo de pavo|12|34|7|160|
pan con jamon,pan con queso,tosta de jamon,tostada de jamon|15|31|9|100|p
tosta de aguacate,tostada de aguacate,avocado toast,tostada con aguacate|6|24|12|120|gv
tostada con aguacate y huevo,tosta de aguacate y huevo,tostada de aguacate y huevo|9|18|13|170|pgv
tostada con jamon y tomate,tostada con tomate y jamon|12|27|7|130|p
tostada con mermelada,tostada con mantequilla y mermelada,tostada con mantequilla|6|46|12|70|s
tostada con queso fresco,tostada con pavo|11|28|5|110|p
tostada con crema de cacahuete,tostada con nocilla|12|42|18|65|
pan bao,baos,bao de cerdo,bao de pollo|10|30|9|120|p
arepa,arepas,arepa rellena,reina pepiada|9|28|11|180|
cachapa,pupusa,pupusas|9|28|11|150|
tamal,tamales,hallaca|6|20|9|180|
ceviche de pescado,tiradito|14|6|1.5|220|p
aji de gallina,causa,causa limena|8|12|9|300|p
lomo saltado|11|13|7|400|p
bandeja paisa|11|16|12|600|p
feijoada|9|12|8|350|pi
moqueca,encocado|10|5|8|300|p
mole,pollo con mole,mole poblano|14|8|9|280|p
enchiladas,enchilada,chilaquiles|10|17|11|280|p
tacos al pastor,taco al pastor,tacos de carne,tacos de pollo,taco de pescado|12|19|9|100|p
quesadillas,quesadilla de pollo|15|24|15|130|p
fajitas de pollo,fajitas de ternera,fajita de pollo|12|18|7|200|p
burrito de carne,burrito de pollo|10|24|8|300|p
nachos con queso,nachos con carne,nachos con guacamole|8|30|18|250|x
guacamole con nachos|4|25|18|150|
tacos de cochinita|13|18|9|100|p
esquites,elote|4|18|8|180|
pad thai,pad thai de pollo,pad thai de gambas|8|22|6|380|p
curry thai,curry verde,curry rojo,massaman|9|7|10|350|p
curry de verduras,curry vegetal|3|10|7|300|v
curry de ternera,rendang,rogan josh|14|5|10|300|p
katsu curry,pollo katsu,tonkatsu|13|20|10|400|p
pollo tandoori,tandoori|24|3|7|220|p
samosa,samosas,pakora,pakoras|5|30|15|60|
biryani|9|21|6|400|p
palak paneer,paneer|10|6|14|280|p
raita|3|5|2.5|80|
cuscus con verduras,cuscus con pollo,cuscus con cordero|7|18|4|380|
tajine,tajin,tajine de cordero,tajine de pollo|13|8|8|350|p
pastela,bastela|13|22|15|180|
dolmas,hojas de parra|3|16|7|120|
baba ganoush,mutabal,babaganoush|2|7|12|60|v
falafel en pan de pita,pita de falafel,falafel con pan|9|30|10|250|i
gyros,gyro,pita gyros,souvlaki|14|18|11|280|p
spanakopita|8|20|18|130|
goulash,gulash|13|6|7|350|p
pierogi,pelmeni,varenyky|7|28|6|220|
borsch|3|7|3|350|v
kimchi,chucrut|1.5|4|0.3|60|v
bulgogi,barbacoa coreana|18|9|11|200|p
tteokbokki|4|34|3|280|
pollo frito coreano,korean fried chicken|18|20|16|250|p
japchae|4|22|6|280|
okonomiyaki,takoyaki|8|17|9|220|
yakitori|20|6|9|120|p
karaage|18|14|15|150|p
onigiri|4|34|2|110|
sushi variado,bandeja de sushi,california roll,rollo california|6|27|4|220|p
tataki,tataki de ternera|24|2|4|120|p
gyudon,oyakodon,katsudon|10|21|6|420|p
sopa pho,pho,bun bo|6|10|2|500|p
bun cha,ensalada vietnamita|9|15|5|350|p
rollitos vietnamitas,rollito vietnamita,summer rolls|6|20|2|80|
rollito de primavera,rollitos de primavera,lumpia|5|28|12|60|x
wantan,wantanes,wonton,wantan frito|8|30|17|20|x
dim sum,siu mai,har gow,xiaolongbao|10|21|8|25|p
pato pekin,pato laqueado|17|12|17|250|p
ternera con pimientos,ternera con salsa de ostras,ternera mongola|14|8|8|300|p
cerdo char siu,cerdo asado chino|22|12|11|150|p
gambas agridulces,gambas con salsa|11|15|8|250|p
tofu con verduras,tofu salteado|9|6|7|250|v
nasi goreng,mie goreng|7|24|7|350|
poke de salmon,poke de atun,poke de pollo,poke bowl|9|18|5|450|pv
bowl de quinoa,buddha bowl,bowl vegano|6|17|7|400|vi
acai bowl,bowl de acai|2.5|22|6|350|v
hamburguesa casera,burger casera,burger|18|14|12|220|p
hamburguesa sin pan,hamburguesa al plato,filete de hamburguesa,carne de hamburguesa|24|2|17|130|p
hamburguesa de pollo,hamburguesa de pavo|15|20|10|210|p
hamburguesa de pescado,mcfish,filete o fish|11|27|13|140|x
hamburguesa de lentejas,hamburguesa de garbanzos,hamburguesa vegetal|9|26|8|200|i
hamburguesa heura,beyond burger,hamburguesa beyond|13|17|13|210|p
mcmenu,happy meal|7|22|10|450|x
cuarto de libra,quarter pounder,mcroyal|15|19|13.5|200|px
cbo,mcextreme,big king,big tasty,grand mcextreme|14|17|17|290|px
long chicken,mccrispy,crispy chicken burger|12|23|14|210|px
wrap de pollo,twister,wrap cesar,wrap vegetal|10|24|10|220|
mcflurry,sundae,blizzard|3.5|27|7|200|sx
nuggets de pollo,nuggets|15|16|15|100|px
patatas fritas de mcdonalds,patatas del mcdonalds,patatas de burger king|3.4|38|15|115|x
montaditos,100 montaditos|10|28|10|70|
hot dog con queso,perrito con queso,perrito completo|11|21|18|170|px
salchipapas|7|18|17|300|x
poutine|6|22|11|300|x
corn dog,banderilla de salchicha|9|28|15|90|x
aros de cebolla|4|36|19|100|x
arroz inflado,cereales sin azucar,trigo inflado,espelta inflada|9|80|2|30|i
cereales de chocolate,choco krispies,chocapic,nesquik cereales|7|80|3.5|40|sx
cereales con miel,cheerios,cereales fitness,cereales de miel|8|78|4|40|s
cereales integrales,all bran,fibra|11|65|3.5|40|i
muesli sin azucar|11|60|9|50|i
granola proteica|20|45|18|50|p
porridge de avena,avena cocida,gachas de avena,avena con agua|2.8|12|1.6|250|i
avena con leche,porridge con leche|5|16|3.5|280|i
avena con platano,porridge con platano|4|20|3|300|vi
salvado de avena,salvado,salvado de trigo,germen de trigo|16|50|6|15|i
semillas de chia,chia,semillas de lino,linaza,sesamo,semillas de sesamo,semillas|18|10|38|10|g
pipas de calabaza,semillas de calabaza,pipas de girasol|27|13|48|25|g
nueces de macadamia,macadamia,nueces pecanas,pecanas,nueces de brasil,pinones|11|8|70|25|g
mix de frutos secos,coctel de frutos secos,frutos secos con pasas|16|28|38|30|g
castanas,castanas asadas|3|42|2.5|80|
crema de almendras,mantequilla de almendras,tahini,tahin,pasta de sesamo|22|11|54|15|g
crema de pistacho|10|44|38|20|s
cacao puro,cacao en polvo desgrasado|22|14|14|8|
chocolate 85,chocolate 90,chocolate 99,chocolate puro|11|22|50|20|g
chocolate blanco|7|58|32|25|sx
chocolate con almendras,chocolate con avellanas|9|46|36|25|sx
bombon,bombones|6|52|34|12|sx
toblerone,milka,lindt,lindor,after eight|5.5|58|31|25|sx
bounty,milky way,m&m,smarties,filipinos,crunch|5|64|24|40|sx
donettes,phoskitos,bollycao,tigreton,pantera rosa,bollo relleno|6|52|21|50|sx
palmerita,palmeritas,palmera de hojaldre|6|56|26|25|sx
xuxo,cana de crema,cana de chocolate,milhojas,profiteroles,petit choux,eclair|6|36|23|90|s
croissant de chocolate,croissant relleno,croissant con chocolate|7|46|25|90|sx
croissant con jamon y queso,croissant mixto|12|30|20|120|
croissant integral|8|42|19|60|s
berlina,bomba,berlina rellena|6|48|21|80|sx
cinnamon roll,rollo de canela|6|50|16|100|s
bizcocho de yogur,bizcocho casero,bizcocho de limon|6|48|17|70|s
bizcocho de chocolate,banana bread,pan de platano|5.5|48|16|70|s
plum cake,plumcake,sobao,sobaos,bizcocho industrial|5.5|50|24|45|sx
mantecado,mantecados,polvorones|7|52|28|25|s
galleta,galletas integrales,galletas digestive avena|8|64|18|10|s
galletas saladas,crackers,tuc,ritz|8|62|22|20|x
galletas sin azucar|8|66|17|10|
barquillo,barquillos,gofre de chocolate,neula|5|76|14|20|s
gofre con chocolate,gofre con nata|6|45|20|140|s
crepe salado,crepe de jamon y queso,galette|11|21|12|180|p
tortitas con sirope,tortitas con nata,tortitas con nutella|6|40|13|180|s
tarta de queso la vina,cheesecake,tarta de queso|6|26|25|120|s
tarta de santiago|10|42|24|90|s
tarta de cumpleanos,tarta de nata,tarta helada,san marcos,tarta de fresa|4|36|17|120|s
tarta de limon,lemon pie|4|42|15|110|s
tarta tres leches,tres leches|6|36|12|130|s
red velvet,carrot cake,sacher|4.5|46|21|110|s
banoffee,apple crumble,crumble|3|40|14|150|s
crema catalana,natillas caseras,creme brulee|4|19|8|150|s
arroz con leche casero|3.5|22|3|200|s
panna cotta,pannacotta|3|18|19|120|s
cuajada con miel|4.5|17|4.8|140|s
yogur con miel,yogur griego con miel|5|15|7|140|s
yogur con granola,yogur griego con granola|7|20|7|180|
yogur con fruta,yogur con frutas,yogur con platano|3.8|10|2|220|v
yogur de soja,yogur vegetal,yogur de coco|4|5|2.5|125|
yogur proteico de chocolate,pudding de proteinas,pudin de proteinas,flan proteico|10|8|1.5|180|p
batido proteico,batido de proteinas listo,batido proteico hacendado,yopro|8|5|0.5|300|p
mousse proteica|11|9|3|130|p
helado proteico|7|18|4|120|p
helado de yogur,yogur helado,frozen yogurt|3.5|22|3|150|s
sorbete,sorbete de limon|0.5|28|0.3|100|s
helado de chocolate,helado de vainilla,helado de fresa,helado de nata,bola de helado|3.8|25|11|70|s
batido de helado,milkshake,batido de fresa,batido de vainilla|3.5|18|4|300|s
tarrina de helado,ben & jerrys,haagen dazs|4.5|26|16|100|sx
leche frita|5|28|8|100|s
pestino,rosquillas de anis,rosquillas fritas|6|54|20|30|s
fruta escarchada,fruta confitada|0.5|78|0.2|25|s
fruta en almibar,melocoton en almibar,pina en almibar|0.5|17|0.1|150|s
compota,compota de manzana,pure de frutas,potito|0.4|16|0.2|100|v
batido verde,zumo verde|1|8|0.4|300|v
zumo de tomate|0.8|3.5|0.1|200|v
zumo de naranja,zumo de naranja natural|0.7|10|0.2|200|v
zumo de manzana,zumo de uva,zumo de melocoton,zumo de pina,zumo de brick,zumo envasado|0.3|11.5|0.1|200|s
limonada|0.1|10|0|250|s
mosto,bitter kas|0.2|14|0|200|s
gaseosa,casera|0|0|0|250|
cola cao turbo,cola cao zero|5|6|1.8|210|
nesquik,colacao|3.4|11.5|1.9|220|s
chocolate con churros|4.5|29|14|280|s
cafe bombon|3|22|3.5|70|s
cafe con leche desnatada|2.3|3.5|0.1|180|
cafe con leche de avena,latte de avena,cafe con bebida de avena|0.7|5|1.1|200|
cafe con leche de soja,cafe con leche de almendras|1.5|1.5|0.8|200|
cafe con nata,cafe vienes,cafe irlandes|1|6|8|180|
moka,mocaccino,mochaccino,caramel macchiato,cafe starbucks|2.8|12|3.5|350|s
cafe con hielo y leche,iced latte|1.8|2.8|1|250|
chai latte,te con leche,chai|2|8|1.5|250|s
leche con miel|3.2|12|1.6|220|s
leche de coco|2|4|18|100|
leche evaporada|7|10|7.5|50|
leche condensada|8|55|8.5|20|s
leche en polvo|26|38|27|25|p
leche de arroz,leche de avellanas,bebida de arroz|0.4|10|1.2|200|
leche proteica|6|5|0.2|250|p
nata montada,nata con azucar|2.5|12|31|30|s
nata para cocinar|2.8|4|18|50|
margarina|0.3|0.5|60|10|x
manteca,manteca colora,lardo|2|0|90|10|
aceite de coco,aceite de girasol,ghee|0|0|100|10|
queso azul,roquefort,gorgonzola,cabrales|20|1|30|30|p
queso idiazabal,queso manchego curado,queso viejo,queso anejo,queso pecorino|28|0.5|37|40|p
queso tierno,queso semicurado,torta del casar,queso de oveja|23|1|31|40|p
queso mascarpone,mascarpone|5|4|43|30|
queso ricota,ricotta|9|4|10|80|p
queso halloumi,halloumi|22|2|25|80|p
mozzarella light,mozzarella rallada light|22|2|9|50|p
queso havarti light,queso en lonchas light,queso proteico|30|2|9|40|p
queso vegano|1|20|22|30|x
queso frito,camembert frito,provoleta|17|14|24|100|p
tabla de quesos|24|2|32|80|p
tabla de embutidos,tabla de ibericos,surtido de ibericos|28|1.5|28|80|p
tabla mixta,tabla de quesos y embutidos|26|2|30|90|p
croquetas de cocido,croquetas de setas,croquetas de espinacas|6|21|12|35|
pincho moruno,brocheta de carne,brocheta de cerdo|24|2|10|90|p
brocheta de pollo,brocheta de pavo|25|3|6|100|p
gilda|6|2|10|25|
chopito,rabas de calamar|13|15|13|150|p
sepia con alioli,calamares a la plancha,calamar|17|3|8|180|p
pulpo con cachelos,pulpo con patata|12|10|5|250|p
gambas a la plancha,langostinos cocidos,langostinos a la plancha,gambon,gambones,carabineros,cigalas|21|0.5|2|120|p
gambas rebozadas,gambas gabardina,langostinos rebozados,langostinos en tempura|13|18|13|130|p
cangrejo,centollo,buey de mar,necoras,bogavante,langosta|19|0.5|1.5|150|p
ostras,ostra|9|5|2.5|20|p
vieiras,zamburinas,volandeiras|17|5|4|80|p
percebes|14|1|1|100|p
mejillones a la marinera,mejillones con tomate,tigres|10|8|6|200|p
gulas,angulas,gulas al ajillo|10|9|11|100|x
caviar|24|4|18|15|p
seitan a la plancha,filete de seitan|24|6|3|125|p
tofu ahumado|17|2|10|100|p
tofu sedoso|5|2|3|125|p
natto,edamames|12|9|5|100|pi
quorn,proteina vegetal,tiras vegetales,carne vegetal,not chicken|18|6|7|120|p
salchichas veganas,salchichas de tofu|16|6|13|80|p
salchichas de pollo,salchichas de pavo|13|4|14|50|px
pechuga de pollo a la plancha con arroz|18|15|3|350|p
pollo con brocoli|17|3|5|300|pv
pollo con arroz y verduras,arroz con pollo y verduras|10|16|4|380|pv
polenta|2.5|15|1.5|250|
espelta,trigo sarraceno,sarraceno,mijo,cebada,amaranto|4|23|1|180|i
centeno,pan de espelta,pan de semillas,pan de masa madre,pan rustico,pan de pueblo,hogaza,chapata,pan gallego|9|50|2.5|50|
pan de cristal,pan tumaca,pan con tomate y aceite|8|38|9|90|
pan de hamburguesa,pan de perrito,pan de leche,medianoche|8.5|49|5|60|
pan rallado|12|72|4|20|
pan sin gluten|3|48|6|50|
pan proteico|24|12|9|40|p
palitos de pan,grisines,tostas,pan wasa,wasa,krisprolls|11|68|7|15|
tortitas de maiz inflado,tortitas de legumbres,tortitas de lentejas|10|76|3|9|i
tortilla de avena,tortitas de avena y claras|13|20|4|180|pi
wrap integral,tortilla integral|9|46|7|60|i
bebida isotonica,powerade|0|5|0|500|s
gel energetico,gel|0|55|0|40|s
barrita energetica|7|62|13|40|s
gainer,ganador de peso|22|68|4|75|s
bcaa,aminoacidos,glutamina,preentreno,electrolitos|0|0|0|5|
colageno|90|0|0|10|p
proteina vegana,proteina vegetal en polvo|76|6|7|30|p
tarta de proteina,brownie proteico,cookie proteica,galleta proteica|22|32|16|60|p
barrita de cereales con chocolate|6|66|15|25|sx
focaccia de recco,focaccia di recco,focaccia de recco de queso,focaccia de recco de queso stracchino,focaccia de recco con queso,focaccia de recco con stracchino,focaccia de queso,focaccia al formaggio,focaccia col formaggio,focaccia de stracchino,focaccia de queso stracchino,focaccia rellena,focaccia rellena de queso,focaccia rellena de queso stracchino,focaccia con queso|11|30|17|300|
ensalada de pulpo,ensalada de pulpo con patatas,ensalada de pulpo y patatas,ensalada de pulpo cocido,ensalada de pulpo cocido con patatas,ensalada de pulpo con patatas a la genovesa,ensalada de pulpo cocido con patatas a la genovesa,ensalada de patatas y pulpo,pulpo con patatas a la genovesa|9.5|9|6.5|250|p
farinata,faina|9|30|11|150|i
pansoti,pansotti|7|28|12|250|
trofie al pesto,trofie|7|29|12|280|
arancini,arancino|7|27|11|130|
suppli|8|26|11|100|
vitello tonnato|18|2|13|180|p
tagliata,tagliata de ternera|25|0.5|12|200|p
cacio e pepe,pasta cacio e pepe,espaguetis cacio e pepe|10|30|12|280|
gelato|3.5|25|9|120|s
panzerotti,panzerotto|9|32|14|150|
cannoli,cannolo|7|36|20|80|s
gnocchi|4|29|2|250|
spaghetti alle vongole,vongole,espaguetis con almejas,espaguetis a las vongole|8|24|5|300|p
fritto misto,frito mixto,frito mixto de pescado,fritura de pescado|15|13|13|220|p
bruschetta|6|30|8|90|
caponata|1.5|9|8|200|v
porchetta|24|1|20|120|p
stracchino,crescenza|18|0.5|25|60|p
saltimbocca|22|3|13|180|p
prosciutto con melon|6|6|4|250|vp
cantucci|10|62|16|25|s
affogato|3.5|22|8|130|s
sfogliatella|7|42|17|90|s
bistecca a la florentina,bistecca|26|0|14|300|p
tramezzino,tramezzini|9|26|14|120|
pizza al taglio|10.5|32|10|180|x`;
