
import {
  sendNotification,
  setVapidDetails,
  WebPushError,
} from 'web-push'
import  prisma  from '@/lib/prisma'

// Las claves privadas solo se leen en el servidor.
// Este archivo nunca debe importarse desde un Client Component.
const clavePublica = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
const clavePrivada = process.env.VAPID_PRIVATE_KEY
const asunto = process.env.VAPID_ASUNTO ?? 'mailto:videoteca@ejemplo.com'

// Comprueba que existen las dos claves necesarias para enviar avisos.
const hayClaves = Boolean(clavePublica && clavePrivada)

// Configura VAPID una sola vez al cargar el módulo.
// No debe repetirse en cada envío porque la configuración es global
// para el módulo y no depende de cada notificación.
if (hayClaves) {
  setVapidDetails(asunto, clavePublica!, clavePrivada!)
}

/**
 * Contenido público de una notificación push.
 *
 * IMPORTANTE: este tipo debe coincidir exactamente con el tipo
 * AvisoPush de app/sw.ts, porque este módulo escribe el JSON
 * y el Service Worker lo recibe y lo lee.
 */
export type AvisoPush = {
  titulo: string;
  cuerpo: string;
  url: string;
  imagen?: string;

}

/**
 * Envía una notificación a todos los navegadores suscritos.
 *
 * No propaga errores: un fallo en las notificaciones nunca debe
 * interrumpir la operación que ha provocado su envío.
 */
export async function enviarAvisoATodos(
  aviso: AvisoPush,
): Promise<void> {
  try {
    // Sin las claves VAPID no se pueden realizar envíos.
    if (!hayClaves) {
      console.warn(
        '[Push] No se pueden enviar avisos: faltan las claves VAPID.',
      )
      return
    }

    // Recupera todas las suscripciones almacenadas en la base de datos.
    const suscripciones = await prisma.suscripcionPush.findMany()

    // Si no hay navegadores suscritos, no hay nada que enviar.
    if (suscripciones.length === 0) {
      return
    }

    // Se envían todos los avisos en paralelo.
    // Promise.allSettled permite esperar a todos los resultados,
    // aunque algunos envíos fallen.
    // Promise.all no sirve aquí porque rechazaría al primer error
    // y no permitiría gestionar individualmente todos los fallos.
    const resultados = await Promise.allSettled(
      suscripciones.map((suscripcion) =>
        sendNotification(
          {
            endpoint: suscripcion.endpoint,
            keys: {
              p256dh: suscripcion.p256dh,
              auth: suscripcion.auth,
            },
          },
          JSON.stringify(aviso),
        ),
      ),
    )

    const endpointsMuertos: string[] = []
    let erroresTemporales = 0

    // Se relaciona cada resultado con su correspondiente suscripción.
    resultados.forEach((resultado, indice) => {
      if (resultado.status === 'fulfilled') {
        return
      }

      const error = resultado.reason
      const endpoint = suscripciones[indice].endpoint

      if (
        error instanceof WebPushError &&
        (error.statusCode === 404 || error.statusCode === 410)
      ) {
        // 404 Not Found: el endpoint ya no existe en el servidor push.
        // 410 Gone: el endpoint ha sido retirado permanentemente.
        // Ambos indican que la suscripción ya no es válida.
        // Por eso son los únicos errores que justifican borrar la fila.
        // Los demás códigos pueden representar fallos temporales
        // y no debemos eliminar una suscripción que podría recuperarse.
        endpointsMuertos.push(endpoint)
      } else {
        // Cualquier otro error se considera temporal o no concluyente.
        erroresTemporales++
      }
    })

    // Borra todas las suscripciones muertas mediante una sola consulta.
    if (endpointsMuertos.length > 0) {
      await prisma.suscripcionPush.deleteMany({
        where: {
          endpoint: {
            in: endpointsMuertos,
          },
        },
      })
    }

    // Informa de los fallos restantes sin mostrar información sensible.
    if (erroresTemporales > 0) {
      console.error(
        `[Push] ${erroresTemporales} avisos han fallado por errores temporales o no recuperables.`,
      )
    }

  } catch (error: unknown) {
    // También se capturan los errores de Prisma y de cualquier operación
    // anterior. Un fallo de notificaciones nunca debe propagarse
    // ni tumbar la creación de una película.
    console.error(
      '[Push] Error al gestionar el envío de notificaciones:',
      error,
    )
  }
}
