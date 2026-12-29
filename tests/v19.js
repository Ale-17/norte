// Dirección propia: a dónde se muda y a quién contesta el servidor.
import { guess, FROM } from '../app/js/move.js';
import { env, KEY } from './whoop-sim.js';
import worker from '../servidor/worker.js';

export async function run(eq) {
  eq('mudanza: dirección hermana del servidor', ['https://norte-whoop.ejemplo.workers.dev', 'otro.ejemplo.workers.dev', 'https://malo.example', ''].map(guess), ['https://norte.ejemplo.workers.dev', 'https://norte.ejemplo.workers.dev', '', '']);
  const ask = async (origin, url = 'https://norte-whoop.ejemplo.workers.dev/avisos') => { const r = await worker.fetch({ url, method: 'OPTIONS', headers: new Headers(origin ? { origin } : {}), text: async () => '' }, { ...env, NORTE_CLAVE: KEY }); return [r.status, r.headers.get('access-control-allow-origin')]; }, N = 'https://norte.ejemplo.workers.dev';
  eq('mudanza: el servidor contesta a las dos direcciones', [await ask(FROM), await ask(N)], [[204, FROM], [204, N]]);
  eq('mudanza: y a nadie más', [await ask('https://norte.otra.workers.dev'), await ask('https://malo.ejemplo.workers.dev'), await ask('http://norte.ejemplo.workers.dev'), await ask(''), await ask('https://norte.example', 'https://x.example/avisos')].map(x => x[0]), [403, 403, 403, 403, 403]);
}
