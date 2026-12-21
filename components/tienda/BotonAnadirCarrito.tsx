'use client'

import { Minus, Plus, ShoppingCart } from 'lucide-react'
import Boton from '@/components/ui/Boton'
import { useAnadirCarrito } from '@/hooks/useAnadirCarrito'

type BotonAnadirCarritoProps = {
  productoId: string
  stock: number
}

const CLASES_PASO =
  'flex size-8 items-center justify-center rounded-lg border border-borde text-texto transition-colors hover:bg-superficie-secundaria disabled:pointer-events-none disabled:opacity-40'

export default function BotonAnadirCarrito({
  productoId,
  stock,
}: BotonAnadirCarritoProps) {
  const {
    unidades,
    anadiendo,
    agotado,
    puedeSubir,
    puedeBajar,
    subir,
    bajar,
    manejarClic,
  } = useAnadirCarrito(productoId, stock)

  if (agotado) {
    return <p className="text-sm font-medium text-peligro">Agotado</p>
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Botones − y + en vez de un input numérico: en el móvil no abren el
          teclado, no dejan escribir "-3" ni "2,5", y se pueden topar entre 1 y
          el stock sin tener que validar lo que se ha tecleado. */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={bajar}
          disabled={!puedeBajar || anadiendo}
          aria-label="Una unidad menos"
          className={CLASES_PASO}
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>

        {/* aria-live="polite": quien usa un lector de pantalla no ve el número
            cambiar; así se lo lee en voz alta cada vez que pulsa − o +, sin
            interrumpir lo que estuviera leyendo. */}
        <span
          aria-live="polite"
          className="min-w-6 text-center text-sm font-medium tabular-nums text-texto"
        >
          {unidades}
        </span>

        <button
          type="button"
          onClick={subir}
          disabled={!puedeSubir || anadiendo}
          aria-label="Una unidad más"
          className={CLASES_PASO}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>

      <Boton
        icono={ShoppingCart}
        cargando={anadiendo}
        onClick={manejarClic}
      >
        Añadir al carrito
      </Boton>
    </div>
  )
}
