
import { del, put } from '@vercel/blob'
import sharp from 'sharp'

// Tipos MIME permitidos. Se comprueban en el servidor porque el navegador
// puede manipular el FormData y enviar archivos que no corresponden a su tipo declarado.
const TIPOS_ACEPTADOS = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]

// Tamaño máximo del archivo recibido: 1,5 MB.
// Se mantiene por debajo del límite de 2 MB de Server Actions.
const MAXIMO_RECIBIDO = 1_500_000

// Parámetros de la imagen optimizada que se almacenará en Vercel Blob.
const ANCHO_GUARDADO = 1280
const CALIDAD_GUARDADO = 75

export type ResultadoImagen =
  | { exito: true; url: string | null }
  | { exito: false; mensaje: string }

export async function subirImagen(
  archivo: File | null,
  // Carpeta del almacén. Por defecto 'peliculas', así todas las llamadas que
  // ya existían siguen igual; los productos pasan 'productos'.
  carpeta: string = 'peliculas',
): Promise<ResultadoImagen> {
  try {
    // La imagen es opcional: no disponer de ella no constituye un error.
    if (!archivo || archivo.size === 0) {
      return { exito: true, url: null }
    }

    // Validamos también en el servidor porque las comprobaciones del
    // navegador se pueden manipular y no constituyen una medida de seguridad.
    if (!TIPOS_ACEPTADOS.includes(archivo.type)) {
      return {
        exito: false,
        mensaje: 'El formato de imagen no está permitido. Utiliza JPEG, PNG, WebP o AVIF.',
      }
    }

    if (archivo.size > MAXIMO_RECIBIDO) {
      return {
        exito: false,
        mensaje: 'La imagen supera el tamaño máximo permitido de 1,5 MB.',
      }
    }

    // Convertimos el archivo recibido en un Buffer para procesarlo con Sharp.
    const original = Buffer.from(await archivo.arrayBuffer())

    // rotate() sin argumentos aplica la orientación EXIF de la fotografía.
    // Es necesario porque algunos móviles guardan la orientación en los
    // metadatos sin modificar físicamente los píxeles de la imagen.
    const optimizada = await sharp(original)
      .rotate()
      // withoutEnlargement evita ampliar imágenes pequeñas hasta 1280 píxeles.
      // Sin esta opción, Sharp podría aumentar su resolución innecesariamente.
      .resize({
        width: ANCHO_GUARDADO,
        withoutEnlargement: true,
      })
      .webp({ quality: CALIDAD_GUARDADO })
      .toBuffer()

    // Registramos el tamaño original y el optimizado en kilobytes.
    console.log(
      `[Imágenes] Original: ${(archivo.size / 1024).toFixed(2)} KB | Optimizada: ${(optimizada.length / 1024).toFixed(2)} KB`,
    )

    // No utilizamos el nombre enviado por el cliente para construir la ruta:
    // podría contener caracteres inesperados o información no deseada.
    // Utilizamos un nombre fijo y dejamos que Vercel Blob genere un sufijo
    // aleatorio para evitar colisiones entre subidas.
    const blob = await put(`${carpeta}/caratula.webp`, optimizada, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'image/webp',
    })

    return {
      exito: true,
      url: blob.url,
    }
  } catch (error) {
    // Registramos el error real para facilitar el diagnóstico en el servidor.
    console.error('[Imágenes] Error al subir la imagen:', error)

    return {
      exito: false,
      mensaje: 'No se ha podido procesar o guardar la imagen. Inténtalo de nuevo.',
    }
  }
}

export async function borrarImagen(url: string | null): Promise<void> {
  // Si no existe imagen asociada, no hay nada que eliminar.
  if (!url) return

  try {
    await del(url)
  } catch (error) {
    // Un fallo al borrar la imagen no debe interrumpir el borrado de la película.
    console.error('[Imágenes] Error al borrar la imagen:', error)
  }
}
