'use server'

import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { obtenerUsuario } from '@/lib/sesion'
import type { ResultadoAccion } from '@/actions/acciones-peliculas'

// En esta parte NO se toca el stock (regla 53): se comprueba, pero se
// descuenta al cobrar, en la guía del pago. Reservarlo aquí dejaría unidades
// bloqueadas en carritos abandonados.

const SIN_SESION: ResultadoAccion = {
  exito: false,
  mensaje: 'Tienes que iniciar sesión para comprar.',
}

function refrescarCarrito() {
  revalidatePath('/carrito')
  revalidatePath('/tienda')
  // El segundo argumento, 'layout', es el que actualiza el número del carrito
  // en la barra: le dice a Next que vuelva a pintar también el layout (donde
  // vive BarraNavegacion con su EnlaceCarrito) y no solo la página. Sin él,
  // el contador no cambiaría hasta recargar.
  revalidatePath('/', 'layout')
}

export async function anadirAlCarrito(
  productoId: string,
  cantidad = 1,
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()
  if (!usuario) return SIN_SESION

  // Una Server Action se puede llamar con cualquier número. Sin esta línea, un
  // -5 entraría en el increment y RESTARÍA unidades de la línea, y un 2.7
  // dejaría cantidades con decimales. Se fuerza a entero y a 1 como mínimo.
  // (Number.isFinite evita que un NaN se cuele por Math.max.)
  const unidades = Number.isFinite(cantidad)
    ? Math.max(1, Math.floor(cantidad))
    : 1

  try {
    const producto = await prisma.producto.findUnique({
      where: { id: productoId },
    })

    if (!producto || !producto.activo) {
      return { exito: false, mensaje: 'Ese producto ya no está a la venta.' }
    }

    if (producto.stock <= 0) {
      return { exito: false, mensaje: 'Producto agotado.' }
    }

    // Lo que ya tiene en el carrito cuenta: si hay 3 y ya tiene 3, no puede
    // añadir uno más aunque pida solo uno.
    const lineaActual = await prisma.lineaCarrito.findFirst({
      where: { usuarioId: usuario.id, productoId },
      select: { cantidad: true },
    })
    const yaTiene = lineaActual?.cantidad ?? 0

    if (yaTiene + unidades > producto.stock) {
      if (yaTiene > 0) {
        return {
          exito: false,
          mensaje: `Solo quedan ${producto.stock} unidades y ya tienes ${yaTiene} en el carrito.`,
        }
      }
      return {
        exito: false,
        mensaje: `Solo quedan ${producto.stock} unidades.`,
      }
    }

    // Una sola consulta: si la línea existe le suma, y si no, la crea. Con un
    // findUnique y luego un create/update habría un hueco entre las dos por el
    // que cabe otra petición del mismo usuario (otra pestaña) y crearía la
    // línea dos veces. El @@unique([usuarioId, productoId]) lo impide en la
    // base de datos, e increment hace la suma allí, con el valor del momento.
    await prisma.lineaCarrito.upsert({
      where: {
        usuarioId_productoId: { usuarioId: usuario.id, productoId },
      },
      create: { usuarioId: usuario.id, productoId, cantidad: unidades },
      update: { cantidad: { increment: unidades } },
    })

    refrescarCarrito()

    return {
      exito: true,
      mensaje:
        unidades === 1
          ? 'Añadido al carrito.'
          : `${unidades} unidades añadidas al carrito.`,
    }
  } catch {
    return { exito: false, mensaje: 'No se ha podido añadir al carrito.' }
  }
}

export async function cambiarCantidad(
  lineaId: string,
  cantidad: number,
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()
  if (!usuario) return SIN_SESION

  if (!Number.isFinite(cantidad)) {
    return { exito: false, mensaje: 'La cantidad no es válida.' }
  }

  const nuevaCantidad = Math.floor(cantidad)

  // Cero o menos es lo mismo que quitar la línea.
  if (nuevaCantidad <= 0) {
    return quitarDelCarrito(lineaId)
  }

  try {
    // El usuarioId va EN EL WHERE, no solo el id de la línea: esa es la
    // comprobación que impide tocar el carrito de otro. Si alguien manda el id
    // de una línea ajena, simplemente no se encuentra.
    const linea = await prisma.lineaCarrito.findFirst({
      where: { id: lineaId, usuarioId: usuario.id },
      include: { producto: true },
    })

    if (!linea) {
      return { exito: false, mensaje: 'Esa línea ya no está en tu carrito.' }
    }

    // Solo se frena al SUBIR: bajar siempre tiene que poderse, que es
    // justo lo que hay que hacer cuando el stock ha bajado.
    if (nuevaCantidad > linea.cantidad && nuevaCantidad > linea.producto.stock) {
      return {
        exito: false,
        mensaje: `Solo quedan ${linea.producto.stock} unidades.`,
      }
    }

    await prisma.lineaCarrito.updateMany({
      where: { id: lineaId, usuarioId: usuario.id },
      data: { cantidad: nuevaCantidad },
    })

    refrescarCarrito()

    return { exito: true, mensaje: 'Cantidad actualizada.' }
  } catch {
    return { exito: false, mensaje: 'No se ha podido cambiar la cantidad.' }
  }
}

export async function quitarDelCarrito(
  lineaId: string,
): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()
  if (!usuario) return SIN_SESION

  try {
    // deleteMany y no delete: delete solo acepta campos únicos en el where
    // (el id a secas), así que no se le puede añadir el usuarioId. Con
    // deleteMany, una línea de otro usuario no coincide y no se borra nada.
    await prisma.lineaCarrito.deleteMany({
      where: { id: lineaId, usuarioId: usuario.id },
    })

    refrescarCarrito()

    return { exito: true, mensaje: 'Producto quitado del carrito.' }
  } catch {
    return { exito: false, mensaje: 'No se ha podido quitar del carrito.' }
  }
}

// Todas las líneas del usuario. Aún no la llama ninguna pantalla: la usará el
// pago, en la guía siguiente, al confirmarse el cobro.
export async function vaciarCarrito(): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()
  if (!usuario) return SIN_SESION

  try {
    await prisma.lineaCarrito.deleteMany({
      where: { usuarioId: usuario.id },
    })

    refrescarCarrito()

    return { exito: true, mensaje: 'Carrito vaciado.' }
  } catch {
    return { exito: false, mensaje: 'No se ha podido vaciar el carrito.' }
  }
}
