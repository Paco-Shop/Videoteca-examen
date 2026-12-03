
import type { Metadata } from 'next'
import { obtenerUsuario } from '@/lib/sesion'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { FormularioRegistro } from '@/components/registro/FormularioRegistro'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Crear cuenta',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function PaginaRegistro() {
  const usuario = await obtenerUsuario()

  if (usuario) {
    redirect('/')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-fondo px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-borde bg-superficie p-6 shadow-sm sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-texto">
            Crear cuenta
          </h1>

          <p className="mt-2 text-sm text-texto-secundario">
            Regístrate para participar en Videoteca.
          </p>
        </div>

        <FormularioRegistro />

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-primario transition hover:text-primario/80"
          >
            Ya tengo cuenta
          </Link>
        </div>
      </section>
    </main>
  )
}
