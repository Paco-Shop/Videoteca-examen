
'use client'

import { useRef, useState } from 'react'
import type {
  ChangeEvent,
  FormEvent,
} from 'react'
import { toast } from 'sonner'
import { crearComentario } from '@/actions/acciones-comentarios'

export const MAX_TEXTO = 300

export function useFormularioComentario(peliculaId: string) {
  const [enviando, setEnviando] = useState(false)
  const [caracteres, setCaracteres] = useState(0)
  const formularioRef = useRef<HTMLFormElement>(null)

  function contarCaracteres(
    evento: ChangeEvent<HTMLTextAreaElement>
  ) {
    setCaracteres(evento.currentTarget.value.length)
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()

    const datosFormulario = new FormData(evento.currentTarget)

    setEnviando(true)

    try {
      const resultado = await crearComentario(datosFormulario)

      if (resultado.exito) {
        toast.success(resultado.mensaje)
        formularioRef.current?.reset()
        setCaracteres(0)
      } else {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('No se ha podido añadir el comentario.')
    } finally {
      setEnviando(false)
    }
  }

  return {
    enviando,
    caracteres,
    formularioRef,
    contarCaracteres,
    manejarEnvio,
  }
}
