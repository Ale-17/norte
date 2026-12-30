// Contar el día en una frase.
import { tell } from '../app/js/tell.js';

const R = '2026-12-30', A = '2026-12-29', M = '2026-12-31';
export function run(eq) {
  const K = s => tell(s, R).map(p => p.r.sure ? p.r.kind : '?'), F = (s, ...k) => tell(s, R).map(p => [p.r.kind, p.r.title, ...k.map(x => p.r[x])]);
  eq('contar: varias cosas en una frase', F('He desayunado tostadas con tomate, he gastado 30 en gasolina, corrí 5 km en 28 min y mañana llamar al banco', 'due'), [['comida', 'Tostadas con tomate', ''], ['gasto', 'Gasolina', ''], ['entreno', 'Carrera', ''], ['task', 'Llamar al banco', M]]);
  eq('contar: dictado, sin comas', F('hoy he desayunado café con tostadas he gastado 30 euros en gasolina y mañana tengo que llamar al banco', 'amount', 'due'), [['comida', 'Café con tostadas', null, ''], ['gasto', 'Gasolina', 30, ''], ['task', 'Llamar al banco', null, M]]);
  eq('contar: «hoy he gastado» es un gasto', F('hoy he gastado 30 en ropa', 'amount'), [['gasto', 'Ropa', 30]]);
  eq('contar: varios gastos seguidos', F('gasolina 60€, súper 45 € y farmacia 8,50€', 'amount').map(x => x[2]).concat(F('he gastado 30 en ropa, 12,50 en el súper y 20 de gasolina', 'amount').map(x => x[2]), F('cafe 1,80 y comida 14', 'amount').map(x => x[2])), [60, 45, 8.5, 30, 12.5, 20, 1.8, 14]);
  eq('contar: ayer vale para lo que sigue', [F('ayer cené pizza y gasté 25 en copas', 'due').map(x => x[2]), F('anoche cené sopa y hoy he desayunado café', 'due').map(x => x[2]), F('ayer dormí 5 horas', 'due').map(x => x[2])], [[A, A], [A, ''], [A]]);
  eq('contar: el precio de una comida es también un gasto', [F('he comido un menú por 14 €', 'amount'), F('he comido pizza, me ha costado 12 euros', 'amount')], [[['comida', 'Un menú', null], ['gasto', 'Un menú', 14]], [['comida', 'Pizza', null], ['gasto', 'Pizza', 12]]]);
  eq('contar: las comidas del día', F('he desayunado avena, al mediodía lentejas y por la noche tortilla', 'meal').map(x => [x[1], x[2]]), [['Avena', 'desayuno'], ['Lentejas', 'comida'], ['Tortilla', 'cena']]);
  eq('contar: sueño y peso', tell('peso 80,5 y he dormido seis horas y media', R).map(p => p.r.log), [{ weight: 80.5 }, { sleep: 6.5 }]);
  eq('contar: entrenos', ['gym 1h', 'he ido al gimnasio 1 hora y media', 'he hecho media hora de yoga'].map(s => F(s, 'min')[0]), [['entreno', 'Gimnasio', 60], ['entreno', 'Gimnasio', 90], ['entreno', 'Yoga', 30]]);
  eq('contar: lo que va junto no se parte', ['llamar a Ana y Luis', 'comprar pan, leche y huevos', 'he comido pollo con arroz y ensalada', 'hotel y vuelo mañana', 'he dormido 7 horas y 20 minutos', 'Idea: app de recetas y listas'].map(s => tell(s, R).length), [1, 1, 1, 1, 1, 1]);
  eq('contar: dos citas y sus horas', F('cena con Ana el viernes a las 9 y dentista el 14 de enero a las 17:30', 'due', 'time'), [['event', 'Cena con ana', '2027-01-01', '21:00'], ['event', 'Dentista', '2027-01-14', '17:30']].map((x, i) => i ? x : [x[0], 'Cena con Ana', x[2], x[3]]));
  eq('contar: lo dudoso, a la bandeja y entero', [K('he visto una peli'), K('no he gastado nada'), K('me quedan 3 días de vacaciones'), tell('la verdad es que no sé, y tampoco importa', R).length, K('bizum 15')], [['?'], ['?'], ['?'], 1, ['gasto']]);
  eq('contar: «30 en…» es un gasto, también tras una comida', [F('30 en gasolina', 'amount'), F('he comido pasta, 30 en ropa', 'amount'), K('he desayunado 2 huevos en salsa')], [[['gasto', 'Gasolina', 30]], [['comida', 'Pasta', null], ['gasto', 'Ropa', 30]], ['comida']]);
  eq('contar: vacío y varias líneas', [tell('  \n ', R), K('gym 1h\nmañana dentista a las 5')], [[], ['entreno', 'event']]);
}
