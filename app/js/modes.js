// Tipo de día, listas propias y vista de Hoy. Un modo solo cambia lo que se enseña y lo que se propone: no toca datos ni la nota.
import { dow, toMin } from './util.js';
import { travel } from './path.js';

export const BLOCKS = { ahora: 'Ahora', pulso: 'Nota del día', dinero: 'Dinero', atajos: 'Apuntar', accesos: 'Accesos', atencion: 'Pendiente de ti', plan: 'Plan del día', correo: 'Correo', proximo: 'Próximamente', avance: 'Objetivo a mover' };
/** Punto de partida de cada modo; lo que se cambie se guarda en el ajuste `modes`. */
export const MODES = {
  normal: { name: 'Día normal', icon: 'sun' }, trabajo: { name: 'Trabajo', icon: 'work', job: true, train: true, hide: [] }, viaje: { name: 'Viaje', icon: 'plane', job: false, train: true, hide: [] },
  competicion: { name: 'Competición', icon: 'run', job: false, train: true, hide: ['correo', 'avance'] }, descanso: { name: 'Descanso', icon: 'moon', job: false, train: false, hide: ['correo', 'avance'] }
};
export const LISTS = { dia: 'Tu mañana', noche: 'Tu noche' };
export const conf = (st, k) => ({ ...MODES[k], ...(st.modes?.[k] || {}) });
/** Lo elegido vale solo ese día. Con el modo viaje encendido, el día es de viaje si no se elige otra cosa. */
export const modeOf = (db, st, ref) => st.dayMode?.d === ref && MODES[st.dayMode.k] ? st.dayMode.k : travel(db, st, ref) ? 'viaje' : 'normal';
/** Datos y ajustes con los que se calcula Hoy en ese modo. */
export function shape(db, st, k, ref) {
  if (k === 'normal') return { D: db, s: st, blocks: st.hoy }; const c = conf(st, k), days = st.workDays || [0, 1, 2, 3, 4];
  return { D: c.train ? db : { ...db, sessions: db.sessions.filter(s => s.date !== ref || s.done || s.kind === 'descanso') }, s: { ...st, workDays: c.job ? [...new Set([...days, dow(ref)])] : days.filter(d => d !== dow(ref)) }, blocks: st.hoy.filter(b => !c.hide.includes(b)) };
}
export const lines = t => [...new Set(String(t || '').split('\n').map(x => x.replace(/^[\s\-•*]+/, '').trim().slice(0, 80)).filter(Boolean))].slice(0, 12);
/** Listas que tocan ahora: la del modo todo el día, la de la mañana hasta las 12 y la de la noche en las tres últimas horas. */
export function lists(st, k, now) {
  const done = st.rutd?.d === now.date ? st.rutd.k : [], L = [[k, MODES[k].name, k !== 'normal'], ['dia', LISTS.dia, now.min < 720], ['noche', LISTS.noche, now.min >= toMin(st.dayEnd) - 180]];
  return L.filter(([id, , on]) => on && st.rut?.[id]?.length).map(([id, name]) => ({ id, name, items: st.rut[id].map((t, i) => ({ t, id: `${id}:${i}`, d: done.includes(`${id}:${t}`) })) })).filter(l => l.items.some(x => !x.d));
}
export const tick = (st, ref, id) => { const [l, i] = id.split(':'), t = st.rut?.[l]?.[+i], cur = st.rutd?.d === ref ? st.rutd.k : [], key = `${l}:${t}`; return t == null ? st.rutd : { d: ref, k: cur.includes(key) ? cur.filter(x => x !== key) : [...cur, key] }; };
