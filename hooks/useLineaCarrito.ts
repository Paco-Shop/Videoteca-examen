'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { cambiarCantidad, quitarDelCarrito } from '@/actions/acciones-carrito'

// Aquí NO hay un estado local con la cantidad (ni un contador optimista). La
// cantidad que se pinta llega siempre del servidor, ya revalidada tras la
// acción. Un contador optimista cambiaría el número al instante, pero habría
// dos verdades (la de la pantalla y la de la base de datos) y código para
// reconciliarlas cuando el servidor dijera que no por falta de stock. Así es
// algo más lento, pero imposible de desincronizar.
export function useLineaCarrito(lineaId: string, cantidad: number) {
  // Solo para desactivar los botones mientras la acción trabaja y evitar
  // dobles pulsaciones; no guarda ninguna cantidad.
  const [ocupado, setOcupado] = useState<boolean>(false)

  // Al subir o bajar NO sale toast de éxito: el propio número cambiando ya es
  // la confirmación, y un aviso por cada pulsación de + sería ruido. Solo se
  // avisa si algo falla (por ejemplo, si no queda stock).
  async function cambiar(nuevaCantidad: number) {
    if (ocupado) return

    setOcupado(true)

    try {
      const resultado = await cambiarCantidad(lineaId, nuevaCantidad)
      if (!resultado.exito) {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('Ha ocurrido un error al cambiar la cantidad.')
    } finally {
      setOcupado(false)
    }
  }

  function subir() {
    return cambiar(cantidad + 1)
  }

  // Bajar desde 1 deja la cantidad en 0, y la acción lo trata como quitar.
  function bajar() {
    return cambiar(cantidad - 1)
  }

  // Quitar la línea entera sí lleva toast: la fila desaparece y conviene
  // confirmar qué ha pasado.
  async function quitar() {
    if (ocupado) return

    setOcupado(true)

    try {
      const resultado = await quitarDelCarrito(lineaId)
      if (resultado.exito) {
        toast.success(resultado.mensaje)
      } else {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('Ha ocurrido un error al quitar el producto.')
    } finally {
      setOcupado(false)
    }
  }

  return {
    ocupado,
    subir,
    bajar,
    quitar,
  }
}
