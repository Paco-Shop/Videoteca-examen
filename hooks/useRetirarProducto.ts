'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { retirarProducto } from '@/actions/acciones-productos'

// El mismo patrón de dos pulsaciones que useBorrarPelicula. No se usa
// confirm() porque está prohibido (regla 13): bloquea toda la página, no se
// puede dar estilo y en algunos navegadores el usuario puede desactivarlo.
export function useRetirarProducto(id: string) {
  const [armado, setArmado] = useState(false)
  const [retirando, setRetirando] = useState(false)

  const temporizadorRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Si en 3 segundos no llega la segunda pulsación, se desarma solo. La
  // limpieza evita que el temporizador se dispare con el componente ya
  // desmontado (o tras la segunda pulsación).
  useEffect(() => {
    if (!armado) {
      return
    }

    temporizadorRef.current = setTimeout(() => {
      setArmado(false)
      temporizadorRef.current = null
    }, 3000)

    return () => {
      if (temporizadorRef.current !== null) {
        clearTimeout(temporizadorRef.current)
        temporizadorRef.current = null
      }
    }
  }, [armado])

  async function manejarClic() {
    if (retirando) {
      return
    }

    if (!armado) {
      setArmado(true)
      return
    }

    setArmado(false)
    setRetirando(true)

    try {
      const resultado = await retirarProducto(id)

      if (resultado.exito) {
        toast.success(resultado.mensaje)
      } else {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('Ha ocurrido un error inesperado al retirar el producto.')
    } finally {
      setRetirando(false)
    }
  }

  return {
    armado,
    retirando,
    manejarClic,
  }
}
