"""Lanza todas las pruebas en un Chrome sin ventana. Uso: python tests/correr.py"""
import functools, glob, http.server, os, pathlib, re, shutil, subprocess, sys, tempfile, threading
R = pathlib.Path(__file__).resolve().parent.parent; H = os.path.expanduser('~')
B = [os.environ.get('CHROME'), *map(shutil.which, ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome')),
     *sorted(glob.glob(H + '/.cache/ms-playwright/chromium-*/chrome-linux*/chrome') + glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'), reverse=True),
     '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', r'C:\Program Files\Google\Chrome\Application\chrome.exe']
chrome = next((b for b in B if b and os.path.exists(b)), None)
if not chrome: sys.exit('Falta Chrome. Instala uno (por ejemplo, npx playwright install chromium) o indica su ruta en CHROME.')
PAG = b"""<!DOCTYPE html><iframe src="/tests/index.html"></iframe><script>
const f = document.querySelector('iframe'), t = setInterval(() => { const d = f.contentDocument; if (/^\\d+ fallos/.test(d?.title)) { clearInterval(t); fetch('/_fin', { method: 'POST', body: d.getElementById('o').textContent }); } }, 100);
</script>"""
fin, out = threading.Event(), []
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript'}
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path != '/_correr': return super().do_GET()
        self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(PAG)
    def do_POST(self):
        out.append(self.rfile.read(int(self.headers['Content-Length'])).decode('utf8')); self.send_response(204); self.end_headers(); fin.set()
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(R))); threading.Thread(target=s.serve_forever, daemon=True).start()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    p = subprocess.Popen([chrome, '--headless=new', '--disable-gpu', '--no-first-run', *(['--no-sandbox'] if hasattr(os, 'geteuid') and os.geteuid() == 0 else []), f'--user-data-dir={t}', f'http://127.0.0.1:{s.server_port}/_correr'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    fin.wait(60); p.terminate(); p.wait()
if not out: sys.exit('Las pruebas no han terminado en 60 segundos. Abre /tests/ en un navegador para ver el error.')
sys.stdout.reconfigure(encoding='utf8'); L = out[0].splitlines(); print(L[0])
for i, l in enumerate(L):
    if l.startswith('FALLO'): print(*L[i:i + 3], sep='\n')
sys.exit(not re.search(r', 0 fallos', L[0]))
