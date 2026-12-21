import type { LineaCarrito, Producto } from '@prisma/client'
import prisma from '@/lib/prisma'

// Una línea del carrito con su producto dentro, que es como se pinta.
export type LineaConProducto = LineaCarrito & { producto: Producto }

// Las líneas del usuario con su producto. El precio NO está copiado en la
// línea: mientras algo está en el carrito vale lo que valga el producto
// ahora, y si el admin lo rebaja, quien lo tenga en el carrito paga el nuevo.
// La copia del precio se hará al pagar, en el pedido (la guía siguiente).
// Se ordena por agregadaEn para que las líneas no cambien de sitio al tocar
// una cantidad.
export async function obtenerCarrito(
  usuarioId: string,
): Promise<LineaConProducto[]> {
  return prisma.lineaCarrito.findMany({
    where: { usuarioId },
    include: { producto: true },
    orderBy: { agregadaEn: 'asc' },
  })
}

// El número de la barra. Se suma en la base de datos con aggregate y no
// trayendo las líneas para contarlas en JavaScript: viaja un número en vez
// de todas las filas, y este recuento se hace en CADA página porque la barra
// está en el layout.
export async function contarUnidadesDelCarrito(
  usuarioId: string,
): Promise<number> {
  const resultado = await prisma.lineaCarrito.aggregate({
    where: { usuarioId },
    _sum: { cantidad: true },
  })

  // Sin líneas, la suma de nada es null, no 0.
  return resultado._sum.cantidad ?? 0
}

// El total en céntimos. No es async ni consulta nada: es multiplicar números
// que ya están en memoria. Y no se guarda en ninguna tabla porque un total
// guardado se queda viejo en cuanto cambia un precio o una cantidad.
export function calcularTotal(lineas: LineaConProducto[]): number {
  let total = 0
  for (const linea of lineas) {
    total += linea.cantidad * linea.producto.precioCentimos
  }
  return total
}

// Las líneas que piden más unidades de las que quedan. Pasa sin que nadie haga
// nada raro: alguien mete 3 pósteres en el carrito, se va a comer, y mientras
// otro compra dos o el admin baja el stock. Al volver, su carrito pide más de
// lo que hay, y hay que avisarle antes de que intente pagar.
export function lineasSinStock(
  lineas: LineaConProducto[],
): LineaConProducto[] {
  return lineas.filter((linea) => linea.cantidad > linea.producto.stock)
}
