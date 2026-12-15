"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { obtenerUsuario } from "@/lib/sesion";
import { enviarAvisoATodos } from "@/lib/push";
import { borrarImagen, subirImagen } from "@/lib/imagenes";

export type ResultadoAccion = {
  exito: boolean;
  mensaje: string;
};

// Revalida las páginas afectadas por los cambios.
function refrescarPaginas(peliculaId?: string) {
  revalidatePath("/");
  revalidatePath("/vistas");
  revalidatePath("/no-vistas");

  if (peliculaId) {
    revalidatePath(`/peliculas/${peliculaId}`);
  }
}

// Crea una película nueva.
export async function crearPelicula(
  datosFormulario: FormData,
): Promise<ResultadoAccion> {
  const tituloRecibido = datosFormulario.get("titulo");
  const comentarioRecibido = datosFormulario.get("comentario");

  const titulo =
    typeof tituloRecibido === "string" ? tituloRecibido.trim() : "";

  const comentario =
    typeof comentarioRecibido === "string" ? comentarioRecibido.trim() : "";

  if (!titulo) {
    return {
      exito: false,
      mensaje: "El título no puede estar vacío.",
    };
  }

  if (titulo.length > 80) {
    return {
      exito: false,
      mensaje: "El título no puede superar los 80 caracteres.",
    };
  }
  // Subimos la imagen después de validar el título para no almacenar
  // archivos innecesarios cuando los datos básicos del formulario son inválidos.
  const entrada = datosFormulario.get("imagen");
  const archivo = entrada instanceof File ? entrada : null;

  const imagen = await subirImagen(archivo);

  if (!imagen.exito) {
    return { exito: false, mensaje: imagen.mensaje };
  }
  try {
    const pelicula = await prisma.pelicula.create({
      data: {
        titulo,
        comentario: comentario || null,
        imagenUrl: imagen.url,
      },
    });

    refrescarPaginas();


    // after() programa este trabajo para ejecutarse después de completar
    // la respuesta. Así, el usuario no tiene que esperar al envío push.
    // enviarAvisoATodos nunca lanza errores al llamador, por lo que un
    // fallo de las notificaciones no puede interrumpir la creación.
    //
    // El aviso llega a todos los navegadores suscritos, incluido el del
    // usuario que acaba de crear la película. Para excluir al autor en
    // el futuro, bastaría filtrar por usuarioId: { not: autorId }.
    after(() =>
      enviarAvisoATodos({
        titulo: "Nueva película en Videoteca",
        cuerpo: `«${pelicula.titulo}» ya está en el catálogo.`,
        url: `/peliculas/${pelicula.id}`,
        // Enviamos la dirección de la imagen, nunca la imagen en sí:
        // el contenido de un push no puede llegar a 4 KB.
        imagen: pelicula.imagenUrl ?? undefined,
      }),
    );

    return {
      exito: true,
      mensaje: "Película añadida correctamente.",
    };
  } catch {
    return {
      exito: false,
      mensaje: "No se ha podido añadir la película.",
    };
  }
}

// Cambia el estado de una película para el usuario actual.
export async function alternarVista(
  peliculaId: string,
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario();

  if (!usuario) {
    return {
      exito: false,
      mensaje: "Tienes que iniciar sesión para marcar películas.",
    };
  }

  try {
    const vista = await prisma.vista.findFirst({
      where: {
        usuarioId: usuario.id,
        peliculaId,
      },
    });

    if (vista) {
      await prisma.vista.deleteMany({
        where: {
          usuarioId: usuario.id,
          peliculaId,
        },
      });

      refrescarPaginas(peliculaId);

      return {
        exito: true,
        mensaje: "Marcada como pendiente.",
      };
    }

    await prisma.vista.create({
      data: {
        usuarioId: usuario.id,
        peliculaId,
      },
    });

    refrescarPaginas(peliculaId);

    return {
      exito: true,
      mensaje: "Marcada como vista.",
    };
  } catch {
    return {
      exito: false,
      mensaje: "No se ha podido cambiar el estado de la película.",
    };
  }
}

// Borra una película por su identificador.
export async function borrarPelicula(id: string): Promise<ResultadoAccion> {
  try {
    const pelicula = await prisma.pelicula.findUnique({
      where: { id },
    });

    if (!pelicula) {
      return {
        exito: false,
        mensaje: "No se ha encontrado la película.",
      };
    }

    await prisma.pelicula.delete({
      where: { id },
    });

    refrescarPaginas(id);
    // Eliminamos la imagen en segundo plano.
    // Si falla, borrarImagen captura el error y el borrado de la película
    // no se ve afectado.
    after(() => borrarImagen(pelicula.imagenUrl));
    
    return {
      exito: true,
      mensaje: "Película borrada correctamente.",
    };
  } catch {
    return {
      exito: false,
      mensaje: "No se ha podido borrar la película.",
    };
  }
}
