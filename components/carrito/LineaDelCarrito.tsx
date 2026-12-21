'use client'

import { Minus, Plus, Trash2 } from 'lucide-react'
import Boton from '@/components/ui/Boton'
import ImagenProducto from '@/components/ui/ImagenProducto'
import { useLineaCarrito } from '@/hooks/useLineaCarrito'
import { formatearPrecio } from '@/lib/dinero'

type LineaDelCarritoProps = {
  lineaId: string
  nombre: string
  imagenUrl: string | null
  precioCentimos: number
  cantidad: number
  stock: number
  sinStock: boolean
}

const CLASES_PASO =
  'flex size-8 items-center justify-center rounded-lg border border-borde text-texto transition-colors hover:bg-superficie-secundaria disabled:pointer-events-none disabled:opacity-40'

export default function LineaDelCarrito({
  lineaId,
  nombre,
  imagenUrl,
  precioCentimos,
  cantidad,
  stock,
  sinStock,
}: LineaDelCarritoProps) {
  const { ocupado, subir, bajar, quitar } = useLineaCarrito(lineaId, cantidad)

  return (
    <li className="flex flex-col gap-4 rounded-xl border border-borde bg-superficie p-4 sm:flex-row sm:items-center">
      <ImagenProducto
        url={imagenUrl}
        nombre={nombre}
        sizes="(min-width: 640px) 128px, 100vw"
        className="sm:w-32 sm:shrink-0"
      />

      <div className="flex flex-1 flex-col gap-1">
        <h2 className="font-semibold text-texto">{nombre}</h2>
        {/* tabular-nums: todas las cifras ocupan el mismo ancho, así los
            importes no "bailan" ni se mueven de sitio al cambiar un 1 por un 8. */}
        <p className="text-sm tabular-nums text-texto-secundario">
          {formatearPrecio(precioCentimos)} / unidad
        </p>

        {sinStock && (
          <p className="text-sm text-peligro">
            Solo quedan {stock} unidades. Baja la cantidad para poder comprar.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={bajar}
            disabled={ocupado}
            aria-label={`Una unidad menos de ${nombre}`}
            className={CLASES_PASO}
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>

          <span className="min-w-6 text-center text-sm font-medium tabular-nums text-texto">
            {cantidad}
          </span>

          {/* Desactivarlo al llegar al stock es comodidad; la acción vuelve a
              comprobarlo en el servidor. */}
          <button
            type="button"
            onClick={subir}
            disabled={ocupado || cantidad >= stock}
            aria-label={`Una unidad más de ${nombre}`}
            className={CLASES_PASO}
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="min-w-20 text-right font-semibold tabular-nums text-texto">
          {formatearPrecio(precioCentimos * cantidad)}
        </p>

        <Boton
          variante="fantasma"
          icono={Trash2}
          onClick={quitar}
          disabled={ocupado}
          aria-label={`Quitar ${nombre} del carrito`}
        />
      </div>
    </li>
  )
}
