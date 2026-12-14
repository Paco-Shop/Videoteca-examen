'use client'

import { Bell, X } from 'lucide-react'
import  Boton  from '@/components/ui/Boton'
import { useAvisosPush } from '@/hooks/useAvisosPush'

/**
 * Modal de permisos para las notificaciones push.
 *
 * Capa 4: este componente solo pinta la interfaz.
 * Toda la lógica de permisos, suscripción y estado pertenece
 * exclusivamente a hooks/useAvisosPush.ts.
 */
export function ModalAvisosPush() {
  const {
    mostrar,
    yaDijoSiAntes,
    activando,
    activar,
    rechazar,
  } = useAvisosPush()

  if (!mostrar) {
    return null
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-avisos-push"
      className="fixed inset-x-0 top-20 z-40 m-4 mx-auto flex max-w-md flex-col gap-3 rounded-2xl border border-borde bg-superficie p-5 shadow-lg"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="titulo-avisos-push"
          className="flex items-center gap-2 text-lg font-semibold text-texto"
        >
          <Bell aria-hidden="true" size={20} />
          Avisos de películas nuevas
        </h2>

        <button
          type="button"
          onClick={rechazar}
          aria-label="No recibir avisos"
          className="rounded-md p-1 text-texto-secundario transition-colors hover:bg-superficie-secundaria hover:text-texto"
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>

      <p className="text-sm text-texto-secundario">
        {yaDijoSiAntes
          ? 'Ya tienes los avisos activados en otro dispositivo. Este navegador necesita tu permiso por separado: toca Activar y acepta el aviso del navegador.'
          : '¿Quieres que te avisemos cuando alguien añada una película nueva al catálogo? El aviso te llega aunque tengas la aplicación cerrada.'}
      </p>

      {/*
        La activación debe producirse mediante un clic real del usuario.
        Firefox y Safari pueden rechazar la petición de permiso si no
        procede de un gesto explícito. Por eso mostramos este modal:
        no solicitamos el permiso ni suscribimos automáticamente.
      */}
      <Boton
        icono={Bell}
        cargando={activando}
        onClick={activar}
      >
        Activar avisos
      </Boton>

      <Boton
        variante="fantasma"
        onClick={rechazar}
      >
        No, gracias
      </Boton>

      <p className="text-center text-xs text-texto-terciario">
        Puedes quitarlos cuando quieras desde los ajustes del navegador.
      </p>
    </div>
  )
}