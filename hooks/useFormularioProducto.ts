'use client'

import { useState, useRef, useEffect } from 'react'
import type { SubmitEvent, ChangeEvent } from 'react'
import imageCompression from 'browser-image-compression'
import { toast } from 'sonner'
import { actualizarProducto, crearProducto } from '@/actions/acciones-productos'

export const MAX_NOMBRE = 80

// Lo mismo que en películas: esto no es la optimización de verdad (esa la
// hace lib/imagenes.ts en el servidor), es solo para que la petición quepa en
// los 2 MB de una Server Action.
const OPCIONES_COMPRESION = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
}

// Solo los campos que el formulario usa, no el Producto entero de Prisma.
export type ProductoParaEditar = {
  id: string
  nombre: string
  precioCentimos: number
  stock: number
  imagenUrl: string | null
  activo: boolean
}

export function useFormularioProducto(producto?: ProductoParaEditar) {
  const editando = producto !== undefined

  const [enviando, setEnviando] = useState<boolean>(false)
  const [caracteres, setCaracteres] = useState<number>(
    producto?.nombre.length ?? 0
  )
  const [imagen, setImagen] = useState<File | null>(null)
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(
    producto?.imagenUrl ?? null
  )
  const [comprimiendo, setComprimiendo] = useState<boolean>(false)

  const formularioRef = useRef<HTMLFormElement>(null)
  const nombreRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    nombreRef.current?.focus()
  }, [])

  // DETALLE 1: aquí la vista previa puede guardar DOS clases de dirección. Al
  // editar arranca con la URL del almacén (una dirección normal de internet);
  // al elegir una foto pasa a ser una blob: creada con createObjectURL. Solo
  // las blob: retienen memoria y hay que revocarlas; la del almacén no es
  // nuestra y no se toca. En películas no hacía falta mirarlo porque la vista
  // previa siempre era blob:.
  useEffect(() => {
    if (!vistaPrevia || !vistaPrevia.startsWith('blob:')) return
    return () => URL.revokeObjectURL(vistaPrevia)
  }, [vistaPrevia])

  function contarCaracteres(evento: ChangeEvent<HTMLInputElement>) {
    setCaracteres(evento.target.value.length)
  }

  async function elegirImagen(evento: ChangeEvent<HTMLInputElement>) {
    const elegido = evento.target.files?.[0] ?? null

    // DETALLE 2: se vacía el input siempre. Si no, elegir dos veces la misma
    // foto no dispararía el onChange la segunda vez (para el navegador el
    // valor no ha cambiado) y parecería que el botón se ha roto.
    evento.target.value = ''

    if (!elegido) return

    if (!elegido.type.startsWith('image/')) {
      toast.error('Ese archivo no es una imagen.')
      return
    }

    setComprimiendo(true)

    try {
      const encogida = await imageCompression(elegido, OPCIONES_COMPRESION)
      setImagen(encogida)
      setVistaPrevia(URL.createObjectURL(encogida))
    } catch {
      toast.error('No se ha podido preparar la imagen. Prueba con otra.')
    } finally {
      setComprimiendo(false)
    }
  }

  function quitarImagen() {
    setImagen(null)
    setVistaPrevia(null)
  }

  async function manejarEnvio(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault()

    const datosFormulario = new FormData(evento.currentTarget)

    // DETALLE 3: los inputs de archivo no llevan name, así que no entran
    // solos en el FormData. Se añade aquí el archivo YA ENCOGIDO: si
    // entrara el original, viajarían 8 MB y la petición se pasaría del límite.
    if (imagen) {
      datosFormulario.set('imagen', imagen, imagen.name)
    }

    setEnviando(true)

    try {
      // DETALLE 4: un solo hook (y un solo formulario) para crear y editar.
      // Dos hooks serían el mismo código copiado, y un arreglo acabaría
      // hecho en uno solo.
      const resultado = editando
        ? await actualizarProducto(producto.id, datosFormulario)
        : await crearProducto(datosFormulario)

      if (resultado.exito) {
        toast.success(resultado.mensaje)

        if (editando) {
          // Recarga completa en vez de useRouter, que la regla 3 no permite
          // (solo useState, useRef y useEffect), igual que en useLogin y
          // useRegistro. Al ser una petición nueva, /tienda llega pintada con
          // los datos recién guardados. El toast se ve un instante y se pierde
          // con la recarga: lo que confirma el cambio es la tarjeta nueva.
          window.location.href = '/tienda'
        } else {
          formularioRef.current?.reset()
          setCaracteres(0)
          quitarImagen()
          nombreRef.current?.focus()
        }
      } else {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('Ha ocurrido un error al guardar el producto.')
    } finally {
      setEnviando(false)
    }
  }

  return {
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
  }
}
