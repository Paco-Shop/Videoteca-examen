import Image from 'next/image'
import { Package } from 'lucide-react'

type ImagenProductoProps = {
  url: string | null
  nombre: string
  sizes: string
  className?: string
}

export default function ImagenProducto({
  url,
  nombre,
  sizes,
  className,
}: ImagenProductoProps) {
  return (
    // `relative` es obligatorio: una Image con `fill` se posiciona en absoluto
    // y ocupa su padre posicionado más cercano. Sin él, la foto se saldría de
    // la tarjeta. aspect-video reserva el hueco aunque no haya foto, para que
    // todas las tarjetas midan lo mismo.
    <div
      className={`relative aspect-video w-full overflow-hidden rounded-xl bg-superficie-secundaria ${className ?? ''}`}
    >
      {url !== null ? (
        <Image
          src={url}
          alt={`Foto de ${nombre}`}
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        // El espacio vacío muestra un icono para mantener una presentación visual coherente cuando no hay foto.
        <div className="flex h-full w-full items-center justify-center">
          <Package className="size-10 text-texto-terciario" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}
