/* Bóveda de trazabilidad · service worker de descifrado (AES-GCM, WebCrypto).
 * Recibe de boveda.html el llavero del pase ({ruta: [blob, llave, iv, mime]}) y lo guarda sólo en memoria.
 * Cada petición del sitio se resuelve con el blob cifrado correspondiente; lo que no está en el llavero
 * no se sirve. Si el navegador reinicia este worker, el llavero se pierde y la navegación vuelve a
 * boveda.html, que lo reenvía desde la sesión de la pestaña. */
"use strict";
const PUBLICOS = new Set(["boveda.html", "boveda.json", "sw.js", "solicitar.html", "robots.txt", "404.html", "favicon.ico",
                          "LICENSE.md", "AVISO_DATOS_PERSONALES.md", "assets/js/reloj_tcds_adorno.js"]);
let LLAVERO = null;   // {ruta: [blob, llaveB64, ivB64, mime]}
let META = null;      // {inicio, nombre, ...}
const CACHE_LLAVES = new Map();

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (ev) => ev.waitUntil(self.clients.claim()));
self.addEventListener("message", (ev) => {
  const d = ev.data || {};
  if (d.tipo === "llavero") { LLAVERO = d.llavero; META = d.meta; CACHE_LLAVES.clear(); ev.source && ev.source.postMessage({ tipo: "listo" }); }
  if (d.tipo === "cerrar") { LLAVERO = null; META = null; CACHE_LLAVES.clear(); }
});

const BASE = new URL(self.registration.scope).pathname;           // p. ej. /trazabilidad_procedimientos/
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function rutaRelativa(url) {
  let p = decodeURIComponent(url.pathname);
  if (!p.startsWith(BASE)) return null;
  p = p.slice(BASE.length);
  if (p === "" || p.endsWith("/")) p += "index.html";
  return p;
}

function pagina(titulo, texto, estado) {
  const inicio = META && META.inicio ? META.inicio : "boveda.html";
  return new Response(`<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${titulo}</title><body style="font-family:system-ui;max-width:640px;margin:3rem auto;padding:0 1rem;color:#0f172a">
<h1 style="font-size:1.2rem">${titulo}</h1><p>${texto}</p><p><a href="${BASE}${inicio}">Volver a mi página de inicio</a></p></body></html>`,
    { status: estado, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

async function llave(k) {
  if (!CACHE_LLAVES.has(k)) CACHE_LLAVES.set(k, crypto.subtle.importKey("raw", b64(k), { name: "AES-GCM" }, false, ["decrypt"]));
  return CACHE_LLAVES.get(k);
}

self.addEventListener("fetch", (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== "GET" || url.origin !== self.location.origin) return;
  const ruta = rutaRelativa(url);
  if (ruta === null || PUBLICOS.has(ruta) || ruta.startsWith("c/")) return;   // red normal
  ev.respondWith((async () => {
    if (!LLAVERO) {
      if (ev.request.mode === "navigate") return Response.redirect(`${BASE}boveda.html?r=${encodeURIComponent(ruta + url.search + url.hash)}`, 302);
      return new Response("", { status: 401 });
    }
    const e = LLAVERO[ruta];
    if (!e) return pagina("Sin permiso para este contenido", "Su pase no incluye este archivo. El acceso está limitado a la documentación que le corresponde.", 403);
    const [blob, k, iv, mime] = e;
    const r = await fetch(`${BASE}c/${blob}.bin`, { cache: "force-cache" });
    if (!r.ok) return pagina("Contenido no disponible", "El archivo cifrado no se encontró en el servidor.", 404);
    try {
      const claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, await llave(k), await r.arrayBuffer());
      return new Response(claro, { status: 200, headers: { "Content-Type": mime, "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
    } catch (_) {
      return pagina("Integridad no verificada", "El archivo cifrado no corresponde a su llave: pudo ser alterado. No se muestra.", 409);
    }
  })());
});
