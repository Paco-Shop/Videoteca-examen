import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { contarUnidadesDelCarrito } from '@/lib/carrito'

type EnlaceCarritoProps = {
  usuarioId: string
}

// El icono del carrito con su número. Es un Server Component ASÍNCRONO: cuenta
// en la base de datos dentro del propio componente, en el servidor. No hay
// Context, ni estado global, ni un fetch desde el navegador. ¿Cómo se entera
// de que el número ha cambiado? Las acciones del carrito terminan con
// revalidatePath('/', 'layout'): Next vuelve a pintar el layout (donde está la
// barra) en el servidor y lo manda ya pintado, con el número nuevo, en la
// misma respuesta de la acción.
export async function EnlaceCarrito({ usuarioId }: EnlaceCarritoProps) {
  const unidades = await contarUnidadesDelCarrito(usuarioId)
  const textoNumero = unidades > 9 ? '9+' : String(unidades)

  return (
    // El aria-label dice el número exacto, porque el lector de pantalla no ve
    // el globo. El <span> lleva aria-hidden para que no lo lea dos veces
    // (y para que no lea "9+" cuando hay 14).
    <Link
      href="/carrito"
      aria-label={
        unidades === 1
          ? 'Carrito, 1 unidad'
          : `Carrito, ${unidades} unidades`
      }
      className="relative inline-flex items-center hover:text-primario"
    >
      <ShoppingCart className="h-5 w-5" aria-hidden="true" />

      {unidades > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primario px-1 text-[10px] font-bold leading-none tabular-nums text-texto-invertido"
        >
          {textoNumero}
        </span>
      )}
    </Link>
  )
}
