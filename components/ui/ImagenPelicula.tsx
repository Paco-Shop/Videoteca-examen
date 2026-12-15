import Image from "next/image";
import { Film } from "lucide-react";

interface ImagenPeliculaProps {
  url: string | null;
  titulo: string;
  sizes: string;
  className?: string;
}

export default function ImagenPelicula({
  url,
  titulo,
  sizes,
  className,
}: ImagenPeliculaProps) {
  return (
    <div
      className={`relative aspect-video w-full overflow-hidden rounded-xl bg-superficie-secundaria ${className ?? ""}`}
    >
      {url !== null ? (
        <Image
          src={url}
          alt={`Carátula de ${titulo}`}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        // El espacio vacío muestra un icono para mantener una presentación visual coherente cuando no hay carátula.
        <div className="flex h-full w-full items-center justify-center">
          <Film
            className="size-10 text-texto-terciario"
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}