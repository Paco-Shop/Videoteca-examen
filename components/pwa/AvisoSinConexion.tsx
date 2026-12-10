
'use client'

import { useOffline } from 'next/offline'
import { WifiOff } from 'lucide-react'

/**
 * Avisa cuando el usuario está consultando el catálogo sin conexión.
 *
 * useOffline es más fiable que navigator.onLine porque detecta también
 * fallos reales de petición, como portales cautivos, errores DNS o
 * servidores caídos, y no solamente si la tarjeta de red está levantada.
 */
export default function AvisoSinConexion() {
  const sinConexion = useOffline()

  if (!sinConexion) {
    return null
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-advertencia px-4 py-3 text-center text-sm font-semibold text-texto-invertido"
    >
      <WifiOff
        className="h-4 w-4 shrink-0"
        aria-hidden="true"
      />

      <span>
        Sin conexión. Estás viendo el catálogo guardado y puede que no esté actualizado.
      </span>
    </div>
  )
}
