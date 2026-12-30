// Genera app/js/logos.js con los logotipos de las marcas. Solo se usa al añadir o cambiar alguno.
//   mkdir /tmp/ic && cd /tmp/ic && npm init -y && npm i --ignore-scripts @thesvg/icons @iconify-json/cbi @iconify-json/arcticons svgo
//   node herramientas/logos.mjs /tmp/ic
// Fuentes: thesvg.org (MIT), elax46/custom-brand-icons (MIT) y Arcticons (CC BY-SA 4.0). Los logotipos son marcas de sus dueños.
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL, fileURLToPath } from 'url';
const src = path.resolve(process.argv[2]), { optimize } = createRequire(src + '/')('svgo'), out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app/js/logos.js');
// clave | origen (t: thesvg, c: cbi, a: arcticons, l: herramientas/logos; .variante) | fondo | color del símbolo, o nada para dejar los suyos | tamaño % | nombres. «=» exige que el nombre sea justo ese.
const T = `
netflix|t:netflix|#0b0b0b||58|netflix
spotify|t:spotify|#121212||66|spotify
disney|t:disney-plus|#0c1f6b|#fff|86|disney plus,=disney
prime|t:prime-video|#0a78b8|#fff|84|prime video,amazon prime,=prime
max|t:hbo-max.mono|#0a0a0a|#fff|76|hbo max,hbo,=max
youtube|t:youtube|#fff||70|youtube
dazn|t:dazn|#0c161c||64|dazn
movistar|t:movistar.mono|#019df4|#fff|68|movistar
claude|t:claude.mono|#d97757|#fff|62|claude,anthropic
chatgpt|t:openai-chatgpt.mono|#fff|#0d0d0d|64|chatgpt,chat gpt,openai
googleone|t:google-one|#fff||58|google one
drive|t:google-drive|#fff||62|google drive
icloud|t:icloud.mono|#3693f3|#fff|70|icloud
github|t:github.mono|#181717|#fff|68|github
microsoft|t:microsoft|#fff||54|microsoft 365,office 365,microsoft,onedrive
copilot|t:microsoft-365-copilot|#fff||66|=copilot,microsoft copilot
whoop|t:whoop|#0b0b0b|#fff|70|whoop
strava|t:strava.mono|#fc4c02|#fff|62|strava
playstation|t:playstation.mono|#0070d1|#fff|68|playstation,ps plus,psn
xbox|t:xbox.default|#fff||66|xbox,game pass
nintendo|t:nintendo.default|#e60012|#fff|84|nintendo
applemusic|t:apple-music|#fff||100|apple music
appletv|t:apple-tv.mono|#0b0b0b|#fff|66|apple tv
apple|t:apple.mono|#0b0b0b|#fff|58|apple,app store
crunchyroll|t:crunchyroll.mono|#ff5e00|#fff|64|crunchyroll
twitch|t:twitch.mono|#9146ff|#fff|58|twitch
audible|t:audible.mono|#f8991c|#fff|70|audible
dropbox|t:dropbox.mono|#0061ff|#fff|64|dropbox
notion|t:notion.mono|#fff|#0d0d0d|64|notion
canva|t:canva|#fff||78|canva
adobe|t:adobe.default|#eb1000|#fff|56|adobe,photoshop,lightroom
onepassword|t:1password.mono|#1a5fd8|#fff|66|1password
bitwarden|t:bitwarden.mono|#175ddc|#fff|58|bitwarden
nordvpn|t:nordvpn.mono|#4687ff|#fff|66|nordvpn,nord vpn
proton|t:proton.mono|#6d4aff|#fff|56|proton,protonmail,protonvpn
linkedin|t:linkedin|#fff||100|linkedin
duolingo|t:duolingo|#fff||100|duolingo
headspace|t:headspace|#fff||60|headspace
orange|t:orange|#0b0b0b||70|=orange,orange espana,orange fibra
vodafone|t:vodafone.mono|#e60000|#fff|70|vodafone
o2|t:o2.mono|#0a1f8f|#fff|62|=o2,o2 fibra,o2 movil
skyshowtime|c:sky-showtime|#1b0f3b|#fff|70|skyshowtime,sky showtime
mubi|t:mubi.mono|#fff|#0d0d0d|58|mubi
plex|t:plex.mono|#1f2326|#ebaf00|76|=plex
tidal|t:tidal.mono|#0b0b0b|#fff|66|tidal
deezer|t:deezer.mono|#a238ff|#fff|66|deezer
soundcloud|t:soundcloud.mono|#ff5500|#fff|76|soundcloud
gemini|t:google-gemini|#fff||62|gemini
perplexity|t:perplexity.mono|#1f4e54|#fff|60|perplexity
cursor|t:cursor.mono|#0b0b0b|#fff|62|=cursor
midjourney|t:midjourney.dark|#fff|#0d0d0d|70|midjourney
elevenlabs|t:elevenlabs.mono|#0b0b0b|#fff|50|elevenlabs
grok|t:grok.dark|#0b0b0b|#fff|64|=grok
suno|t:suno.mono|#0b0b0b|#fff|60|=suno
mistral|t:mistral-ai|#fff||64|mistral
figma|t:figma|#1e1e1e||58|figma
substack|t:substack.mono|#ff6719|#fff|52|substack
patreon|t:patreon.mono|#0b0b0b|#fff|56|patreon
telegram|t:telegram|#fff||72|telegram
x|t:x.mono|#0b0b0b|#fff|54|=x,twitter,x premium
cloudflare|t:cloudflare|#fff||76|cloudflare
vercel|t:vercel.mono|#0b0b0b|#fff|56|vercel
steam|t:steam.mono|#14284b|#fff|68|=steam,steam games
epic|t:epic-games.mono|#1b1b1b|#fff|60|epic games
ea|t:ea.mono|#0b0b0b|#fff|72|ea play,=ea
peloton|t:peloton.mono|#0b0b0b|#fff|62|peloton
komoot|t:komoot.mono|#6aa127|#fff|68|komoot
fitbit|t:fitbit.mono|#00b0b9|#fff|62|fitbit
garmin|t:garmin.mono|#0b0b0b|#fff|80|garmin
tinder|t:tinder.mono|#fd5564|#fff|58|tinder
mercadona|t:mercadona|#fff||84|mercadona
carrefour|t:carrefour|#fff||76|carrefour
lidl|t:lidl|#fff||74|lidl
aldi|t:aldi-nord.mono|#0a3a8c|#fff|68|aldi
zara|t:zara.mono|#0b0b0b|#fff|76|zara
ikea|t:ikea.mono|#ffdb00|#0058a3|82|ikea
decathlon|t:decathlon-logo.default|#3643ba|#fff|68|decathlon
corteingles|t:el-corte-ingles|#fff||82|el corte ingles,corte ingles
mediamarkt|t:mediamarkt.mono|#df0000|#fff|68|mediamarkt,media markt
aliexpress|t:aliexpress.default|#e52f04||100|aliexpress
ebay|t:ebay|#fff||80|ebay
vinted|t:vinted.mono|#007782|#fff|56|vinted
amazon|t:amazon|#fff||78|amazon,amzn
shein|a:shein|#0b0b0b|#fff|82|shein
temu|a:temu|#fb7701|#fff|82|temu
wallapop|a:wallapop|#13c1ac|#fff|86|wallapop
nike|t:nike.mono|#0b0b0b|#fff|74|nike
adidas|t:adidas.mono|#0b0b0b|#fff|64|adidas
fnac|t:fnac|#fff||62|fnac
uber|t:uber.mono|#0b0b0b|#fff|74|=uber,uber trip,uber one
ubereats|t:uber-eats.mono|#06c167|#0b0b0b|70|uber eats
bolt|t:bolt.dark|#34d186|#0b0b0b|76|=bolt,bolt eu
cabify|a:cabify|#7145d6|#fff|82|cabify
glovo|t:glovo.mono|#ffc244|#00a082|58|glovo
justeat|t:just-eat.mono|#ff8000|#fff|62|just eat
deliveroo|t:deliveroo.mono|#00ccbc|#fff|62|deliveroo
airbnb|t:airbnb.mono|#ff5a5f|#fff|60|airbnb
booking|t:bookingdotcom|#fff||100|booking
tripadvisor|t:tripadvisor.mono|#34e0a1|#0b0b0b|70|tripadvisor
iberia|t:iberia|#fff||72|=iberia,iberia express,iberia lineas,vuelo iberia,vuelo con iberia
ryanair|t:ryanair.mono|#073590|#f1c933|68|ryanair
easyjet|t:easyjet.mono|#ff6600|#fff|82|easyjet
renfe|a:renfe|#6d1a5c|#fff|84|renfe
caixabank|t:caixabank|#fff||68|caixabank,la caixa
bbva|t:bbva|#072146|#fff|74|bbva
santander|t:santander|#ec0000|#fff|84|=santander,banco santander
sabadell|a:banco-sabadell|#0a6fc7|#fff|84|sabadell
openbank|a:openbank|#e3003a|#fff|84|openbank
ing|a:ing|#ff6200|#fff|84|=ing,ing direct,ing bank
traderepublic|t:trade-republic|#0b0b0b|#fff|60|trade republic
revolut|t:revolut.mono|#0b0b0b|#fff|56|revolut
n26|t:n26.mono|#36a18b|#fff|66|n26
paypal|t:paypal|#fff||58|paypal
correos|c:correos|#ffcd00|#002e6d|70|correos,correos express
dhl|t:dhl.mono|#ffcc00|#d40511|84|dhl
ups|t:ups|#fff||60|=ups,ups espana
fedex|t:fedex.mono|#4d148c|#fff|80|fedex
mcdonalds|t:mcdonald-s|#c8102e|#ffc72c|64|mcdonalds,mcdonald s
starbucks|t:starbucks|#fff||80|starbucks
burgerking|t:burger-king|#f5ebdc||68|burger king
dominos|t:dominos.default|#fff||66|dominos,domino s
subway|t:subway.default|#fff||84|=subway
shell|t:shell|#fff||66|=shell,gasolinera shell
samsung|t:samsung.mono|#1428a0|#fff|82|samsung
gmail|t:gmail|#fff||64|gmail
gcal|t:google-calendar|#fff||64|google calendar
whatsapp|t:whatsapp|#fff||66|whatsapp
instagram|t:instagram|#fff||62|instagram
tiktok|t:tiktok.mono|#0b0b0b|#fff|56|tiktok
meta|t:meta.mono|#0866ff|#fff|70|=meta,meta ai,meta quest
todoist|t:todoist.mono|#e44332|#fff|62|todoist
surfshark|t:surfshark.mono|#178a9e|#fff|58|surfshark
hevy|t:hevy.mono|#0b0b0b|#fff|70|hevy
allianz|t:allianz|#003781|#fff|70|allianz
axa|t:axa|#00008f|#fff|72|=axa,axa seguros,seguro axa
toyota|t:toyota.mono|#eb0a1e|#fff|72|toyota
google|t:google.default|#fff||60|google
idealista|l:idealista|#dcf644||74|idealista
fotocasa|l:fotocasa|#3d44ac||66|fotocasa
yaencontre|l:yaencontre|#e6005c||72|yaencontre
habitaclia|l:habitaclia|#f26a0f||68|habitaclia
milanuncios|l:milanuncios|#1f8f55||72|milanuncios
`.trim().split('\n').map(l => l.split('|'));
const J = n => JSON.parse(fs.readFileSync(path.join(src, 'node_modules/@iconify-json', n, 'icons.json'))), set = { c: J('cbi'), a: J('arcticons') };
const raw = async o => {
  const [k, r] = [o[0], o.slice(2)]; if (k === 'l') return fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'logos', r + '.svg'), 'utf8'); if (k === 't') { const [n, v] = r.split('.'), m = await import(pathToFileURL(path.join(src, 'node_modules/@thesvg/icons/dist', n + '.js'))); const s = v ? m.variants[v] : m.svg; if (!s) throw new Error('Sin variante ' + o); return s; }
  const j = set[k], i = j.icons[r]; if (!i) throw new Error('Falta ' + o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${i.width || j.width || 16} ${i.height || j.height || 16}">${i.body}</svg>`;
};
/** Un solo color: se cambia todo relleno y trazo que no sea «none» o el blanco de fondo. */
const paint = (s, c) => { const f = v => /none|url/.test(v) ? v : c; s = s.replace(/<style[\s\S]*?<\/style>/g, m => m.replace(/(fill|stroke):\s*([^;}]+)/g, (_, p, v) => `${p}:${f(v)}`)).replace(/\b(fill|stroke)="([^"]*)"/g, (_, p, v) => `${p}="${f(v)}"`).replace(/\b(fill|stroke):\s*([^;"]+)(?=[;"])/g, (_, p, v) => `${p}:${f(v)}`); return s.replace(/<svg\b([^>]*)>/, (m, a) => /\bfill="/.test(a) ? m : `<svg${a} fill="${c}">`); };
const L = []; let big = 0;
for (const [k, o, bg, c, size, al] of T) {
  let s = await raw(o); if (c) s = paint(s, c);
  s = optimize(s, { multipass: true, floatPrecision: 2, plugins: [{ name: 'preset-default', params: { overrides: { cleanupIds: true } } }, 'removeTitle', 'removeDimensions', 'removeXlink', { name: 'removeAttrs', params: { attrs: ['class:.*unused', 'data-.*', 'role', 'aria-.*'] } }] }).data;
  if (/<image|<script|href="http|<foreignObject/i.test(s)) throw new Error('No vale ' + k); if (s.length > 6000) console.log('grande', k, s.length); big += s.length;
  L.push(`  ${k}: ['${bg}', ${size}, '${al}', ${JSON.stringify(s).replace(/\\"/g, "'").replace(/^"|"$/g, '`')}]`);
}
fs.writeFileSync(out, `// Logotipos de marcas: fondo, tamaño, nombres y dibujo. Generado por herramientas/logos.mjs, no editar a mano.\n// Dibujos de thesvg.org (MIT), custom-brand-icons (MIT) Arcticons (CC BY-SA 4.0), Papirus y Lawnicons (Apache 2.0). Textos de licencia: https://github.com/Ale-17/norte/blob/main/LICENCIAS.md\nexport const LOGOS = {\n${L.join(',\n')}\n};\n`);
console.log(L.length, 'marcas', Math.round(big / 1000) + ' KB');
