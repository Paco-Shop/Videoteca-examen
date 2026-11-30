
'use client'

import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { borrarComentario } from '@/actions/acciones-comentarios'

export function useBorrarComentario(id: string) {
  const [confirmando, setConfirmando] = useState(false)
  const [borrando, setBorrando] = useState(false)

  useEffect(() => {
    if (!confirmando) {
      return
    }

    const temporizador = setTimeout(() => {
      setConfirmando(false)
    }, 3000)

    return () => {
      clearTimeout(temporizador)
    }
  }, [confirmando])

  async function manejarClic() {
    if (borrando) {
      return
    }

    if (!confirmando) {
      setConfirmando(true)
      return
    }

    setBorrando(true)

    try {
      const resultado = await borrarComentario(id)

      if (resultado.exito) {
        toast.success(resultado.mensaje)
      } else {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('No se ha podido borrar el comentario.')
    } finally {
      setBorrando(false)
      setConfirmando(false)
    }
  }

  return {
    confirmando,
    borrando,
    manejarClic,
  }
}
