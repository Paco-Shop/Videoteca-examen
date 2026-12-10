import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist } from "serwist";
declare global {
  // El manifiesto de archivos a precachear lo inyecta Serwist al compilar.
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;
// Las rutas que NUNCA se guardan en la caché del dispositivo. Son las mismas
// que no se indexan (regla 28), y por el mismo motivo: no son públicas.
// Si se cachearan, la página de otra persona podría quedarse guardada en este
// navegador y volver a enseñarse sin conexión después de cerrar la sesión.
const RUTAS_PRIVADAS = ["/vistas", "/no-vistas", "/login", "/registro"];
const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  // OJO: el ejemplo oficial de Serwist trae esto en `true`, y con `true` la
  // página /sin-conexion NUNCA se sirve en una navegación. La precarga de
  // navegación adelanta la petición de red, y cuando esa petición falla por
  // falta de conexión el error se salta el respaldo de Serwist. Comprobado:
  // con `true`, pedir sin red una ficha no visitada deja la pantalla como
  // estaba; con `false`, sale la página de respaldo. Lo que se pierde son unos
  // milisegundos en cada navegación; lo que se gana es que el modo sin
  // conexión funcione.
  navigationPreload: false,
  runtimeCaching: [
    // Esta regla va PRIMERO: gana la primera que encaja. NetworkOnly significa
    // "ve siempre a la red y no guardes nada".
    {
      matcher: ({ sameOrigin, url: { pathname } }) =>
        sameOrigin && RUTAS_PRIVADAS.some((ruta) => pathname.startsWith(ruta)),
      handler: new NetworkOnly(),
    }, // Las PAGINAS, en su propio almacen. Esta regla la añadimos nosotros:
    // `defaultCache` mete los documentos HTML y las cargas de datos de Next
    // (RSC) en el mismo almacen ("others") y bajo la misma dirección, así que
    // no se puede saber cuál es cuál ni inspeccionar la caché con sentido.
    // Con esta regla, en "paginas" solo hay documentos HTML.
    // `request.destination === 'document'` = "el navegador está pidiendo una
    // página para enseñarla", no una imagen ni unos datos.
    {
      matcher: ({ request, sameOrigin }) =>
        sameOrigin && request.destination === "document",
      handler: new NetworkFirst({
        cacheName: "paginas",
        plugins: [
          new ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
    },
    // El resto, con las estrategias que Serwist recomienda para Next:
    // NetworkFirst para las páginas (red primero y, si no hay, la copia
    // guardada) y CacheFirst para lo que no cambia nunca.
    ...defaultCache,
  ],
  fallbacks: {
    entries: [
      {
        // Si el usuario pide una página que no tiene guardada y no hay red,
        // se le enseña esta en vez del error del navegador.
        url: "/sin-conexion",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});
serwist.addEventListeners();
