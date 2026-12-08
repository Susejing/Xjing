// ============================================================================
// XJING — X (Twitter) dentro de Kino · por Susejing
// v0.1.2 «SOLO VÍDEO EN LAS FILAS»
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

const OPS_KEY = "xjing:ops:v1";
const CATALOG_KEY = "xjing:catalogo:v1";
const MEDIA_KEY = "xjing:media:v1";
const ACCOUNT_KEY = "xjing:cuenta:v1";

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
    if (p && (typeof p.Bookmarks === "string" || typeof p.HomeTimeline === "string")) return p;
  } catch (e) { /* se vuelve a descubrir */ }
  return null;
}

function idsConsulta() {
  var manual = ajuste("queryId");
  // Formas: «XXXX» (solo guardados), «bookmarks:XXXX», «home:XXXX» o «likes:XXXX».
  var m = /^(bookmarks|home|likes)[:=]\s*([A-Za-z0-9_-]{10,60})$/i.exec(String(manual || ""));
  if (m) {
    var out = {};
    var cual = m[1].toLowerCase();
    out[cual === "likes" ? "Likes" : cual === "home" ? "HomeTimeline" : "Bookmarks"] = m[2];
    return out;
  }
  if (/^[A-Za-z0-9_-]{10,60}$/.test(manual)) return { Bookmarks: manual };
  var ops = opsGuardadas() || {};
  return {
    Bookmarks: ops.Bookmarks || SEMILLA_BOOKMARKS,
    HomeTimeline: ops.HomeTimeline || SEMILLA_HOME,
    Likes: ops.Likes || ""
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
  if (ultimaBusqueda.ids && Date.now() - ultimaBusqueda.at < 90000) return ultimaBusqueda.ids;
  var hallados = { Bookmarks: "", HomeTimeline: "", Search: "", Likes: "" };
  var inicio = Date.now();

  var html = "";
  try {
    var pagina = await pedirX(X + "/i/bookmarks", { accept: "text/html", timeoutMs: 9000, maxBytes: 400000 });
    if (pagina.ok) html = pagina.text();
  } catch (e) {
    kino.log("descubrir: html", e && e.code);
  }

  function escanear(texto) {
    var ids = ["Bookmarks", "HomeTimeline", "SearchTimeline", "Likes"];
    var destinos = ["Bookmarks", "HomeTimeline", "Search", "Likes"];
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
    if (urls.indexOf(m[0]) < 0 && urls.length < 6) urls.push(m[0]);
  }
  var cuerpos = [];
  for (var i = 0; i < urls.length; i++) {
    if (Date.now() - inicio > 12000) break;
    try {
      var r = await kino.fetch(urls[i], { headers: { accept: "*/*" }, timeoutMs: 8000, cookies: false, maxBytes: 1500000 });
      if (!r.ok) continue;
      var cuerpo = r.text();
      cuerpos.push(cuerpo);
      escanear(cuerpo);
    } catch (e) { continue; }
    if (hallados.Bookmarks && hallados.HomeTimeline && hallados.Search) break;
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
          var rp = await kino.fetch(paquete, { headers: { accept: "*/*" }, timeoutMs: 8000, cookies: false, maxBytes: 1500000 });
          if (!rp.ok) continue;
          escanear(rp.text());
        } catch (e) { continue; }
      }
      if (hallados.Bookmarks && hallados.HomeTimeline && hallados.Search) break;
    }
  }

  if (hallados.Bookmarks || hallados.HomeTimeline || hallados.Search) {
    try {
      var prev = opsGuardadas() || {};
      if (hallados.Bookmarks) prev.Bookmarks = hallados.Bookmarks;
      if (hallados.HomeTimeline) prev.HomeTimeline = hallados.HomeTimeline;
      if (hallados.Search) prev.Search = hallados.Search;
      if (hallados.Likes) prev.Likes = hallados.Likes;
      kino.storage.set(OPS_KEY, JSON.stringify({
        Bookmarks: prev.Bookmarks || "", HomeTimeline: prev.HomeTimeline || "",
        Search: prev.Search || "", Likes: prev.Likes || "", at: Date.now()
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

function consultaLinea(nombre, variables, id) {
  var q =
    "?variables=" + encodeURIComponent(JSON.stringify(variables)) +
    "&features=" + encodeURIComponent(JSON.stringify(FEATURES)) +
    "&fieldToggles=" + encodeURIComponent(JSON.stringify(FIELD_TOGGLES));
  return X + "/i/api/graphql/" + id + "/" + nombre + q;
}

async function paginaDe(nombre, id, cursor, opciones) {
  var op = opciones || {};
  var variables = { count: op.count || 40, includePromotedContent: false };
  if (cursor) variables.cursor = cursor;
  var url = consultaLinea(nombre, variables, id);
  var r = await pedirX(url, { timeoutMs: op.timeoutMs || 15000 });

  // 400/404/422 con un identificador viejo: se busca el nuevo una vez y se repite.
  if (r.status === 400 || r.status === 404 || r.status === 422) {
    var nuevos = await descubrirIds();
    var fresco = nombre === "Bookmarks" ? nuevos.Bookmarks : nuevos.HomeTimeline;
    if (fresco && fresco !== id) {
      url = consultaLinea(nombre, variables, fresco);
      r = await pedirX(url, { timeoutMs: op.timeoutMs || 15000 });
    }
  }

  if (!r.ok) {
    if (r.status === 400 || r.status === 404 || r.status === 422) {
      throw kino.error("unavailable", nombre + " " + r.status + " id viejo", {
        userMessage:
          "X rechazó la consulta: cambió el identificador de su API. " +
          "En tu computador abre x.com con F12 ▸ Red, busca la petición «" + nombre + "» y copia " +
          "el identificador de la dirección /i/api/graphql/…/" + nombre +
          "; pégalo en Ajustes ▸ Xjing ▸ Identificador de la API (con el prefijo " +
          (nombre === "Bookmarks" ? "bookmarks:" : "home:") + ")."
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
  return anidado ? destaparTuit(anidado) : tuit;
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

function anioDe(tuit) {
  var creado = tuit && tuit.legacy && typeof tuit.legacy.created_at === "string" ? tuit.legacy.created_at : "";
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
  var creado = tuit && tuit.legacy && typeof tuit.legacy.created_at === "string" ? tuit.legacy.created_at : "";
  var cuando = creado ? Date.parse(creado) : NaN;
  if (!isNaN(cuando)) item.posted = cuando;
  var fav = tuit && tuit.legacy && typeof tuit.legacy.favorite_count === "number" ? tuit.legacy.favorite_count : 0;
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

function sumarCatalogo(items) {
  try {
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
  if (!handle) handle = handleDelCatalogo();
  if (handle) {
    recordarCuenta(handle);
    return { estado: "Conectado como @" + handle, hide: ["link", "ayuda"] };
  }
  return { estado: "Sesión puesta", hide: ["link", "ayuda"] };
}

export async function action(clave) {
  if (clave === "link") {
    var navegador = kino.visualBrowser;
    if (!navegador || navegador.available !== true) {
      return {
        message: "Este Kino no puede abrir la ventana. Pega tus cookies en el campo de sesión (mira «Cómo iniciar sesión»)."
      };
    }
    var resultado;
    try {
      resultado = await navegador.open({
        url: X + "/i/flow/login?redirect_after_login=%2Fi%2Fbookmarks",
        title: "Iniciar sesión en X",
        doneWhen: { cookies: ["auth_token", "ct0"] },
        collect: {
          cookies: ["auth_token", "ct0"],
          storeAs: { setting: "cookies", format: "header" }
        },
        userAgent: "browser",
        timeoutMs: 600000
      });
    } catch (e) {
      var code = e && e.code ? e.code : "";
      if (code === "busy") return { message: "Ya hay una ventana abierta. Ciérrala y vuelve a intentar." };
      if (code === "unavailable") return { message: "Este aparato no puede abrir la ventana. Pega tus cookies a mano." };
      return { message: "No se pudo abrir la ventana de X. Pega tus cookies a mano." };
    }
    if (resultado && resultado.status === "done" && resultado.stored) {
      try {
        kino.storage.remove(ACCOUNT_KEY);
        kino.storage.remove(OPS_KEY);
      } catch (e) { /* sin caché igual funciona */ }
      return { message: "Sesión de X vinculada. Abre Inicio para ver tus guardados." };
    }
    if (resultado && resultado.status === "closed") return { message: "La ventana se cerró sin vincular la cuenta." };
    return { message: "No se vinculó la cuenta. Pega tus cookies a mano si el problema sigue." };
  }

  if (clave === "logout") {
    try { kino.cookies.clear(); } catch (e) { /* algunos aparatos no lo tienen */ }
    kino.storage.remove(ACCOUNT_KEY);
    kino.storage.remove(MEDIA_KEY);
    kino.storage.remove(CATALOG_KEY);
    return { message: "Sesión de X cerrada en este plugin.", clearSettings: ["cookies"] };
  }

  if (clave === "limpiar") {
    kino.storage.remove(MEDIA_KEY);
    kino.storage.remove(CATALOG_KEY);
    return { message: "Caché y catálogo vaciados: se vuelve a leer de X." };
  }

  return null;
}

export async function validateSettings(valores) {
  var cruda = valores && typeof valores.cookies === "string" ? valores.cookies.trim() : "";
  if (!cruda) return null;
  if (!/auth_token\s*=/.test(cruda)) {
    return { cookies: "Faltan las cookies: pega auth_token=… y ct0=…" };
  }
  if (!/ct0\s*=/.test(cruda)) {
    return { cookies: "Falta ct0: copia también esa cookie de x.com" };
  }
  try {
    await quienSoy(cruda.replace(/^cookie\s*:\s*/i, "").replace(/[\r\n\t]+/g, " "), 8000);
  } catch (e) {
    if (e && e.code === "auth_required") {
      return { cookies: "X no aceptó esa sesión: inicia sesión otra vez" };
    }
    throw e;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Home: Inicio y Guardados, cada uno por su lado (si un caudal falla, el otro
// sigue: con Promise.allSettled ninguno tumba al compañero).
// Kino espera el ARREGLO de filas directo (así lo devuelven la plantilla
// archive y el fork): un objeto { rows: … } lo lee como «sin catálogos».
// ---------------------------------------------------------------------------

export async function home() {
  var filas = [];
  var handle = cuentaGuardada();

  if (!conSesion()) {
    // Sin sesión no se tumba el Inicio con un error: se guía a la persona.
    return [{
      id: "sin-sesion",
      title: "Inicia sesión en Ajustes ▸ Xjing ▸ Iniciar sesión en X",
      ref: "bm",
      genre: "entretenimiento",
      items: []
    }];
  }

  var colas = await Promise.allSettled([
    paginaInicio(null, { count: 20, timeoutMs: 12000 }),
    paginaGuardados(null, { count: 20, timeoutMs: 12000 })
  ]);

  var pagInicio = colas[0].status === "fulfilled" ? colas[0].value : null;
  var pagGuardados = colas[1].status === "fulfilled" ? colas[1].value : null;

  if (colas[0].status === "rejected" && colas[1].status === "rejected") {
    // Los dos caudales fallaron: el error manda (con su mensaje claro).
    throw colas[0].reason || colas[1].reason;
  }

  var inicio = pagInicio ? paginaAItems(pagInicio, "HomeTimeline") : { items: [] };
  var guardados = pagGuardados ? paginaAItems(pagGuardados, "Bookmarks") : { items: [] };

  if (inicio.items.length) {
    filas.push({
      id: "inicio",
      title: "Xjing · Inicio",
      ref: "tl",
      genre: "entretenimiento",
      items: soloVideos(inicio.items)
    });
  }
  if (guardados.items.length) {
    filas.push({
      id: "guardados",
      title: handle ? "Xjing · Guardados de @" + handle : "Xjing · Tus Elementos guardados",
      ref: "bm",
      genre: "entretenimiento",
      items: soloVideos(guardados.items)
    });
  }
  return filas;
}

export async function browse(ref, cursor) {
  exigirSesion();
  var esInicio = ref === "tl" || ref === "inicio";
  var esGuardados = ref === "bm" || ref === "guardados";
  if (!esInicio && !esGuardados) {
    throw kino.error("not_found", "ref " + String(ref).slice(0, 40));
  }
  var pag = esInicio
    ? await paginaInicio(cursor || null, { count: 30, timeoutMs: 14000 })
    : await paginaGuardados(cursor || null, { count: 30, timeoutMs: 14000 });
  var leida = paginaAItems(pag, esInicio ? "HomeTimeline" : "Bookmarks");
  var out = { items: soloVideos(leida.items) };
  if (leida.next) out.next = leida.next;
  return out;
}

export async function search(query) {
  var texto = query && typeof query.q === "string" ? query.q.trim() : "";
  if (!texto) return [];
  var palabras = texto.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 0; });
  if (!palabras.length) return [];

  // Búsqueda local sobre lo ya cargado (la búsqueda real de X llega en una
  // versión próxima: hoy su GraphQL de búsqueda rechaza clientes externos).
  var cat = leerCatalogo();
  var out = [];
  for (var i = 0; i < cat.items.length && out.length < 60; i++) {
    var it = cat.items[i];
    if (it.foto === true) continue; // las fotos esperan a «Fotos de X»
    var paja = ((it.title || "") + " " + (it.overview || "") + " @" + (it.handle || "")).toLowerCase();
    var si = true;
    for (var j = 0; j < palabras.length; j++) {
      if (paja.indexOf(palabras[j]) < 0) { si = false; break; }
    }
    if (si) out.push(it);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Reproducir: la URL SIEMPRE fresca (X renueva sus enlaces); la escalera es
// sindicación pública → páginas con tu sesión → caché. Vídeo: mejor copia o
// ahorro de datos según el ajuste.
// ---------------------------------------------------------------------------

export async function resolve(ref) {
  exigirSesion();
  var m = /^t:(\d{1,25}):(\d{1,2})$/.exec(String(ref || ""));
  if (!m) throw kino.error("not_found", "ref " + String(ref).slice(0, 40));
  var tuitId = m[1];
  var indice = Number(m[2]);

  var reg = null;
  try {
    reg = await buscarMedioFresco(tuitId, indice);
  } catch (e) {
    kino.log("fresco:", e && e.code);
  }
  if (!reg) reg = leerCacheMedios()[tuitId + ":" + indice];
  if (!reg || (!reg.v && !reg.h && !reg.foto)) {
    throw kino.error("not_found", "sin url para " + ref, {
      userMessage: "Ese contenido ya no está disponible en X. Actualiza el Inicio y vuelve a intentar."
    });
  }

  // Foto: se abre directamente (mime según su extensión).
  if (reg.foto) {
    var ext = (/\.(\w{3,4})(\?|$)/.exec(reg.foto) || [])[1] || "jpg";
    var mime = ext === "png" ? "image/png" : ext === "gif" ? "image/gif" : "image/jpeg";
    return { url: reg.foto + "?name=large", mime: mime };
  }

  var ahorro = ajuste("calidad") === "bajo";
  var stream = null;
  if (reg.v && reg.v.length) {
    var elegida = ahorro ? reg.v[0] : reg.v[reg.v.length - 1];
    stream = { url: elegida[1], mime: "video/mp4" };
  } else if (reg.h) {
    stream = { url: reg.h }; // HLS: sin mime, Kino lo reconoce por la dirección
  }
  if (!stream) throw kino.error("not_found", "sin copia reproducible");
  if (reg.d) stream.durationMs = reg.d;
  if (reg.v && reg.v.length > 1) {
    var alternativas = [];
    for (var i = reg.v.length - 1; i >= 0; i--) {
      var candidata = reg.v[i];
      if (candidata[1] === stream.url) continue;
      alternativas.push({
        url: candidata[1],
        mime: "video/mp4",
        label: candidata[2] ? candidata[2] + "p" : "Otra copia"
      });
      if (alternativas.length >= 4) break;
    }
    if (alternativas.length) stream.alternatives = alternativas;
  }
  return stream;
}

// ---------------------------------------------------------------------------
// Trabajo en segundo plano (capability "schedule", manifest jobs): refresca
// el Inicio y los guardados para que la búsqueda local tenga material fresco.
// Límites del job: 20 s, 10 peticiones y 256 KB escritos por corrida — por
// eso el catálogo solo se reescribe cuando llegó algo nuevo.
// ---------------------------------------------------------------------------

export async function job(ctx) {
  if (!cadenaCookies() || !conSesion()) return;
  var colas = await Promise.allSettled([
    paginaInicio(null, { count: 40, timeoutMs: 9000 }),
    paginaGuardados(null, { count: 40, timeoutMs: 9000 })
  ]);
  var total = 0;
  for (var i = 0; i < colas.length; i++) {
    if (colas[i].status !== "fulfilled") continue;
    try {
      var leida = paginaAItems(colas[i].value, i === 0 ? "HomeTimeline" : "Bookmarks");
      total += leida.items.length;
    } catch (e) {
      kino.log("job:", e && e.code);
    }
  }
  kino.log("job:", total + " títulos al día");
}
