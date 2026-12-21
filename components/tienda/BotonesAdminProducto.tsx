'use client'

import Link from 'next/link'
import { Archive, Pencil } from 'lucide-react'
import Boton from '@/components/ui/Boton'
import { useRetirarProducto } from '@/hooks/useRetirarProducto'

type BotonesAdminProductoProps = {
  id: string
  activo: boolean
}

// Solo se pintan para el admin, pero eso es cortesía visual: lo que protege
// es el exigirAdministrador() de la página de editar y de retirarProducto.
export default function BotonesAdminProducto({
  id,
  activo,
}: BotonesAdminProductoProps) {
  const { armado, retirando, manejarClic } = useRetirarProducto(id)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/tienda/${id}/editar`}
        className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-texto transition-colors hover:bg-superficie-secundaria"
      >
        <Pencil className="size-4" aria-hidden="true" />
        Editar
      </Link>

      {/* Un producto ya retirado no se puede retirar otra vez: se vuelve a
          poner a la venta desde editar. */}
      {activo && (
        <Boton
          variante="fantasma"
          icono={Archive}
          cargando={retirando}
          onClick={manejarClic}
          // Con ! porque la variante fantasma ya trae text-texto, y entre dos
          // colores de texto Tailwind no garantiza cuál gana.
          className={armado ? 'text-peligro!' : ''}
        >
          {armado ? '¿Seguro?' : 'Retirar'}
        </Boton>
      )}
    </div>
  )
}
