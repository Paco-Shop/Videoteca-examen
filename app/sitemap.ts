import type { MetadataRoute } from "next";
import { obtenerPeliculas } from "@/lib/peliculas";
import { URL_SITIO } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const peliculas = await obtenerPeliculas();

  const fechaMasReciente = peliculas[0]?.guardadaEn;

  return [
    {
      url: URL_SITIO,
      lastModified: fechaMasReciente,
      changeFrequency: "daily",
      priority: 1,
    },
    ...peliculas.map((pelicula) => ({
      url: `${URL_SITIO}/peliculas/${pelicula.id}`,
      lastModified: pelicula.guardadaEn,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}