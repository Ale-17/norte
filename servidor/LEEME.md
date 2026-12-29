# Servidor de WHOOP para Norte

Estado: escrito y probado solo con un WHOOP simulado. No hay nada montado ni conectado.

Todo se hace desde el navegador, sin instalar programas. Las claves las creas y pegas tú; no las escribas en ningún chat.

## Qué necesitas

- Una cuenta de Cloudflare. El plan gratuito incluye [100.000 peticiones al día](https://developers.cloudflare.com/workers/platform/pricing/) y [base de datos](https://developers.cloudflare.com/d1/platform/pricing/).
- Tu cuenta de WHOOP con la suscripción activa. La API es [gratuita por ahora](https://developer.whoop.com/api-terms-of-use).
- Hueco para un conector propio en Claude. El plan gratuito [admite uno](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp).

## Prueba corta, sin WHOOP

Para saber si Claude deja usar el conector bastan los pasos 1 y 6 y, del paso 4, solo `NORTE_CLAVE`. Al abrir `https://TU-SERVIDOR` debe decir que faltan `WHOOP_ID`, `WHOOP_SECRETO` y `DB`. Si también falta `NORTE_CLAVE`, no se ha guardado.

## Puesta en marcha

### 1. Crear el servidor en Cloudflare

1. En **Workers & Pages**, pulsa **Create application**, elige **Start with Hello World!** y pulsa **Deploy** ([guía](https://developers.cloudflare.com/workers/get-started/dashboard/)).
2. Pulsa **Edit Code**, borra lo que haya, pega el contenido de `worker.js` y pulsa **Deploy**.
3. Apunta la dirección que te da. Abajo aparece como `TU-SERVIDOR`.

### 2. Crear la base de datos

1. En **D1 SQL database**, pulsa **Create Database**, ponle un nombre y pulsa **Create** ([guía](https://developers.cloudflare.com/d1/get-started/)).
2. Vuelve a tu Worker, abre **Bindings** (puede estar dentro de **Settings**) y pulsa **Add binding**.
3. Elige **D1 database**, escribe `DB` en **Variable name**, selecciona la base y confirma.

La tabla se crea sola la primera vez.

### 3. Dar de alta tu aplicación en WHOOP

Sigue la [guía de WHOOP](https://developer.whoop.com/docs/developing/getting-started) y pon:

- **Redirect URL:** `https://TU-SERVIDOR/vuelta`
- **Permisos:** `read:recovery`, `read:cycles`, `read:sleep`, `read:workout` y `offline`

Hasta [10 personas](https://developer.whoop.com/docs/developing/app-approval) no hace falta que WHOOP la apruebe.

### 4. Guardar las claves

En el Worker, **Settings**, **Variables and Secrets**, **Add**. Las tres con el tipo **Secret** ([guía](https://developers.cloudflare.com/workers/configuration/secrets/)):

| Nombre | Valor |
|---|---|
| `NORTE_CLAVE` | Una contraseña nueva de 40 caracteres, hecha con tu gestor de contraseñas |
| `WHOOP_ID` | Client ID de tu aplicación de WHOOP |
| `WHOOP_SECRETO` | Client Secret de tu aplicación de WHOOP |

Pulsa **Deploy**.

### 5. Dar permiso

Abre `https://TU-SERVIDOR/conectar`, escribe tu `NORTE_CLAVE`, pulsa **Conectar WHOOP** y acepta. Al volver debe poner «WHOOP conectado».

### 6. Añadirlo a Claude

1. En los conectores de Claude, añade uno propio con la dirección `https://TU-SERVIDOR/mcp`.
2. Llámalo exactamente **WHOOP Norte**.
3. Como inicio de sesión elige **API key**, enviada como **Authorization: Bearer**, y pega tu `NORTE_CLAVE` ([guía](https://claude.com/docs/connectors/building/authentication)).
4. Déjalo apagado en tus chats normales. Si lo activas en uno, ese chat sí puede leer tus datos.

### 7. Activarlo en Norte

Hay que actualizar Norte con la opción encendida (`data-whoop="directo"` en `app/index.html`) y con permiso para usar la herramienta `leer_whoop`. Después aparece en Ajustes, WHOOP, Conectar.

## Qué guarda y quién lo ve

- El servidor guarda solo las credenciales que da WHOOP, cifradas. No guarda ni registra datos de salud, porque los [términos de WHOOP](https://developer.whoop.com/api-terms-of-use) prohíben las copias permanentes.
- Norte lee los últimos 30 días al abrirse y los tiene en memoria. No van a la base de datos, a la copia de seguridad ni al asistente de Norte. Sin conexión no se ven.
- Los datos pasan por Cloudflare y por el conector de Claude para llegar a la app.
- Quien tenga tu `NORTE_CLAVE` puede leer tus datos. Si crees que se ha filtrado, cámbiala en Cloudflare y en el conector.

## Desconectar

1. En Norte: Ajustes, WHOOP, **Desconectar**. Deja de leer.
2. En `https://TU-SERVIDOR/conectar`: **Desconectar**. Retira el permiso en WHOOP y borra las credenciales.
3. Si no lo vas a usar más, borra el Worker, la base de datos, la aplicación de WHOOP y el conector.

Cloudflare permite [recuperar la base de los últimos 7 días](https://developers.cloudflare.com/d1/reference/time-travel/) en el plan gratuito. Las credenciales borradas siguen cifradas en ese historial, pero ya no sirven si WHOOP confirmó la retirada.

## Sin comprobar

- Que un conector propio funcione dentro de la página de Norte. Es la duda principal.
- El servidor en Cloudflare de verdad, y que cada lectura quepa en los 10 ms de cálculo del plan gratuito. Si no cabe, el de pago cuesta desde 5 $ al mes.
- El intercambio inicial de credenciales con WHOOP: su documentación no detalla ese paso y se ha usado el formato estándar.
- Si Cloudflare pide tarjeta para crear la cuenta gratuita.

Si falla algo, el mensaje de Norte dice cuál de las tres partes es: el conector, tu servidor o WHOOP.
