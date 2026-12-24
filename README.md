# Xjing — X (Twitter) dentro de Kino

Un plugin de Kino que trae **X (Twitter)** al televisor: inicia sesión con tu cuenta y mira los
**vídeos y fotos** de tus **Elementos guardados** y de tu **Inicio**, cada uno con su URL siempre
fresca de X.

## Qué hace

- **Inicio de sesión de dos vías**: una ventana de X dentro de Kino (para teléfonos y TV con
  WebView) o pegando las cookies `auth_token` + `ct0` a mano (para TV sin WebView).
- **Guardados y Inicio** con vídeos y fotos; cada vídeo se reproduce con una URL fresca
  (X renueva sus enlaces en cada carga) y cada foto se abre como título propio.
- **Búsqueda local** sobre lo ya cargado, alimentada por el refresco en segundo plano.
- **Sin APIs de pago**: usa la misma sesión y los mismos endpoints GraphQL que la web de X.
  Los identificadores de consulta (queryId) se descubren solos leyendo los paquetes de la
  propia web de X y se cachean 7 días, con escape manual en los ajustes.

## Verificación de Telegram

Xjing usa la verificación oficial de Kino: para usarlo hay que estar verificado en el [grupo de Telegram de Kino](https://t.me/Kinoapptv). Al instalar o actualizar, Kino te invita a unirte y vincular tu cuenta de Telegram (una sola vez por aparato); la primera vez que abras Xjing verás un candado con un botón **«Verificar ahora»** y otro para unirte al grupo.

- La verificación vale ~24 horas y Kino la re-chequea sola con su bóveda: si sales del grupo de Telegram, Xjing vuelve a cerrarse en máximo un día. También se repite si reinstalas o apagas «Dejar que sepa mi usuario de Telegram» en Ajustes.
- Kino le da al plugin un identificador estable de tu Telegram (un pseudónimo), nunca tu nombre ni tu número.


## Hoja de ruta

- `0.1.0` El candado: sesión + Guardados + Inicio.
- `0.2.0` Más fuentes: Me gusta.
- `0.3.0` La lupa: búsqueda real de X (cuando X la permita desde clientes externos).
- `0.4.0` Los follows: Listas y líneas de usuario.
- `0.5.0` La casa bonita: pantalla propia con feed estilo X.

## Instalación

En Kino: Ajustes ▸ Plugins ▸ Añadir por dirección ▸ `Susejing/Xjing`.

---

Plugin no oficial. X, Twitter y sus marcas pertenecen a X Corp.
