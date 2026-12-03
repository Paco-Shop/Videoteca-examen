import type {
  BreadcrumbList,
  CollectionPage,
  ItemList,
  ListItem,
  Movie,
  Person,
  Review,
  WithContext,
} from "schema-dts";

import type { Pelicula } from "@prisma/client";
import type { ComentarioConAutor } from "@/lib/comentarios";

import {
  URL_SITIO,
  NOMBRE_SITIO,
  DESCRIPCION_SITIO,
} from "@/lib/seo";

/**
 * Devuelve la URL pública de una película.
 */
function urlDeLaPelicula(id: string): string {
  return `${URL_SITIO}/peliculas/${id}`;
}

/**
 * Genera los datos estructurados de la página principal del catálogo.
 */
export function datosDelCatalogo(
  peliculas: Pelicula[],
): WithContext<CollectionPage> {
  const listaPeliculas: ItemList = {
    "@type": "ItemList",
    numberOfItems: peliculas.length,
    itemListElement: peliculas.map(
      (pelicula, indice): ListItem => ({
        "@type": "ListItem",
        position: indice + 1,
        name: pelicula.titulo,
        url: urlDeLaPelicula(pelicula.id),
      }),
    ),
  };

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: NOMBRE_SITIO,
    description: DESCRIPCION_SITIO,
    url: URL_SITIO,
    inLanguage: "es-ES",
    mainEntity: listaPeliculas,
  };
}

/**
 * Genera los datos estructurados de una película y sus comentarios públicos.
 */
export function datosDeLaPelicula(
  pelicula: Pelicula,
  comentarios: ComentarioConAutor[],
): WithContext<Movie> {
  const opiniones: Review[] = comentarios.map(
    (comentario): Review => ({
      "@type": "Review",
      reviewBody: comentario.texto,
      datePublished: comentario.creadoEn.toISOString(),
      author: {
        "@type": "Person",
        name: comentario.usuario.name,
      } satisfies Person,
    }),
  );

  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: pelicula.titulo,
    url: urlDeLaPelicula(pelicula.id),
    description:
      pelicula.comentario ??
      `Información sobre la película ${pelicula.titulo}.`,
    inLanguage: "es-ES",
    ...(opiniones.length > 0 ? { review: opiniones } : {}),
  };
}

/**
 * Genera las migas de pan de una película.
 */
export function datosDeLaMiga(
  pelicula: Pelicula,
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: NOMBRE_SITIO,
        item: URL_SITIO,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: pelicula.titulo,
        item: urlDeLaPelicula(pelicula.id),
      },
    ],
  };
}