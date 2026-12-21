import type { LineaPedido, Pedido } from '@prisma/client'
import prisma from '@/lib/prisma'

// Solo LECTURAS. Los pedidos se escriben en un único sitio: el webhook
// (regla 60).

export type PedidoConLineas = Pedido & { lineas: LineaPedido[] }

export type PedidoConUsuario = PedidoConLineas & {
  usuario: { name: string; email: string }
}

// Una GUARDA DE TIPO: una función que devuelve un booleano y, además, le dice
// a TypeScript qué tipo tiene el valor cuando da true (`pedido is ...`).
// Hace falta porque un `'usuario' in pedido` suelto no estrecha bien la unión
// y deja pedido.usuario como `unknown`, que no compila. La alternativa, un
// `as PedidoConUsuario`, es peor: el error no desaparece, solo deja de
// avisarte, y si el dato no está, revienta en tiempo de ejecución.
export function tieneUsuario(
  pedido: PedidoConLineas | PedidoConUsuario,
): pedido is PedidoConUsuario {
  return 'usuario' in pedido
}

// Los del usuario, del más nuevo al más viejo.
export async function obtenerPedidosDeUsuario(
  usuarioId: string,
): Promise<PedidoConLineas[]> {
  return prisma.pedido.findMany({
    where: { usuarioId },
    include: { lineas: true },
    orderBy: { creadoEn: 'desc' },
  })
}

// Todos, para el admin. Es una función aparte y no un parámetro de la de
// arriba por el mismo motivo que en lib/productos.ts: ver los pedidos de todos
// hay que pedirlo a propósito, no con un booleano mal puesto. Del usuario se
// piden SOLO name y email con select: es lo que se pinta, y traer la fila
// entera arrastraría campos que no tienen por qué salir de la base de datos.
export async function obtenerTodosLosPedidos(): Promise<PedidoConUsuario[]> {
  return prisma.pedido.findMany({
    include: {
      lineas: true,
      usuario: { select: { name: true, email: true } },
    },
    orderBy: { creadoEn: 'desc' },
  })
}

// Para la página de éxito. El usuarioId va EN EL WHERE junto a la sesión:
// así nadie puede ver el pedido de otro pegando su identificador de sesión en
// la barra de direcciones. Si no es suyo, simplemente no se encuentra.
export async function obtenerPedidoPorSesion(
  sesionPagoId: string,
  usuarioId: string,
): Promise<PedidoConLineas | null> {
  return prisma.pedido.findFirst({
    where: { sesionPagoId, usuarioId },
    include: { lineas: true },
  })
}
