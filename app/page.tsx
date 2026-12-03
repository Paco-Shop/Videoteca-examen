import Link from 'next/link'
import FormularioPelicula from '@/components/inicio/FormularioPelicula'
import ListaPeliculas from '@/components/ListaPeliculas'
import { DatosEstructurados } from '@/components/seo/DatosEstructurados'
import { datosDelCatalogo } from '@/lib/datos-estructurados'
import {
  obtenerPeliculas,
  obtenerIdsVistasDeUsuario,
} from '@/lib/peliculas'
import { obtenerUsuario } from '@/lib/sesion'

export const dynamic = 'force-dynamic'

export default async function PaginaPrincipal() {
  const peliculas = await obtenerPeliculas()
  const usuario = await obtenerUsuario()

  const idsVistas = usuario
    ? await obtenerIdsVistasDeUsuario(usuario.id)
    : []

  return (
    <main className="flex flex-col gap-8">
      <DatosEstructurados datos={datosDelCatalogo(peliculas)} />

      <section className="flex flex-col gap-4">
        <FormularioPelicula />

        {usuario === null && (
          <p className="text-sm text-texto-terciario">
            <Link
              href="/login"
              className="text-primario underline-offset-4 transition-colors hover:underline"
            >
              Inicia sesión para llevar la cuenta de las que has visto
            </Link>
          </p>
        )}
      </section>

      <ListaPeliculas
        peliculas={peliculas}
        idsVistas={idsVistas}
        haySesion={usuario !== null}
        tituloVacio="No hay nada aquí todavía"
        subtituloVacio="Añade una película o serie para empezar."
      />
    </main>
  )
}