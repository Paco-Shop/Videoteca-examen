
'use client'

import { MessageSquarePlus } from 'lucide-react'
import Boton from '../ui/Boton'


import {
  MAX_TEXTO,
  useFormularioComentario,
} from '@/hooks/useFormularioComentario'


interface FormularioComentarioProps {
  peliculaId: string
}

export function FormularioComentario({
  peliculaId,
}: FormularioComentarioProps) {
  const {
    enviando,
    caracteres,
    formularioRef,
    contarCaracteres,
    manejarEnvio,
  } = useFormularioComentario(peliculaId)

  return (
    <form
      ref={formularioRef}
      onSubmit={manejarEnvio}
      className="flex flex-col gap-3"
    >
      <input
        type="hidden"
        name="peliculaId"
        value={peliculaId}
      />

      <textarea
        name="texto"
        rows={3}
        maxLength={MAX_TEXTO}
        placeholder="Escribe tu comentario"
        onChange={contarCaracteres}
        className="w-full resize-y rounded-xl border border-borde-secundario bg-superficie px-4 py-3 text-texto outline-none transition placeholder:text-texto-secundario focus:ring-2 focus:ring-primario"
      />

      <div
        className={`text-right text-xs ${
          caracteres >= MAX_TEXTO
            ? 'text-error'
            : 'text-texto-secundario'
        }`}
      >
        {caracteres}/{MAX_TEXTO}
      </div>

      <Boton
        type="submit"
        icono={
          MessageSquarePlus
           
        }
        cargando={enviando}
      >
        Comentar
      </Boton>
    </form>
  )
}
