import Stripe from 'stripe'

// El ÚNICO archivo del proyecto que importa 'stripe' (regla 59). La clave
// secreta no sale nunca de aquí: con ella se puede cobrar y devolver dinero en
// nombre del negocio, así que no lleva NEXT_PUBLIC_ y no se lee en ningún otro
// sitio. Solo se importa desde actions/ y desde app/api/pagos/webhook/.

const globalParaStripe = globalThis as unknown as {
  stripe: Stripe | undefined
}

function obtenerCliente(): Stripe {
  if (globalParaStripe.stripe) return globalParaStripe.stripe

  const clave = process.env.STRIPE_SECRET_KEY
  if (!clave) {
    throw new Error(
      'Falta STRIPE_SECRET_KEY. Sácala del panel de Stripe (modo prueba) → Desarrolladores → Claves de API → "Clave secreta", ponla en .env y reinicia el servidor.',
    )
  }

  // SIN fijar la versión de la API: si no se pasa, el SDK usa la versión de la API con la que
  // se publicó, que es justo la que describen sus tipos. Fijarla a mano hace
  // que TypeScript deje de compilar en cuanto se actualiza el paquete.
  const cliente = new Stripe(clave)

  // Fuera de producción se guarda en globalThis, igual que lib/prisma.ts: con
  // el recargado en caliente de next dev los módulos se vuelven a ejecutar en
  // cada guardado, y sin esto se crearía un cliente nuevo cada vez.
  if (process.env.NODE_ENV !== 'production') {
    globalParaStripe.stripe = cliente
  }

  return cliente
}

// Un Proxy sobre un objeto vacío: importar este módulo NO crea nada. El
// cliente se crea la primera vez que alguien pide algo (stripe.checkout...).
// Para eso existe: que la aplicación pueda ARRANCAR sin la clave configurada.
// Este módulo lo importa la página del carrito, y un `new Stripe(...)` directo
// tumbaría la tienda entera por una clave que solo hace falta al pagar.
export const stripe = new Proxy({} as Stripe, {
  get: (_, propiedad: string) =>
    (obtenerCliente() as unknown as Record<string, unknown>)[propiedad],
})

// Comprobación de SERVIDOR: process.env no existe en el navegador. El
// resultado se baja al botón de pagar como prop.
export function hayPasarelaDePago(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY)
}
