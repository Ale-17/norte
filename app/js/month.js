// El mes en claro: su nota, lo que más puntos quita y la comparación con otro mes. Reglas puras sobre los mismos días que ya puntúa score.js.
import { addMonths, monthEnd, sum, num, plural, ym } from './util.js';
import { period, score, target, show, PART, VER } from './score.js';
import { effort } from './effort.js';

/** Lo que se puede mejorar: clave, pilar, factores que junta, qué hacer e icono. */
const THEMES = [
  ['eat', 'c', ['c1', 'c'], 'Comer más sano', 'food'], ['green', 'c', ['c2'], 'Más verdura y fruta', 'leaf'], ['treat', 'c', ['c4'], 'Menos caprichos', 'cake'], ['prot', 'c', ['c5'], 'Más proteína', 'food'], ['fuel', 'c', ['c3'], 'Ajustar la energía', 'bolt'],
  ['train', 't', ['t', 't1'], 'Entrenar más', 'gym'], ['hard', 't', ['t2'], 'Entrenar con más calidad', 'gym'], ['walk', 't', ['p'], 'Andar más', 'run'],
  ['sleep', 's', ['s1'], 'Dormir más', 'moon'], ['rest', 's', ['s2', 's4', 's'], 'Descansar mejor', 'moon'], ['clock', 's', ['s3'], 'Horario más regular', 'timer']];
const mean = L => L.length ? sum(L, x => x) / L.length : null, val = P => P.off ? null : P.v ?? P.est ?? null;
/** Puntos perdidos de un día. Las notas cerradas con reglas de antes no los guardan: se miran los registros y, si no dicen nada, queda solo el pilar. */
function lost(db, st, x, now) {
  if (x.gain.length || !x.closed) return x.gain; const rec = (db.scores || []).find(r => r.id === x.d); if ((rec?.v || 1) >= VER) return x.gain;
  const G = score(db, st, x.d, now, null).gain, wt = x.t.off ? 60 : 100, out = [];
  for (const k of ['c', 't', 's']) { const v = val(x[k]); if (v == null) continue; const all = (100 - v) * PART[k] / wt, L = G.filter(g => g.k === k), s = sum(L, g => g.pts); if (all < 1) continue; if (s > 0) for (const g of L) out.push({ ...g, pts: g.pts * all / s }); else out.push({ k, id: k, name: '', text: '', pts: all }); }
  return out;
}
/** Primer día con algo apuntado: antes de él, no haber entrenado no dice nada. */
export const since = db => [db.workouts.filter(w => w.state === 'done'), db.daily, db.meals || [], db.scores || []].flatMap(L => L.length ? [L.reduce((a, x) => { const d = x.date || x.id; return d < a ? d : a; }, '9999')] : []).sort()[0] || null;
/** Un mes entero (`m`: 2027-02). */
export function look(db, st, m, now) {
  const a = m + '-01', b = monthEnd(a), P = period(db, st, a, b, now), ref = now.date, from = [since(db) || a, a].sort().at(-1), past = P.days.filter(x => !x.fut && x.d >= from && (!x.open || x.closed)), clear = past.filter(x => !x.t.blind);
  const D = db.daily.filter(y => (y.date || y.id) >= a && (y.date || y.id) <= b && (y.date || y.id) <= ref), N = D.filter(y => y.sleep > 0), W = db.workouts.filter(w => w.state === 'done' && w.date >= a && w.date <= b && w.date <= ref), hit = new Set(W.filter(w => (effort(w).v ?? 60) >= 35).map(w => w.date));
  // Hoy solo cuenta para entrenar si ya se ha entrenado.
  const span = clear.length + (hit.has(ref) && !clear.some(x => x.d === ref) ? 1 : 0), weeks = span / 7, F = past.filter(x => x.c.raw && x.c.est != null), on = f => mean(F.map(f).filter(v => v != null)), walk = D.filter(y => y.steps > 0 && y.id !== ref).map(y => y.steps), Q = P.days.flatMap(x => x.t?.list?.map(y => y.score) || []).filter(v => v != null);
  const goal = Math.min(6, st?.wkGoal || 4), treats = F.filter(x => x.c.raw.junk > 0 || x.c.raw.booze).length, short = N.filter(y => y.sleep < (target(y) || 8) * .9).length;
  const v = { total: P.ok >= 3 ? P.total : null, ...Object.fromEntries(['c', 't', 's'].map(k => { const L = past.map(x => val(x[k])).filter(z => z != null); return [k, P[k] ?? (L.length >= 3 ? mean(L) : null)]; })), train: span >= 5 ? hit.size / weeks : null, hours: span >= 5 && W.length ? sum(W, w => w.min || 0) / 60 / weeks : null, quality: Q.length >= 2 ? mean(Q) : null, sleep: N.length >= 3 ? mean(N.map(y => y.sleep)) : null, cons: mean(N.map(y => y.cons).filter(x => x != null)), eff: mean(N.map(y => y.eff).filter(x => x != null)), steps: walk.length >= 3 ? mean(walk) : null, green: F.length >= 3 ? on(x => x.c.raw.green) : null, prot: F.length >= 3 ? on(x => x.c.raw.prot) : null, treats: F.length >= 3 ? treats / F.length * 100 : null };
  // Cada día reparte lo que perdió. Se divide entre los días en que se sabe algo de ese pilar.
  const L = past.filter(x => x.wt > 0).map(x => ({ x, G: lost(db, st, x, now), f: x.total == null ? x.wt / 100 : 1 })), know = k => L.filter(({ x }) => k === 't' ? x.t.off || val(x.t) != null : val(x[k]) != null).length;
  const need = on(x => x.c.raw.need > 0 ? x.c.raw.need : null), worse = (n, t, w = 'días') => n > 0 ? `${n} de ${t} ${w}` : '';
  const poor = F.filter(x => x.c.f.c1 != null && x.c.f.c1 < 48).length;
  const say = {
    eat: [poor > 0 && `${poor}`, `de ${plural(F.length, 'día', 'días')} con comida poco sana`],
    sleep: [v.sleep != null && `${num(v.sleep)} h`, 'de media', worse(short, N.length, 'noches cortas')], clock: [v.cons != null && `${num(v.cons, 0)} %`, 'de regularidad'], rest: [v.eff != null && `${num(v.eff, 0)} %`, 'de eficiencia'],
    train: [v.train != null && num(v.train), `días por semana, de ${goal}`, plural(W.length, 'entreno', 'entrenos')], hard: [v.quality != null && num(v.quality, 0), 'de media en tus entrenos', worse(Q.filter(q => q < 50).length, Q.length, 'flojos')], walk: [v.steps != null && num(Math.round(v.steps / 100) * 100, 0), 'pasos al día', worse(walk.filter(s => s < 7500).length, walk.length, 'días por debajo de 7.500')],
    green: [v.green != null && `${num(Math.round(v.green / 10) * 10, 0)} g`, 'al día, de 500'], prot: [v.prot != null && `${num(v.prot, 0)} g`, need ? `al día, de ${num(need, 0)}` : 'al día'], treat: [treats > 0 && `${treats}`, `de ${plural(F.length, 'día', 'días')} con caprichos`]
  };
  const fix = THEMES.map(([id, k, ids, title, icon]) => {
    const n = know(k), days = L.map(({ x, G, f }) => { const g = G.filter(y => ids.includes(y.id)); return { d: x.d, pts: sum(g, y => y.pts) * f, text: g.find(y => y.text)?.text || '' }; }).filter(y => y.pts > 0); if (n < 3 || !days.length) return null;
    // Con los días de la semana cumplidos no falta entrenar más: falta repartirlo o alargarlo.
    const met = id === 'train' && v.train >= goal, off = days.filter(y => /sin entrenar/i.test(y.text)).length, mins = mean(W.map(w => w.min).filter(Boolean));
    const [big, unit, sub] = !met ? say[id] || [] : off > 2 ? [`${off}`, 'días sueltos sin entrenar', `${num(v.train)} días por semana`] : [mins && `${num(mins, 0)} min`, 'por entreno', `${num(v.train)} días por semana`], bad = days.filter(y => y.pts >= 2).length;
    return { id, k, title: !met ? title : off > 2 ? 'Repartir los entrenos' : 'Entrenos más largos', icon, pts: sum(days, y => y.pts) / n, days: days.sort((p, q) => q.pts - p.pts || (p.d < q.d ? 1 : -1)), n, big: big || `${bad || days.length}`, unit: big ? unit : `de ${n} ${k === 's' ? 'noches' : 'días'}`, sub: big ? sub || '' : '' };
  }).filter(x => x && x.pts >= .5).sort((p, q) => q.pts - p.pts);
  return { m, a, b, P, v, fix, n: { nights: N.length, food: F.length, sessions: W.length, days: span }, any: W.length + D.length + F.length + P.ok > 0 };
}
/** Meses con algo que enseñar, del más nuevo al más viejo, hasta un año atrás. */
export function months(db, ref) {
  const s = since(db); if (!s) return [ym(ref)]; const H = new Set([db.workouts.filter(w => w.state === 'done'), db.daily, db.meals || [], db.scores || []].flatMap(L => L.map(x => ym(x.date || x.id)))), out = []; for (let m = ym(ref), i = 0; i < 13 && m >= ym(s); i++, m = ym(addMonths(m + '-01', -1))) if (H.has(m) || !i) out.push(m); return out;
}
/** Filas para comparar dos meses. Solo salen las que se conocen en los dos. `up`: más es mejor. */
const ROWS = [
  ['c', 'c', 'Nota de comida', 'food', v => num(v, 0), 1, 1], ['green', 'c', 'Verdura y fruta al día', 'leaf', v => `${num(Math.round(v / 10) * 10, 0)} g`, 1, 15], ['prot', 'c', 'Proteína al día', 'food', v => `${num(v, 0)} g`, 1, 3], ['treats', 'c', 'Días con caprichos', 'cake', v => `${num(v, 0)} %`, 0, 3],
  ['t', 't', 'Nota de entreno', 'gym', v => num(v, 0), 1, 1], ['train', 't', 'Días de entreno por semana', 'cal', v => num(v), 1, .1], ['hours', 't', 'Horas de entreno por semana', 'timer', v => `${num(v)} h`, 1, .1], ['quality', 't', 'Calidad de los entrenos', 'up', v => num(v, 0), 1, 1], ['steps', 't', 'Pasos al día', 'run', v => num(Math.round(v / 100) * 100, 0), 1, 150],
  ['s', 's', 'Nota de sueño', 'moon', v => num(v, 0), 1, 1], ['sleep', 's', 'Horas de sueño', 'moon', v => `${num(v)} h`, 1, .1], ['cons', 's', 'Regularidad del horario', 'timer', v => `${num(v, 0)} %`, 1, 1]];
export function duel(A, B) {
  return ROWS.filter(([id]) => A.v[id] != null && B.v[id] != null).map(([id, k, name, icon, f, up, eps]) => { const x = A.v[id], y = B.v[id], d = x - y, same = Math.abs(d) < eps || f(x) === f(y), top = Math.max(x, y, 1e-9); return { id, k, name, icon, now: f(x), was: f(y), pn: x / top * 100, pw: y / top * 100, ok: same ? 0 : (d > 0) === !!up ? 1 : -1, up: d > 0, big: Math.abs(d) / top }; });
}
/** Lo que se gana o se pierde de un mes a otro, en puntos de la nota. Con menos de cinco notas en alguno no hay conclusión. */
export const gap = (A, B) => A.P.ok >= 5 && B.P.ok >= 5 ? show(A.P.total) - show(B.P.total) : null;
