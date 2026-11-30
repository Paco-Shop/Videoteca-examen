
'use server'

import  prisma  from '@/lib/prisma'
import { obtenerUsuario } from '@/lib/sesion'
import { revalidatePath } from 'next/cache'
import type { ResultadoAccion } from '@/actions/acciones-peliculas'

export async function crearComentario(
  datosFormulario: FormData
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'Tienes que iniciar sesión para comentar.',
    }
  }

  const peliculaId = datosFormulario.get('peliculaId')
  const texto = datosFormulario.get('texto')

  if (typeof peliculaId !== 'string' || !peliculaId.trim()) {
    return {
      exito: false,
      mensaje: 'No se ha indicado una película válida.',
    }
  }

  if (typeof texto !== 'string' || !texto.trim()) {
    return {
      exito: false,
      mensaje: 'El comentario no puede estar vacío.',
    }
  }

  const textoLimpio = texto.trim()

  if (textoLimpio.length > 300) {
    return {
      exito: false,
      mensaje: 'El comentario no puede superar los 300 caracteres.',
    }
  }

  try {
    await prisma.comentario.create({
      data: {
        texto: textoLimpio,
        peliculaId,
        usuarioId: usuario.id,
      },
    })

    revalidatePath(`/peliculas/${peliculaId}`)

    return {
      exito: true,
      mensaje: 'Comentario añadido correctamente.',
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No se ha podido añadir el comentario.',
    }
  }
}

export async function borrarComentario(
  id: string
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()

  if (!usuario) {
    return {
      exito: false,
      mensaje: 'Tienes que iniciar sesión para borrar comentarios.',
    }
  }

  try {
    const comentario = await prisma.comentario.findUnique({
      where: { id },
      select: {
        id: true,
        usuarioId: true,
        peliculaId: true,
      },
    })

    if (!comentario) {
      return {
        exito: false,
        mensaje: 'El comentario no existe.',
      }
    }

    const esAutor = comentario.usuarioId === usuario.id
    const esAdministrador = usuario.rol === 'admin'

    if (!esAutor && !esAdministrador) {
      return {
        exito: false,
        mensaje: 'No puedes borrar un comentario que no es tuyo.',
      }
    }

    await prisma.comentario.delete({
      where: { id },
    })

    revalidatePath(`/peliculas/${comentario.peliculaId}`)

    return {
      exito: true,
      mensaje: 'Comentario borrado correctamente.',
    }
  } catch {
    return {
      exito: false,
      mensaje: 'No se ha podido borrar el comentario.',
    }
  }
}
