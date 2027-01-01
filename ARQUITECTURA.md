# Norte: arquitectura

Estado: versión 3.2. Las secciones 1 a 7 describen la base, pensada para vivir dentro de Claude; las últimas, el rediseño y la app propia, que es la versión principal.

## 1. Decisión de plataforma

Aplicación web móvil privada, alojada como artefacto en la cuenta de Claude del usuario.

| Necesidad | Solución | Límite conocido |
|---|---|---|
| Autenticación | Inicio de sesión de claude.ai | No hay contraseña propia de la app |
| Base de datos y sincronización | Base de datos del artefacto, en tiempo real | 100 MB, 25.000 documentos, 256 KB por documento |
| Privacidad | Artefacto privado y reglas de lectura y escritura solo para el propietario | Es control de acceso, no cifrado de extremo a extremo |
| IA | Claude con la cuenta del usuario, sin claves en el código | Consume los límites de su plan; tope mensual configurable |
| Coste de servidores | Ninguno propio | Depende de la plataforma |
| Sin conexión | Copia local y cola de cambios | **Parcial:** si ya está abierta sigue funcionando; abrirla desde cero requiere red |
| Avisos | Centro de avisos dentro de la app, avisos del móvil y exportación .ics con alarmas | Los del móvil necesitan el servidor propio |

Alternativa descartada por ahora: app nativa (APK) con servidor propio. Daría push y arranque sin conexión, pero exige crear cuentas en terceros, mantener un servidor e instalar el SDK de Android. El código no depende de la plataforma fuera de `store.js`, `ai.js` y los permisos, así que esa migración queda abierta.

## 2. Módulos

| Fichero | Responsabilidad |
|---|---|
| `js/util.js` | HTML escapado, fechas en Europe/Madrid, formato es-ES, iconos |
| `js/store.js` | Memoria, copia local, cola de salida, adaptador remoto, copias de seguridad |
| `js/schema.js` | Entidades y campos; genera formularios y valida datos externos |
| `js/parse.js` | Captura en lenguaje natural, sin red ni IA |
| `js/find.js` | Entiende una pregunta y la responde con los datos del móvil; `views-find.js` la pinta |
| `js/tell.js` | Parte una frase con varias cosas (comida, gasto, entreno, sueño, tareas) y dice qué es cada una |
| `js/logic.js` | Reglas puras: prioridades, objetivos, finanzas, deporte, avisos, revisiones |
| `js/ui.js` | Hojas, formularios, gráficos |
| `js/core.js` | Guardar, borrar y completar; filas y cabeceras comunes |
| `js/views-*.js`, `js/app.js` | Pantallas y rutas |
| `js/ai.js`, `js/io.js` | Asistente; importación y exportación |
| `js/gcal.js`, `js/mail.js` | Google Calendar y Gmail en solo lectura |
| `js/food.js` | Estimación de comidas, calidad, medias y referencia. Funciones puras |
| `js/day.js` | Plan del día, «Ahora», recomendaciones y progresión. Funciones puras |
| `js/balance.js` | «Mi día»: lo comido frente a lo gastado, qué hacer y la semana. Funciones puras |
| `js/money.js` | Presupuesto por categorías, medias, atajos, cobros previstos y detección de suscripciones. Funciones puras |
| `js/whoop.js` | Lectura del ZIP o los CSV de la exportación oficial de WHOOP. Funciones puras |
| `js/wlive.js` | WHOOP en directo a través del servidor propio |
| `js/month.js` | El mes: nota, qué mejorar (puntos perdidos por tema y día) y comparación entre dos meses |
| `js/chrome.js` | Barra que aparece arriba al bajar, color de la barra del sistema y pestaña que se desliza |
| `js/sport.js` | Dibujo, color y familia de cada deporte |
| `js/media.js`, `js/poster.js`, `js/catalog.js`, `js/views-media.js` | Ver y leer: avance, carteles, catálogos y pantalla |
| `js/scene.js` | Paisaje WebGL con el sol y la luna a la hora real de Madrid |

### Hoy

- **Ahora** muestra una sola acción, elegida con reglas visibles, y su motivo. **El hilo del día** une lo que tiene hora con huecos propuestos, marcados como propuesta.
- Horario, comidas y hora de entreno empiezan vacíos. Sin ellos no se supone nada.
- Las recomendaciones son tres como máximo y salen solo de datos registrados.
- «Prepárame el día» llama a Claude al pulsarlo. La apertura automática está apagada de serie.

### Comida

- Más de 130 alimentos con valores medios aproximados por 100 g, sin conexión. Todo se muestra como estimado; lo no reconocido se avisa y no se cuenta.
- Claude calcula textos libres y fotos solo si el usuario lo pide. La foto no se guarda y la respuesta se valida antes de mostrarse.
- La calidad es una suma fija de señales editables. Las medias usan solo días con dos comidas o más con calorías.
- La referencia de calorías es opcional: fórmula de Mifflin-St Jeor, recorte del 10 % como máximo y nunca bajo el gasto en reposo.

### Mis días

- `views-rate.js` pone la nota contestando: `asks()` (`score.js`) devuelve solo lo que falta y en ese orden. Saltar una pregunta la deja pendiente. `usual()` compara con los 30 días anteriores y pide cinco notas.

- La nota se dibuja en un solo anillo con tres tramos (40, 40 y 20). `coins()` pinta los días en pequeño en Hoy, en la semana y en el mes; `mosaic()` resume lo que hubo ese día con los registros de cada sección. `places()` (`find.js`) lleva a una pantalla por las palabras con las que se pide.

- Gasto estimado = reposo (Mifflin-St Jeor) × 1,4 + ejercicio. El 1,4 es el límite bajo de la banda sedentaria de FAO/OMS/ONU; el ejercicio se suma aparte para no contarlo dos veces.
- Ejercicio: si WHOOP da calorías se usan, restando el reposo de ese rato. Si no, se estiman con el peso y valores MET medios; en carrera, 1 kcal por kilo y kilómetro. Sin peso, duración o tipo conocido, no hay cifra.
- Un día no se juzga hasta que está cerrado (cena anotada, tarde con tres comidas o día pasado). Si falta alguna comida por contar, se dice.
- Como mucho tres acciones. Nunca propone ayunar, compensar ni entrenar más por haber comido más. Comer bastante menos de lo gastado tres días de siete genera un aviso de cuidado.

### Suscripciones

- `patch()` (`money.js`) reparte el dibujo de «Lo que pesa»; las piezas muy pequeñas tienen un tamaño mínimo para poder tocarlas y la cifra siempre es la real. `shift()` avisa si el último cobro enlazado no coincide con el importe guardado; nunca lo cambia solo.
- La cifra grande es el gasto repartido por meses (`subMonthly`: la anual entre doce, la trimestral entre tres); la gráfica enseña lo que se cobra de verdad cada mes. Las capturas hay que mirarlas con Red Hat Display y Red Hat Text instaladas: con la fuente de sustitución no se ven las cifras que se pisan.

### Presupuesto

- Total mensual y reparto por categorías, propias o de serie. Empieza vacío; «Usar mi media» solo aparece con meses cerrados registrados y es editable antes de guardar.
- `budgetLog` guarda cada cambio con el mes desde el que cuenta, así que los meses pasados no cambian. «Solo este» crea una excepción de un mes. `mBudget` y `budgets` son el formato anterior y se siguen leyendo.
- Lo fijo (Vivienda, Suministros, Impuestos y lo que se cobra solo) se aparta entero desde el día 1 y no cuenta como gasto de hoy. Lo trimestral, semestral y anual pesa cada mes su parte (`spreadOf`), también el mes del cobro.
- Fondo (`fund.js`, `views-fund.js`): `fundLog` dice cuánto se aparta al mes, `fundMoves` lo que se mete o saca a mano y `fundPlans` los planes. Un gasto con `fund: true` lo paga el fondo hasta donde llegue (`flow` lo repasa todo en orden) y el resto es del mes. `net` quita esa parte para las cuentas del presupuesto; en la categoría y en el año sigue entera. Un movimiento con `m` cambia el presupuesto de ese mes; sin `m`, el dinero venía de fuera. Lo que sobra un mes se ofrece, no se mueve solo.
- Un recibo de casa apuntado a mano se puede repetir cada mes: crea un cobro en `subs`. «Fijos» separa Casa y Suscripciones con `isHome`.
- Los cobros previstos se descuentan de lo que queda por día. La previsión aparece desde el día 7 y no arrastra lo fijo ni lo extraordinario.

### Gastos y suscripciones

- Un gasto se anota con teclado propio. Los atajos salen de conceptos que ya se han repetido.
- Una suscripción guarda importe, periodicidad, próximo cobro y aviso. Con «Anotar cada cobro» activo, al llegar la fecha se crea el gasto con un identificador fijo, así que no se duplica. Cada suscripción puede apagarlo.
- Las suscripciones detectadas en los movimientos o en Gmail son propuestas. La búsqueda en Gmail se hace solo al pulsar el botón y no guarda correos.

### WHOOP

- La API oficial exige un servidor propio que guarde el secreto de la aplicación. Está en `servidor/`, se despliega en Cloudflare con un botón y solo guarda credenciales, cifradas.
- `js/wlive.js` lee de ese servidor: en la app instalada, de `/datos`; dentro de Claude, por un conector y solo con `<html data-whoop="directo">`. La dirección y la clave viven en `localStorage` (`norte:whoop`), fuera de la base y de las copias. Lo leído se guarda en `norte:whoop-datos`, solo en ese móvil y fuera de la base y de las copias; sigue ahí si WHOOP falla o caduca el permiso, y se borra al desconectar. `db()` lo superpone a lo guardado y `allowed()` lo retira antes de que nada llegue a la IA.
- **Entrenos, Progreso** va por meses y **Comparar**, por periodos: piden a WHOOP los meses que hagan falta (`/datos?desde=&hasta=`, 31 días como mucho por petición) y los guarda igual que los últimos 30 días. Tras cada lectura se completan solos, de tres en tres, los del último año. Comparar usa medias de periodos terminados ayer, y suma entrenos y minutos; sin datos de la mitad de los días no muestra diferencia.
- **Permiso:** WHOOP cambia la credencial en cada renovación. El servidor la renueva por su cuenta (tarea cada cinco minutos, quince antes de caducar) y la renovación termina aunque se cierre Norte (`waitUntil`). Un rechazo sin motivo se reintenta dos veces. Si aun así se pierde, `/permiso` da un enlace de un solo uso para renovarlo con un toque.
- Un día que WHOOP no ha contado (`blind`) deja el entreno pendiente en la nota, nunca a cero.
- Se importa la exportación oficial (WHOOP, Más, Data Export). El archivo se abre en el dispositivo. Los datos importados se guardan en la base privada.
- Repetir la importación actualiza lo que trajo WHOOP, no pisa lo escrito a mano y une cada entreno con el ya apuntado a la misma hora.

### Gmail

- Solo declara `search_threads`. Se leen remitente, asunto, fecha y extracto de los últimos siete días de Recibidos; ni el cuerpo ni los adjuntos.
- Los correos viven en memoria. Se guardan los ajustes y los identificadores que el usuario oculta. Claude los ve solo si se activa; sus respuestas sí quedan en la conversación.

### ChatGPT y Meta AI

- Sin conexión directa: sus API necesitan clave de pago y esta página no puede guardarla de forma segura. «Otras IA» prepara el texto, lo comparte con la app del teléfono y convierte la respuesta en propuestas.
- Ese texto nunca incluye correo ni Google Calendar, y solo incluye salud si está permitida.

### Google Calendar

- Usa el conector oficial de la cuenta de Claude. La app solo declara `list_calendars` y `list_events`: no puede crear, cambiar ni borrar eventos.
- Los eventos viven en memoria. No van a la base de datos, a la copia local, a las copias de seguridad. El asistente los ve solo si el usuario lo activa. Solo se guardan los calendarios elegidos y su ámbito, en los ajustes.
- Lee desde el inicio del mes hasta 90 días vista, y otros meses al navegar. Se actualiza cada 5 minutos con la app visible.
- Un fallo temporal conserva lo leído e indica la hora. Si se pierde el permiso, los eventos se retiran de la pantalla.
- Un evento con el mismo título, día y hora que uno de Norte se muestra una sola vez.

## 3. Modelo de datos

Un documento por elemento, con `id`, `createdAt` y `updatedAt`. Gana la última escritura.

- **Acción:** `inbox`, `tasks`, `events`, `goals`, `projects`
- **Deporte:** `routines`, `sessions` (planificado), `workouts` (realizado), `daily` (un documento por día), `meals`, `photos`
- **Dinero:** `accounts` (con historial de valores), `tx`, `subs`, `homes`, `orders`
- **Vida:** `trips` (agrupa reservas, equipaje y documentos), `wishes`, `gifts`
- **Carrera:** `certs`, `wins`
- **Sistema:** `memory` (en desuso: no se muestra ni se envía a la IA; se borra desde Ajustes), `proposals`, `reviews`, `meta`

Fechas como `AAAA-MM-DD` y horas como `HH:MM`, siempre hora de Madrid. Importes en euros.

## 4. Navegación

Hoy · Gastos · Apuntar (+) · Comida · Entrenos. El resto está en «Más», el botón de cuadrícula de cada cabecera. Un selector Todo / Personal / Trabajo separa ambos ámbitos.

## 5. Reglas que no se rompen

1. Nada inventado: las finanzas empiezan vacías y lo desconocido se muestra como desconocido.
2. Cada cifra calculada se etiqueta como real, estimada, objetivo o proyección.
3. Los objetivos y proyectos sugeridos son propuestas: el usuario acepta, modifica o descarta.
4. La IA propone y el usuario confirma. Finanzas y salud solo se comparten con ella si se activa.
5. Lo marcado como confidencial nunca llega a la IA ni a la exportación del currículum.
6. El descanso cuenta como plan. Sin diagnósticos ni restricciones alimentarias.
7. El código no contiene datos personales: viven en la base de datos privada.

## 6. Prioridades

1. **Primera versión:** captura, Hoy, tareas, agenda, objetivos, proyectos, deporte, finanzas, vivienda, viajes, carrera, revisiones, asistente, copias de seguridad.
2. **Añadido el 28 de diciembre de 2026:** Google Calendar en solo lectura. **Segunda versión:** comidas, plan del día, Gmail, puente con otras IA y nuevo diseño. **Después:** Drive.
3. **API oficial de WHOOP** con servidor propio (`servidor/LEEME.md`), en uso. **Requiere servidor propio:** banca abierta mediante un agregador autorizado.

Mientras tanto: importación de .ics, exportación de WHOOP y CSV bancario, además del registro manual.

## 7. Pruebas y ejecución local

Con Python instalado, desde esta carpeta: `python -m http.server 8420 --bind 127.0.0.1`.

- `http://localhost:8420/app/`: la app en modo local, con datos solo en ese navegador.
- `http://localhost:8420/tests/`: pruebas de reglas, presupuesto, balance del día, captura, importadores, calendario, correo, comida, plan del día, gastos, suscripciones, WHOOP, Google, su servidor y privacidad. El título muestra el número de fallos.
- `tests/nube.html`: la app contra una base de datos, una IA, un Google Calendar y un Gmail simulados. Las comprobaciones de sincronización y de calendario se lanzaron a mano desde la consola; no se ejecutan solas al abrir la página. **Borra los datos locales de ese navegador al abrirse.**
- `tests/whoop-sim.js`: WHOOP y base D1 simulados para ejecutar `servidor/worker.js` en el navegador. No sale ninguna petición a internet.
- `tests/seed.js`: datos ficticios para revisar pantallas. No se sube con la app.

Sin probar en la plataforma real: respuestas de Claude, lectura real de Gmail, cálculo por foto, dictado, descargas, fotos y sincronización entre dos dispositivos. Los importadores se probaron con ficheros de ejemplo, no con exportaciones reales de WHOOP ni del banco.

## 3.0: rediseño

- `js/land.js` dibuja en SVG el paisaje de cada sección (`land(clave, conSuelo)`), con caché. La última loma lleva el color de la página.
- `app.js` `frame()` pone `data-sec` en la raíz (colores de página, tarjeta y acción) y añade cabecera a las pantallas que solo tienen `.top`.
- El bloque «3.0» del final de `app.css` define los colores: `--wash` página, `--paper` tarjeta, `--well` hueco, `--act` acción, `--s1/--s2` cielo, `--r1..--r3` cordilleras.
- Tipografía: Red Hat Display (títulos y cifras) y Red Hat Text.
- `day.js`: las propuestas de hora no empiezan antes de `dayStart`.
- `python tests/correr.py` lanza todas las pruebas.

## App propia (docs/)
Norte también funciona fuera de Claude como app instalable. `python construir.py` genera `docs/` a partir de `app/` y `movil_src/`; no se edita `docs/` a mano.
- `movil_src/own.js` ofrece `window.claude.use(...)` con almacenamiento local: datos y fotos en IndexedDB (`norte`), con espejo en localStorage. `S.own` indica a las vistas que están en esta versión.
- `movil_src/sw.js` guarda la app y las letras en el teléfono (abre sin conexión) y sirve las fotos en `/_blob/<id>`. Cada construcción lleva una versión nueva y la app ofrece «Actualizar».
- `index.html` lleva una política de contenido que solo permite conectar con su propia web, las fuentes de Google y las API de acceso, Gmail y Calendar, el servidor propio y Open-Meteo.
- No hay sincronización ni Claude dentro. Gmail y Google Calendar, con `google.js` (apartado 3.1). La copia de seguridad incluye las fotos y se puede restaurar una copia hecha en la versión de Claude (sin sus fotos).
- Pruebas: `tests/movil.html` (datos ficticios; `?vacio`, `?instalar`, `?r=ruta`).
- Publicada en https://ale-17.github.io/norte/ con GitHub Pages: rama `main`, carpeta `docs/`.

## 3.1: nota del día, gastos y Google

- `money.js`: `budget().hoy` es lo que queda por gastar hoy; `cover()` mueve dinero entre categorías solo ese mes. La sección no pide ingresos.
- `movil_src/google.js`: Gmail y Calendar en solo lectura, con el ID de cliente del usuario (ajuste `gid`). Cada pase dura una hora y no se guarda en la base de datos. Con servidor propio, `/google` guarda allí el permiso duradero, cifrado, y `/google/pase` entrega pases nuevos sin tocar nada (`localStorage` `norte:google`). El correo y los eventos van de Google al móvil, sin pasar por el servidor.
- Estilos: el bloque 3.1 va al final de `app.css`.

- La hoja del presupuesto no lleva barras que se arrastren: cada categoría se abre al tocarla y se cambia con más, menos, teclado o un atajo. En la calculadora de vivienda solo se arrastra la bola.

## Objetivo de comida y suscripciones por meses

- `AIMS` (`food.js`) define los objetivos: cada uno ajusta el gasto del día y la proteína por kilo. Comida y Mi día usan la misma cifra, `analyse().target`; con `gFix` manda la que escribe la persona. `macros()` reparte y `ideas()` elige de `MENU` lo que mejor cubre lo que queda.
- `subMonth()` (`money.js`) da los cobros reales de un mes: los anotados y los previstos. Una suscripción anual cuenta entera en el mes en que se cobra; la media mensual es solo informativa.

## 3.2: nota de tres pilares, cuaderno y fiabilidad

- `score.js`: N = 0,40 comida + 0,40 entreno + 0,20 sueño. Pesos por factor en `FACT`. Los registros proponen y la persona confirma; con algo sin contestar la nota queda pendiente. No puntúan calorías totales, peso, tareas ni dinero. Se redondea solo al mostrar.
- Entreno: media de las sesiones previstas; una extra se enseña pero no sube la media. El descanso previsto o adaptado vale 100 y no cuenta como sesión. 
- Colección `scores` (id = fecha): respuestas y resultado de cada pilar. Las cifras de sueño de WHOOP no se guardan; si están en memoria la nota se recalcula y, si no, vale el resultado confirmado. `scores` y `notes` nunca van a la IA.
- `period()` da semana y mes con los días que tienen nota, confirmada o estimada; hoy abierto y el futuro no cuentan como ausentes. `versus()` calla si alguno de los periodos tiene menos del 70 % de días cerrados.
- Hay una sola nota en toda la app. Sin confirmar, `score()` la estima con los registros (`total` con `est`) en los días pasados y da la que se lleva (`live`) en el día en curso. Si hoy aún no se ha entrenado, `live` cuenta el entreno como si el día acabara así (lo que dé `moved()`) y `pend.reach` dice hasta dónde llega con un entreno de los suyos; con un descanso ganado no se aplica. Sin comidas suficientes (dos principales o tres en total) no hay nota. Sin datos de sueño, su parte se reparte entre las otras dos.
- Comida: cada plato vale por lo que lleva y pierde por ultraprocesados, azúcar y alcohol, con el peso de sus calorías. La cantidad no suma; solo resta comer muy por debajo del gasto en reposo.
- Entreno sin contestar (`moved()`): 100 con descanso previsto, recuperación baja o cinco días seguidos; 85 si ya se cumplió el objetivo de la semana; si no, entre 45 y 10 según los días que lleve parado. «No entrené» da ese mismo valor.
- `why` de cada pilar es la lista de lo que suma y resta; la pantalla la enseña tal cual.
- `notebook.js` lee rutinas escritas o pegadas sin IA y sin inventar cifras. Cada uso crea un entreno propio (`workout.note`), así que cambiar la nota no altera los anteriores. `forWhoop()` escribe solo lo hecho. Copiar no equivale a registrar en WHOOP.
- Hoy: todos los bloques siguen `settings.hoy` (`hoyV` 5); solo un entreno en curso se adelanta.
- `toMin()` devuelve `null` sin hora. `norte:gone` recuerda lo borrado para que una copia antigua no lo devuelva sin pedirlo.
- Compartir desde otra app entra por POST en el service worker y no sale del teléfono: una rutina va al cuaderno y lo demás a Apuntar.

## Zona privada

- Se entra desde Ajustes. Reúne cuentas, aportaciones, objetivos de patrimonio y proyección. `S.all('accounts')` devuelve siempre una lista vacía: con la zona abierta, solo `views-zone.js` lee los datos, con `Z.data()`.
- `vault.js` cifra todo en un documento (`vault/main`) con AES-GCM de 256 bits y un nonce nuevo en cada guardado. La clave es aleatoria y se guarda envuelta: con el código de recuperación (125 bits, HKDF), con el PIN (PBKDF2, 600.000 vueltas, unido a una clave HMAC no exportable en la base `norte-llave`) y, si hay soporte, con WebAuthn y su extensión PRF. Sin PRF no se ofrece la huella: una passkey por sí sola no cifra.
- Migración: se cifra, se vuelve a leer, se compara y solo entonces se borra lo legible (`gather()`). Si se corta a medias no se pierde nada y termina al abrir la próxima vez.
- Las copias llevan el documento cifrado y solo la llave del código. Para recuperar en otro móvil hace falta ese código. Con la zona creada, una copia antigua no devuelve cuentas a la vista: se traen desde los ajustes de la zona.
- Se cierra al cambiar de pantalla, al pasar a segundo plano y tras 1, 2 o 5 minutos sin uso. Cinco PIN fallidos obligan a esperar cada vez más.
- Límites: el freno de intentos es local; quien controle un móvil desbloqueado con herramientas forenses podría atacar un PIN de seis cifras. No protege de un dispositivo comprometido ni de capturas de pantalla.

## Vivienda, pedidos y platos

- **Radar de vivienda** (`homes.js`, `views-home.js`, `#vivienda` y `#casa-ID`). `verdict()` separa en destacadas, por comprobar y las que no encajan, siempre con el motivo. Solo se destaca con uso residencial acreditado (y una prueba anotada), anuncio comprobado en los últimos 21 días, al menos tres parecidas y un precio por metro un 5 % menor que su mediana. Una vivienda barata sin papeles queda en «Por comprobar». Los comparables son precios pedidos, no una tasación. `fit()` marca cada criterio de `hCrit` (ciudad, zonas, precio ideal y estirado, mínimo de metros, dormitorios, rentabilidad y descartes) como cumplido, no cumplido o sin saber. `portals()` prepara el enlace de cada portal y `hLinks` guarda los propios; Norte no lee los portales. `ASKS` son las preguntas para la agencia. «Comparar» pone hasta tres frente a frente con los datos de la calculadora.
- Un anuncio que desaparece se marca «ya no aparece»; nunca se da por vendido. El tope, el margen, los metros y las exclusiones se guardan en los ajustes (`hCrit`).
- **Pegar alertas** (`readAds`): lee título, precio, metros y enlace del texto pegado, enseña qué es nuevo, qué cambia de precio y qué ya estaba, y no completa lo que falta. No consulta ninguna web.
- **Pedidos** (`orders`, `orders.js`, `views-order.js`): la fecha prevista y la fecha en que hace falta son distintas; el riesgo sale de compararlas. El gasto se enlaza (`tx`), y si ya existe uno parecido se propone ese. Un regalo con pedido avisa una sola vez.
- **Esperando respuesta** no es otra colección: son campos de la tarea (`wait`, `since`, `review`). Al contestar, vuelve la misma tarea. Hay un único aviso para todas las que toca revisar.
- **Mis platos** (`dishes`): copias independientes de una comida. Cambiar un plato no toca lo anotado. **Fuera de casa** guarda un rango (`lo`, `hi`) del 30 %, que desaparece al escribir la cifra a mano.
- La IA no recibe `orders` ni `homes` sin permiso de dinero, ni `dishes` sin permiso de salud.

## Carrera, metas, proyectos y viajes

- Reglas en `path.js`; pantallas en `views-work.js` (`#carrera`, `#estudio-ID`, `#objetivos`, `#proyectos`) y `views-trip.js` (`#viajes`, `#viaje-ID`).
- **Preparaciones** (`certs`): área, siguiente paso, temario (`topics`) y tiempo estudiado (`study`). Un tema hecho vuelve a repaso a los 3, 7 y 21 días. Las áreas se editan y se guardan en el ajuste `fields`. El mapa cuenta certificaciones obtenidas y logros de cada área.
- **Logros:** solo se exportan los elegidos; lo confidencial no se puede marcar.
- **Metas** (`goals`): `yearTree()` reparte cada una en su año y cuelga las que contribuyen a otra, sin duplicarlas. Un hábito se enlaza con el modo «Con datos de la app». No intervienen en la nota del día.
- **Proyectos:** tope de activos a la vez (ajuste `wip`, 3 al empezar). Al retomar uno por encima del tope se pregunta cuál aparcar. En pausa no pierde nada y sus tareas dejan de avisar y de proponerse, salvo que se marque `remind`.
- **Viajes:** las reservas tienen tipo, dirección, estado (reservado o idea) y hora local; con otra zona horaria se enseña también la hora de casa. Las ideas no llegan a la agenda ni suman. Todo se ve sin conexión salvo los enlaces.
- **Modo viaje** (ajuste `tripOn`): cambia la cabecera de Hoy, apunta los gastos en el viaje y calla los avisos que no urgen. No toca otros ajustes, así que al acabar el viaje, o al quitarlo, todo vuelve a su sitio.

## Semana, sugerencias, accesos y texto para la IA

- **Semana** (`weekly()` en `hints.js`, `views-week.js`, `#revision-semana-FECHA`): la media solo cuenta días cerrados y no se compara con la anterior hasta tener tres. Lo hecho, lo que pide decisión y lo que viene van aparte de la nota. Solo se guarda al cerrarla. No aparece el patrimonio.
- **Sugerencias** (`suggest()`): reglas fijas, cada una con su motivo. Salen dos como mucho en Hoy, debajo de «Ahora», sin repetir lo que ya se ve ahí. «Luego» y «Ocultar» usan la misma lista que los avisos (`meta/notices`). El descanso solo se sugiere con un dato de hoy.
- **Accesos** (ajustes `quick` y `favs`): hasta cuatro para apuntar y siete pantallas. A `null` vuelven los de siempre.
- **Texto para otra IA** (`share.js`): solo entra lo marcado (ajuste `share`) y se ve entero antes de compartirlo. Patrimonio, confidencial, WHOOP, correo y Google Calendar no entran nunca. Lo de «Sobre mí» (`memory`) sobre salud o dinero solo sale con esas categorías.
- **Compartido desde otra app:** pregunta qué es antes de crear nada, propone lo que parece y permite dejarlo en la bandeja. El texto llega por POST, nunca en la dirección.

## Hoy a medida

- **Tipo de día** (`modes.js`, `views-mode.js`): normal, trabajo, viaje, competición o descanso. Lo elegido (`dayMode`) vale solo ese día; con el modo viaje encendido el día es de viaje. `shape()` cambia los bloques, la jornada y el entreno propuesto; nunca los datos ni la nota. Cada tipo se adapta y se guarda en `modes`.
- **Listas** (`rut`): mañana, noche y una por tipo de día. Lo marcado (`rutd`) se borra al cambiar de fecha.
- **Origen de los datos:** la cabecera enseña la hora de la última lectura de Google Calendar y de WHOOP, y marca lo que no se ha podido actualizar.
- **Vista compacta** (`compact`): nota y dinero en una línea y solo lo siguiente del plan.
- **Puesta a punto** (`act.inicio`): accesos, horario, vista y día de revisión (`revDay`). Se puede saltar y volver a ella desde Ajustes. Todo funciona sin conexión.

## Detalles cerrados en el repaso del plan

- **Superseries y circuitos** (`notebook.js`): la cabecera da las vueltas a las líneas que solo dicen repeticiones o tiempo, y A1/A2 van juntos. Si la cabecera no dice cuántas vueltas, no se inventan. El grupo (`g`) llega al entreno y al texto para WHOOP.
- **Enlace con WHOOP** (`overlay()`): primero lo elegido (`wl`, solo el identificador), después la hora más cercana y, sin hora, solo si hay una pareja posible. Con duda se pregunta en el entreno. `wl: 'no'` lo deja separado.
- **Descanso cambiado:** el motivo (`why`) es opcional, se guarda con la nota del día y no puntúa.
- **Buscar** solo enseña gastos, nunca aportaciones ni ingresos antiguos.
- **Conservación:** Ajustes dice si el móvil protege los datos cuando falta espacio y deja pedirlo.

## Pedidos y reservas desde el correo

- `parcel.js`: reglas puras sobre remitente, asunto y extracto. No se lee el cuerpo ni se usa IA. Las fechas relativas se cuentan desde el día del mensaje. Un importe solo vale si es el único o lleva «total» delante. Una fecha límite de cancelación o devolución nunca es la de entrega o entrada.
- `views-parcel.js`: la búsqueda se lanza a mano desde Pedidos o desde un viaje y el resultado vive en memoria. Solo se guarda lo aceptado, con el identificador del correo (`mail`) para no repetirlo. Lo descartado va a `meta/parcel` y se borra al desconectar Gmail.
- **Dudoso** (sin estado, sin fecha o sin confirmar) no se puede añadir de un toque: hay que revisarlo en el formulario.
- Un pedido que ya existe se actualiza por número o por correo. El estado nunca retrocede y lo cerrado no se reabre. Si se parece a uno sin número, se pregunta.

## Copia automática

- Iconos: siempre en baldosa cuadrada redondeada (`.ric`, `.cic`, `.mono`) con color plano `--tc` por sección (`data-f`) o categoría (`hue`), dibujo `--to` y dos tonos en los cerrados (`DUO` en `util.js`). Los círculos quedan para marcar, avanzar y personas.
- `recap.js`: qué cuenta el repaso del año o del mes (puro). `views-recap.js`: la pantalla y la imagen. El dinero no entra en la imagen salvo que se marque.
- `weather.js`: el tiempo de Open-Meteo (sin clave, uso no comercial, con crédito visible). Está apagado hasta elegir lugar; solo se envían el nombre que se busca y las coordenadas elegidas. Se guarda en este móvil, fuera de los datos. `views-sky.js` lo enseña y `scene.js` lo dibuja (nubes, lluvia, nieve y niebla).
- `dish.js`: reconoce los alimentos de un texto y dibuja el plato; sin reconocer ninguno, salen los cubiertos. Sin conexión.
- `facade.js`: la fachada de cada vivienda; planta, ático, patio o balcones solo si el anuncio los nombra.
- `body.js`: qué músculos trabaja cada ejercicio, series por músculo y el dibujo. `views-body.js`: la tarjeta.
- `starts.js`: seis puntos de partida por sección vacía. Abren el formulario medio relleno; nada se guarda solo.
- `brand.js` y `logos.js`: logotipo de una marca por el nombre (suscripciones, gastos, pedidos, viajes, conexiones) o por el dominio (correo y enlaces, `siteOf`). Un botón o una fila aceptan un logotipo en vez de un icono. Sin marca, un icono de lo que es; nunca una letra. `logos.js` lo genera `herramientas/logos.mjs`; licencias en `LICENCIAS.md`.
- `copy.js`: comprime y cifra `S.dump()` en el móvil (gzip, AES-GCM). La llave sale de un código de 25 caracteres con HKDF y una sal que viaja con cada copia. El código se enseña una vez y no se guarda; en `norte-llave` queda la llave, que no se puede exportar. Se activa solo si la primera copia llega, se vuelve a leer y se abre.
- Sale al abrir Norte cada día y, si hay cambios, cada seis horas como mucho. Con tres días sin salir, avisa en Hoy. No lleva fotos, y la zona privada va además con su propio cifrado.
- `worker.js`, `/copia`: guarda el bloque tal como llega, uno por día y llave. Quedan los siete últimos días con copia y la última de cada uno de los seis últimos meses. No depende de `NORTE_CLAVE`, así que cambiarla no inutiliza las copias.
- Recuperar pasa por la misma vista previa que un archivo. Un móvil nuevo estrena llave, para no pisar las copias del anterior.

- **Ingredientes y aclaraciones**: `bundle` (`foodtext.js`) junta cada pizza con lo que lleva antes de leer el texto; lo que va entre paréntesis detrás de un ingrediente lo explica y no cuenta aparte. `refine` quita de la respuesta de la IA lo que ya está dentro de un plato o repetido con otra escritura. «0 %», «light» y «desnatado» se leen igual y nunca se corrigen con los valores del alimento entero. Una pizza con sus ingredientes dichos pesa 400 g.
- **Recalcular**: cada comida guarda el mensaje del que salió (`said`) y `saidOf` lo recupera, para volver a calcular desde lo escrito y no desde la lista. Al editar a mano se olvida. Editar, recalcular y borrar están encima de la lista del día y dentro de cada comida; borrar pide confirmación y se deshace.

## Avisos del móvil

- `bell.js`: reglas puras. Lista de 14 días con el resumen de la mañana, lo que tiene hora y, si se activa, el cierre del día. No entran dinero, WHOOP, correo ni Google Calendar; lo confidencial sale sin nombre. Un día sin nada nuevo no avisa. Las horas son de Madrid, y las de una reserva, las de la zona del viaje.
- `alarm.js`: deja la lista en la caché `avisos` del móvil y manda al servidor solo la dirección de aviso y las horas. Se recalcula al cambiar algo y al abrir. Si está activado se guarda por móvil, fuera de las copias.
- `worker.js`, `/avisos`: guarda ambas cosas cifradas. Un cron de cada minuto manda un mensaje vacío, reserva la hora antes de enviar para no repetirla, reintenta si el servicio falla y olvida la dirección si el permiso se ha retirado.
- `sw.js`: al despertar, lee la lista y enseña lo que toca. Más de tres a la vez van en uno.
- `remind.js`: recordatorios si algo lleva demasiado sin apuntar (comida en horas; gastos, entreno y peso en días; sueño a una hora). Se calculan como si no se fuera a apuntar nada más y se rehacen al anotar. Lo que nunca se ha usado no se recuerda, ni el sueño con WHOOP conectado, ni el entreno un día de descanso. Los cobros automáticos no cuentan como gasto apuntado. Hoy enseña lo mismo encima de los accesos, con «nada que apuntar». El aviso abre `#apunta-…`, que deja Hoy debajo y la hoja encima.
- **Hay que abrir Norte al menos cada 14 días** para que siga avisando.

## Dirección propia

- `ale-17.github.io` comparte almacenamiento con cualquier otra página de esa cuenta. `norte.<cuenta>.workers.dev` es solo de Norte. `wrangler.jsonc` sirve `docs/` tal cual y `docs/_headers` añade las cabeceras que GitHub Pages no permite.
- `move.js`: la app antigua abre la nueva y le pasa la copia, las fotos y la conexión del servidor de ventana a ventana. Cada lado exige la dirección exacta y la misma ventana, y la nueva pide confirmación. No se borra nada en la antigua hasta que la persona lo decide. Si las ventanas no se encuentran, queda la copia en archivo.
- La huella no viaja: la zona privada se abre con su código la primera vez. Los avisos se activan otra vez.
- El servidor acepta las dos direcciones; la nueva se deduce de la suya, así que no hay que escribirla en el código.

## La comida del día en un mensaje

- `views-fullday.js` recoge el mensaje y lo manda a `/comida`, en el servidor propio, que usa la IA de la misma cuenta de Cloudflare (`AI` en `wrangler.jsonc`). Pide permiso la primera vez y se cambia en Ajustes (`foodAi`). El texto no se guarda ni se registra en el servidor.
- `fooded.js` es el editor de alimentos (piezas, gramos, cambiar, añadir, completar). Lo usan el registro de un plato, el del día y la edición de lo guardado (`dayedit`, `mealfix`): `edit({ list, draw })` dice qué se edita. Al recalcular, cada comida conserva su sitio y su hora. Lo que no se sabe calcular se guarda en `miss`.
- `foodsug.js`: sugerencias al escribir (`F.complete`), la semana en columnas y las marcas de calidad. `F.again` copia la comida de ayer cuando se escribe «lo mismo que ayer».
- `foodtable.js`: la tabla de alimentos, una línea por alimento. `foodtext.js`: ordena lo escrito (erratas, fracciones, envases, gramos en cualquier sitio, «@125» = lo que pesa cada pieza) antes de que `food.js` lo busque. Un plato que no está se calcula con los ingredientes (`partes`) que da la IA.
- `food.js`: la tabla manda sobre la IA; `*x` en ella vale por «salsa x», «salsa de x»…; lo primero gana si un nombre se repite. `known` dice si un valor sale de la tabla; si no, `fooded.js` lo marca con «≈».
- `gifts.js`: dibujos de regalos y fechas (`DRAW`, `WORDS`: lo concreto antes que lo general), reparto por fecha (`occasions`) y por persona (`people`). `views-gifts.js`: la pantalla Cumpleaños y la ficha de un regalo.
- `facade.js`: `facade` es la miniatura y `street` la misma casa en su calle, para tarjetas y cabecera.
- Logotipos sin paquete npm: SVG en `herramientas/logos`, origen `l:`.
- `views-mode.js`: cada tipo de día es una tarjeta con su paisaje (`LOOK`) y dibujos tachados de lo que aparta; las listas se escriben fila a fila (`listed`/`wrote`), con una vacía siempre al final.
- `food.js` corrige en dos direcciones: `readDay` y `refine` repasan lo que dice la IA con la tabla y con las cantidades escritas, y `remember` aprende de los alimentos corregidos a mano (`fix`), que mandan sobre la tabla y sobre la IA. No hay almacén aparte: sale de las comidas guardadas.
- El servidor pide a la IA piezas, gramos por pieza y valores por 100 g; las multiplicaciones las hace el código. Si falla el modo JSON, repite como texto y después con otro modelo.
- La IA solo reparte y estima. `readDay` descarta cifras imposibles y corrige las calorías que no cuadran con los macros. La calidad sale siempre de `quality` y `dayQuality`, con reglas fijas, y no premia comer menos.
- Sin servidor, sin permiso, sin conexión o con la cuota diaria agotada, `splitDay` y las tablas del móvil hacen el cálculo y se dice qué ha quedado sin contar.
- Nada se anota hasta tocar Guardar. Si el día ya tenía comidas, se elige entre sumar y sustituir, y se puede deshacer.

## Color y paisaje por sección

- Cada sección tiene su paisaje en `land.js` y sus colores en `app.css` (`[data-f]` para la cabecera y `[data-sec]` para la página). «Más» usa los mismos paisajes en las tarjetas.
- Al abrir una tarjeta, crece hasta ser la cabecera (`travel` en `app.js`). Con movimiento reducido o en navegadores sin transiciones de vista, el cambio es directo.

## Importar un histórico

- `history.js`: reglas puras. Lee un archivo `norte-historical-candidates-v1`, limpia cada registro con el esquema, lo compara con lo guardado y lo clasifica: nuevo, por revisar, parecido, ya está o no se importa. Solo lo nuevo sale marcado. Lo que ya existe no se modifica nunca.
- `views-history.js`: Ajustes, Importar histórico. El archivo se lee en memoria y no sale del móvil. Antes de guardar se descarga una copia; si falla, no se importa.
- Las fechas que faltan no se rellenan. Un registro sin día obligatorio queda bloqueado hasta que la persona lo pone. No entran cuentas, suscripciones, tareas, notas del día ni patrimonio.
- Cada elemento guarda su origen en `imp` (clave, lote, procedencia y huella) y `meta/historico` tiene los lotes. Así no se duplica al repetir y se deshace solo ese lote; lo editado después se queda. Un enlace solo se guarda si su destino existe.
- Un pedido antiguo sin confirmar pierde la fecha prevista, que pasa a las notas, para no avisar de un retraso viejo. Una vivienda importada cuenta como anuncio sin comprobar.
- El histórico real no va nunca en el repositorio. Las pruebas usan datos inventados.

## Zona privada: acceso

- Se entra con el icono de incógnito, arriba a la izquierda en Hoy.

## IA propia y permisos

- `myai.js` es la única puerta a la IA del servidor (`/comida` y `/pregunta`): exige conexión, cuenta cada llamada contra el tope mensual (`aiLimit`) y no repite una pregunta idéntica mientras la app siga abierta. Nunca se llama sola.
- `/pregunta` recibe justo el texto que se ve en la pantalla IA, tras pedir permiso (`askAi`). No se guarda ni se registra. Hace un solo intento.
- Si falla, se agota el tope o se quita el permiso, queda copiar el texto y, en Comida, el cálculo del móvil.
- `V.permisos`, en Ajustes, reúne lo que Norte lee, avisa o calcula, y desde ahí se quita.
- La sincronización entre dispositivos no está hecha: el plan la deja para cuando haga falta más de uno.

## Cabeceras y fichas

- Casi todas las pantallas abren con `fhero` (paisaje, dato principal y lo que se hace ahí). Solo Ajustes, Permisos e Importar histórico siguen con la cabecera baja.
- `.pst` son tarjetas con paisaje (Planes y Revisiones), `.slot` los bloques de Agenda y `.path` los hitos de una meta. `fold` vive en `core.js`.
- Al abrir la zona privada se borra `past`, el histórico de patrimonio que hubo un tiempo.

## Versión 3

- `places.js`: 43 escenas de destinos y planes dibujadas a mano (`SC`), con la luz de cada una (`SKY`). `placeOf(nombre, sitio, tipo)` elige: manda el sitio y luego el nombre; una competición siempre es una carrera.
- `cover.js`: portadas. `cover(x)` para tarjetas, `stage(x)` para cabeceras, `goods(nombre, tienda)` para pedidos y `live(tipo, valores)` para el dibujo que cambia mientras se escribe en un formulario (`look` en `ui.js`).
- `picker.js`: calendario, hora y listas propios. Viste los `input` y `select` nativos con un `MutationObserver`; el control original sigue guardando el valor.
- `pack.js`: maleta por grupos según noches, sitio y tipo de viaje. No repite lo que ya está en Documentos.
- `core.js`: `nextUp` (lo siguiente que toca, con su casilla) y `say` (titular). Ninguna cabecera enseña un «0» suelto.
- `path.js`: `forecast(meta, hoy)` da la fecha a la que lleva el ritmo de tres meses, siempre marcada «Estimado»; sin dos valores separados una semana no dice nada. `projLand` da a cada proyecto su paisaje.
- La concentración suma sus minutos al registro del día (`daily.foco`) y, si era de una preparación, a su estudio.
- Agenda: los huecos de una hora o más se enseñan entre citas y al tocarlos se abre un evento a esa hora.
- **Nota del día, base de las reglas** (desde la 3): la comida sale de `plate.js`, que da a cada alimento de 0 a 100 según señales, macros y cómo está hecho (`CAP` pone techo a hamburguesas, pizza, fritos, salsas y embutidos) y pondera por calorías; la verdura pesa además por gramos y la lechuga de una hamburguesa no cuenta. `mealQ()` usa la misma medida en Comida. Cualquier capricho resta por la parte «Sin caprichos», aunque sea pequeño. El entreno sale de `effort.js`: `t1` cantidad (minutos corregidos por lo que exige la actividad, y series hechas si las hay) y `t2` calidad (tipo de ejercicio, esfuerzo percibido, WHOOP, pulso, ritmo, series sin hacer y comparación con la última vez). `join()` las une y tira más la que va peor. Varias sesiones suman. Sin entrenar, 35 como mucho. Un descanso previsto, una recuperación baja o cinco días seguidos (`t.off`) dejan el pilar fuera y la nota sale de comida y sueño. Lo cerrado con reglas anteriores conserva su nota.
- `FAIR` en `plate.js` recoge los alimentos normales que las señales juzgan mal (quesos, pesto, yogur griego, encurtidos): manda sobre la señal guardada en la comida.
- **Nota del día, reglas 4: alto rendimiento** (`VER` en `score.js`). El 100 es hacerlo como un deportista de alto nivel. Cada medida pasa por una curva exigente (`HARD`, `PROT`, `GREEN`, `FUEL`, `LONG`, `EFF`, `SAME`). Bandas: 90, 80 y 65. Lo cerrado con reglas anteriores conserva su nota.
  - Comida: sana 35, proteína 20, sin caprichos 20, verdura y fruta 15, energía 10. Proteína frente a la referencia de la persona (1,6 a 2 g/kg) y repartida en tomas de 20 g o más: posición de la ISSN (JISSN 2017, 14:20) y Schoenfeld y Aragon (JISSN 2018, 15:10). Verdura y fruta: la OMS pide 400 g como mínimo; aquí el 100 está en 500. Caprichos: la OMS sugiere menos del 5 % de azúcares libres y la revisión de ultraprocesados del BMJ (2024;384:e077310) los asocia a peor salud. Alcohol: resta 20 más, porque tras entrenar baja la síntesis de proteína (Parr, PLoS ONE 2014; dosis alta, muestra pequeña). Energía: quedarse corto resta antes que pasarse, por la deficiencia energética relativa (COI 2023); nunca se premia comer menos.
  - Entreno: `effort.js`. Series y minutos con rendimientos decrecientes (Pelland, 2024), esfuerzo percibido por duración (sesión-RPE de Foster) y cercanía al fallo (Robinson, 2024). Sin ninguna prueba de la intensidad, la calidad no pasa de 74. Un rodaje suave de 40 minutos o más con dos sesiones duras esa semana vale 72 de calidad: los mejores hacen en torno al 80 % suave (Stöggl y Sperlich, 2015).
  - Inicio: `steps.js` dibuja el camino hasta los 10.000 (hoy o, si aún no hay, ayer; media de los siete días anteriores). Sin pasos no sale.
  - Deuda de sueño (`debt.js`): la cifra de WHOOP (`need_from_sleep_debt_milli` de la última noche puntuada), con su reparto de lo que había que dormir. Norte no calcula ninguna; sin el dato no sale la tarjeta. No entra en la nota: las horas que tocan (`target()` en `score.js`) son la base y el esfuerzo, entre 7 y 9; si solo se sabe el total, con tope en 8,5.
  - Pasos: vienen de `step_count` en el ciclo de WHOOP (mismo permiso `read:cycles`, desde septiembre de 2026) o a mano. Pesan una décima parte del entreno, solo con el día acabado. Al cerrar se guarda su resultado (`P`), no la cifra.
  - Descanso: queda fuera de la nota si la semana lo ha ganado (una sesión menos que `wkGoal`, o tres días seguidos), con recuperación roja de WHOOP o tras cinco días seguidos. Con la semana a medias vale de 25 a 65.
  - Sueño: duración 45, regularidad 25, eficiencia 20, al despertar 10. Menos de 7 h no pasa de 65 y menos de 6 no pasa de 30 (el consenso BJSM 2021 trata menos de 7 h como dormir poco; los topes son nuestros). La regularidad pesa más que la eficiencia (Windred, Sleep 2024).
  - Los números de las curvas son criterio propio a partir de esas referencias, no un baremo publicado. `gain` lista los puntos perdidos por factor.

## Ver y leer

- Colección `media`: `kind` (serie, peli, libro) y `state` (ahora, quiero, hecho, dejado). `media.js` es puro: `next` dice el capítulo que toca, `caps` son los capítulos emitidos por temporada y `log` lo visto o leído cada día. Estar al día en una serie que sigue no es terminarla.
- `catalog.js` consulta solo al pulsar buscar y solo envía el título: TVmaze (series y capítulos), Open Library (libros, con su edición en español) y Wikidata (películas y series por su título en español; el cartel, de Wikipedia). Cada uno falla por separado y siempre se puede añadir a mano. Las series en marcha se ponen al día cada dos días.
- `poster.js` dibuja un cartel a partir del título y pone encima la portada real. Las portadas no se guardan: solo su dirección, y solo de los sitios de `picOk`, los mismos que la CSP de `construir.py`.

- La cabecera (`stage`) es un carrusel nativo: `lay` gira cada cartel según su distancia al centro y enciende el fondo y el botón del que está delante. La ruleta (`act.mpick`) decide primero y anima después; con movimiento reducido sale el resultado directo.
- Las plataformas se abren con su propio buscador y el título (`OPEN`) o por su portada (`HOME`). Solo al tocar.
- `picks.js`: títulos conocidos para empezar, mientras hay tres o menos de ese tipo. Los carteles de cine se piden a Wikipedia una vez por sesión, por título.

## Un día de entreno

- `sport.js` es el único sitio que decide el dibujo, el color y la familia de cada deporte (`fam`): por el título y, si no dice nada, por el tipo.
- La pestaña Historial (`fAll`) enseña todos los entrenos de un mes, también los que solo están en el histórico de WHOOP (`WL.reach`), con filtro por familia.


- `#entrenodia-AAAA-MM-DD` reúne todos los entrenos del día, los suma y enseña la nota conjunta, que es la misma del pilar Entreno en Mis días. Los puntos de la semana, el cuadro de Mis días y las listas llevan ahí.
- `overlay` empareja por hora, tipo y duración: un paseo corto pegado al entreno no ocupa su sitio.
- El servidor envía `zones`, minutos de la zona 0 a la 5, y `up`, metros de subida. Con un servidor anterior no llegan y no se enseñan.
