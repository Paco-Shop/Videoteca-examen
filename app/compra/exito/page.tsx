import Link from 'next/link'
import type { Metadata } from 'next'
import { formatearPrecio } from '@/lib/dinero'
import { obtenerPedidoPorSesion } from '@/lib/pedidos'
import { exigirUsuario } from '@/lib/sesion'

// Esta página SOLO CONSULTA (regla 60). Quien crea el pedido es el webhook,
// porque el usuario puede no volver nunca aquí y el pago es igual de válido.

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Compra realizada',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function PaginaCompraExito(
  props: PageProps<'/compra/exito'>,
) {
  const usuario = await exigirUsuario()

  // searchParams es una PROMESA en esta versión de Next.
  const parametros = await props.searchParams
  const sesion = typeof parametros.sesion === 'string' ? parametros.sesion : ''

  const pedido = sesion
    ? await obtenerPedidoPorSesion(sesion, usuario.id)
    : null

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
          ¡Gracias por tu compra!
        </h1>

        {pedido ? (
          <section className="flex flex-col gap-4 rounded-xl border border-borde-secundario bg-superficie p-5">
            <ul className="flex flex-col gap-2 text-sm">
              {pedido.lineas.map((linea) => (
                <li key={linea.id} className="flex justify-between gap-4">
                  <span>
                    {linea.cantidad} × {linea.nombre}
                  </span>
                  <span className="tabular-nums">
                    {formatearPrecio(linea.cantidad * linea.precioCentimos)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-baseline justify-between border-t border-borde-secundario pt-3">
              <span className="font-semibold">Total pagado</span>
              <span className="text-xl font-bold tabular-nums">
                {formatearPrecio(pedido.totalCentimos)}
              </span>
            </div>
          </section>
        ) : (
          // Esto NO es un error. El webhook (Stripe → servidor) y esta página
          // (navegador → servidor) corren a la vez, y a veces gana el usuario.
          // El dinero está cobrado y el pedido llegará en unos segundos.
          <p className="text-texto-secundario">
            Estamos registrando tu pedido. Tarda unos segundos: lo verás enseguida
            en tus pedidos.
          </p>
        )}

        <Link
          href="/pedidos"
          className="text-sm text-primario underline-offset-4 hover:underline"
        >
          Ver mis pedidos
        </Link>
      </div>
    </main>
  )
}
