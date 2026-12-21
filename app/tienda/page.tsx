import Link from 'next/link'
import type { Metadata } from 'next'
import FormularioProducto from '@/components/tienda/FormularioProducto'
import ListaProductos from '@/components/tienda/ListaProductos'
import { obtenerProductos, obtenerProductosParaAdmin } from '@/lib/productos'
import { esAdministrador, obtenerUsuario } from '@/lib/sesion'

// El stock cambia con cada compra: una versión cacheada enseñaría unidades
// que ya no existen. Además la página lee la sesión para saber si eres admin.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Tienda',
  description:
    'Camisetas, pósteres y otros productos de la Videoteca, con el stock al día.',
}

// La tienda es PÚBLICA: aquí no se exige ni sesión ni rol. Se ve sin
// identificarse; para comprar hace falta entrar.
export default async function PaginaTienda() {
  const usuario = await obtenerUsuario()
  const esAdmin = await esAdministrador()

  // El admin ve también los retirados, para poder volver a ponerlos a la
  // venta desde editar. Los demás, solo lo que se vende.
  const productos = esAdmin
    ? await obtenerProductosParaAdmin()
    : await obtenerProductos()

  const total = productos.length
  const textoCantidad = total === 1 ? '1 producto' : `${total} productos`

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
            Tienda
          </h1>
          <p className="mt-2 text-sm text-texto-secundario">{textoCantidad}</p>
        </header>

        {usuario === null && (
          <p className="text-sm text-texto-terciario">
            <Link
              href="/login"
              className="text-primario underline-offset-4 transition-colors hover:underline"
            >
              Inicia sesión para añadir productos a tu carrito
            </Link>
          </p>
        )}

        {/* Esconder el formulario a quien no es admin es cortesía visual: la
            protección de verdad es la comprobación del rol dentro de la propia
            acción crearProducto, en el servidor. */}
        {esAdmin && <FormularioProducto />}

        <ListaProductos
          productos={productos}
          esAdmin={esAdmin}
          haySesion={usuario !== null}
          tituloVacio="La tienda está vacía"
          subtituloVacio={
            esAdmin
              ? 'Añade el primer producto con el formulario de arriba.'
              : 'Todavía no hay productos a la venta. Vuelve pronto.'
          }
        />
      </div>
    </main>
  )
}
