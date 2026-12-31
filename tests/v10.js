// Nota 40/40/20, cuaderno de entrenos, orden de Hoy, horas desconocidas y copias. Datos ficticios.
import * as Q from '../app/js/score.js';
import * as N from '../app/js/notebook.js';
import * as S from '../app/js/store.js';
import { toMin, addDays } from '../app/js/util.js';
import { plan } from '../app/js/day.js';

const R = '2027-02-17', now = { date: R, min: 1300, time: '21:40' }, st = S.DEFAULTS;
export function run(eq, DB) {
  const f = { c1: 100, c2: 75, c3: 75, c4: 100 }, nap = { s1: 50, s2: 70, s3: 50, s4: 50 }, w = (o = {}) => ({ id: 'w', date: R, state: 'done', title: 'Fuerza', kind: 'fuerza', ex: [], ...o }), rec = (o = {}) => ({ id: R, date: R, f: { ...f, ...nap }, w: { w: { t1: 100, t2: 75 } }, closed: 1, ...o }), go = (o, d = R) => Q.score(DB(o), st, d, now);
  const x = go({ workouts: [w()], scores: [rec()] }); eq('nota: ejemplo del plan', [x.c.v, x.t.v, x.s.v, x.total, Q.show(x.total), x.word], [91.25, 81.25, 55, 80, 80, 'Bien']);
  eq('nota: sin cerrar sigue pendiente', (y => [y.total, y.ready, y.band])(go({ workouts: [w()], scores: [rec({ closed: 0 })] })), [null, 80, 'no']);
  eq('nota: tareas y dinero no cambian nada', go({ workouts: [w()], scores: [rec()], tasks: [{ id: 't', status: 'done', doneAt: R }], tx: [{ id: 'g', type: 'gasto', amount: 900, date: R }], goals: [{ id: 'o', status: 'conseguido' }] }).total, 80);
  eq('nota: con todo contestado mandan las respuestas', go({ workouts: [w({ strain: 20, min: 180, rpe: 10 })], daily: [{ id: R, recovery: 5, strain: 20, sleepPerf: 99 }], scores: [rec()] }).total, 80);
  const meal = (type, tags, o = {}) => ({ id: type, date: R, type, title: type, tags, kcal: 500, ...o }), only = go({ meals: [meal('comida', ['verdura', 'proteina', 'integral'])] }); eq('nota: solo comida', [only.c.f, only.t.v, only.s.v, only.ready, only.miss.length], [{ c1: 100, c2: 50, c3: null, c4: 100 }, null, null, null, 3]);
  eq('nota: las calorías no puntúan', [200, 5000].map(kcal => go({ meals: [meal('comida', ['verdura'], { kcal })] }).c.part)[0], go({ meals: [meal('comida', ['verdura'], { kcal: 5000 })] }).c.part);
  const rest = { sessions: [{ id: 'd', date: R, kind: 'descanso', title: 'Descanso' }] }; eq('nota: el descanso previsto no cuenta ni es un entreno', (y => [y.t.v, y.t.off, y.t.isRest, y.t.n])(go(rest)), [null, true, true, 0]);
  eq('nota: descanso adaptado, no entrenar sin nada antes y no saberlo', ['adapt', 'no', ''].map(r => (t => [t.v, t.off])(go({ scores: [{ id: R, rest: r }] }).t)), [[null, true], [5, false], [null, false]]);
  const ses = { sessions: [{ id: 'p1', date: R, kind: 'fuerza', title: 'A' }, { id: 'p2', date: R, kind: 'carrera', title: 'B' }] }, one = { ...ses, workouts: [w({ session: 'p1' })] }, t = { w: { t1: 100, t2: 100 } }; eq('nota: una sesión prevista sin confirmar deja pendiente', go({ ...one, scores: [{ id: R, w: t }] }).t.v, null); eq('nota: confirmar que no se hizo una de dos resta', go({ ...one, scores: [{ id: R, w: t, rest: 'no' }] }).t.v, 85);
  eq('nota: un extra se ve y también cuenta', (y => [y.t.v, y.t.list.map(z => z.extra), y.t.quality])(go({ sessions: [ses.sessions[0]], workouts: [w({ session: 'p1' }), w({ id: 'x' })], scores: [{ id: R, w: { w: { t1: 50, t2: 50 }, x: { t1: 100, t2: 100 } } }] })), [100, [false, true], 75]);
  eq('nota: series hechas', [[1, 4], [3, 4], [4, 4]].map(([a, b]) => Q.done({ ex: [{ sets: Array.from({ length: b }, (_, i) => ({ d: i < a })) }] }).v), [50, 75, 100]);
  const night = { id: R, sleep: 6, need: 8, eff: 91.5, cons: 64 }, z = go({ daily: [night], scores: [{ id: R, f: { s4: 75 } }] }); eq('sueño: sale de WHOOP y no pasa de 100', [z.s.f, z.s.live, go({ daily: [{ ...night, sleep: 10 }] }).s.f.s1], [{ s1: 75, s2: 91.5, s3: 64, s4: 75 }, true, 100]); eq('sueño: sin calibrar queda pendiente', go({ daily: [{ id: R, sleep: 7 }], scores: [{ id: R, f: { s4: 100 } }] }).s.v, null);
  const live = go({ daily: [night], workouts: [w()], scores: [rec({ f: { ...f, s4: 75 } })] }), kept = Q.seal(live, rec({ f: { ...f, s4: 75 } }), 5); eq('sueño: las cifras de WHOOP no se guardan, el resultado sí', [Object.keys(kept.f).sort(), kept.S === live.s.v, kept.closed], [['c1', 'c2', 'c3', 'c4', 's4'], true, 5]);
  eq('sueño: sin WHOOP vale lo confirmado', go({ workouts: [w()], scores: [{ id: R, ...kept }] }).total, live.total); eq('sueño: si WHOOP corrige la noche, la nota se recalcula', go({ daily: [{ ...night, sleep: 8 }], workouts: [w()], scores: [{ id: R, ...kept }] }).total > live.total, true);
  const wk = [[81.4], [87.4], [88.8], [80.6], [85.2], null, [74.4]].map((v, i) => v && { id: addDays('2027-02-08', i), closed: 1, C: v[0], T: v[0], S: v[0], rest: 'adapt' }).filter(Boolean).map(r => ({ ...r, rest: '' })), P = Q.period(DB({ scores: wk }), st, '2027-02-08', '2027-02-14', now); eq('semana: seis de siete, sin contar el pendiente', [P.ok, P.of, Q.show(P.total), P.days[5].total], [6, 7, 83, null]);
  const M = Q.period(DB({ scores: [{ id: addDays(R, -1), closed: 1, C: 80, T: 80, S: 80 }] }), st, '2027-02-01', '2027-02-28', now); eq('mes: hoy y el futuro no cuentan como ausentes', [M.ok, M.of, M.days.filter(d => d.fut).length, M.running], [1, 16, 11, true]); eq('comparar: con pocos días no concluye', [Q.versus(P, M), Q.versus(P, P).total], [null, 0]);

  /* ---------- Cuaderno ---------- */
  const r = N.read('Torso en casa\n\n1. **Curl martillo**: 2 series de 12 repeticiones, 12,5 kg por mano\n- Press de hombros 2x10 12,5kg c/u\n• Flexiones 3 x 8-12\nPlancha 3x45 s\nPress banca\n4x10x60\nDescanso: 60 s entre series\nRPE 7/10\n45 min\nEstirar bien al final'), k = e => [e.name, e.n, e.reps, e.kg, e.each];
  eq('cuaderno: rutina pegada', [r.title, r.ex.map(k), r.rest, r.rpe, r.min, r.left], ['Torso en casa', [['Curl martillo', 2, '12', 12.5, true], ['Press de hombros', 2, '10', 12.5, true], ['Flexiones', 3, '8-12', null, false], ['Plancha', 3, '45 s', null, false], ['Press banca', 4, '10', 60, false]], 60, 7, 45, ['Estirar bien al final']]);
  eq('cuaderno: el nombre no pierde letras', N.read('Sentadilla 4x8 40 kg\nZancada 3x10 con 12 kg\nBox 3x5 a 20 kg').ex.map(e => [e.name, e.kg]), [['Sentadilla', 40], ['Zancada', 12], ['Box', 20]]);
  eq('cuaderno: intervalos y cardio', N.read('10 rondas 40/20 burpees\nCorrer 5 km').ex.map(k), [['Burpees', 10, '40 s', null, false], ['Correr', 1, '5 km', null, false]]); eq('cuaderno: no inventa repeticiones', N.read('Sentadilla 4x60 kg').ex.map(e => [e.reps, e.kg, e.doubt]), [['', 60, true]]); eq('cuaderno: una nota normal no es una rutina', [N.looks('Comprar pan\nLlamar al fisio a las 10'), N.looks('Press 3x10\nRemo 3x12')], [false, true]);
  const tx = N.forWhoop({ kind: 'fuerza', min: 45, date: R, rpe: 7, notes: 'privado', ex: [{ name: 'Curl', each: true, rest: 60, sets: [{ kg: 12.5, reps: 12, d: true }, { kg: 12.5, reps: 12, d: true }, { kg: 12.5, reps: 12, d: false }] }, { name: 'Plancha', u: '45 s', rest: 60, sets: [{ reps: 45, d: true }] }, { name: 'Sin hacer', sets: [{ kg: 5, reps: 5, d: false }] }] });
  eq('whoop: solo lo hecho y sin notas', [tx.includes('Curl: 2 series de 12 repeticiones, 12,5 kg por mano.'), tx.includes('Plancha: 1 serie de 45 s.'), tx.includes('Sin hacer'), tx.includes('privado'), tx.includes('RPE percibido: 7/10.')], [true, true, false, false, true]);

  /* ---------- Fiabilidad ---------- */
  eq('hora: sin dato no es medianoche', [undefined, '', null, '00:00', '9:05', 'abc'].map(toMin), [null, null, null, 0, 545, null]);
  eq('hora: un entreno sin hora no sale a las 00:00', plan(DB({ workouts: [w()] }), now, st).items.map(i => i.m), [null]);
  eq('hoy: conserva el orden elegido antes', [S.hoyOf({ hoyV: 4, hoy: ['plan', 'pulso', 'correo'] }), S.hoyOf({ hoyV: 4, hoy: ['plan'] }), S.hoyOf({ hoyV: 5, hoy: ['plan', 'pulso'] })], [['pulso', 'dinero', 'atajos', 'ahora', 'plan', 'correo'], ['ahora', 'plan'], ['plan', 'pulso']]);
  const d = S.put('notes', 'prueba-v10', { text: 'x' }), L = [['notes', { ...d }]]; S.del('notes', d.id); eq('copia: lo borrado no vuelve sin pedirlo', [S.buried(L), S.restore(L), S.get('notes', d.id)], [1, 0, null]); eq('copia: y vuelve si se pide', [S.restore(L, true), !!S.get('notes', d.id)], [1, true]); S.del('notes', d.id);
}
