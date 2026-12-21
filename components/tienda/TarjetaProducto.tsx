import Link from 'next/link'
import type { Producto } from '@prisma/client'
import ImagenProducto from '@/components/ui/ImagenProducto'
import BotonAnadirCarrito from '@/components/tienda/BotonAnadirCarrito'
import BotonesAdminProducto from '@/components/tienda/BotonesAdminProducto'
import { formatearPrecio } from '@/lib/dinero'

type TarjetaProductoProps = {
  producto: Producto
  esAdmin: boolean
  haySesion: boolean
}

// El umbral de 5 es una decisión de presentación (cuándo avisar de que
// quedan pocas), no una regla de negocio: no cambia lo que se puede comprar.
const POCAS_UNIDADES = 5

function textoStock(stock: number): { texto: string; clase: string } {
  if (stock <= 0) {
    return { texto: 'Agotado', clase: 'text-peligro' }
  }
  if (stock <= POCAS_UNIDADES) {
    return {
      texto: stock === 1 ? 'Última unidad' : `Últimas ${stock} unidades`,
      clase: 'text-advertencia',
    }
  }
  return { texto: `${stock} disponibles`, clase: 'text-texto-terciario' }
}

export default function TarjetaProducto({
  producto,
  esAdmin,
  haySesion,
}: TarjetaProductoProps) {
  const stock = textoStock(producto.stock)

  return (
    <article
      className={`flex flex-col gap-4 rounded-xl border border-borde-secundario bg-superficie p-5 shadow-sm ${
        producto.activo ? '' : 'opacity-70'
      }`}
    >
      <ImagenProducto
        url={producto.imagenUrl}
        nombre={producto.nombre}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          {/* Un h2 y no un enlace: los productos no tienen página propia. */}
          <h2 className="text-lg font-semibold text-texto">{producto.nombre}</h2>

          {!producto.activo && (
            <span className="shrink-0 rounded-full border border-borde px-2 py-1 text-xs text-texto-secundario">
              Retirado
            </span>
          )}
        </div>

        <p className="text-xl font-bold tabular-nums text-primario">
          {formatearPrecio(producto.precioCentimos)}
        </p>

        <p className={`text-sm ${stock.clase}`}>{stock.texto}</p>
      </div>

      <div className="mt-auto flex flex-col gap-3 border-t border-borde pt-3">
        {haySesion && producto.activo && (
          <BotonAnadirCarrito productoId={producto.id} stock={producto.stock} />
        )}

        {!haySesion && (
          <Link
            href="/login"
            className="text-sm text-primario underline-offset-4 transition-colors hover:underline"
          >
            Inicia sesión para comprar
          </Link>
        )}

        {esAdmin && (
          <BotonesAdminProducto id={producto.id} activo={producto.activo} />
        )}
      </div>
    </article>
  )
}
