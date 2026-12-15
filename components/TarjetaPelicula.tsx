import Link from "next/link";
import type { Pelicula } from "@prisma/client";
import BotonVista from "@/components/BotonVista";
import BotonBorrar from "@/components/BotonBorrar";
import ImagenPelicula from "@/components/ui/ImagenPelicula";

type TarjetaPeliculaProps = {
  pelicula: Pelicula;
  vista: boolean;
  haySesion: boolean;
};

export default function TarjetaPelicula({
  pelicula,
  vista,
  haySesion,
}: TarjetaPeliculaProps) {
  const fecha = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(pelicula.guardadaEn);

  return (
    <article
      className={`flex flex-col gap-4 rounded-xl border p-5 shadow-sm ${
        vista
          ? "border-borde bg-superficie-secundaria opacity-75"
          : "border-borde-secundario bg-superficie"
      }`}
    >
      <ImagenPelicula
        url={pelicula.imagenUrl}
        titulo={pelicula.titulo}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      />
      <div className="flex flex-col gap-2">
        <Link
          href={`/peliculas/${pelicula.id}`}
          className="text-lg font-semibold text-texto transition-colors hover:text-primario"
        >
          {pelicula.titulo}
        </Link>

        {pelicula.comentario && (
          <p className="line-clamp-2 text-sm leading-relaxed text-texto-secundario">
            {pelicula.comentario}
          </p>
        )}

        <p className="text-xs text-texto-terciario">Guardada el {fecha}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-borde pt-3">
        {haySesion && <BotonVista id={pelicula.id} vista={vista} />}

        <BotonBorrar id={pelicula.id} />
      </div>
    </article>
  );
}
