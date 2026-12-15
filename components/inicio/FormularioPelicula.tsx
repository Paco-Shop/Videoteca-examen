
'use client'

import { Plus } from 'lucide-react'
import Boton from '@/components/ui/Boton'
import {
  MAX_TITULO,
  useFormularioPelicula,
} from '@/hooks/useFormularioPelicula'
import Image from 'next/image'
import { Camera, ImagePlus, X } from 'lucide-react'

export default function FormularioPelicula() {
  const {
    enviando,
    caracteres,
    formularioRef,
    tituloRef,
    contarCaracteres,
    manejarEnvio,
    vistaPrevia,
    quitarImagen,
    comprimiendo,
    elegirImagen,
    
  } = useFormularioPelicula()

  return (
    <form
      ref={formularioRef}
      onSubmit={manejarEnvio}
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <input
          ref={tituloRef}
          type="text"
          name="titulo"
          maxLength={MAX_TITULO}
          placeholder="Título de la película o serie"
          onChange={contarCaracteres}
          required
          disabled={enviando}
          className="w-full rounded-lg border border-borde bg-superficie px-4 py-3 text-texto placeholder:text-texto-terciario focus:outline-2 focus:outline-primario disabled:opacity-50"
        />

        <p
          className={`text-right text-xs ${
            caracteres >= MAX_TITULO
              ? 'text-error'
              : 'text-texto-secundario'
          }`}
        >
          {caracteres}/{MAX_TITULO}
        </p>
      </div>

      <textarea
        name="comentario"
        rows={3}
        placeholder="Comentario (opcional)"
        disabled={enviando}
        className="w-full resize-y rounded-lg border border-borde bg-superficie px-4 py-3 text-texto placeholder:text-texto-terciario focus:outline-2 focus:outline-primario disabled:opacity-50"
      />
{/* Selector opcional de imagen. Toda la lógica de selección y compresión pertenece al hook. */}
<div className="space-y-3">
  <div className="flex items-center gap-2">
    <span className="text-sm font-medium text-texto">Imagen</span>
    <span className="text-xs text-texto-terciario">(opcional)</span>
  </div>

  {vistaPrevia ? (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-borde">
      <Image
        src={vistaPrevia}
        alt="Vista previa de la imagen seleccionada"
        fill
        sizes="(max-width: 768px) 100vw, 600px"
        className="object-cover"
        // La URL blob: solo existe en el navegador; el optimizador del servidor no puede acceder a ella.
        unoptimized
      />

      <button
        type="button"
        onClick={quitarImagen}
        aria-label="Quitar la imagen"
        className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-fondo/80 text-texto shadow-sm hover:bg-fondo"
      >
        <X size={18} />
      </button>
    </div>
  ) : (
    <div className="grid grid-cols-2 gap-3">
      {/* Usamos label en lugar de button porque el label activa directamente el input que contiene. */}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-borde px-3 py-3 text-sm font-medium text-texto hover:bg-superficie-secundaria">
        <ImagePlus size={18} />
        Elegir imagen
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          disabled={enviando || comprimiendo}
          onChange={elegirImagen}
        />
      </label>

      {/* capture="environment" solicita la cámara trasera en dispositivos compatibles.
          En un ordenador normalmente se ignorará y se abrirá el selector de archivos. */}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-borde px-3 py-3 text-sm font-medium text-texto hover:bg-superficie-secundaria">
        <Camera size={18} />
        Hacer una foto
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          disabled={enviando || comprimiendo}
          onChange={elegirImagen}
        />
      </label>
    </div>
  )}

  {comprimiendo && (
    <p className="text-xs text-texto-secundario">
      Preparando la imagen…
    </p>
  )}
</div>
      <Boton
        type="submit"
        icono={Plus}
        cargando={enviando}
        className="w-full sm:w-auto sm:self-start"
        disabled={comprimiendo}
      >
        Añadir a mi videoteca
      </Boton>
    </form>
  )
}
