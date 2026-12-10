
import type { Metadata } from 'next'
import Link from 'next/link'
import { CloudOff } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sin conexión',
  description: 'Información sobre la disponibilidad del catálogo sin conexión.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function PaginaSinConexion() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-fondo px-6 py-12">
      <section className="flex w-full max-w-md flex-col items-center text-center">
        <CloudOff
          className="mb-6 h-16 w-16 text-texto-terciario"
          strokeWidth={1.5}
          aria-hidden="true"
        />

        <h1 className="mb-4 text-3xl font-bold text-texto">
          Sin conexión
        </h1>

        <p className="mb-3 text-base leading-relaxed text-texto-secundario">
          Esta página no estaba guardada en tu dispositivo. Necesitas
          conexión a internet para visitarla por primera vez.
        </p>

        <p className="mb-8 text-sm leading-relaxed text-texto-terciario">
          Las páginas que ya has visitado y están guardadas en el dispositivo
          siguen disponibles aunque no tengas conexión.
        </p>

        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-primario px-6 py-3 font-semibold text-texto-invertido transition-colors hover:bg-primario/90"
        >
          Volver al catálogo
        </Link>
      </section>
    </main>
  )
}
