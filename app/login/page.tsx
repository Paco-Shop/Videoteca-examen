
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { FormularioLogin } from '@/components/login/FormularioLogin'
import { obtenerUsuario } from '@/lib/sesion'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function PaginaLogin() {
  const usuario = await obtenerUsuario()

  if (usuario) {
    redirect('/')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-fondo px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-borde bg-superficie p-6 shadow-sm sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-texto">
            Iniciar sesión
          </h1>

          <p className="mt-2 text-sm text-texto-secundario">
            Accede a tu cuenta de Videoteca.
          </p>
        </div>

        <FormularioLogin />

        <div className="mt-6 text-center">
          <Link
            href="/registro"
            className="text-sm font-medium text-primario transition hover:text-primario/80"
          >
            No tengo cuenta
          </Link>
        </div>
      </section>
    </main>
  )
}
