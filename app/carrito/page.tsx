import Link from 'next/link'
import type { Metadata } from 'next'
import EstadoVacio from '@/components/ui/EstadoVacio'
import LineaDelCarrito from '@/components/carrito/LineaDelCarrito'
import BotonPagar from '@/components/carrito/BotonPagar'
import { hayPasarelaDePago } from '@/lib/stripe'
import { calcularTotal, lineasSinStock, obtenerCarrito } from '@/lib/carrito'
import { formatearPrecio } from '@/lib/dinero'
import { exigirUsuario } from '@/lib/sesion'

// El carrito cambia con cada acción y es de cada usuario: no se puede servir
// una versión guardada.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Carrito',
  // Cada carrito es privado y exige sesión: para Google sería una página que
  // redirige al login, sin nada que indexar.
  robots: {
    index: false,
    follow: false,
  },
}

export default async function PaginaCarrito() {
  // Aquí basta con tener sesión: el carrito es de cualquier usuario, no
  // hace falta ser admin.
  const usuario = await exigirUsuario()

  const lineas = await obtenerCarrito(usuario.id)
  const total = calcularTotal(lineas)
  const problemas = lineasSinStock(lineas)

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
            Tu carrito
          </h1>
        </header>

        {lineas.length === 0 ? (
          <div className="flex flex-col items-center gap-4">
            <EstadoVacio
              titulo="Tu carrito está vacío"
              subtitulo="Añade algo desde la tienda y aparecerá aquí, en este dispositivo y en cualquier otro."
            />
            <Link
              href="/tienda"
              className="text-sm text-primario underline-offset-4 transition-colors hover:underline"
            >
              Ir a la tienda
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex flex-col gap-4">
              {lineas.map((linea) => (
                <LineaDelCarrito
                  key={linea.id}
                  lineaId={linea.id}
                  nombre={linea.producto.nombre}
                  imagenUrl={linea.producto.imagenUrl}
                  precioCentimos={linea.producto.precioCentimos}
                  cantidad={linea.cantidad}
                  stock={linea.producto.stock}
                  sinStock={problemas.some((problema) => problema.id === linea.id)}
                />
              ))}
            </ul>

            <section className="flex flex-col gap-3 rounded-xl border border-borde-secundario bg-superficie p-5">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-lg font-semibold text-texto">Total</span>
                <span className="text-2xl font-bold tabular-nums text-texto">
                  {formatearPrecio(total)}
                </span>
              </div>
              <p className="text-xs text-texto-terciario">IVA incluido.</p>

              {problemas.length > 0 && (
                <p className="text-sm text-peligro">
                  {problemas.length === 1
                    ? 'Hay 1 producto del que pides más unidades de las que quedan.'
                    : `Hay ${problemas.length} productos de los que pides más unidades de las que quedan.`}{' '}
                  Ajusta las cantidades antes de pagar.
                </p>
              )}

              {/* La pasarela se comprueba aquí, en el servidor, y baja como prop. */}
              <BotonPagar
                hayPasarela={hayPasarelaDePago()}
                hayProblemas={problemas.length > 0}
              />
              <p className="text-xs text-texto-terciario">
                El pago se hace en la pasarela segura de Stripe: los datos de tu
                tarjeta no pasan por esta web.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
