
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BotonBorrar from "@/components/BotonBorrar";
import BotonVista from "@/components/BotonVista";
import { DatosEstructurados } from "@/components/seo/DatosEstructurados";
import { EnlaceVolver } from "@/components/nav/EnlaceVolver";
import { FormularioComentario } from "@/components/peliculas/FormularioComentario";
import { ListaComentarios } from "@/components/peliculas/ListaComentarios";
import {
  datosDeLaPelicula,
  datosDeLaMiga,
} from "@/lib/datos-estructurados";
import { obtenerComentariosDePelicula } from "@/lib/comentarios";
import {
  obtenerPeliculaPorId,
  usuarioHaVisto,
} from "@/lib/peliculas";
import { obtenerUsuario, esAdministrador } from "@/lib/sesion";
import { NOMBRE_SITIO } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Convierte un texto en una descripción de una sola línea
 * y limita su longitud al máximo indicado.
 */
function resumir(texto: string, maximo = 155): string {
  const unaLinea = texto.replace(/\s+/g, " ").trim();

  if (unaLinea.length <= maximo) {
    return unaLinea;
  }

  return `${unaLinea.slice(0, maximo - 1).trimEnd()}…`;
}

export async function generateMetadata(
  props: PageProps<"/peliculas/[id]">
): Promise<Metadata> {
  const { id } = await props.params;
  const pelicula = await obtenerPeliculaPorId(id);

  if (!pelicula) {
    return {
      title: "Película no encontrada",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const titulo = pelicula.titulo;
  const descripcion = pelicula.comentario?.trim()
    ? resumir(pelicula.comentario)
    : "Consulta la información de esta película en Videoteca.";
  const ruta = `/peliculas/${pelicula.id}`;

  return {
    title: titulo,
    description: descripcion,
    alternates: {
      canonical: ruta,
    },
    openGraph: {
      type: "video.movie",
      title: titulo,
      description: descripcion,
      url: ruta,
      siteName: NOMBRE_SITIO,
      locale: "es_ES",
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      description: descripcion,
    },
  };
}

export default async function PaginaPelicula(
  props: PageProps<"/peliculas/[id]">
) {
  const { id } = await props.params;
  const pelicula = await obtenerPeliculaPorId(id);

  if (!pelicula) {
    notFound();
  }

  const comentarios = await obtenerComentariosDePelicula(id);
  const usuario = await obtenerUsuario();
  const administrador = await esAdministrador();

  const vista = usuario
    ? await usuarioHaVisto(usuario.id, id)
    : false;

  const fechaRegistro = pelicula.guardadaEn.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <DatosEstructurados
        datos={datosDeLaPelicula(pelicula, comentarios)}
      />
      <DatosEstructurados datos={datosDeLaMiga(pelicula)} />

      <div className="mx-auto max-w-3xl">
        <EnlaceVolver href="/">Volver</EnlaceVolver>

        <article className="mt-6 rounded-xl border border-borde bg-superficie p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                vista
                  ? "bg-exito/10 text-exito"
                  : "bg-advertencia/10 text-advertencia"
              }`}
            >
              {vista ? "Vista" : "Pendiente"}
            </span>

            <p className="text-sm text-texto-secundario">
              Añadida el {fechaRegistro}
            </p>
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-texto sm:text-4xl">
            {pelicula.titulo}
          </h1>

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold text-texto">
              Comentario
            </h2>

            <div className="rounded-lg bg-superficie-secundaria p-4">
              {pelicula.comentario ? (
                <p className="whitespace-pre-wrap text-texto-secundario">
                  {pelicula.comentario}
                </p>
              ) : (
                <p className="text-texto-terciario">
                  Esta película no tiene comentario
                </p>
              )}
            </div>
          </section>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-borde pt-6">
            {usuario && (
              <BotonVista id={pelicula.id} vista={vista} />
            )}

            <BotonBorrar id={pelicula.id} />
          </div>
        </article>

        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-bold tracking-tight text-texto">
            Comentarios
          </h2>

          {usuario ? (
            <div className="mb-8 rounded-xl border border-borde bg-superficie p-5">
              <FormularioComentario peliculaId={id} />
            </div>
          ) : (
            <div className="mb-8 rounded-xl border border-borde bg-superficie p-5">
              <Link
                href="/login"
                className="font-medium text-primario transition hover:opacity-80"
              >
                Inicia sesión para comentar
              </Link>
            </div>
          )}

          <ListaComentarios
            comentarios={comentarios}
            usuarioId={usuario?.id ?? null}
            esAdministrador={administrador}
          />
        </section>
      </div>
    </main>
  );
}
