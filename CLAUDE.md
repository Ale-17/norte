# Norte

App personal instalable (PWA) para Android, en español. Se publica sola en https://ale-17.github.io/norte/ al fusionar en `main` (GitHub Pages, carpeta `docs/`).

## Flujo
1. Edita `app/` y `movil_src/`. Nunca `docs/`: lo genera `python construir.py`.
2. `python tests/correr.py` debe acabar en 0 fallos. Añade pruebas en `tests/v6.js` o en un archivo nuevo enlazado desde `tests/index.html`.
3. Mira los cambios visuales a 412×915 y 360×740, en claro, oscuro y sin datos: `python -m http.server 8420` y `/tests/movil.html?r=hoy` (`?vacio` sin datos, `?r=` pantalla). Los datos son ficticios.
4. Escribe en `movil_src/novedades.json` lo que trae la versión: de una a tres novedades, cada una con icono de `util.js` y tres o cuatro palabras. Salen en el aviso de versión nueva.
5. `python construir.py`, commit con `docs/` incluido y pull request a `main`. Fusionar publica la app: pide el sí antes.
6. Tras fusionar, la app instalada muestra la tarjeta «Norte se renueva».

## Repositorio público
- Nada personal en código, pruebas, textos, commits ni pull requests: ni nombres, correos, medidas, importes, ciudades o empresas reales. Datos de prueba inventados.
- Commits como `Ale-17 <Ale-17@users.noreply.github.com>`.
- Ninguna clave ni token. El ID de cliente de Google lo escribe cada persona en la app.

## Cómo tiene que ser la app
- Responde siempre en español.
- Pantallas con el texto mínimo. Sin párrafos explicativos, consejos de relleno ni secciones sobre quien la usa.
- Muy visual y rápida: lo importante se entiende de un vistazo y se apunta con uno o dos toques.
- Gastos se centra en gastos y presupuesto. No pide ingresos.
- El patrimonio (cuentas, aportaciones, sus objetivos y la proyección) solo existe dentro de la zona privada: ni Hoy, búsquedas, revisiones, IA, registros o copias legibles.
- La nota del día solo se cierra con los tres pilares; lo que falta queda pendiente, nunca a cero. Hoy, sin entrenar aún, la nota que se enseña es la que quedaría sin entrenar y al lado va hasta dónde se puede llegar. Un día pasado sin confirmar enseña la nota calculada con los registros, marcada «Estimado». La comida puntúa por lo sana que es y el entreno por cuánto se ha hecho y con qué calidad; no entrenar baja la nota y un descanso ganado no cuenta. La vara es la de un deportista de alto nivel: lo correcto a secas se queda a medias. No premia comer de menos ni entrenar sin descanso. Nada de restricciones extremas ni diagnósticos.
- Nada inventado: lo desconocido se muestra como desconocido y lo calculado lleva la marca «Estimado».
- Los objetivos se proponen; se aceptan, cambian o descartan.
- Borrar, mover fechas o tocar algo externo pide confirmación.
- Los datos se quedan en el móvil. La única copia fuera va cifrada al servidor propio, y solo si la persona la activa. Gmail y Calendar son de solo lectura y no se guardan. La IA no ve dinero, salud, correo ni agenda salvo que se active.

## Mapa
`ARQUITECTURA.md` explica cada módulo. Sin dependencias ni compilación: módulos ES y Python estándar.
- `app/js/`: `views-*.js` pantallas, `score.js` nota del día (40 % comida, 40 % entreno, 20 % sueño), `notebook.js` cuaderno, `vault.js` zona privada cifrada, `money.js` presupuesto, `food.js` comidas, `day.js` plan del día, `store.js` datos.
- `movil_src/`: `own.js` almacenamiento local, `google.js` Gmail y Calendar, `sw.js` uso sin conexión.
- `servidor/`: puente con WHOOP y permiso duradero de Google. Se despliega en Cloudflare; los cambios aquí no llegan solos al servidor ya creado.
- Al añadir un módulo en `app/js/`, inclúyelo en la lista de `tests/fresh.html`.
