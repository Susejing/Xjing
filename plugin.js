// XJING — X (Twitter) dentro de Kino · por Susejing
// v0.2.1 «EL INICIO VIVO + EL TRUCO DE GALLERY»
//
// Cambios 0.4.6 (teléfono, 0.4.5: «solo carga el inicio; las demás pestañas
// no hacen nada», con «tab → …» en el Registro y ni un solo fallo):
//   · CAUSA RAÍZ: cada respuesta de evento metía la DESPENSA ENTERA en el
//     parche de estado de Kino, que tiene un tope de 64 KB (KinoScreenAnswer
//     .state, kino.d.ts). Con la despensa gorda Kino DESCARTABA el parche en
//     silencio: el estado quedaba igual y screen volvía a pintar INICIO
//     siempre. El Inicio se veía porque screen ya lee el almacenamiento
//     (lección 0.4.4); el tab viajaba en el mismo parche caído.
//   · La despensa ya NO viaja en ningún parche: cada evento la guarda con
//     guardarPantalla() y screen la lee del teléfono. Los parches quedan en
//     bytes (tab, vista).
//   · El aviso «lo último guardado» vive ahora en la despensa guardada.
//   · Canario: si un parche supera 60 KB, el Registro lo grita
//     («parche grande») en vez de Kino callarlo.
//
// Cambios 0.4.7 (captura 13:06, 0.4.6: las pestañas ya pintan y todo
// funciona, pero «No es mi cuenta: corregir» re-sellaba el @ajeno y
// Favoritos abría los Me gusta DE ESA cuenta):
//   · LA FÁBRICA DEL @AJENO cerrada: settingsStatus ya no guarda como
//     cuenta al último autor del catálogo cuando verify_credentials no
//     contesta (eso re-envenenaba @forcea9999 a cada rato, con contenido
//     propio en Inicio y Fotos). Sin confirmación: «Sesión puesta · cuenta
//     por confirmar».
//   · confirmarCuenta ya JAMÁS re-confirma la cuenta guardada cuando no
//     logra verificar; y si no hay confirmación, la cuenta guardada se
//     QUITA (la persona acaba de afirmar que no es la suya).
//   · gustanVentana ya NUNCA abre los Me gusta de la cuenta guardada: si X
//     no dice quién es la persona, la ventana abre X normal y ella navega
//     a SUS Me gusta (foto ▸ Perfil ▸ Me gusta).
//
// Cambios 0.4.16 (Monitor 22-dic: LOAD home 5/4, TIMEOUT home 1; 0.4.15 =
// firma de la 0.4.14): el home ya no viaja con la despensa gorda. Con las
// listas de hasta 80 y overviews de hasta 2000 chars, las 3 filas del home
// pesaban ~500 KB en el peor caso — mucho para cargar de una. Ahora cada
// fila del home se recorta a 30 ítems y su overview a 400 chars:
// el payload baja a ~60 KB. LA DESPENSA DEL TELÉFONO SIGUE INTACTA (sus 80
// por lista): la pantalla propia de Xjing, el catálogo y el visor de fotos
// no cambian en nada.
//
// Cambios 0.4.14 (log 02:12 y 03:10 + capturas 03:09, 0.4.13: el Listo de la
// ventana de Me gusta se dio DOS VECES con el inicio de X en pantalla
// («ventana: leyó 0 items, 0 vídeos · Historia / X») y el aviso decía «La
// página no traía vídeos», que no era lo que pasaba; además el job volvió a
// golpear su tope de 256 KB y esta vez la despensa quedó sin guardar:
// «storageSet refused» DESPUÉS de escribir el catálogo):
//   · LA VENTANA DE ME GUSTA ABRE DIRECTO en los Me gusta de la cuenta
//     confirmada (X/<cuenta>/likes): cuando ya sabemos quién es la persona
//     (inicio de sesión, Confirmar mi cuenta por contenido, o una URL /likes
//     de verdad), ya no hay que navegar a mano. Si la cuenta guardada
//     llegara a estar mal, el título de la página («(@cuenta)») lo delata y
//     NADA se guarda.
//   · LA PÁGINA EQUIVOCADA YA NO SE TRAGA: el inicio de X también trae
//     vídeos, y guardarlos como «Me gusta» era un error silencioso. Ahora,
//     sin «(@cuenta)» en el título y sin /likes en la dirección, no se
//     guarda nada y el aviso guía: tu foto ▸ Perfil ▸ pestaña Me gusta ▸
//     Listo (antes decía «la página no traía vídeos», que confundía).
//   · NUEVA LÍNEA «Siguiendo de X» como PRIMER riel del Inicio:
//     HomeLatestTimeline, la pestaña cronológica de X, SOLO cuentas que
//     sigues — ahí vive el gusto de la persona; el «Para ti» algorítmico que
//     llenaba el Inicio es de X, no de Xjing, y abajo mete tendencias ajenas
//     (capturas 02:10 y 03:09: noticias y podcasts tras los primeros
//     vídeos). El descubridor la busca solo en los paquetes de x.com; a mano
//     se pega «siguiendo:código» en Ajustes ▸ Xjing ▸ Identificador de la
//     API. Sin identificador, el riel simplemente no aparece.
//   · El job YA NO DESPERDICIA su presupuesto de escritura (256 KB por
//     corrida): la despensa se guarda PRIMERO y el catálogo UNA sola vez al
//     final, con todo el lote junto — antes cada página reescribía el
//     catálogo entero (hasta 220000 caracteres por escritura) y la corrida
//     moría a la mitad.
//
// Cambios 0.4.13 (teléfono, 0.4.12: ¡«Conectado como @Susejing»! — la
// identificación por contenido funcionó a la primera. Quedaron dos dudas:
// Favoritos siguió vacío tras traer los Me gusta por la ventana, y el
// buscador parecía quedarse en ~20 vídeos):
//   · DESCUBIERTO el tope real: guardarPantalla recortaba TODAS las listas
//     de la despensa a 40 (gustan, busqueda, inicio, guardados) — nunca se
//     podían ver más aunque la página trajera más. Subido a 80 (la despensa
//     vive en almacenamiento storageLarge, no en el parche de 64 KB).
//   · REGISTRO de lo que trae la página de la ventana: «ventana: leyó N
//     items, M vídeos · <título>». Con una prueba se distingue si la página
//     llegó vacía (el estado de X no se actualizó al navegar por dentro) o
//     si los Me gusta eran FOTOS, que Favoritos no muestra (solo vídeos).
//   · Si los Me gusta traían fotos y ningún vídeo, el aviso ahora lo dice
//     («traían N fotos, quedan en la pestaña Fotos») en vez de un genérico.
//   · Tope de la ventana también subió: 40 → 80. Consejo para más
//     resultados: scrollear DENTRO de la ventana antes de tocar Listo (la
//     página carga más tuits al bajar y Xjing los lee a todos).
//   · El «Inicio» de la pantalla muestra lo más nuevo de tu línea; si X no
//     trajo publicaciones nuevas, Recargar repite lo mismo: no es bug.
//
// Cambios 0.4.12 (capturas 16:27-16:30 + log, 0.4.11: la persona llegó a la
// pestaña Me gusta de la «Historia» de X y la ventana ni se cerró sola ni
// tenía botón Listo; cerró con la X y el log dijo «closed x.com/home»):
//   · CAUSA RAÍZ confirmada: X navega POR DENTRO (SPA) y la dirección que
//     Kino ve queda CONGELADA en la última recarga completa — por eso el
//     doneWhen.urlMatches jamás dispara y, peor, su sola presencia hace que
//     Kino NO dibuje el botón Listo (la 14:28 lo probó: «done /explore» con
//     la ventana de búsqueda, que no lleva doneWhen, y el html que trajo
//     era la página ACTUAL tras navegar dentro).
//   · Fuera el doneWhen de las dos ventanas de Me gusta: el botón Listo
//     VUELVE (como en la 0.4.8, donde sí apareció).
//   · La identidad ahora se lee del CONTENIDO: el título de un perfil trae
//     «(@cuenta)» y TU perfil trae «Editar perfil» (el ajeno, «Seguir»).
//     La URL con /<handle>/likes sigue valiendo si Kino sí la trae. El
//     cierre con la X (sin contenido) sigue quitando la cuenta guardada.
//   · Avisos sin promesa de auto-cierre; guías hacia «tu foto ▸ Perfil».
//   · La ventana de LOGIN no se toca: su doneWhen es de COOKIES
//     (doneWhen.cookies) y ese sí funciona en el teléfono.
//
// Cambios 0.4.11 (log 14:18:26, 0.4.10: «ventana: closed
// https://x.com/home» — el Registro nuevo funcionó a la primera: la ventana
// se cerró estando en el INICIO de X, no en los Me gusta; la persona inició
// sesión y cerró ahí):
//   · Reconocer la nueva página «Historia» de X: si la dirección final
//     contiene /likes pero sin el @ delante (Historia ▸ pestaña Me gusta),
//     YA NO se rechaza como «no eran tus Me gusta»: aviso que guía por el
//     camino que sí trae el @ (foto ▸ Perfil ▸ Me gusta), porque la
//     identidad viaja en la URL de ese camino y el verify_credentials ya
//     fracasó antes de abrir la ventana (en este teléfono la API de X no
//     contesta; por eso la ventana abrió).
//   · El caso sin /likes sigue rechazándose (el Listo desde el Inicio).
//   · El camino RECOMENDADO no cambia: foto ▸ Perfil ▸ Me gusta → Listo.
//
// Cambios 0.4.10 (capturas 14:06, 0.4.9: la persona llegó a SUS Me gusta —
// pestaña «Me gusta» de la nueva página «Historia» de X — y la ventana NO
// se cerró sola: se quedó como un navegador sin «Listo» que apretar):
//   · DOBLE RED DE SEGURIDAD: los títulos vuelven a llevar «; luego Listo»
//     (siguen ≤60) PERO el doneWhen del auto-cierre SE MANTIENE. Si Kino
//     lo obedece, la ventana se cierra sola y el Listo jamás aparece; si
//     Kino lo ignora (sospecha: la build del teléfono no lo implementa),
//     el Listo está ahí y el flujo funciona como en la 0.4.8.
//   · REGISTRO del desenlace de TODA ventana (abrirVentana): «ventana:
//     <status> <dirección final>» — con esto se ve de una si la dirección
//     de los Me gusta de X cambió de forma (la «Historia» nueva puede no
//     usar /likes en la URL). Y «ventana: no eran los Me gusta» cuando la
//     dirección final no cuadra.
//   · Avisos con la doble vía: «se cierra sola; si no, toca Listo».
//
// Cambios 0.4.9 (capturas 13:27-13:29, 0.4.8: la ventana ya abre, la
// persona inicia sesión DENTRO y X la reconoce, pero dio «Listo» desde el
// Inicio de X en vez de desde SUS Me gusta — y el cierre correcto exige
// estar justo ahí):
//   · La ventana de Me gusta ahora SE CIERRA SOLA en cuanto su dirección
//     llega a los Me gusta propios (doneWhen.urlMatches
//     "https://x.com/*/likes*"): ya no existe el «Listo» que se pueda dar
//     en la página equivocada.
//   · La variante que ARRANCA en /likes conserva «Listo»: su dirección ya
//     coincide con el patrón al abrirse y el auto-cierre la cerraría vacía
//     (la ventana abre SIN cookies: hay que iniciar sesión dentro).
//   · Avisos actualizados («la ventana se cierra sola»), incluido el del
//     «Listo y se corrige» que quedaba huérfano; el cierre manual avisa
//     que se cerró antes de llegar.
//
// Cambios 0.4.8 (capturas 13:17/13:19, 0.4.7: el @ajeno ya se quita bien,
// pero «Confirmar mi cuenta» y «Traer Me gusta por la ventana» morían con
// «No se pudo abrir la ventana de X (bad_args)» ANTES de abrirse):
//   · CAUSA RAÍZ: Kino rechaza la ventana con "bad_args" si su título pasa
//     de 60 caracteres (kino.d.ts, KinoVisualBrowserOptions.title). Los
//     títulos de estas dos ventanas medían 65-71: por eso jamás se abrían
//     (y el login, con título corto, siempre abrió).
//   · Títulos acortados a ≤60 y abrirVentana ahora recorta y avisa en el
//     Registro («ventana: título recortado») si alguno volviera a crecer.
//
// Cambios 0.2.1 (el teléfono: pantalla abierta y Fotos OK, pero el Inicio
// quedaba en blanco con solo el botón Recargar):
//   · CAUSA RAÍZ del Inicio vacío: los items de los rieles son KinoItem y
//     KinoItem EXIGE id (^[A-Za-z0-9._~-]{1,128}$): sin él Kino descarta
//     CADA item y el riel se pinta vacío. aItemsDeCarrusel ahora manda el id.
//   · Botones SIEMPRE con la forma { event: … }: el onPressed string plano
//     no dispara el evento (lección de Gallery 1.0.7).
//   · Pestaña nueva FAVORITOS: los vídeos de los tuits con ❤ (Me gusta),
//     con «Ver más» hacia browse(lk) y botón que busca el identificador
//     de Likes cuando Xjing no lo tiene todavía.
//   · VISOR DE FOTOS (el truco de Gallery): tocar una foto de la cuadrícula
//     abre el detalle con AppBar y flecha de vuelta, zoom con dedos
//     (apiVersion 19 → Xjing sube a 20), Anterior/Siguiente con vuelta
//     circular (botones y swipe) y «Guardar imagen» (share de la 17: Kino
//     dibuja la imagen y abre la hoja de compartir del sistema).
//   · Diagnóstico en pantalla (instrumento de Gallery 1.2.0): si screen o
//     screenEvent revientan, el teléfono muestra el error real en vez de la
//     página genérica de Kino.
//   · apiVersion 14 → 20 (zoom/share/flecha atrás) y visualBrowser pasa a
//     campo propio del manifiesto.
//
// Cambios 0.2.0:
//   · PANTALLA PROPIA (capability "screen", como Bilibili y AniJing): una
//     app de tres pestañas dentro de Kino —
//       ▸ Inicio: carruseles de Inicio, Guardados y Me gusta.
//       ▸ Fotos: la cuadrícula «Fotos de X» (estilo X, columnas de cuadros)
//         con las fotos que el catálogo venía reservando desde la 0.1.2.
//       ▸ Cuenta: quién entró, recargar, vaciar caché y cerrar sesión.
//   · ME GUSTA (LikesTimeline): tercera fuente de vídeos, con su fila en el
//     Inicio de Kino y su carrusel en la pantalla. Usa el id «Likes» que
//     descubrirIds() ya traía (bundle.ProfileLikes) o el escape manual
//     «likes:código» del campo Identificador de la API.
//   · DESCARGAS (capability "download", declarativa): Kino ofrece guardar el
//     vídeo al aparato desde el reproductor (los mp4 de video.twimg.com se
//     dejan; un HLS no).
//   · La interfaz de las filas se completa: año, calidad y autor ya viajaban
//     en cada título; ahora también la pantalla aprovecha los mismos datos.
//
// Cambios 0.1.2:
//   · Las filas (Inicio y Guardados) ya solo llevan VÍDEOS: el reproductor de
//     Kino no muestra fotos (solo vídeo/audio) y abrir una foto se quedaba en
//     «Cargando video…» para siempre. Las fotos SIGUEN entrando al catálogo
//     con la bandera foto: true, reservadas para la pantalla «Fotos de X»
//     (con grid de imágenes, como hace MangaTrack) que llega en la 0.2.0.
//   · resolve() gana la escalera completa: 1) sindicación pública de X,
//     2) relectura de una página de Guardados y una del Inicio CON tu sesión
//     (el servicio público a veces no contesta por tuit), 3) caché.
//
// Cambios 0.1.1:
//   · home() devuelve el ARREGLO de filas directo (como la plantilla archive
//     y el fork): un objeto { rows: … } Kino lo lee como «sin catálogos».
//   · Sin sesión el Inicio no revienta: muestra una fila que guía a iniciar.
//   · El @handle de respaldo sale del catálogo (verify_credentials de X está
//     retirándose: cada vez contesta peor).
//   · El catálogo solo se reescribe cuando llega algo nuevo: el job tiene un
//     presupuesto de escritura por corrida (256 KB) y reescribirlo entero sin
//     cambios lo agotaba (quedó «En pausa tras 4 errores seguidos»).
//
// Qué trae desde la 0.1.0:
//   · Inicio de sesión de dos vías: ventana de X dentro de Kino
//     (enhancements["20"].visualBrowser) o cookies auth_token + ct0 pegadas
//     a mano (para TV sin WebView o el app de escritorio).
//   · Tus Elementos guardados (Bookmarks) y tu Inicio (HomeTimeline): cada
//     vídeo se reproduce con una URL SIEMPRE fresca (X renueva sus enlaces
//     en cada carga: una URL guardada caduca en minutos).
//   · Búsqueda local sobre lo ya cargado (la búsqueda real de X llega en
//     una versión próxima: hoy X rechaza su GraphQL de búsqueda a clientes
//     que no son su propia web).
//   · Refresco en segundo plano (job, cada hora y configurable).
//
// Nota honesta: la GraphQL interna de X no es una API pública. X rota de vez
// en cuando el identificador de sus consultas (queryId): Xjing lo DESCUBRE
// leyendo los paquetes JavaScript de la propia web de X, lo cachea 7 días y
// trae el campo avanzado «Identificador de la API» como escape manual
// («bookmarks:código» o «likes:código»).
// ============================================================================

const X = "https://x.com";
const SYND = "https://cdn.syndication.twimg.com";

// El token público del cliente web de X (viaja en el JavaScript de x.com; no es de nadie).
const BEARER =
  "AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA";

// Semillas conocidas; si X las rota, descubrirIds() trae las buenas.
const SEMILLA_BOOKMARKS = "fjf5b5Lu82lYMSBRhppK2g";
const SEMILLA_HOME = "c-CzHF1LboFilMpsx4ZCrQ";
// Semillas de Likes y de la búsqueda (twitter-openapi vía public-clis/twitter-cli,
// refrescadas el 27 nov 2026; su Bookmarks coincide con nuestra semilla viva).
const SEMILLA_LIKES = "ZjyvI1V9gajq5eclHCObzA";
const SEMILLA_SEARCH = "vLHjqbDv7TPFMBkIIO1nOA";
// UserByScreenName (twitter-openapi vía twitter-cli, 27 nov 2026): para pedir
// el userId propio cuando el verify_credentials de X no contesta.
const SEMILLA_USER = "AMIBMjtxEEATh4z8V9GtRg";

const OPS_KEY = "xjing:ops:v1";
const CATALOG_KEY = "xjing:catalogo:v1";
const MEDIA_KEY = "xjing:media:v1";
const ACCOUNT_KEY = "xjing:cuenta:v1";
const LIKES_BREAK_KEY = "xjing:likes:pausa:v1";
const USER_KEY = "xjing:usuario:v1";
const PANTALLA_KEY = "xjing:pantalla:v1";
const CURSOR_HOME_KEY = "xjing:cursor:home:v1";
const CURSOR_BM_KEY = "xjing:cursor:bm:v1";

const MEDIA_MAX = 200;
const MEDIA_MAX_CHARS = 150000;
const CATALOG_MAX_ITEMS = 300;
const CATALOG_MAX_CHARS = 220000;

// Las banderas que la web de X manda hoy con sus consultas de línea.
const FEATURES = {
  graphql_timeline_v2_bookmark_timeline: true,
  rweb_tipjar_consumption_enabled: true,
  responsive_web_graphql_exclude_directive_enabled: true,
  verified_phone_label_enabled: false,
  creator_subscriptions_tweet_preview_api_enabled: true,
  responsive_web_graphql_timeline_navigation_enabled: true,
  responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
  communities_web_enable_tweet_community_results_fetch: true,
  c9s_tweet_anatomy_moderator_badge_enabled: true,
  articles_preview_enabled: true,
  responsive_web_edit_tweet_api_enabled: true,
  graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
  view_counts_everywhere_api_enabled: true,
  longform_notetweets_consumption_enabled: true,
  responsive_web_twitter_article_tweet_consumption_enabled: true,
  tweet_awards_web_tipping_enabled: false,
  creator_subscriptions_quote_tweet_preview_enabled: false,
  freedom_of_speech_not_reach_fetch_enabled: true,
  standardized_nudges_misinfo: true,
  tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
  rweb_video_timestamps_enabled: true,
  longform_notetweets_rich_text_read_enabled: true,
  longform_notetweets_inline_media_enabled: true,
  responsive_web_enhance_cards_enabled: false,
  tweetypie_unmention_optimization_enabled: true,
  responsive_web_media_download_video_enabled: true,
  hidden_profile_subscriptions_enabled: true,
  subscriptions_verification_info_enabled: true
};

const SEARCH_FEATURES = {
  articles_preview_enabled: true,
  c9s_tweet_anatomy_moderator_badge_enabled: true,
  communities_web_enable_tweet_community_results_fetch: true,
  creator_subscriptions_quote_tweet_preview_enabled: false,
  creator_subscriptions_tweet_preview_api_enabled: true,
  freedom_of_speech_not_reach_fetch_enabled: true,
  graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
  longform_notetweets_consumption_enabled: true,
  longform_notetweets_inline_media_enabled: true,
  longform_notetweets_rich_text_read_enabled: true,
  responsive_web_edit_tweet_api_enabled: true,
  responsive_web_enhance_cards_enabled: false,
  responsive_web_graphql_exclude_directive_enabled: true,
  responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
  responsive_web_grok_community_note_auto_translation_is_enabled: false,
  responsive_web_graphql_timeline_navigation_enabled: true,
  responsive_web_grok_imagine_annotation_enabled: false,
  responsive_web_media_download_video_enabled: false,
  responsive_web_profile_redirect_enabled: true,
  responsive_web_twitter_article_tweet_consumption_enabled: true,
  rweb_tipjar_consumption_enabled: true,
  rweb_video_timestamps_enabled: true,
  standardized_nudges_misinfo: true,
  tweet_awards_web_tipping_enabled: false,
  tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
  tweet_with_visibility_results_prefer_gql_media_interstitial_enabled: false,
  tweetypie_unmention_optimization_enabled: true,
  verified_phone_label_enabled: false,
  view_counts_everywhere_api_enabled: true,
  responsive_web_grok_analyze_button_fetch_trends_enabled: false,
  premium_content_api_read_enabled: false,
  profile_label_improvements_pcf_label_in_post_enabled: false,
  responsive_web_grok_share_attachment_enabled: false,
  responsive_web_grok_analyze_post_followups_enabled: false,
  responsive_web_grok_image_annotation_enabled: false,
  responsive_web_grok_analysis_button_from_backend: false,
  responsive_web_jetfuel_frame: false,
  rweb_video_screen_enabled: true,
  responsive_web_grok_show_grok_translated_post: true
};

const FIELD_TOGGLES = {
  withArticleRichContentState: false,
  withArticlePlainText: false,
  withGrokAnalyze: false,
  withDisallowedReplyControls: false
};

// ---------------------------------------------------------------------------
// Ajustes y sesión
// ---------------------------------------------------------------------------

function ajuste(clave) {
  var valor = kino.config.get(clave);
  return typeof valor === "string" ? valor.trim() : "";
}

// La persona puede pegar «auth_token=…; ct0=…» o el header Cookie completo.
function cadenaCookies() {
  return ajuste("cookies")
    .replace(/^cookie\s*:\s*/i, "")
    .replace(/[\r\n\t]+/g, " ")
    .trim();
}

function valorCookie(nombre) {
  var partes = cadenaCookies().split(";");
  for (var i = 0; i < partes.length; i++) {
    var par = partes[i].trim();
    var eq = par.indexOf("=");
    if (eq < 0) continue;
    if (par.slice(0, eq).trim() === nombre) return par.slice(eq + 1).trim();
  }
  return "";
}

function conSesion() {
  return valorCookie("auth_token") !== "" && valorCookie("ct0") !== "";
}

function idiomaCliente() {
  var lang = typeof kino.lang === "string" ? kino.lang : "es-CO";
  return lang.split("-")[0] || "es";
}

function cabecerasJson(cookieAlterna) {
  var h = {
    accept: "application/json",
    authorization: "Bearer " + BEARER,
    "x-csrf-token": valorCookie("ct0"),
    "x-twitter-auth-type": "OAuth2Session",
    "x-twitter-active-user": "yes",
    "x-twitter-client-language": idiomaCliente()
  };
  var cruda = typeof cookieAlterna === "string" ? cookieAlterna.trim() : cadenaCookies();
  if (cruda) h.cookie = cruda;
  return h;
}

function falloEstado(estado, que) {
  var detalle = que + " " + estado;
  if (estado === 401 || estado === 403) {
    throw kino.error("auth_required", detalle, {
      userMessage: "La sesión de X venció. Inicia sesión otra vez en Ajustes ▸ Xjing."
    });
  }
  if (estado === 429) {
    throw kino.error("rate_limited", detalle, {
      userMessage: "X está limitando las peticiones. Espera un minuto y vuelve a intentar."
    });
  }
  throw kino.error("unavailable", detalle, {
    userMessage: "X no respondió bien. Inténtalo de nuevo en un momento."
  });
}

async function pedirX(url, opciones) {
  var op = opciones || {};
  var h = cabecerasJson(op.cookies);
  if (op.accept) h.accept = op.accept;
  var r;
  try {
    var init = { headers: h, timeoutMs: op.timeoutMs || 15000, cookies: false, redirect: "follow" };
    if (op.maxBytes) init.maxBytes = op.maxBytes;
    if (op.method) init.method = op.method;
    if (op.body) init.body = op.body;
    r = await kino.fetch(url, init);
  } catch (e) {
    var code = e && e.code ? e.code : "network";
    if (code === "timeout" || code === "network") {
      throw kino.error("unavailable", "x " + code, {
        userMessage: "No se pudo llegar a X. Revisa la conexión de este aparato."
      });
    }
    throw e;
  }
  return r;
}

function exigirSesion() {
  if (!conSesion()) {
    throw kino.error("auth_required", "sin sesión", {
      userMessage: "Inicia sesión con tu cuenta de X: Ajustes ▸ Xjing."
    });
  }
}

// ---------------------------------------------------------------------------
// Quién es la persona (línea de estado)
// ---------------------------------------------------------------------------

function cuentaGuardada() {
  var cruda = kino.storage.get(ACCOUNT_KEY);
  return typeof cruda === "string" && cruda ? cruda.replace(/^@/, "") : "";
}

function recordarCuenta(handle) {
  if (!handle) return;
  try {
    kino.storage.set(ACCOUNT_KEY, String(handle).replace(/^@/, ""));
  } catch (e) { /* la línea de estado vive sin esto */ }
}

async function quienSoy(cookieAlterna, timeoutMs) {
  var r = await pedirX(
    X + "/i/api/1.1/account/verify_credentials.json?skip_status=true&include_entities=false",
    { cookies: cookieAlterna, timeoutMs: timeoutMs || 8000 }
  );
  if (r.status === 401 || r.status === 403) falloEstado(r.status, "verify");
  if (!r.ok) return "";
  var cuerpo;
  try { cuerpo = r.json(); } catch (e) { return ""; }
  var handle = cuerpo && typeof cuerpo.screen_name === "string" ? cuerpo.screen_name : "";
  if (cuerpo && typeof cuerpo.id_str === "string" && cuerpo.id_str) {
    try { kino.storage.set(USER_KEY, cuerpo.id_str); } catch (e) { /* la próxima vez se pide */ }
  }
  recordarCuenta(handle);
  return handle;
}

// El último autor que pasó por el catálogo: respaldo del @handle cuando el
// verify_credentials de X no contesta.
function handleDelCatalogo() {
  try {
    var cat = leerCatalogo();
    for (var i = 0; i < cat.items.length; i++) {
      if (cat.items[i] && cat.items[i].handle) return cat.items[i].handle;
    }
  } catch (e) { /* sin catálogo */ }
  return "";
}

// ---------------------------------------------------------------------------
// Identificadores de consulta (queryId): descubrimiento en caliente
// ---------------------------------------------------------------------------

function opsGuardadas() {
  var cruda = kino.storage.get(OPS_KEY);
  if (!cruda) return null;
  try {
    var p = JSON.parse(cruda);
    if (p && (typeof p.Bookmarks === "string" || typeof p.HomeTimeline === "string" || typeof p.HomeLatest === "string")) return p;
  } catch (e) { /* se vuelve a descubrir */ }
  return null;
}

function idsConsulta() {
  var manual = ajuste("queryId");
  // Formas: «XXXX» (solo guardados), «bookmarks:XXXX», «home:XXXX» o «likes:XXXX».
  var m = /^(bookmarks|home|likes|siguiendo)[:=]\s*([A-Za-z0-9_-]{10,60})$/i.exec(String(manual || ""));
  if (m) {
    var out = {};
    var cual = m[1].toLowerCase();
    out[cual === "likes" ? "Likes" : cual === "home" ? "HomeTimeline" : cual === "siguiendo" ? "HomeLatest" : "Bookmarks"] = m[2];
    return out;
  }
  if (/^[A-Za-z0-9_-]{10,60}$/.test(manual)) return { Bookmarks: manual };
  var ops = opsGuardadas() || {};
  return {
    Bookmarks: ops.Bookmarks || SEMILLA_BOOKMARKS,
    HomeTimeline: ops.HomeTimeline || SEMILLA_HOME,
    Search: ops.Search || SEMILLA_SEARCH,
    Likes: ops.Likes || SEMILLA_LIKES,
    HomeLatest: ops.HomeLatest || ""
  };
}

function idInicio() {
  var ops = opsGuardadas();
  if (ops && typeof ops.HomeTimeline === "string" && ops.HomeTimeline) return ops.HomeTimeline;
  return SEMILLA_HOME;
}

// El nombre de la operación va pegado a su queryId en la tabla de la web de X.
// El nombre puede ir antes o después del id, así que se elige el queryId más
// CERCANO al nombre y no el primero de la ventana.
function buscarOperacionEn(cuerpo, nombre) {
  var marcas = [
    'operationName:"' + nombre + '"',
    'operationName": "' + nombre + '"',
    '"operationName":"' + nombre + '"',
    '"operationName": "' + nombre + '"'
  ];
  // queryId":"…" y queryId:"…" (con o sin comilla antes del dos puntos):
  // en los bundles reales aparecen las dos formas.
  var re = /queryId"?\s*:\s*"([A-Za-z0-9_-]{10,60})"/g;
  var mejor = "";
  var mejorDist = 1e9;
  for (var i = 0; i < marcas.length; i++) {
    var at = cuerpo.indexOf(marcas[i]);
    while (at >= 0) {
      var desde = Math.max(0, at - 320);
      var alrededor = cuerpo.slice(desde, at + 360);
      re.lastIndex = 0;
      var m;
      while ((m = re.exec(alrededor)) !== null) {
        var dist = Math.abs(desde + m.index - at);
        if (dist < mejorDist) { mejorDist = dist; mejor = m[1]; }
      }
      at = cuerpo.indexOf(marcas[i], at + 1);
    }
  }
  return mejor;
}

var ultimaBusqueda = { at: 0, ids: null };

// X no publica sus identificadores: se leen de los paquetes de su propia web.
// Es de mejor esfuerzo; si falla quedan la semilla y el escape manual.
async function descubrirIds() {
  var enfriar = ultimaBusqueda.ids && ultimaBusqueda.ids.Likes ? 90000 : 20000;
  if (ultimaBusqueda.ids && Date.now() - ultimaBusqueda.at < enfriar) return ultimaBusqueda.ids;
  var hallados = { Bookmarks: "", HomeTimeline: "", Search: "", Likes: "", HomeLatest: "" };
  var inicio = Date.now();

  var html = "";
  try {
    var pagina = await pedirX(X + "/i/bookmarks", { accept: "text/html", timeoutMs: 9000, maxBytes: 400000 });
    if (pagina.ok) html = pagina.text();
  } catch (e) {
    kino.log("descubrir: html", e && e.code);
  }

  function escanear(texto) {
    var ids = ["Bookmarks", "HomeTimeline", "SearchTimeline", "LikesTimeline", "Likes", "HomeLatestTimeline"];
    var destinos = ["Bookmarks", "HomeTimeline", "Search", "Likes", "Likes", "HomeLatest"];
    for (var k = 0; k < ids.length; k++) {
      var id = buscarOperacionEn(texto, ids[k]);
      if (id && !hallados[destinos[k]]) hallados[destinos[k]] = id;
    }
  }

  // 1) Los .js que la propia página enlaza (main y compañía).
  var urls = [];
  var re = /https:\/\/abs\.twimg\.com\/[A-Za-z0-9._~\-\/]+\.js/g;
  var m;
  while ((m = re.exec(html)) !== null) {
    if (urls.indexOf(m[0]) < 0 && urls.length < 10) urls.push(m[0]);
  }
  var cuerpos = [];
  for (var i = 0; i < urls.length; i++) {
    if (Date.now() - inicio > 12000) break;
    try {
      var r = await kino.fetch(urls[i], { headers: { accept: "*/*" }, timeoutMs: 8000, cookies: false, maxBytes: 3000000 });
      if (!r.ok) continue;
      var cuerpo = r.text();
      cuerpos.push(cuerpo);
      escanear(cuerpo);
    } catch (e) { continue; }
    if (hallados.Bookmarks && hallados.HomeTimeline && hallados.Search && hallados.Likes && hallados.HomeLatest) break;
  }

  // 2) X sacó algunas consultas de main: viven en paquetes que la página
  //    carga aparte. El runtime de webpack de main trae el nombre de cada
  //    paquete con su número y, en otra tabla, su hash; con los dos se arma
  //    la dirección del paquete.
  var diferidos = [
    "shared~bundle.BookmarkFolders~bundle.Bookmarks",
    "shared~bundle.Compose~bundle.HomeTimeline~bundle.LoggedInMain",
    "bundle.HomeTimeline",
    "bundle.SearchTimeline",
    "bundle.ProfileLikes"
  ];
  if (!hallados.Bookmarks || !hallados.HomeTimeline || !hallados.Search || !hallados.Likes) {
    for (var n = 0; n < diferidos.length && Date.now() - inicio < 24000; n++) {
      var escapado = diferidos[n].replace(/[.~]/g, "\\$&");
      for (var b = 0; b < cuerpos.length; b++) {
        var mNombre = new RegExp("(\\d+):\"" + escapado + "\"").exec(cuerpos[b]);
        if (!mNombre) continue;
        var mHash = new RegExp(mNombre[1] + ':"([0-9a-f]{8,24})"').exec(cuerpos[b]);
        if (!mHash) continue;
        var paquete = "https://abs.twimg.com/responsive-web/client-web/" + diferidos[n] + "." + mHash[1] + "a.js";
        try {
          var rp = await kino.fetch(paquete, { headers: { accept: "*/*" }, timeoutMs: 8000, cookies: false, maxBytes: 3000000 });
          if (!rp.ok) continue;
          escanear(rp.text());
        } catch (e) { continue; }
      }
      if (hallados.Bookmarks && hallados.HomeTimeline && hallados.Search && hallados.Likes && hallados.HomeLatest) break;
    }
  }

  if (hallados.Bookmarks || hallados.HomeTimeline || hallados.Search || hallados.HomeLatest) {
    try {
      var prev = opsGuardadas() || {};
      if (hallados.Bookmarks) prev.Bookmarks = hallados.Bookmarks;
      if (hallados.HomeTimeline) prev.HomeTimeline = hallados.HomeTimeline;
      if (hallados.Search) prev.Search = hallados.Search;
      if (hallados.Likes) prev.Likes = hallados.Likes;
      if (hallados.HomeLatest) prev.HomeLatest = hallados.HomeLatest;
      kino.storage.set(OPS_KEY, JSON.stringify({
        Bookmarks: prev.Bookmarks || "", HomeTimeline: prev.HomeTimeline || "",
        Search: prev.Search || "", Likes: prev.Likes || "", HomeLatest: prev.HomeLatest || "",
        at: Date.now()
      }), { ttlMs: 7 * 24 * 60 * 60 * 1000 });
    } catch (e) { /* sin caché igual sirve para esta llamada */ }
  }
  kino.log("descubrir:", hallados.Bookmarks || hallados.HomeTimeline ? "encontrado" : "sin resultado");
  ultimaBusqueda = { at: Date.now(), ids: hallados };
  return hallados;
}

// ---------------------------------------------------------------------------
// Páginas GraphQL (guardados e Inicio)
// ---------------------------------------------------------------------------

function consultaLinea(nombre, variables, id, features) {
  var q =
    "?variables=" + encodeURIComponent(JSON.stringify(variables)) +
    "&features=" + encodeURIComponent(JSON.stringify(features || FEATURES)) +
    "&fieldToggles=" + encodeURIComponent(JSON.stringify(FIELD_TOGGLES));
  return X + "/i/api/graphql/" + id + "/" + nombre + q;
}

async function paginaDe(nombre, id, cursor, opciones) {
  var op = opciones || {};
  var variables = { count: op.count || 40, includePromotedContent: false };
  if (cursor) variables.cursor = cursor;
  if (op.extra) { for (var kExtra in op.extra) variables[kExtra] = op.extra[kExtra]; }
  var url = consultaLinea(nombre, variables, id, op.features);
  var r;
  if (op.porPosto) {
    // La web de X empezó a servir varias consultas (SearchTimeline) SOLO por
    // POST: por GET responde 404 con cuerpo vacío y parece id viejo. Mismo
    // id, variables y features, pero en el cuerpo; si el POST no entra,
    // reintenta por GET (el camino de toda la vida).
    r = await pedirX(X + "/i/api/graphql/" + id + "/" + nombre, {
      method: "POST",
      body: { json: { variables: variables, features: op.features || FEATURES, fieldToggles: FIELD_TOGGLES } },
      timeoutMs: op.timeoutMs || 15000
    });
    if (r.status === 400 || r.status === 404 || r.status === 405) {
      r = await pedirX(url, { timeoutMs: op.timeoutMs || 15000 });
    }
  } else {
    r = await pedirX(url, { timeoutMs: op.timeoutMs || 15000 });
  }

  // 400/404/422: X rechazó el identificador o la consulta. NADA de escaneos
  // automáticos aquí (un escaneo de 24 s tumba la pantalla abierta): falla
  // rápido con el mensaje honesto; el botón «Buscar el identificador ahora»
  // es quien busca códigos nuevos con su propio presupuesto.

  if (!r.ok) {
    if (r.status === 400 || r.status === 404 || r.status === 422) {
      throw kino.error("unavailable", nombre + " " + r.status + " id viejo", {
        userMessage:
          "X rechazó la consulta: cambió el identificador de su API. " +
          "En tu computador abre x.com con F12 ▸ Red, busca la petición «" + nombre + "» y copia " +
          "el identificador de la dirección /i/api/graphql/…/" + nombre +
          "; pégalo en Ajustes ▸ Xjing ▸ Identificador de la API (con el prefijo " +
          (nombre === "Bookmarks" ? "bookmarks:" : nombre === "Likes" ? "likes:" : nombre === "HomeLatestTimeline" ? "siguiendo:" : "home:") + ")."
      });
    }
    falloEstado(r.status, nombre);
  }

  var json;
  try { json = r.json(); } catch (e) {
    throw kino.error("unavailable", nombre + " json", {
      userMessage: "X devolvió una respuesta que no se entiende. Inténtalo más tarde."
    });
  }
  return json;
}

function paginaGuardados(cursor, opciones) {
  return paginaDe("Bookmarks", idsConsulta().Bookmarks || SEMILLA_BOOKMARKS, cursor, opciones);
}

function paginaInicio(cursor, opciones) {
  return paginaDe("HomeTimeline", idInicio(), cursor, opciones);
}

function paginaSiguiendo(cursor, opciones) {
  var idS = idsConsulta().HomeLatest;
  if (!idS) {
    return Promise.reject(kino.error("unavailable", "HomeLatestTimeline sin id", {
      userMessage: "Xjing aún no tiene el identificador de «Siguiendo»: aparece cuando el descubridor lo encuentra o cuando pegas «siguiendo:código» en Ajustes ▸ Xjing ▸ Identificador de la API."
    }));
  }
  return paginaDe("HomeLatestTimeline", idS, cursor, opciones);
}

// Me gusta (LikesTimeline). Sin identificador NO se descubre en línea aquí
// (descubrirIds puede tardar 24 s y tumba la llamada que lo espera): la fila
// se salta en silencio hasta que un intento de X o el escape manual lo traigan.
// X rechaza la lista de Me gusta sin el userId de la persona (la web de X
// siempre lo manda). Se guarda al validar la sesión y, si falta, se pide UNA
// vez con UserByScreenName y queda en storage.
function likesEnPausa() {
  // 24 horas (lección de twscrape: tras 3×404 X encierra la cuenta POR
  // ENDPOINT un día entero; martillar la empeora). La salida buena para los
  // Me gusta ya no es la API: es la ventana (evento gustanVentana).
  var t = Number(kino.storage.get(LIKES_BREAK_KEY) || 0);
  return t > 0 && Date.now() - t < 24 * 60 * 60 * 1000;
}
function pausarLikes() {
  try { kino.storage.set(LIKES_BREAK_KEY, String(Date.now())); } catch (e) { /* sin pausa igual falla */ }
}
function idPropio() {
  var v = kino.storage.get(USER_KEY);
  return typeof v === "string" && v ? v : "";
}
async function idPropioSeguro() {
  var id = idPropio();
  if (id) return id;
  var handle = cuentaGuardada();
  if (!handle) return "";
  try {
    var url = consultaLinea("UserByScreenName", { screen_name: handle }, SEMILLA_USER);
    var r = await pedirX(url, { timeoutMs: 6000 });
    if (!r.ok) return "";
    var cuerpo = r.json();
    var resultado = cuerpo && cuerpo.data && cuerpo.data.user && cuerpo.data.user.result;
    var rid = resultado && typeof resultado.rest_id === "string" ? resultado.rest_id : "";
    if (rid) { try { kino.storage.set(USER_KEY, rid); } catch (e) { /* la próxima vez se pide */ } }
    return rid;
  } catch (e) {
    return "";
  }
}

async function paginaMeGusta(cursor, opciones) {
  if (likesEnPausa()) return null;
  var id = idsConsulta().Likes;
  if (!id) return null;
  var userId = await idPropioSeguro();
  if (!userId) return null;
  // La tabla actual de X llama a esta operación «Likes»; «LikesTimeline» es el
  // nombre del paquete de su web. Se prueban los dos con el mismo id.
  try {
    var opLikes = opciones || {};
    opLikes.porPosto = true;
    return await paginaConNombres(["Likes"], id, cursor, userId, opLikes);
  } catch (e) {
    // Pausa SOLO cuando X rechazó la consulta (400/404/422), no con red lenta.
    if (e && /(400|404|422)/.test(String((e && e.message) || e))) pausarLikes();
    throw e;
  }
}

async function paginaConNombres(nombres, id, cursor, userId, opciones) {
  var ultimo = null;
  var base = opciones || {};
  for (var i = 0; i < nombres.length; i++) {
    // Camino pasivo: NUNCA escanea bundles (un escaneo de 24 s tumba la pantalla
    // abierta); reintenta el nombre alternativo y falla rápido.
    var op = {};
    for (var k in base) op[k] = base[k];
    op.sinDescubrimiento = true;
    if (!op.timeoutMs || op.timeoutMs > 9000) op.timeoutMs = 9000;
    if (userId) op.extra = { userId: userId };
    try {
      return await paginaDe(nombres[i], id, cursor, op);
    } catch (e) {
      ultimo = e;
      if (!(e && /(400|404|422)/.test(String((e && e.message) || e)))) throw e;
    }
  }
  throw ultimo;
}

// ---------------------------------------------------------------------------
// Lectura de la respuesta (tolera las dos formas que usa X)
// ---------------------------------------------------------------------------

function lineaDe(json) {
  var pila = [json && json.data];
  var vistos = 0;
  while (pila.length && vistos < 400) {
    vistos++;
    var nodo = pila.pop();
    if (!nodo || typeof nodo !== "object") continue;
    if (nodo.instructions && typeof nodo.instructions.length === "number") return nodo;
    for (var clave in nodo) {
      var v = nodo[clave];
      if (v && typeof v === "object") pila.push(v);
    }
  }
  return null;
}

function entradasDe(linea) {
  var out = [];
  var instrucciones = (linea && linea.instructions) || [];
  for (var i = 0; i < instrucciones.length; i++) {
    var ins = instrucciones[i];
    if (!ins) continue;
    if (ins.entries && typeof ins.entries.length === "number") {
      for (var j = 0; j < ins.entries.length; j++) out.push(ins.entries[j]);
    } else if (ins.entry) {
      out.push(ins.entry);
    }
  }
  return out;
}

function resultadoDe(contenido) {
  if (!contenido || !contenido.itemContent) return null;
  var rs = contenido.itemContent.tweet_results;
  return rs && rs.result ? rs.result : null;
}

function tuitsEnEntrada(entrada) {
  var out = [];
  var contenido = entrada && entrada.content;
  if (!contenido) return out;
  var directo = resultadoDe(contenido);
  if (directo) out.push(directo);
  if (contenido.items && typeof contenido.items.length === "number") {
    for (var i = 0; i < contenido.items.length; i++) {
      var it = contenido.items[i];
      var interno = resultadoDe(it && it.item ? it.item : it);
      if (interno) out.push(interno);
    }
  }
  return out;
}

function destaparTuit(resultado) {
  if (!resultado) return null;
  if (resultado.__typename === "TweetWithVisibilityResults" && resultado.tweet) return resultado.tweet;
  if (!resultado.rest_id && resultado.tweet) return resultado.tweet;
  return resultado;
}

// Un retweet trae el tuit real adentro.
function destaparRetweet(tuit) {
  var legacy = tuit && tuit.legacy;
  var anidado = legacy && legacy.retweeted_status_result && legacy.retweeted_status_result.result;
  if (anidado) return destaparTuit(anidado);
  // El estado inicial de la web (la ventana) anida el RT en retweeted_status.
  if (tuit && tuit.retweeted_status && (tuit.retweeted_status.id_str || tuit.retweeted_status.rest_id)) return tuit.retweeted_status;
  return tuit;
}

function autorDe(tuit) {
  var caminos = [
    tuit && tuit.core && tuit.core.user_results && tuit.core.user_results.result,
    tuit && tuit.tweet && tuit.tweet.core && tuit.tweet.core.user_results && tuit.tweet.core.user_results.result
  ];
  for (var i = 0; i < caminos.length; i++) {
    var u = caminos[i];
    if (!u) continue;
    if (u.legacy && typeof u.legacy.screen_name === "string") return u.legacy.screen_name;
    if (u.core && u.core.screen_name) return u.core.screen_name;
  }
  if (tuit && tuit.user && typeof tuit.user.screen_name === "string") return tuit.user.screen_name;
  return "";
}

function mediosDe(tuit) {
  var legacy = tuit && tuit.legacy;
  var charcos = [
    legacy && legacy.extended_entities && legacy.extended_entities.media,
    legacy && legacy.entities && legacy.entities.media,
    tuit && tuit.extended_entities && tuit.extended_entities.media,
    tuit && tuit.media
  ];
  for (var i = 0; i < charcos.length; i++) {
    var charco = charcos[i];
    if (charco && typeof charco.length === "number" && charco.length) return charco;
  }
  return [];
}

// Un objeto media de vídeo → { v: [[bitrate, url, alto]], h: m3u8, d: duración }
function registroVideo(media) {
  var info = media && (media.video_info || media.videoInfo);
  if (!info) return null;
  var variantes = info.variants && typeof info.variants.length === "number" ? info.variants : [];
  var mp4 = [];
  var hls = "";
  for (var i = 0; i < variantes.length; i++) {
    var v = variantes[i];
    if (!v || typeof v.url !== "string") continue;
    var tipo = typeof v.content_type === "string" ? v.content_type : "";
    if (/mpegurl/i.test(tipo) || /\.m3u8(\?|$)/i.test(v.url)) {
      if (!hls) hls = v.url;
      continue;
    }
    if (tipo && !/video\/mp4/i.test(tipo)) continue;
    var bitrate = typeof v.bit_rate === "number" ? v.bit_rate : 0;
    var tam = /(\d{2,4})x(\d{2,4})/.exec(v.url);
    mp4.push([bitrate, v.url, tam ? Number(tam[2]) : 0]);
  }
  if (!mp4.length && !hls) return null;
  mp4.sort(function (a, b) { return a[0] - b[0]; });
  var reg = { h: hls };
  if (mp4.length) reg.v = mp4;
  var dur = Number(info.duration_millis || info.durationMs || 0);
  if (dur > 0) reg.d = Math.round(dur);
  return reg;
}

// Un objeto media de foto → { foto: url }
function registroFoto(media) {
  if (!media || media.type !== "photo") return null;
  var url = typeof media.media_url_https === "string" ? media.media_url_https : "";
  return url ? { foto: url } : null;
}

function textoTuit(tuit) {
  var legacy = tuit && tuit.legacy;
  if (legacy && typeof legacy.full_text === "string") return legacy.full_text;
  if (tuit && typeof tuit.text === "string") return tuit.text;
  return "";
}

function creadoDe(tuit) {
  var legacy = tuit && tuit.legacy;
  if (legacy && typeof legacy.created_at === "string" && legacy.created_at) return legacy.created_at;
  if (tuit && typeof tuit.created_at === "string") return tuit.created_at;
  return "";
}

function anioDe(tuit) {
  var creado = creadoDe(tuit);
  if (!creado) return 0;
  var t = Date.parse(creado);



  if (isNaN(t)) return 0;
  return new Date(t).getFullYear();
}

// ---------------------------------------------------------------------------
// Un tuit + un medio → título de Kino.
// VÍDEOS (y gifs, que son mp4): títulos reproducibles de las filas.
// FOTOS: van al catálogo con foto: true, RESERVADAS para la pantalla
// «Fotos de X» de la 0.2.0 — el reproductor de Kino no muestra imágenes y
// abrir una foto aquí se quedaría en «Cargando video…» para siempre.
// JAMÁS adult: Xjing es un plugin general.
// ---------------------------------------------------------------------------

function itemDe(tuit, media, indice, tuitId, handle) {
  var reg = registroVideo(media);
  var foto = registroFoto(media);
  var tipo = reg ? "video" : foto ? "foto" : "";
  if (!tipo) return null;

  var texto = textoTuit(tuit);


  var primera = texto.split("\n")[0].trim();

  var titulo = primera || (handle ? (tipo === "video" ? "Video de @" + handle : "Foto de @" + handle) : "Publicación de X");
  if (titulo.length > 200) titulo = titulo.slice(0, 200);

  var poster = typeof media.media_url_https === "string" ? media.media_url_https : "";
  var calidad = "";
  if (reg && reg.v && reg.v.length) {
    var alto = reg.v[reg.v.length - 1][2];
    calidad = alto >= 2000 ? "4K" : alto >= 1000 ? "1080p" : alto >= 700 ? "720p" : "";
  }

  var item = {
    id: indice === 0 ? tuitId : tuitId + "-" + indice,
    ref: "t:" + tuitId + ":" + indice,
    title: titulo,
    kind: "movie",
    badges: ["X"]
  };
  if (tipo === "foto") item.foto = true;
  if (poster) {
    item.poster = poster + "?name=small";
    item.backdrop = poster + "?name=medium";
  }
  if (texto.length > primera.length) item.overview = texto.slice(0, 2000);
  var anio = anioDe(tuit);
  if (anio) item.year = anio;
  var lang = tuit && tuit.legacy && tuit.legacy.lang;
  if (typeof lang === "string" && lang) item.lang = lang.slice(0, 20);
  if (calidad) item.quality = calidad;

  // Extras para el catálogo y las pantallas propias: autor, fecha, ❤ y vistas.
  if (handle) item.handle = handle;
  var creado = creadoDe(tuit);
  var cuando = creado ? Date.parse(creado) : NaN;
  if (!isNaN(cuando)) item.posted = cuando;
  var fav = tuit && tuit.legacy && typeof tuit.legacy.favorite_count === "number" ? tuit.legacy.favorite_count
    : tuit && typeof tuit.favorite_count === "number" ? tuit.favorite_count : 0;
  if (fav) item.fav = fav;
  var visto = tuit && tuit.views && typeof tuit.views.count === "number" ? tuit.views.count : 0;
  if (visto) item.views = visto;
  return item;
}

// ---------------------------------------------------------------------------
// Una página → títulos + cursor (y de paso llena el catálogo)
// ---------------------------------------------------------------------------

function paginaAItems(json, fuente) {
  var linea = lineaDe(json);
  if (!linea) {
    var detalle = json && json.errors ? JSON.stringify(json.errors).slice(0, 150) : "sin timeline";
    throw kino.error("unavailable", fuente + " " + detalle, {
      userMessage:
        "X no devolvió la lista (" + detalle + "). " +
        "Si acabas de entrar, vuelve a iniciar sesión. Si el aviso habla de «features» o de " +
        "identificadores, copia el nuevo de la petición «" + (fuente === "Bookmarks" ? "Bookmarks" : "HomeTimeline") +
        "» de x.com y pégalo en Ajustes ▸ Xjing ▸ Identificador de la API."
    });
  }

  var entradas = entradasDe(linea);
  var items = [];
  var vistos = {};
  var siguiente = "";
  var ultimoAutor = "";

  for (var i = 0; i < entradas.length; i++) {
    var entrada = entradas[i];

    // El cursor de la página siguiente (entry de tipo TimelineTimelineCursor).
    var contenidoC = entrada && entrada.content;
    if (contenidoC && contenidoC.entryType === "TimelineTimelineCursor" && contenidoC.value) {
      if (contenidoC.cursorType === "Bottom") siguiente = contenidoC.value;
      continue;
    }
    if (contenidoC && contenidoC.entryType === "TimelineTerminateTimeline") continue;

    var resultados = tuitsEnEntrada(entrada);
    for (var j = 0; j < resultados.length; j++) {
      var envuelto = destaparTuit(resultados[j]);
      if (!envuelto) continue;
      var tuitId = typeof envuelto.rest_id === "string" ? envuelto.rest_id : "";
      if (!tuitId || vistos[tuitId + ":0"]) continue;
      var tuit = destaparRetweet(envuelto);
      var handle = autorDe(tuit) || ultimoAutor;
      if (handle) ultimoAutor = handle;
      var medios = mediosDe(tuit);
      for (var k = 0; k < medios.length; k++) {
        // Cada medio del tuit es su propio título (ref con índice): el seen
        // es por tuit+índice, no por tuit, o un tuit con 4 medios perdería 3.
        var claveVista = tuitId + ":" + k;
        if (vistos[claveVista]) continue;
        var item = itemDe(tuit, medios[k], k, tuitId, handle);
        if (!item) continue;
        vistos[claveVista] = true;
        items.push(item);
      }
    }
  }

  // El catálogo guarda lo ya visto (vídeos Y fotos con foto: true) para la
  // búsqueda local y la pantalla «Fotos de X» que viene.
  if (items.length) sumarCatalogo(items);
  return { items: items, next: siguiente };
}

// Los títulos que van a las filas y a la búsqueda: SOLO vídeos (las fotos
// esperan a la pantalla «Fotos de X» de la 0.2.0).
function soloVideos(items) {
  var out = [];
  for (var i = 0; i < items.length; i++) {
    if (items[i] && items[i].foto !== true) out.push(items[i]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// LA VENTANA (0.4.0 «por la ventana»): X sella su API GraphQL (cabecera
// x-client-transaction-id) y niega Search y Likes a las apps, pero SU PROPIA
// WEB sigue mostrándolo todo. El navegador visual de Kino (el mismo mecanismo
// del inicio de sesión, que ya funciona en el teléfono) abre esa web con la
// sesión del aparato y entrega el HTML; el estado inicial de la página
// (__INITIAL_STATE__) trae los tuits completos con sus vídeos. Ni una
// petición GraphQL sellada: X ejecuta su propio JavaScript y genera sus
// propios sellos. Lección de noviembre de 2026: NO martillar la API (X
// encierra la cuenta 24 h por endpoint tras 3×404); la ventana no la toca.
// ---------------------------------------------------------------------------

// El objeto __INITIAL_STATE__ del HTML de x.com: halla la asignación (la
// primera puede ser «void 0»), corta el literal con llaves balanceadas
// respetando cadenas y lo parsea. Si no está, null.
function estadoInicialDe(html) {
  if (typeof html !== "string" || !html) return null;
  var desde = 0;
  while (desde < html.length) {
    var i = html.indexOf("__INITIAL_STATE__", desde);
    if (i < 0) return null;
    desde = i + 17;
    var j = html.indexOf("=", desde);
    if (j < 0 || j - desde > 40) continue;
    var k = j + 1;
    while (k < html.length && /\s/.test(html.charAt(k))) k++;
    if (html.charAt(k) !== "{") continue;
    var prof = 0;
    var enTexto = false;
    var escape = false;
    for (var f = k; f < html.length; f++) {
      var c = html.charAt(f);
      if (enTexto) {
        if (escape) escape = false;
        else if (c === "\\") escape = true;
        else if (c === '"') enTexto = false;
        continue;
      }
      if (c === '"') { enTexto = true; continue; }
      if (c === "{") prof++;
      else if (c === "}") {
        prof--;
        if (prof === 0) {
          try { return JSON.parse(html.slice(k, f + 1)); } catch (e) { return null; }
        }
      }
    }
    return null;
  }
  return null;
}

// Camina el estado y junta los objetos que se parecen a un tuit (id_str +
// medios). No importa en qué rincón los cuelgue X hoy: se tolera todo.
function tuitsDeEstado(estado, topeVisitas) {
  var out = [];
  if (!estado || typeof estado !== "object") return out;
  var pila = [estado];
  var vistos = 0;
  var tope = topeVisitas || 4000;
  while (pila.length && vistos < tope) {
    vistos++;
    var nodo = pila.pop();
    if (!nodo || typeof nodo !== "object") continue;
    if (Array.isArray(nodo)) {
      for (var a = 0; a < nodo.length; a++) {
        if (nodo[a] && typeof nodo[a] === "object") pila.push(nodo[a]);
      }
      continue;
    }
    var id = typeof nodo.id_str === "string" && nodo.id_str ? nodo.id_str
      : typeof nodo.rest_id === "string" ? nodo.rest_id : "";
    if (id && mediosDe(nodo).length) out.push(nodo);
    for (var clave in nodo) {
      var v = nodo[clave];
      if (v && typeof v === "object") pila.push(v);
    }
  }
  return out;
}

// El estado inicial → títulos (mismo camino de siempre: itemDe + catálogo).
function itemsDeEstado(estado) {
  var tuits = tuitsDeEstado(estado);
  var items = [];
  var vistos = {};
  var ultimoAutor = "";
  for (var i = 0; i < tuits.length; i++) {
    var tuit = destaparRetweet(tuits[i]);
    var tuitId = tuit && (tuit.id_str || tuit.rest_id) || "";
    if (!tuitId || vistos[tuitId]) continue;
    vistos[tuitId] = true;
    var handle = autorDe(tuit) || ultimoAutor;
    if (handle) ultimoAutor = handle;
    var medios = mediosDe(tuit);
    for (var k = 0; k < medios.length; k++) {
      var item = itemDe(tuit, medios[k], k, tuitId, handle);
      if (item) items.push(item);
    }
  }
  if (items.length) sumarCatalogo(items);
  return { items: items };
}

// La ventana del navegador visual de Kino: SIEMPRE visible (la persona la ve
// y la conduce); ahí dentro está la sesión del login y el JavaScript de X.
function abrirVentana(opciones) {
  var navegador = kino.visualBrowser;
  if (!navegador || navegador.available !== true) {
    throw kino.error("unavailable", "sin ventana", {
      userMessage: "Este Kino no puede abrir la ventana de X. Usa Recargar y los botones de siempre."
    });
  }
  var op = opciones || {};
  // (0.4.8) Kino rechaza la ventana con "bad_args" si el título pasa de 60
  // caracteres (kino.d.ts, KinoVisualBrowserOptions.title): se recorta y
  // queda avisado en el Registro en vez de morir a ciegas.
  if (op.title && op.title.length > 60) {
    kino.log("ventana: título recortado", String(op.title.length));
    op.title = op.title.slice(0, 60);
  }
  return navegador.open(op).then(function(res) {
    // (0.4.10) Diagnóstico: qué devolvió la ventana (status y dirección final,
    // sin ?ni #). Con esto el Registro dice POR DÓNDE se fue cada ventana.
    kino.log("ventana:", res && res.status, res && res.finalUrl ? String(res.finalUrl).split("?")[0].split("#")[0] : "(sin dirección)");
    return res;
  });
}

// ---------------------------------------------------------------------------
// Catálogo de lo cargado (kino.storage, capability "storageLarge").
// Sin URLs de vídeo (esas caducan): el catálogo alimenta la búsqueda local
// y la pantalla «Fotos de X» (ítems con foto: true) de la 0.2.0.
// ---------------------------------------------------------------------------

function leerCatalogo() {
  var cruda = kino.storage.get(CATALOG_KEY);
  if (!cruda) return { items: [], at: 0 };
  try {
    var p = JSON.parse(cruda);
    if (p && typeof p.items === "object" && p.items) return p;
  } catch (e) { /* catálogo nuevo */ }
  return { items: [], at: 0 };
}

function guardarCatalogo(cat) {
  try {
    if (cat.items.length > CATALOG_MAX_ITEMS) cat.items = cat.items.slice(0, CATALOG_MAX_ITEMS);
    var texto = JSON.stringify(cat);
    while (texto.length > CATALOG_MAX_CHARS && cat.items.length > 10) {
      cat.items = cat.items.slice(0, Math.floor(cat.items.length / 2));
      texto = JSON.stringify(cat);
    }
    kino.storage.set(CATALOG_KEY, texto);
  } catch (e) {
    kino.log("catalogo:", e && e.message);
  }
}

// (0.4.14) Cola de escritura diferida: el job parsea varias páginas y cada
// paginaAItems sumaba su lote reescribiendo el catálogo ENTERO (hasta 220000
// caracteres por escritura) — el tope de 256 KB por corrida se agotaba a la
// mitad y la despensa se quedaba sin guardar (log 03:11:28: «storageSet
// refused» tras el catálogo). El job activa la cola, guarda la despensa y
// escribe el catálogo UNA sola vez al final, con todo junto.
var catalogoAplazado = null;

function sumarCatalogo(items) {
  try {
    if (catalogoAplazado) {
      for (var zA = 0; zA < items.length; zA++) catalogoAplazado.push(items[zA]);
      return;
    }
    var cat = leerCatalogo();
    var indice = {};
    for (var i = 0; i < cat.items.length; i++) indice[cat.items[i].id] = true;
    var nuevas = 0;
    for (var j = items.length - 1; j >= 0; j--) {
      var it = items[j];
      if (indice[it.id]) {
        // Ya estaba: se refresca y sube al frente.
        cat.items = cat.items.filter(function (x) { return x.id !== it.id; });
      } else {
        nuevas++;
      }
      cat.items.unshift(it);
    }
    // Si no llegó nada nuevo NO se reescribe todo el catálogo: el job tiene
    // un presupuesto de escritura por corrida y reescribirlo entero sin
    // cambios lo agotaba (quedó «En pausa tras 4 errores seguidos»).
    if (!nuevas) return;
    guardarCatalogo(cat);
  } catch (e) {
    kino.log("catalogo sumar:", e && e.message);
  }
}

// ---------------------------------------------------------------------------
// Caché de medios (kino.storage): último recurso para resolve(). Las URLs
// frescas SIEMPRE se piden de nuevo; la caché solo salva cuando X no contesta.
// ---------------------------------------------------------------------------

function leerCacheMedios() {
  var cruda = kino.storage.get(MEDIA_KEY);
  if (!cruda) return {};
  try {
    var p = JSON.parse(cruda);
    return p && typeof p === "object" ? p : {};
  } catch (e) { return {}; }
}

function guardarCacheMedios(cache) {
  try {
    var claves = Object.keys(cache);
    if (claves.length > MEDIA_MAX) {
      for (var i = 0; i < claves.length - MEDIA_MAX; i++) delete cache[claves[i]];
    }
    var texto = JSON.stringify(cache);
    if (texto.length > MEDIA_MAX_CHARS) {
      var orden = Object.keys(cache);
      for (var j = 0; j < Math.ceil(orden.length / 2); j++) delete cache[orden[j]];
      texto = JSON.stringify(cache);
    }
    kino.storage.set(MEDIA_KEY, texto);
  } catch (e) {
    kino.log("cache:", e && e.message);
  }
}

function apuntarMedio(clave, reg) {
  var cache = leerCacheMedios();
  cache[clave] = reg;
  guardarCacheMedios(cache);
}

// El token del servicio público de X para un tuit suelto (el mismo cálculo
// que hace su widget de embed).
function tokenSindicacion(id) {
  var valor = (Number(id) / 1e15) * Math.PI;
  return valor.toString(36).replace(/(0+|\.)/g, "");
}

function medioDeRespuestaSindicacion(cuerpo, indice) {
  var lista = cuerpo && cuerpo.mediaDetails && typeof cuerpo.mediaDetails.length === "number" ? cuerpo.mediaDetails : [];
  var media = lista[indice];
  if (!media) {
    for (var i = 0; i < lista.length; i++) {
      if (registroVideo(lista[i]) || registroFoto(lista[i])) { media = lista[i]; break; }
    }
  }
  return registroVideo(media) || registroFoto(media) || null;
}

// Vía 1: el servicio público de X para un tuit suelto.
async function sindicacionDe(tuitId, indice) {
  try {
    var token = tokenSindicacion(tuitId);
    var r = await kino.fetch(
      SYND + "/tweet-result?id=" + tuitId + "&lang=" + idiomaCliente() + "&token=" + token,
      { headers: { accept: "application/json" }, timeoutMs: 8000, cookies: false }
    );
    if (r.ok) {
      var cuerpo = r.json();
      var reg = medioDeRespuestaSindicacion(cuerpo, indice);
      if (reg) {
        apuntarMedio(tuitId + ":" + indice, reg);
        return reg;
      }
    }
  } catch (e) {
    kino.log("sindicacion:", e && e.code);
  }
  return null;
}

// Vía 2: re-leer una página de Guardados y una del Inicio CON tu sesión y
// buscar el tuit ahí (el servicio público a veces no contesta por tuit).
async function medioEnPaginas(tuitId, indice) {
  var fuentes = [paginaGuardados, paginaInicio];
  for (var f = 0; f < fuentes.length; f++) {
    try {
      var json = await fuentes[f](null, { count: 40, timeoutMs: 10000 });
      var linea = lineaDe(json);
      if (!linea) continue;
      var entradas = entradasDe(linea);
      for (var i = 0; i < entradas.length; i++) {
        var resultados = tuitsEnEntrada(entradas[i]);
        for (var j = 0; j < resultados.length; j++) {
          var envuelto = destaparTuit(resultados[j]);
          if (!envuelto || envuelto.rest_id !== tuitId) continue;
          var tuit = destaparRetweet(envuelto);
          var medios = mediosDe(tuit);
          var media = medios[indice];
          var reg = registroVideo(media) || registroFoto(media);
          if (!reg) {
            for (var k = 0; k < medios.length; k++) {
              reg = registroVideo(medios[k]) || registroFoto(medios[k]);
              if (reg) break;
            }
          }
          if (reg) {
            apuntarMedio(tuitId + ":" + indice, reg);
            return reg;
          }
        }
      }
    } catch (e) {
      kino.log("paginas:", e && e.code);
    }
  }
  return null;
}

// Busca el medio de un tuit que no está en caché: sindicación pública, luego
// las páginas con tu sesión; los tuits retirados de X solo salen de la caché.
async function buscarMedioFresco(tuitId, indice) {
  var reg = await sindicacionDe(tuitId, indice);
  if (reg) return reg;
  return await medioEnPaginas(tuitId, indice);
}

// ---------------------------------------------------------------------------
// Formulario de ajustes: estado, botones y revisión antes de guardar
// ---------------------------------------------------------------------------

export async function settingsStatus() {
  if (!cadenaCookies()) {
    return { estado: "Sin sesión: toca «Iniciar sesión en X»", hide: ["logout"] };
  }
  if (!conSesion()) {
    return { estado: "Faltan cookies: hacen falta auth_token y ct0", hide: ["logout"] };
  }
  var handle = cuentaGuardada();
  if (handle) return { estado: "Conectado como @" + handle, hide: ["link", "ayuda"] };
  try {
    handle = await quienSoy(null, 6000);
  } catch (e) {
    if (e && e.code === "auth_required") {
      return { estado: "La sesión venció: vuelve a iniciar sesión", hide: [] };
    }
    handle = "";
  }
  if (handle) {
    recordarCuenta(handle);
    return { estado: "Conectado como @" + handle, hide: ["link", "ayuda"] };
  }
  // (0.4.7) NUNCA sustituir con el último autor del catálogo ni guardarlo
  // como cuenta: esa fábrica mantenía el @ajeno de 0.4.2 («Conectado como
  // @forcea9999» con contenido propio en Inicio y Fotos). Sin confirmación,
