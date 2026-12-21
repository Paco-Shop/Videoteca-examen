import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import FormularioProducto from '@/components/tienda/FormularioProducto'
import { EnlaceVolver } from '@/components/nav/EnlaceVolver'
import { obtenerProductoPorId } from '@/lib/productos'
import { exigirAdministrador } from '@/lib/sesion'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Editar producto',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function PaginaEditarProducto(
  props: PageProps<'/tienda/[id]/editar'>,
) {
  // PRIMERA línea, antes incluso de leer los params: quien no es admin no
  // debe llegar ni a saber si ese producto existe.
  await exigirAdministrador()

  // params es una PROMESA en esta versión de Next.
  const { id } = await props.params
  const producto = await obtenerProductoPorId(id)

  // notFound y no un redirect a /tienda: un id que no existe es un 404 de
  // verdad. Redirigir escondería el error y el admin no sabría por qué ha
  // vuelto a la tienda.
  if (!producto) {
    notFound()
  }

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <EnlaceVolver href="/tienda">Volver a la tienda</EnlaceVolver>

        {/* Solo los campos que usa el formulario, no el producto entero: lo
            que se pasa a un componente de cliente viaja al navegador, y así
            no se manda nada que no haga falta. Además, si mañana el modelo
            crece con un campo interno, no se filtrará al navegador sin querer. */}
        <FormularioProducto
          producto={{
            id: producto.id,
            nombre: producto.nombre,
            precioCentimos: producto.precioCentimos,
            stock: producto.stock,
            imagenUrl: producto.imagenUrl,
            activo: producto.activo,
          }}
        />
      </div>
    </main>
  )
}
