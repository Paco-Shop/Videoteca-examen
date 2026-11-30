
'use client'

import { Trash2 } from 'lucide-react'

import  EstadoVacio  from '@/components/ui/EstadoVacio'
import type { ComentarioConAutor } from '@/lib/comentarios'
import { useBorrarComentario } from '@/hooks/useBorrarComentario'
import Boton from '../ui/Boton'

interface ListaComentariosProps {
  comentarios: ComentarioConAutor[]
  usuarioId: string | null
  esAdministrador: boolean
}

const formateadorFecha = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
})

interface BotonBorrarComentarioProps {
  comentarioId: string
}

function BotonBorrarComentario({
  comentarioId,
}: BotonBorrarComentarioProps) {
  const { confirmando, borrando, manejarClic } =
    useBorrarComentario(comentarioId)

  return (
    <Boton
      onClick={manejarClic}
      variante="peligro"
      icono={Trash2}
      cargando={borrando}
    >
      {confirmando ? '¿Seguro?' : 'Borrar'}
    </Boton>
  )
}

export function ListaComentarios({
  comentarios,
  usuarioId,
  esAdministrador,
}: ListaComentariosProps) {
  if (comentarios.length === 0) {
    return (
      <EstadoVacio
        titulo="Todavía no hay comentarios"
        subtitulo="Sé el primero en opinar."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {comentarios.map((comentario) => {
        const fecha = new Date(comentario.creadoEn)
        const fechaISO = fecha.toISOString()
        const puedeBorrar =
          comentario.usuarioId === usuarioId || esAdministrador

        return (
          <article
            key={comentario.id}
            className="rounded-xl border border-borde bg-superficie p-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="font-medium text-texto">
                  {comentario.usuario.name}
                </span>

                <time
                  dateTime={fechaISO}
                  className="text-xs text-texto-secundario"
                >
                  {formateadorFecha.format(fecha)}
                </time>
              </div>

              {puedeBorrar && (
                <BotonBorrarComentario comentarioId={comentario.id} />
              )}
            </div>

            <p className="whitespace-pre-wrap break-words text-sm text-texto">
              {comentario.texto}
            </p>
          </article>
        )
      })}
    </div>
  )
}
