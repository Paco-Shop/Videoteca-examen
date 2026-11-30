
'use server'

import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { obtenerUsuario } from '@/lib/sesion'

export type ResultadoAccion = {
  exito: boolean
  mensaje: string
}

// Revalida las páginas afectadas por los cambios.
function refrescarPaginas(peliculaId?: string) {
  revalidatePath('/')
  revalidatePath('/vistas')
  revalidatePath('/no-vistas')

  if (peliculaId) {
    revalidatePath(`/peliculas/${peliculaId}`)
  }
}

// Crea una película nueva.
export async function crearPelicula(
  datosFormulario: FormData
): Promise<ResultadoAccion> {
  const tituloRecibido = datosFormulario.get('titulo')
  const comentarioRecibido = datosFormulario.get('comentario')

  const titulo =
    typeof tituloRecibido === 'string' ? tituloRecibido.trim() : ''

  const comentario =
    typeof comentarioRecibido === 'string'
      ? comentarioRecibido.trim()
      : ''

  if (!titulo) {
    return {
      exito: false,
      mensaje: 'El título no puede estar vacío.',
    }
  }

  if (titulo.length > 80) {
    return {
      exito: false,
      mensaje: 'El título no puede superar los 80 caracteres.',
    }
  }

  try {
    await prisma.pelicula.create({
      data: {
        titulo,
        comentario: comentario || null,
      },
    })

    refrescarPaginas()

    return {
      exito: true,
      mensaje: 'Película añadida correctamente.',
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No se ha podido añadir la película.',
    }
  }
}

// Cambia el estado de una película para el usuario actual.
export async function alternarVista(
  peliculaId: string
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'Tienes que iniciar sesión para marcar películas.',
    }
  }

  try {
    const vista = await prisma.vista.findFirst({
      where: {
        usuarioId: usuario.id,
        peliculaId,
      },
    })

    if (vista) {
      await prisma.vista.deleteMany({
        where: {
          usuarioId: usuario.id,
          peliculaId,
        },
      })

      refrescarPaginas(peliculaId)

      return {
        exito: true,
        mensaje: 'Marcada como pendiente.',
      }
    }

    await prisma.vista.create({
      data: {
        usuarioId: usuario.id,
        peliculaId,
      },
    })

    refrescarPaginas(peliculaId)

    return {
      exito: true,
      mensaje: 'Marcada como vista.',
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No se ha podido cambiar el estado de la película.',
    }
  }
}

// Borra una película por su identificador.
export async function borrarPelicula(
  id: string
): Promise<ResultadoAccion> {
  try {
    const pelicula = await prisma.pelicula.findUnique({
      where: { id },
    })

    if (!pelicula) {
      return {
        exito: false,
        mensaje: 'No se ha encontrado la película.',
      }
    }

    await prisma.pelicula.delete({
      where: { id },
    })

    refrescarPaginas(id)

    return {
      exito: true,
      mensaje: 'Película borrada correctamente.',
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No se ha podido borrar la película.',
    }
  }
}

