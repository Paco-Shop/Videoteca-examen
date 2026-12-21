'use server'

import { after } from 'next/server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { exigirAdministrador } from '@/lib/sesion'
import { borrarImagen, subirImagen } from '@/lib/imagenes'
import { precioACentimos } from '@/lib/dinero'
import type { ResultadoAccion } from '@/actions/acciones-peliculas'

// El mismo tope que el maxLength del formulario. Se repite aquí porque el del
// navegador es una ayuda y este es el que manda (y una acción no puede
// importar de hooks/).
const MAX_NOMBRE = 80

type DatosProducto = {
  nombre: string
  precioCentimos: number
  stock: number
}

type ResultadoLectura =
  | { valido: true; datos: DatosProducto }
  | { valido: false; mensaje: string }

// La comparten crear y editar. Si cada una validara por su cuenta, el día que
// cambie una regla (por ejemplo, el máximo del nombre) se cambiaría en una y
// no en la otra, y se podría guardar editando lo que no se puede crear.
function leerDatosDelFormulario(datosFormulario: FormData): ResultadoLectura {
  const nombreRecibido = datosFormulario.get('nombre')
  const precioRecibido = datosFormulario.get('precio')
  const stockRecibido = datosFormulario.get('stock')

  const nombre =
    typeof nombreRecibido === 'string' ? nombreRecibido.trim() : ''

  if (!nombre) {
    return { valido: false, mensaje: 'El nombre no puede estar vacío.' }
  }

  if (nombre.length > MAX_NOMBRE) {
    return {
      valido: false,
      mensaje: `El nombre no puede superar los ${MAX_NOMBRE} caracteres.`,
    }
  }

  const precioCentimos =
    typeof precioRecibido === 'string' ? precioACentimos(precioRecibido) : null

  if (precioCentimos === null) {
    return {
      valido: false,
      mensaje: 'El precio no es válido. Escribe un importe mayor que cero, como 12,50.',
    }
  }

  const textoStock =
    typeof stockRecibido === 'string' ? stockRecibido.trim() : ''
  const stock = Number(textoStock)

  // Number('') da 0, así que el vacío se comprueba aparte: no escribir nada
  // no es lo mismo que decir "cero unidades".
  if (textoStock === '' || !Number.isInteger(stock) || stock < 0) {
    return {
      valido: false,
      mensaje: 'El stock tiene que ser un número entero, cero o mayor.',
    }
  }

  return { valido: true, datos: { nombre, precioCentimos, stock } }
}

// Rutas en las que se ve un producto. El carrito también, porque pinta el
// nombre, el precio y el stock de cada línea.
function refrescarTienda(productoId?: string) {
  revalidatePath('/tienda')
  revalidatePath('/carrito')

  if (productoId) {
    revalidatePath(`/tienda/${productoId}/editar`)
  }
}

// El archivo se saca con instanceof y no con `as File`: si no llega nada,
// get() devuelve null, y un `as` le diría a TypeScript que es un File sin
// comprobar nada.
function leerArchivo(datosFormulario: FormData): File | null {
  const entrada = datosFormulario.get('imagen')
  return entrada instanceof File ? entrada : null
}

export async function crearProducto(
  datosFormulario: FormData,
): Promise<ResultadoAccion> {
  // PRIMERA línea y fuera del try (regla 51).
  await exigirAdministrador()

  const lectura = leerDatosDelFormulario(datosFormulario)
  if (!lectura.valido) {
    return { exito: false, mensaje: lectura.mensaje }
  }

  // La imagen se sube DESPUÉS de validar: si el nombre o el precio están mal,
  // no se deja una foto huérfana en el almacén.
  const imagen = await subirImagen(leerArchivo(datosFormulario), 'productos')
  if (!imagen.exito) {
    return { exito: false, mensaje: imagen.mensaje }
  }

  try {
    await prisma.producto.create({
      data: {
        ...lectura.datos,
        imagenUrl: imagen.url,
      },
    })

    refrescarTienda()

    return { exito: true, mensaje: 'Producto añadido correctamente.' }
  } catch {
    // Si la base de datos falla, la foto ya subida no la usaría nadie.
    after(() => borrarImagen(imagen.url))

    return { exito: false, mensaje: 'No se ha podido añadir el producto.' }
  }
}

export async function actualizarProducto(
  id: string,
  datosFormulario: FormData,
): Promise<ResultadoAccion> {
  // PRIMERA línea y fuera del try (regla 51).
  await exigirAdministrador()

  const lectura = leerDatosDelFormulario(datosFormulario)
  if (!lectura.valido) {
    return { exito: false, mensaje: lectura.mensaje }
  }

  // Un checkbox sin marcar NO viaja en el FormData: no llega 'no' ni false,
  // simplemente no llega. Por eso se compara con su value ('si'); con
  // Boolean(get('activo')) nunca se podría desmarcar.
  const activo = datosFormulario.get('activo') === 'si'

  const anterior = await prisma.producto.findUnique({
    where: { id },
    select: { imagenUrl: true },
  })

  if (!anterior) {
    return { exito: false, mensaje: 'No se ha encontrado el producto.' }
  }

  const imagen = await subirImagen(leerArchivo(datosFormulario), 'productos')
  if (!imagen.exito) {
    return { exito: false, mensaje: imagen.mensaje }
  }

  // Sin archivo nuevo, subirImagen devuelve url: null. Guardar ese null
  // borraría la foto que ya tenía: hay que conservar la de antes.
  const imagenUrl = imagen.url ?? anterior.imagenUrl
  const imagenCambiada = imagen.url !== null && imagen.url !== anterior.imagenUrl

  try {
    await prisma.producto.update({
      where: { id },
      data: {
        ...lectura.datos,
        activo,
        imagenUrl,
      },
    })

    refrescarTienda(id)

    // La vieja se borra solo cuando la nueva ya está guardada, y después de
    // responder: si se borrara antes y fallara el update, el producto se
    // quedaría apuntando a una foto que ya no existe.
    if (imagenCambiada) {
      after(() => borrarImagen(anterior.imagenUrl))
    }

    return { exito: true, mensaje: 'Producto actualizado correctamente.' }
  } catch {
    if (imagenCambiada) {
      after(() => borrarImagen(imagen.url))
    }

    return { exito: false, mensaje: 'No se ha podido actualizar el producto.' }
  }
}

// Se RETIRA, no se borra. En la guía siguiente llegan los pedidos, y un pedido
// dice qué productos se compraron: borrar el producto se llevaría por delante
// esos pedidos (o los dejaría apuntando a la nada), y un pedido es un
// documento contable que no puede cambiar porque se deje de vender algo.
export async function retirarProducto(id: string): Promise<ResultadoAccion> {
  // PRIMERA línea y fuera del try (regla 51).
  await exigirAdministrador()

  try {
    // Las dos cosas juntas en una transacción: o se retira y desaparece de
    // todos los carritos, o no pasa ninguna de las dos.
    await prisma.$transaction([
      prisma.producto.update({
        where: { id },
        data: { activo: false },
      }),
      // Fuera de los carritos de todo el mundo: nadie debe ver en su carrito
      // algo que ya no se vende.
      prisma.lineaCarrito.deleteMany({
        where: { productoId: id },
      }),
    ])

    refrescarTienda(id)
    // El contador de la barra de quien lo tuviera en el carrito ha cambiado.
    revalidatePath('/', 'layout')

    return { exito: true, mensaje: 'Producto retirado de la tienda.' }
  } catch {
    return { exito: false, mensaje: 'No se ha podido retirar el producto.' }
  }
}
