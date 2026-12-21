import Link from 'next/link'
import type { Metadata } from 'next'

// Esta página no consulta nada: no es async y no lleva force-dynamic. Aun así,
// en la tabla de rutas del build sale como DINÁMICA (ƒ), y el motivo no está
// en este archivo sino en app/layout.tsx: pinta la barra de navegación, la
// barra lee la sesión, y leer la sesión obliga a mirar las cookies de cada
// petición. Una página puede ser dinámica por algo que no se ve en su archivo.

export const metadata: Metadata = {
  title: 'Pago cancelado',
  robots: {
    index: false,
    follow: false,
  },
}

export default function CompraCanceladaPage() {
  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
          Pago cancelado
        </h1>

        {/* La segunda frase es la importante: quien cancela un pago lo
            primero que quiere saber es si le han cobrado y si ha perdido lo
            que tenía preparado. */}
        <p className="text-texto-secundario">
          Has salido de la pantalla de pago. No se te ha cobrado nada y tu
          carrito sigue intacto.
        </p>

        <div className="flex gap-6 text-sm">
          <Link href="/carrito" className="text-primario underline-offset-4 hover:underline">
            Volver al carrito
          </Link>
          <Link href="/tienda" className="text-primario underline-offset-4 hover:underline">
            Seguir en la tienda
          </Link>
        </div>
      </div>
    </main>
  )
}
