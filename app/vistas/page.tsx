import type { Metadata } from 'next'
import ListaPeliculas from '@/components/ListaPeliculas'
import { obtenerPeliculasVistasDeUsuario } from '@/lib/peliculas'
import { exigirUsuario } from '@/lib/sesion'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Películas vistas',
  robots: {
  index: false,
  follow: false,
},
};

export default async function PaginaVistas() {
  const usuario = await exigirUsuario()

  const peliculas = await obtenerPeliculasVistasDeUsuario(usuario.id)
  const total = peliculas.length

  const textoCantidad =
    total === 1 ? '1 película vista' : `${total} películas vistas`

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 text-texto">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-texto sm:text-4xl">
            Películas vistas
          </h1>

          <p className="mt-2 text-sm text-texto-secundario">
            {textoCantidad}
          </p>
        </header>

        <section>
          <ListaPeliculas
            peliculas={peliculas}
            haySesion={true}
            idsVistas={peliculas.map((pelicula) => pelicula.id)}
            tituloVacio="Todavía no has visto ninguna película"
            subtituloVacio="Marca una película como vista para que aparezca aquí."
          />
        </section>
      </div>
    </main>
  )
}