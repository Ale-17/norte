// El tiempo y el mapa del cuerpo. Datos inventados.
import * as W from '../app/js/weather.js';
import * as B from '../app/js/body.js';

export function run(eq) {
  const H = (n, f) => Array.from({ length: n }, (_, i) => f(i)), t = i => `2026-05-${String(4 + Math.floor(i / 24)).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00`;
  const raw = (o = {}) => ({ utc_offset_seconds: 7200, hourly: { time: H(48, t), temperature_2m: H(48, i => o.c?.(i) ?? 20), apparent_temperature: H(48, i => o.c?.(i) ?? 20), precipitation_probability: H(48, i => o.p?.(i) ?? 0), weather_code: H(48, i => o.k?.(i) ?? 0), wind_speed_10m: H(48, () => 5), cloud_cover: H(48, () => 0), is_day: H(48, i => +(i % 24 > 6 && i % 24 < 21)) }, daily: { time: ['2026-05-04', '2026-05-05'], weather_code: [0, 61], temperature_2m_max: [25, 18], temperature_2m_min: [9, null], precipitation_probability_max: [0, 80] } });
  const at = Date.parse('2026-05-04T08:20:00Z');            // las 10:20 allí
  const d = W.tidy(raw());
  eq('tiempo: hora del lugar', [W.hourOf(d, at), W.nowOf(d, at).t], ['2026-05-04T10:00', '2026-05-04T10:00']);
  eq('tiempo: descarta días incompletos y basura', [d.d.length, W.tidy(null), W.tidy({ hourly: {} })], [1, null, null]);
  eq('tiempo: códigos', [0, 2, 3, 45, 53, 63, 75, 95, null].map(W.KIND), ['claro', 'claros', 'nublado', 'niebla', 'llovizna', 'lluvia', 'nieve', 'tormenta', '']);
  eq('tiempo: avisa de cuándo llueve', W.turn(W.tidy(raw({ k: i => i >= 18 && i < 21 ? 61 : 1, p: i => i >= 18 ? 80 : 0 })), at), { start: true, k: 'lluvia', h: 18 });
  eq('tiempo: y de cuándo para', W.turn(W.tidy(raw({ k: i => i < 13 ? 61 : 3, p: i => i < 13 ? 90 : 5 })), at), { start: false, k: 'lluvia', h: 13 });
  eq('tiempo: una lluvia poco probable no avisa', W.turn(W.tidy(raw({ k: i => i === 15 ? 61 : 1, p: () => 20 })), at), null);
  const hot = W.tidy(raw({ c: i => i % 24 === 20 ? 15 : 33 }));
  eq('correr: la hora más fresca que queda', (x => [x.today, x.h, x.ok])(W.runAt(hot, at)), [true, 20, true]);
  eq('correr: respeta la agenda', (x => [x.today, x.h])(W.runAt(hot, at, (d, h) => d === '2026-05-04' && h === 20)), [false, 20]);
  eq('correr: si todo es malo, lo dice', W.runAt(W.tidy(raw({ k: () => 65, p: () => 100, c: () => 34 })), at).ok, false);
  eq('tiempo: el cielo de una nevada', W.sky({ k: 'nieve', cloud: 100 }), [.9, 0, 1, 0]);

  const s = n => H(n, () => ({ d: true })), w = (date, ex, x = {}) => ({ id: date, date, state: 'done', kind: 'fuerza', ex: ex.map(([name, n]) => ({ name, sets: s(n) })), ...x });
  eq('cuerpo: qué trabaja cada ejercicio', ['Press con mancuernas en banco', 'Remo con mancuerna', 'Press de hombro', 'Dominadas', 'Peso muerto rumano', 'Elevación de piernas', 'Curl martillo', 'Curl femoral', 'Extensión de tríceps', 'Extensión de cuádriceps', 'Flexiones', 'Zancadas', 'Elevaciones laterales', 'Press francés', 'Gemelos de pie', 'Fondos en paralelas', 'Aductores en máquina', 'Abductores'].map(n => B.works(n)?.d[0]), ['pecho', 'dorsal', 'hombro', 'dorsal', 'femoral', 'abdomen', 'biceps', 'femoral', 'triceps', 'cuadriceps', 'pecho', 'cuadriceps', 'hombro', 'triceps', 'gemelo', 'triceps', 'aductor', 'gluteo']);
  const all = [w('2026-05-01', [['Press banca', 10], ['Invento raro', 3]]), w('2026-04-10', [['Dominadas', 4]]), w('2026-05-02', [], {}), { ...w('2026-05-03', [], { kind: 'carrera', km: 8 }) }, { ...w('2026-05-03', [['Sentadilla', 5]]), state: 'live' }], X = B.body(all, '2026-04-27', '2026-05-03');
  eq('cuerpo: series directas, apoyo y nivel', [X.by.pecho.d, X.by.pecho.lv, X.by.triceps.d, X.by.triceps.s, X.by.triceps.lv], [10, 3, 0, 10, 2]);
  eq('cuerpo: lo que no se reconoce va aparte', [X.odd, X.bare], [3, 1]);
  eq('cuerpo: correr da el tono suave y lo que está en curso no cuenta', [X.by.cuadriceps.lv, X.by.cuadriceps.d, X.by.cuadriceps.km, X.by.gluteo.lv], [1, 0, 8, 0]);
  eq('cuerpo: lo que falta y desde cuándo', B.missing(X, '2026-04-27').map(x => [x.k, x.last]), [['dorsal', '2026-04-10']]);
  eq('cuerpo: cuatro semanas se miden por semana', B.body(all, '2026-04-06', '2026-05-03').by.pecho.lv, 1);
}
