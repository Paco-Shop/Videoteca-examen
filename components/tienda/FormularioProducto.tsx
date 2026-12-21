'use client'

import Image from 'next/image'
import { Camera, ImagePlus, Save, X } from 'lucide-react'
import Boton from '@/components/ui/Boton'
import { centimosATexto } from '@/lib/dinero'
import {
  MAX_NOMBRE,
  useFormularioProducto,
  type ProductoParaEditar,
} from '@/hooks/useFormularioProducto'

type FormularioProductoProps = {
  producto?: ProductoParaEditar
}

const CLASES_CAMPO =
  'w-full rounded-lg border border-borde bg-superficie px-4 py-3 text-texto placeholder:text-texto-terciario focus:outline-2 focus:outline-primario disabled:opacity-50'

// Sin producto crea; con producto edita. Es el mismo formulario para las dos
// cosas, y el título y el botón cambian solos con `editando`.
export default function FormularioProducto({ producto }: FormularioProductoProps) {
  const {
    editando,
    enviando,
    caracteres,
    vistaPrevia,
    comprimiendo,
    formularioRef,
    nombreRef,
    contarCaracteres,
    elegirImagen,
    quitarImagen,
    manejarEnvio,
  } = useFormularioProducto(producto)

  return (
    <form
      ref={formularioRef}
      onSubmit={manejarEnvio}
      className="flex flex-col gap-4 rounded-xl border border-borde bg-superficie p-5"
    >
      <h2 className="text-lg font-semibold text-texto">
        {editando ? 'Editar producto' : 'Nuevo producto'}
      </h2>

      <div className="flex flex-col gap-2">
        <label htmlFor="nombre" className="text-sm font-medium text-texto">
          Nombre
        </label>
        <input
          ref={nombreRef}
          id="nombre"
          type="text"
          name="nombre"
          maxLength={MAX_NOMBRE}
          placeholder="Nombre del producto"
          defaultValue={producto?.nombre}
          onChange={contarCaracteres}
          required
          disabled={enviando}
          className={CLASES_CAMPO}
        />
        <p
          className={`text-right text-xs ${
            caracteres >= MAX_NOMBRE ? 'text-peligro' : 'text-texto-secundario'
          }`}
        >
          {caracteres}/{MAX_NOMBRE}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="precio" className="text-sm font-medium text-texto">
            Precio (€)
          </label>
          {/* step y min son ayudas del navegador (el teclado del móvil, las
              flechas, el aviso al enviar). Se pueden saltar: la validación de
              verdad está en la acción, con precioACentimos. */}
          <input
            id="precio"
            type="number"
            name="precio"
            step="0.01"
            min="0.01"
            inputMode="decimal"
            placeholder="12,50"
            defaultValue={
              producto ? centimosATexto(producto.precioCentimos) : undefined
            }
            required
            disabled={enviando}
            className={CLASES_CAMPO}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="stock" className="text-sm font-medium text-texto">
            Stock (unidades)
          </label>
          <input
            id="stock"
            type="number"
            name="stock"
            step="1"
            min="0"
            inputMode="numeric"
            placeholder="0"
            defaultValue={producto?.stock}
            required
            disabled={enviando}
            className={CLASES_CAMPO}
          />
        </div>
      </div>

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
              alt="Vista previa de la imagen del producto"
              fill
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
              // Condicional: una URL blob: solo existe en este navegador y el
              // optimizador del servidor no puede leerla. Pero al editar, la
              // vista previa es la dirección del almacén, que sí se puede
              // optimizar como cualquier otra imagen de la tienda.
              unoptimized={vistaPrevia.startsWith('blob:')}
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
          <p className="text-xs text-texto-secundario">Preparando la imagen…</p>
        )}

        {editando && (
          <p className="text-xs text-texto-terciario">
            Si no eliges otra imagen, se queda la que tenía.
          </p>
        )}
      </div>

      {/* El value 'si': un checkbox marcado envía su value, y sin marcar no envía
          nada. La acción compara con 'si' para saber si está marcado.
          Solo sale al editar: un producto nuevo nace siempre a la venta
          (activo tiene @default(true)), no tiene sentido crearlo retirado. */}
      {editando && (
        <label className="flex items-center gap-2 text-sm text-texto">
          <input
            type="checkbox"
            name="activo"
            value="si"
            defaultChecked={producto?.activo ?? true}
            disabled={enviando}
            className="size-4 accent-primario"
          />
          A la venta
        </label>
      )}

      <Boton
        type="submit"
        icono={Save}
        cargando={enviando}
        className="w-full sm:w-auto sm:self-start"
        disabled={comprimiendo}
      >
        {editando ? 'Guardar cambios' : 'Añadir producto'}
      </Boton>
    </form>
  )
}
