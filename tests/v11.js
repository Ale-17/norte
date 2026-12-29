// Zona privada: cifrado, migración, bloqueo y copias. Datos ficticios.
import * as S from '../app/js/store.js';
import * as Z from '../app/js/vault.js';
import * as L from '../app/js/logic.js';

const acc = (id, v) => ({ id, title: 'Cuenta secreta ' + id, kind: 'cuenta', liquid: true, hist: [{ d: '2027-01-01', v }], createdAt: 1, updatedAt: 5 });
export async function run(eq) {
  const everything = () => JSON.stringify(Object.entries(localStorage)) + JSON.stringify(S.dump()), PIN = '730518', code = Z.newCode();
  eq('zona: formato del código', [/^([A-HJ-NP-Z2-9]{5}-){4}[A-HJ-NP-Z2-9]{5}$/.test(code), Z.newCode() !== code], [true, true]);
  const old = { app: 'norte', data: { accounts: [acc('v1', 98765)], tx: [{ id: 'vap', type: 'aporte', title: 'Aporte secreto', amount: 43210, date: '2027-01-02', updatedAt: 5 }], goals: [{ id: 'vg', title: 'Objetivo secreto', mode: 'auto', auto: 'patrimonio', target: 555444, updatedAt: 5 }, { id: 'vg2', title: 'Público', mode: 'num', updatedAt: 5 }] } };
  S.restore(S.checkDump(old), true); S.setSettings({ pMonth: 77, pRate: 3, pYears: 9 });
  eq('zona: antes de activarla las cuentas no se ven, pero la copia no las pierde', [S.all('accounts').length, S.get('accounts', 'v1'), S.dump().data.accounts.length], [0, null, 1]);
  await Z.create(PIN, code); await new Promise(r => setTimeout(r, 400));
  eq('zona: la migración conserva todo', [Z.state(), Z.data().accounts.map(a => a.hist[0].v), Z.data().tx.length, Z.data().goals.map(g => g.id), Z.data().proj], ['open', [98765], 1, ['vg'], { pMonth: 77, pRate: 3, pYears: 9 }]);
  eq('zona: no queda nada legible fuera', ['98765', '43210', '555444', 'secret', '"pMonth":77', PIN, code, code.slice(0, 11)].filter(x => everything().includes(x)), []);
  eq('zona: abierta tampoco se ve desde el resto', [S.all('accounts').length, S.all('goals').some(g => g.id === 'vg'), S.all('goals').some(g => g.id === 'vg2'), S.all('tx').some(t => t.id === 'vap')], [0, false, true, false]);
  S.put('accounts', 'v2', acc('v2', 100)); S.patch('accounts', 'v2', { title: 'Otra secreta' }); eq('zona: los formularios guardan dentro', [S.get('accounts', 'v2').title, L.netWorth({ accounts: Z.data().accounts }, '2027-01-05')], ['Otra secreta', 98865]); await Z.change(() => {});
  const copy = JSON.parse(JSON.stringify(S.dump())); eq('zona: la copia lleva solo la llave del código', Object.keys(copy.data.vault[0].wraps), ['rec']);
  Z.lock(); eq('zona: cerrada', [Z.state(), Z.data(), S.get('accounts', 'v2'), S.put('accounts', 'x', acc('x', 1))], ['locked', null, null, null]);
  eq('zona: PIN equivocado', [await Z.openPin('111222'), Z.state()], [false, 'locked']); eq('zona: PIN correcto', [await Z.openPin(PIN), Z.data().accounts.length], [true, 2]); Z.lock();
  eq('zona: código equivocado y correcto', [await Z.openCode(Z.newCode()), await Z.openCode(code.toLowerCase().replace(/-/g, ' '))], [false, true]);
  eq('zona: una copia antigua no devuelve nada a la vista', [S.restore(S.checkDump(old), true) <= 1, S.raw('accounts').length, S.raw('tx').some(t => t.id === 'vap')], [true, 0, false]);
  await Z.change(B => { B.accounts = []; }); eq('zona: recuperar de una copia cifrada', [Z.needsCode(copy), await Z.absorb(copy), Z.data().accounts.length], [false, 2, 2]);
  await Z.setPin('904162'); Z.lock(); eq('zona: cambiar el PIN', [await Z.openPin(PIN), await Z.openPin('904162')], [false, true]); Z.lock();
  // Móvil nuevo: solo queda la copia.
  S.del('vault', 'main'); S.restore(S.checkDump(copy), true); eq('zona: en otro móvil pide el código', [Z.state(), Z.has('pin'), await Z.openCode(code), Z.data().accounts.length], ['locked', false, true, 2]); Z.lock();
  const v = S.raw('vault')[0]; S.put('vault', 'main', { ...v, ct: (v.ct[0] === 'A' ? 'B' : 'A') + v.ct.slice(1) }); eq('zona: si alguien altera los datos no se abre', await Z.openCode(code).catch(e => e.name), 'OperationError'); S.put('vault', 'main', v);
  // Una migración a medias: lo que quedó sin cifrar se recoge al abrir.
  S.setPrivate({ get: () => null, put: () => null, del: () => null, on: () => false, mine: Z.mine, forCopy: Z.forCopy }); S.restore([['tx', { ...old.data.tx[0], id: 'vap2' }]], true); await Z.openCode(code); eq('zona: una migración interrumpida se termina', [Z.data().tx.length, S.raw('tx').some(t => t.id === 'vap2')], [2, false]); Z.lock();
  await S.ls.set('zt', { n: 4, until: 0 }); await Z.openPin('000001').catch(() => 0); S.del('vault', 'main'); S.ls.del('zt'); S.del('goals', 'vg2');
}
