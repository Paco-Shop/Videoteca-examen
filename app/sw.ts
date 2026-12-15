import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist } from "serwist";
declare global {
  // El manifiesto de archivos a precachear lo inyecta Serwist al compilar.
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
  // Los tipos del DOM que trae TypeScript NO declaran `image` dentro de
  // NotificationOptions: solo badge, body, data, dir, icon, lang,
  // requireInteraction, silent y tag. Compruébalo tú mismo:
  // grep -A 12 "interface NotificationOptions" node_modules/typescript/lib/lib.dom.d.ts
  // El motivo es que `image` sigue siendo experimental y no la implementan
  // todos los navegadores. Existe en el estándar y Chrome la pinta, así que
  // estas tres líneas AÑADEN el campo al tipo de siempre en vez de inventar
  // uno nuevo o tapar el error con `any`. Se llama ampliación de interfaz, y
  // es la forma correcta de describir algo que el navegador sí tiene.
  interface NotificationOptions {
    image?: string;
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
// ============================================================================
// NOTIFICACIONES PUSH
// ============================================================================
// Esto NO lo hace Serwist: Serwist se ocupa de la caché y las notificaciones
// no son caché. Son dos eventos del service worker que se escriben a mano
// porque no existe librería que los envuelva (ni hace falta: son 30 líneas).
//
// Por qué van AQUÍ y no en un componente: cuando llega un aviso, la PWA está
// cerrada. No hay página, no hay React, no hay nada vivo... salvo el service
// worker, que el navegador despierta solo para atender el evento. Es el único
// sitio del proyecto que puede recibir un push.
/** Lo que manda el servidor en el aviso. Tiene que coincidir con lib/push.ts. */
type AvisoPush = {
  titulo: string;
  cuerpo: string;
  url: string;
  imagen?: string;
};
// EVENTO 1: llega un aviso del servidor.
self.addEventListener("push", (evento) => {
  // Un push sin datos es legal (sirve para "despierta y mira si hay algo").
  // Nosotros siempre mandamos datos, así que si no hay, no hay nada que hacer.
  if (!evento.data) return;
  const aviso: AvisoPush = evento.data.json();
  // waitUntil: "no me mates hasta que esto acabe". Sin él, el navegador puede
  // apagar el service worker antes de que la notificación llegue a pintarse.
  evento.waitUntil(
    self.registration.showNotification(aviso.titulo, {
      body: aviso.cuerpo,
      // Los dos son la ruta del icono que dibuja app/icon.tsx: tampoco aquí
      // entra ningún PNG en el repositorio.
      icon: "/icon",
      badge: "/icon",
      lang: "es-ES",
      // `tag` agrupa: si llegan dos avisos de la misma película, el segundo
      // sustituye al primero en vez de apilarse. Como la url es distinta por
      // película, cada película tiene su propia notificación.
      tag: aviso.url,
      // Lo único que sobrevive al cierre de la app: aquí guardamos a dónde hay
      // que ir cuando el usuario toque la notificación.
      data: { url: aviso.url },
      image: aviso.imagen,
    }),
  );
});
// EVENTO 2: el usuario toca la notificación.
self.addEventListener("notificationclick", (evento) => {
  // Cerrarla a mano es obligatorio en Android: si no, se queda pegada.
  evento.notification.close();
  const datos = evento.notification.data as { url?: string } | null;
  evento.waitUntil(abrirEnLaApp(datos?.url ?? "/"));
});
/**
 * Lleva al usuario a una ruta de la app.
 *
 * El orden importa y es la parte que se hace mal casi siempre: si la PWA ya
 * está abierta, hay que ENFOCAR esa ventana y navegar dentro de ella. Si se
 * llama a `openWindow` directamente, en Android aparece una segunda ventana de
 * la misma aplicación y el usuario se queda con dos.
 */
async function abrirEnLaApp(url: string) {
  const ventanas = await self.clients.matchAll({
    type: "window",
    // Incluye también las pestañas que todavía no controla este service
    // worker (acaba de actualizarse, por ejemplo).
    includeUncontrolled: true,
  });
  for (const ventana of ventanas) {
    if (new URL(ventana.url).origin !== self.location.origin) continue;
    await ventana.focus();
    // `navigate` solo funciona si el service worker controla esa ventana. Si no
    // la controla lanza error, y entonces vale con haberla enfocado.
    try {
      await ventana.navigate(url);
    } catch {
      // Enfocada pero sin navegar: el usuario ve la app, aunque en otra página.
    }
    return;
  }
  // No había ninguna ventana abierta: se abre la PWA en la ruta del aviso.
  await self.clients.openWindow(url);
}
