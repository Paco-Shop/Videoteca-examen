import { cache } from 'react'
import type { Producto } from '@prisma/client'
import prisma from '@/lib/prisma'

// Hay DOS funciones de lista y no una con un parámetro tipo
// obtenerProductos(incluirRetirados). Con un booleano, bastaría un `true` mal
// puesto (o uno que llegue de un searchParams) para enseñar los retirados en
// una página pública. Con dos funciones, pedir los retirados hay que
// escribirlo a propósito: un error que no se puede cometer vale más que uno
// que se comprueba.

// Los que están a la venta. La usa todo el mundo.
export async function obtenerProductos(): Promise<Producto[]> {
  return prisma.producto.findMany({
    where: { activo: true },
    orderBy: { creadoEn: 'desc' },
  })
}

// Todos, también los retirados. Solo para pantallas del administrador, que
// necesita verlos para poder volver a ponerlos a la venta.
export async function obtenerProductosParaAdmin(): Promise<Producto[]> {
  return prisma.producto.findMany({
    orderBy: { creadoEn: 'desc' },
  })
}

// cache() de React hace que, dentro de una misma petición, varias llamadas
// con el mismo id hagan UNA sola consulta (por ejemplo, la página y su
// generateMetadata). No guarda nada entre peticiones, así que no choca con
// la regla de "sin caché".
export const obtenerProductoPorId = cache(
  async (id: string): Promise<Producto | null> => {
    return prisma.producto.findUnique({
      where: { id },
    })
  },
)
