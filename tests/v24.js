// Copia automática: cifrado en el móvil, puerta del servidor y cuántas se guardan. Datos ficticios.
import * as CP from '../app/js/copy.js';
import worker from '../servidor/worker.js';
import { env, rows, KEY } from './whoop-sim.js';

export async function run(eq) {
  const code = CP.newCode(), h = CP.head(), key = await CP.keyOf(code, h.salt), text = JSON.stringify({ app: 'norte', data: { tx: [{ id: 'a', title: 'Café secreto ñ', amount: 2 }] } }), body = await CP.pack(text, key, h), o = JSON.parse(body);
  eq('copia: se abre con el código, también en minúsculas y sin guiones', [await CP.unpack(body, await CP.keyOf(code.toLowerCase().replace(/-/g, ' '), o.salt)) === text, await CP.unpack(body, key) === text], [true, true]);
  eq('copia: otro código o un bloque tocado no la abren', [await CP.unpack(body, await CP.keyOf(CP.newCode(), o.salt)), await CP.unpack(JSON.stringify({ ...o, at: o.at + 1 }), key)], [null, null]);
  eq('copia: nada legible y la llave no se puede sacar', [/secreto|norte"/.test(body), body.includes(CP.cleanCode(code)), key.extractable], [false, false, false]);
  eq('copia: cada copia cifra distinto', (await CP.pack(text, key, h, o.at)) === body, false);
  const at = Date.parse('2027-02-17T09:00:00Z'); eq('copia: cuándo toca', [CP.due({}, at), CP.due({ ok: at - 36e5 }, at), CP.due({ ok: at - 7 * 36e5 }, at), CP.due({ ok: Date.parse('2027-02-16T22:30:00Z') }, Date.parse('2027-02-16T23:30:00Z'))], [true, false, true, true]);

  const O = 'https://ale-17.github.io', day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const call = async (method, q = '', b = '', hd = {}) => { const r = await worker.fetch({ url: 'https://norte.example/copia' + q, method, headers: new Headers({ origin: O, authorization: 'Bearer ' + KEY, ...hd }), text: async () => b }, { DB: env.DB, NORTE_CLAVE: KEY }), t = await r.text(); return [r.status, t ? JSON.parse(t) : null, t]; };
  const Q = (d, k = h.kid) => `?dia=${d}&llave=${k}`, had = new Map(rows);
  try {
    eq('copia: solo Norte con su clave', [(await call('GET', '', '', { origin: 'https://malo.example' }))[0], (await call('GET', '', '', { authorization: 'Bearer no' }))[0], (await call('POST'))[0]], [403, 401, 405]);
    eq('copia: va y vuelve igual', [(await call('PUT', Q(day(0)), body))[0], (await call('GET', Q(day(0))))[2] === body, (await call('GET'))[1].copias.map(x => [x.dia, x.llave === h.kid, x.n === body.length])], [200, true, [[day(0), true, true]]]);
    eq('copia: no entra nada sin cifrar, de otra llave, de otra fecha o enorme', [(await call('PUT', Q(day(0)), text))[0], (await call('PUT', Q(day(0), 'AAAAAAAAAAAA'), body))[0], (await call('PUT', Q(day(9)), body))[0], (await call('PUT', Q('2027-02-31'), body))[0], (await call('PUT', Q(day(0)), body, { 'content-length': '2000000' }))[0], (await call('GET', Q(day(1))))[0]], [400, 400, 400, 400, 413, 404]);
    for (let i = 1; i < 300; i++) rows.set(`copia:${day(i)}:${h.kid}`, { v: body, t: 1 }); rows.set(`copia:${day(200)}:BBBBBBBBBBBB`, { v: body, t: 1 }); await call('PUT', Q(day(0)), body);
    const L = (await call('GET'))[1].copias, me = L.filter(x => x.llave === h.kid).map(x => x.dia); eq('copia: siete días y seis meses, sin tocar las de otra llave', [me.slice(0, 7).join() === [0, 1, 2, 3, 4, 5, 6].map(day).join(), new Set(me.map(d => d.slice(0, 7))).size, me.length <= 13, L.length - me.length], [true, 6, true, 1]);
    eq('copia: borrar solo quita copias', [(await call('DELETE'))[0], (await call('GET'))[1].copias.length, [...had.keys()].filter(k => !k.startsWith('copia:')).every(k => rows.has(k))], [200, 0, true]);
  } finally { for (const k of [...rows.keys()]) if (!had.has(k)) rows.delete(k); }
}
