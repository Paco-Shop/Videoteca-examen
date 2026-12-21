import type { Metadata } from 'next'
import EstadoVacio from '@/components/ui/EstadoVacio'
import { formatearPrecio } from '@/lib/dinero'
import {
  obtenerPedidosDeUsuario,
  obtenerTodosLosPedidos,
  tieneUsuario,
} from '@/lib/pedidos'
import { esAdministrador, exigirUsuario } from '@/lib/sesion'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Pedidos',
  robots: {
    index: false,
    follow: false,
  },
}

// Fecha y hora a la española, en la hora de la tienda y no en la del servidor.
const FORMATO_FECHA = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
})

export default async function PaginaPedidos() {
  const usuario = await exigirUsuario()
  const admin = await esAdministrador()

  // Las dos funciones filtran EN LA BASE DE DATOS: al usuario no se le trae
  // todo para esconderle la mitad en el navegador.
  const pedidos = admin
    ? await obtenerTodosLosPedidos()
    : await obtenerPedidosDeUsuario(usuario.id)

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
          {admin ? 'Todos los pedidos' : 'Mis pedidos'}
        </h1>

        {pedidos.length === 0 ? (
          <EstadoVacio
            titulo="No hay pedidos"
            subtitulo={
              admin
                ? 'Cuando alguien compre en la tienda, sus pedidos aparecerán aquí.'
                : 'Cuando pagues tu carrito, tus compras aparecerán aquí.'
            }
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {pedidos.map((pedido) => (
              <li
                key={pedido.id}
                className="flex flex-col gap-3 rounded-xl border border-borde-secundario bg-superficie p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm text-texto-secundario">
                    {FORMATO_FECHA.format(pedido.creadoEn)}
                  </span>
                  <span className="text-lg font-bold tabular-nums">
                    {formatearPrecio(pedido.totalCentimos)}
                  </span>
                </div>

                {tieneUsuario(pedido) && (
                  <p className="text-sm text-texto-secundario">
                    {pedido.usuario.name} · {pedido.usuario.email}
                  </p>
                )}

                {/* Nombre y precio salen de la LÍNEA, que los copió al pagar,
                    nunca del producto (regla 61). */}
                <ul className="flex flex-col gap-1 text-sm">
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
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
