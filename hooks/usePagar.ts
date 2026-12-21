'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { iniciarPago } from '@/actions/acciones-pago'

// ¿Es el "error" con el que redirect() hace su trabajo? redirect no devuelve
// nada: LANZA una excepción especial que Next recoge para cambiar de página, y
// se reconoce por su digest.
function esRedireccion(error: unknown): boolean {
  return (
    error instanceof Error &&
    'digest' in error &&
    typeof error.digest === 'string' &&
    error.digest.startsWith('NEXT_REDIRECT')
  )
}

export function usePagar() {
  const [enviando, setEnviando] = useState<boolean>(false)

  // Si todo va bien, esta función NO termina de forma normal: la acción hace
  // redirect y el navegador se va a Stripe. Por eso setEnviando(false) solo se
  // ejecuta cuando algo ha fallado, y NO hay finally: que el botón siga
  // girando mientras el navegador cambia de página es justo lo que se quiere.
  async function manejarClic() {
    if (enviando) return

    setEnviando(true)

    try {
      const resultado = await iniciarPago()

      if (!resultado.exito) {
        toast.error(resultado.mensaje)
      }
      setEnviando(false)
    } catch (error) {
      // Se RE-LANZA la redirección: si se tragara aquí, saldría un toast de
      // error justo cuando todo ha ido bien, y Next no podría llevar al
      // usuario a la pantalla de pago.
      if (esRedireccion(error)) throw error

      toast.error('No se ha podido iniciar el pago.')
      setEnviando(false)
    }
  }

  return { enviando, manejarClic }
}
