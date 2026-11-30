
'use client'

import { useState } from 'react'
import { alternarVista } from '@/actions/acciones-peliculas'
import { toast } from 'sonner'

export function useAlternarVista(id: string, vista: boolean) {
  const [cargando, setCargando] = useState(false)

  async function manejarClic() {
    setCargando(true)

    try {
      const resultado = await alternarVista(id)

      if (!resultado.exito) {
        toast.error(resultado.mensaje)
        return
      }

      toast.success(
        vista
          ? 'Película marcada como pendiente.'
          : 'Película marcada como vista.'
      )
    } catch {
      toast.error('No se ha podido cambiar el estado de la película.')
    } finally {
      setCargando(false)
    }
  }

  return {
    cargando,
    manejarClic,
  }
}
