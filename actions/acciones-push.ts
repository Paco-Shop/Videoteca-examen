
'use server'

import  prisma  from '@/lib/prisma'
import { obtenerUsuario } from '@/lib/sesion'
import type { ResultadoAccion } from '@/actions/acciones-peliculas'

/**
 * Datos necesarios para registrar un navegador en las notificaciones push.
 */
export type DatosSuscripcion = {
  endpoint: string
  p256dh: string
  auth: string
}

/**
 * Guarda la suscripción push del navegador del usuario autenticado.
 */
export async function guardarSuscripcion(
  datos: DatosSuscripcion,
): Promise<ResultadoAccion> {
  // La identidad siempre procede de la sesión del servidor.
  const usuario = await obtenerUsuario()

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'Debes iniciar sesión para activar las notificaciones.',
    }
  }

  try {
    // Se utiliza upsert en lugar de create porque un mismo navegador
    // puede intentar registrarse varias veces. Como endpoint es único,
    // upsert actualiza la suscripción existente o crea una nueva,
    // evitando errores por registros duplicados.
    //
    // El usuarioId siempre procede de la sesión del servidor.
    // Nunca se acepta desde datos enviados por el navegador, para
    // impedir que un usuario registre una suscripción a nombre de otro.
    await prisma.suscripcionPush.upsert({
      where: {
        endpoint: datos.endpoint,
      },
      update: {
        usuarioId: usuario.id,
      },
      create: {
        endpoint: datos.endpoint,
        p256dh: datos.p256dh,
        auth: datos.auth,
        usuarioId: usuario.id,
      },
    })

    return {
      exito: true,
      mensaje: 'Suscripción a las notificaciones guardada correctamente.',
    }
  } catch (error: unknown) {
    console.error('[Push] Error al guardar la suscripción:', error)

    return {
      exito: false,
      mensaje: 'No se ha podido guardar la suscripción a las notificaciones.',
    }
  }
}

/**
 * Elimina la suscripción de un navegador del usuario autenticado.
 */
export async function borrarSuscripcion(
  endpoint: string,
): Promise<ResultadoAccion> {
  // Se comprueba la sesión antes de modificar la base de datos.
  const usuario = await obtenerUsuario()

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'Debes iniciar sesión para gestionar tus notificaciones.',
    }
  }

  try {
    // Se filtra por endpoint y usuarioId para que nadie pueda
    // eliminar la suscripción de otro usuario.
    await prisma.suscripcionPush.deleteMany({
      where: {
        endpoint,
        usuarioId: usuario.id,
      },
    })

    return {
      exito: true,
      mensaje: 'Suscripción eliminada correctamente.',
    }
  } catch (error: unknown) {
    console.error('[Push] Error al eliminar la suscripción:', error)

    return {
      exito: false,
      mensaje: 'No se ha podido eliminar la suscripción.',
    }
  }
}

/**
 * Comprueba si el usuario autenticado ya tiene alguna suscripción push.
 */
export async function yaAceptoAvisos(): Promise<boolean> {
  const usuario = await obtenerUsuario()

  if (!usuario) {
    return false
  }

  try {
    // Se cuentan las filas porque cada fila representa un navegador
    // que aceptó las notificaciones.
    // No necesitamos un campo adicional en el usuario como
    // "quiereAvisos": la existencia de una suscripción es suficiente.
    const cantidad = await prisma.suscripcionPush.count({
      where: {
        usuarioId: usuario.id,
      },
    })

    return cantidad > 0
  } catch (error: unknown) {
    console.error('[Push] Error al consultar las suscripciones:', error)

    return false
  }
}
