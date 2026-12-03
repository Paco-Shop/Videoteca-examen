
import { obtenerPeliculas } from "@/lib/peliculas";
import {
  URL_SITIO,
  NOMBRE_SITIO,
  DESCRIPCION_SITIO,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Normaliza el texto a una sola línea y lo recorta
 * al máximo de caracteres indicado.
 */
function resumir(texto: string, maximo = 160): string {
  const unaLinea = texto.replace(/\s+/g, " ").trim();

  if (unaLinea.length <= maximo) {
    return unaLinea;
  }

  return `${unaLinea.slice(0, maximo - 1).trimEnd()}…`;
}

export async function GET() {
  const peliculas = await obtenerPeliculas();

  const catalogo = peliculas.map((pelicula) => {
    const url = `${URL_SITIO}/peliculas/${pelicula.id}`;

    if (!pelicula.comentario?.trim()) {
      return `- [${pelicula.titulo}](${url})`;
    }

    return `- [${pelicula.titulo}](${url}): ${resumir(pelicula.comentario)}`;
  });

  const contenido = [
    `# ${NOMBRE_SITIO}`,
    "",
    `> ${DESCRIPCION_SITIO}`,
    "",
    "Catálogo de películas y series. Cada ficha incluye información de la obra y, cuando está disponible, un comentario descriptivo. Los usuarios registrados pueden añadir comentarios y marcar las películas que han visto.",
    "",
    `## Catálogo (${peliculas.length})`,
    ...catalogo,
    "",
    "## Más información",
    `- [Mapa del sitio](${URL_SITIO}/sitemap.xml): listado de las páginas públicas del catálogo.`,
    "",
  ].join("\n");

  return new Response(contenido, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
