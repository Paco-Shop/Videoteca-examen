
'use client'

import { useCallback, useEffect, useState } from 'react'
import { useIsClient, useLocalStorage, useMediaQuery } from 'usehooks-ts'
import { isAndroid, isDesktop, isIOS } from 'react-device-detect'

/** Plataformas en las que puede ejecutarse la aplicación. */
export type Plataforma = 'ios' | 'android' | 'escritorio' | 'otro'

/** Evento del navegador que permite mostrar el diálogo de instalación. */
interface EventoInstalacion extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/**
 * Identifica la plataforma del dispositivo.
 * Se ejecuta únicamente después de la hidratación del cliente.
 */
function detectarPlataforma(): Plataforma {
  if (isIOS) return 'ios'
  if (isAndroid) return 'android'
  if (isDesktop) return 'escritorio'
  return 'otro'
}

/**
 * Gestiona la instalación de la PWA y recuerda si el usuario descartó el aviso.
 */
export function useInstalacion() {
  const enCliente = useIsClient()

  const [descartada, setDescartada] = useLocalStorage(
    'videoteca:instalacion-descartada',
    false,
  )

  const enStandalone = useMediaQuery('(display-mode: standalone)')

  const [evento, setEvento] = useState<EventoInstalacion | null>(null)
  const [instalada, setInstalada] = useState(false)

  // Evita detectar la plataforma durante el renderizado del servidor.
  // react-device-detect utiliza información del navegador que no existe en el servidor.
  const plataforma = enCliente ? detectarPlataforma() : null

  useEffect(() => {
    // iOS no admite beforeinstallprompt; la instalación se realiza desde el menú Compartir de Safari.
    const manejarAntesDeInstalar = (eventoNativo: Event) => {
      eventoNativo.preventDefault()
      setEvento(eventoNativo as EventoInstalacion)
    }

    const manejarInstalada = () => {
      setInstalada(true)
    }

    window.addEventListener('beforeinstallprompt', manejarAntesDeInstalar)
    window.addEventListener('appinstalled', manejarInstalada)

    return () => {
      window.removeEventListener('beforeinstallprompt', manejarAntesDeInstalar)
      window.removeEventListener('appinstalled', manejarInstalada)
    }
  }, [])

  const instalar = useCallback(async () => {
    if (!evento) return

    await evento.prompt()

    const resultado = await evento.userChoice

    // El evento solo puede utilizarse una vez.
    setEvento(null)

    if (resultado.outcome === 'dismissed') {
      setDescartada(true)
    }
  }, [evento, setDescartada])

  const descartar = useCallback(() => {
    setDescartada(true)
  }, [setDescartada])

  return {
    plataforma,
    puedeInstalarse: evento !== null,
    mostrar: enCliente && !enStandalone && !instalada && !descartada,
    instalar,
    descartar,
  }
}
