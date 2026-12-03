import type { Metadata } from 'next'
import ListaPeliculas from '@/components/ListaPeliculas'
import { obtenerPeliculasNoVistasDeUsuario } from '@/lib/peliculas'
import { exigirUsuario } from '@/lib/sesion'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'No vistas',
  robots: {
  index: false,
  follow: false,
},
};

export default async function PaginaNoVistas() {
  const usuario = await exigirUsuario()

  const peliculas = await obtenerPeliculasNoVistasDeUsuario(usuario.id)
  const total = peliculas.length

  const textoCantidad =
    total === 1
      ? '1 película pendiente'
      : `${total} películas pendientes`

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
            Pendientes de ver
          </h1>

          <p className="mt-2 text-sm text-texto-secundario">
            {textoCantidad}
          </p>
        </header>

        <section>
          <ListaPeliculas
            peliculas={peliculas}
            haySesion={true}
            idsVistas={[]}
            tituloVacio="No te queda ninguna pendiente"
            subtituloVacio="Has visto todas las películas del catálogo."
          />
        </section>
      </div>
    </main>
  )
}