import type { Producto } from '@prisma/client'
import EstadoVacio from '@/components/ui/EstadoVacio'
import TarjetaProducto from '@/components/tienda/TarjetaProducto'

type ListaProductosProps = {
  productos: Producto[]
  esAdmin: boolean
  haySesion: boolean
  tituloVacio: string
  subtituloVacio: string
}

export default function ListaProductos({
  productos,
  esAdmin,
  haySesion,
  tituloVacio,
  subtituloVacio,
}: ListaProductosProps) {
  if (productos.length === 0) {
    return <EstadoVacio titulo={tituloVacio} subtitulo={subtituloVacio} />
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {productos.map((producto) => (
        <TarjetaProducto
          key={producto.id}
          producto={producto}
          esAdmin={esAdmin}
          haySesion={haySesion}
        />
      ))}
    </div>
  )
}
