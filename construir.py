"""Construye docs/, lo que publica GitHub Pages. Uso: python construir.py"""
import hashlib, json, pathlib, re, shutil

R = pathlib.Path(__file__).parent
A, M, O = R / 'app', R / 'movil_src', R / 'docs'
# Las acciones de la pantalla comparten un solo espacio de nombres: dos módulos no pueden usar el mismo.
sitios = {}
for f in sorted((A / 'js').glob('*.js')):
    for n in re.findall(r'\bact\.(\w+) = ', f.read_text('utf8')):
        sitios.setdefault(n, set()).add(f.name)
A_PROPOSITO = {'askai', 'diaai'}  # views-ai.js las cambia por las de la IA propia
if choques := {n: sorted(s) for n, s in sitios.items() if len(s) > 1 and n not in A_PROPOSITO}:
    raise SystemExit(f'Acciones con el mismo nombre en dos módulos: {choques}')

if O.exists():
    shutil.rmtree(O)
shutil.copytree(A, O)
for f in ('own.js', 'google.js', 'own.css'):
    shutil.copy(M / f, O / f)
shutil.copytree(M / 'iconos', O / 'iconos')

ico = lambda n, s, p: {'src': f'iconos/{n}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': p}
atajo = lambda n, a: {'name': n, 'url': f'./?app&a={a}', 'icons': [{'src': 'iconos/norte-192.png', 'sizes': '192x192', 'type': 'image/png'}]}
(O / 'manifest.webmanifest').write_text(json.dumps({
    'id': './', 'name': 'Norte', 'short_name': 'Norte', 'description': 'Tu día, tus gastos, tus comidas y tus entrenos.', 'lang': 'es', 'dir': 'ltr',
    'start_url': './?app', 'scope': './', 'display': 'standalone', 'orientation': 'portrait', 'background_color': '#0b1236', 'theme_color': '#0b1236', 'categories': ['lifestyle', 'productivity'],
    'icons': [ico('norte-192', 192, 'any'), ico('norte-512', 512, 'any'), ico('recorte-192', 192, 'maskable'), ico('recorte-512', 512, 'maskable'), ico('mono-512', 512, 'monochrome')],
    'shortcuts': [atajo('Gasto', 'gasto'), atajo('Comida', 'comida'), atajo('Entreno', 'entreno'), atajo('Apuntar', 'apuntar')],
    'share_target': {'action': './compartir', 'method': 'POST', 'enctype': 'multipart/form-data', 'params': {'title': 'titulo', 'text': 'texto', 'url': 'enlace'}},
}, ensure_ascii=False, indent=1), 'utf8', newline='\n')

p = O / 'index.html'
s = p.read_text('utf8')
def cambia(a, b):
    global s
    assert s.count(a) == 1, a
    s = s.replace(a, b)
csp = "default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; frame-src https://accounts.google.com/gsi/; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob: https://static.tvmaze.com https://covers.openlibrary.org https://archive.org https://*.archive.org https://upload.wikimedia.org; connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://accounts.google.com/gsi/ https://gmail.googleapis.com https://www.googleapis.com/calendar/ https://*.workers.dev https://api.open-meteo.com https://geocoding-api.open-meteo.com https://api.tvmaze.com https://openlibrary.org https://www.wikidata.org https://en.wikipedia.org; object-src 'none'; base-uri 'none'; form-action 'none'"
cambia('<meta charset="utf-8">', f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="{csp}">\n<meta name="robots" content="noindex">')
cambia('<link rel="stylesheet" href="css/app.css">', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="iconos/norte-192.png">\n<link rel="apple-touch-icon" href="iconos/recorte-192.png">\n<link rel="stylesheet" href="css/app.css">\n<link rel="stylesheet" href="own.css">\n<script src="own.js"></script>\n<script src="google.js"></script>')
cambia('<div id="toast"', '''<div id="instalar" hidden><div><img src="iconos/norte-512.png" alt=""><h1>Norte</h1><p class="ini">Tus datos se quedan en este móvil.</p><p class="fin">Lista. Ábrela desde tu pantalla de inicio.</p></div>
<div><button id="i-si">Instalar</button><small class="man">En Chrome, toca ⋮ y «Instalar y crear acceso directo».</small><button id="i-no">Usar sin instalar</button></div></div>
<div id="toast"''')
s = re.sub(r'<meta name="claude:search".*?>\n', '', s)
p.write_text(s, 'utf8', newline='\n')

files = sorted(f.relative_to(O).as_posix() for f in O.rglob('*') if f.is_file())
h = hashlib.sha256()
for f in files:
    h.update(f.encode()); h.update((O / f).read_bytes())
sw = (M / 'sw.js').read_text('utf8')
news = json.dumps(json.loads((M / 'novedades.json').read_text('utf8')), ensure_ascii=False)
h.update(sw.encode() + news.encode())
lista = ['./'] + [f for f in files if f != 'index.html']
(O / 'sw.js').write_text(sw.replace('__VERSION__', h.hexdigest()[:10]).replace('__FILES__', json.dumps(lista)).replace('__NEWS__', news), 'utf8', newline='\n')
(O / '.nojekyll').write_text('')
# Cabeceras para la dirección propia en Cloudflare. GitHub Pages las ignora. No va en la lista del trabajador de servicio.
(O / '_headers').write_text('''/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  X-Robots-Tag: noindex
/manifest.webmanifest
  Access-Control-Allow-Origin: https://ale-17.github.io
''', 'utf8', newline='\n')
print(len(files) + 2, 'archivos', h.hexdigest()[:10])
