
'use client'


import Boton from '@/components/ui/Boton'
import { useInstalacion } from '@/hooks/useInstalacion'
import {
  Download,
  X,
  Share,
  SquarePlus,
  MonitorDown,
  Smartphone,
} from 'lucide-react'

/** Muestra las instrucciones y opciones para instalar Videoteca. */
export default function ModalInstalacion() {
  const {
    plataforma,
    puedeInstalarse,
    mostrar,
    instalar,
    descartar,
  } = useInstalacion()

  if (!mostrar || plataforma === null) return null

  return (
    <section
      role="dialog"
      aria-labelledby="titulo-instalacion"
      className="fixed inset-x-0 bottom-0 z-40 m-4 mx-auto flex max-w-md flex-col gap-3 rounded-2xl border border-borde bg-superficie p-5 shadow-lg"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="titulo-instalacion"
          className="text-lg font-semibold text-texto"
        >
          Instala Videoteca
        </h2>

        <button
          type="button"
          onClick={descartar}
          aria-label="No instalar"
          className="rounded-lg p-2 text-texto-secundario hover:bg-superficie-secundaria"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {puedeInstalarse ? (
        <>
          <p className="text-sm text-texto-secundario">
            Añádela a tu dispositivo y ábrela como una aplicación, incluso sin
            conexión.
          </p>

          <Boton
            onClick={instalar}
            icono={Download}
            className="w-full"
          >
            Instalar
          </Boton>
        </>
      ) : plataforma === 'ios' ? (
        <>
          <p className="text-sm text-texto-secundario">
            En iPhone y iPad se instala desde Safari, en dos pasos:
          </p>

          <ol className="flex flex-col gap-3 text-sm text-texto">
            <li className="flex items-start gap-3">
              <Share
                className="mt-0.5 size-5 shrink-0 text-texto-secundario"
                aria-hidden="true"
              />
              <span>
                Pulsa el botón Compartir, en la barra de abajo.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <SquarePlus
                className="mt-0.5 size-5 shrink-0 text-texto-secundario"
                aria-hidden="true"
              />
              <span>Elige «Añadir a pantalla de inicio».</span>
            </li>
          </ol>

          <p className="text-xs text-texto-terciario">
            Solo funciona en Safari: Chrome en iPhone no puede instalar
            aplicaciones.
          </p>
        </>
      ) : plataforma === 'escritorio' ? (
        <div className="flex items-start gap-3 text-sm text-texto-secundario">
          <MonitorDown
            className="mt-0.5 size-5 shrink-0"
            aria-hidden="true"
          />
          <p>
            Busca el icono de instalar a la derecha de la barra de direcciones.
            En Safari de Mac, ve a Archivo → Añadir al Dock.
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3 text-sm text-texto-secundario">
          <Smartphone
            className="mt-0.5 size-5 shrink-0"
            aria-hidden="true"
          />
          <p>
            Tu navegador no permite instalarla. Ábrela en Chrome (Android) o
            Safari (iPhone).
          </p>
        </div>
      )}

      <Boton
        variante="fantasma"
        onClick={descartar}
        className="w-full"
      >
        No, gracias
      </Boton>
    </section>
  )
}
