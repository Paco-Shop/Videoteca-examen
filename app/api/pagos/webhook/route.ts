import type Stripe from 'stripe'
import prisma from '@/lib/prisma'
import { formatearPrecio } from '@/lib/dinero'
import { stripe } from '@/lib/stripe'

// La ÚNICA ruta de API nueva del proyecto (regla 58), y vive fuera de las
// cuatro capas porque no la llama esta web: la llama STRIPE.
//
// Una Server Action la invoca tu propio formulario: hay sesión, hay cookies y
// sabes quién es. A un webhook lo llama un servidor de fuera, sin sesión, sin
// cookies y sin saber que tu formulario existe. Es una dirección pública que
// cualquiera puede intentar llamar, así que lo PRIMERO que hace es comprobar
// quién llama (la firma), y hasta entonces no toca nada.

// Crea el pedido a partir del carrito del usuario. Es lo único de todo el
// pago que ocurre aunque el usuario cierre la pestaña nada más pagar.
async function crearPedido(sesion: Stripe.Checkout.Session) {
  const usuarioId = sesion.client_reference_id
  if (!usuarioId) {
    console.error('Aviso de pago sin client_reference_id:', sesion.id)
    return
  }

  // BARRERA 1 (regla 63). Stripe reintenta los avisos si duda de que
  // llegaran, así que el mismo puede venir varias veces.
  const yaExiste = await prisma.pedido.findUnique({
    where: { sesionPagoId: sesion.id },
  })
  if (yaExiste) {
    console.log(`El pedido de la sesión ${sesion.id} ya estaba creado.`)
    return
  }

  const lineas = await prisma.lineaCarrito.findMany({
    where: { usuarioId },
    include: { producto: true },
  })

  // Carrito vacío = otro aviso igual ya lo procesó y lo vació. Si dos avisos
  // llegan en el mismo instante y los dos pasan por aquí, la barrera que de
  // verdad los para es la segunda: el @unique de sesionPagoId en la base de
  // datos, que hace fallar el segundo create.
  if (lineas.length === 0) {
    console.log(`Carrito vacío para la sesión ${sesion.id}: nada que crear.`)
    return
  }

  let totalCentimos = 0
  for (const linea of lineas) {
    totalCentimos += linea.producto.precioCentimos * linea.cantidad
  }

  // Las tres cosas en una sola transacción: o todas o ninguna. Si fallara a
  // mitad, quedaría stock descontado sin pedido (unidades que desaparecen sin
  // que nadie las haya comprado) o un pedido con el carrito aún lleno (y el
  // usuario volvería a pagar lo mismo).
  await prisma.$transaction([
    // a) El pedido y sus líneas. Las líneas COPIAN nombre y precio: a partir
    //    de aquí el pedido no depende de lo que le pase al producto.
    prisma.pedido.create({
      data: {
        sesionPagoId: sesion.id,
        usuarioId,
        totalCentimos,
        lineas: {
          create: lineas.map((linea) => ({
            nombre: linea.producto.nombre,
            precioCentimos: linea.producto.precioCentimos,
            cantidad: linea.cantidad,
            productoId: linea.productoId,
          })),
        },
      },
    }),
    // b) El stock, ahora que el dinero está cobrado (y no al añadir al
    //    carrito, que dejaría unidades bloqueadas en carritos abandonados).
    //    La resta la hace la base de datos con el valor del momento; leer el
    //    stock y escribir el resultado desde JavaScript usaría un dato viejo.
    ...lineas.map((linea) =>
      prisma.producto.update({
        where: { id: linea.productoId },
        data: { stock: { decrement: linea.cantidad } },
      }),
    ),
    // c) El carrito, vacío.
    prisma.lineaCarrito.deleteMany({ where: { usuarioId } }),
  ])

  console.log(
    `Pedido creado para la sesión ${sesion.id}: ${formatearPrecio(totalCentimos)}`,
  )
}

export async function POST(peticion: Request) {
  // 1. El cuerpo CRUDO, como texto. La firma se calcula sobre los bytes
  //    exactos que mandó Stripe; convertirlo a objeto con el método json y volver a
  //    texto cambia espacios y orden, y la firma deja de cuadrar con un
  //    "Invalid signature" que parece un problema de claves y no lo es. Es el
  //    fallo número uno de los webhooks.
  let cuerpo: string
  try {
    cuerpo = await peticion.text()
  } catch {
    return new Response('No se ha podido leer el cuerpo', { status: 400 })
  }

  // 2. La firma viene en una cabecera de ESTA petición. Se lee del propio
  //    Request: headers() de next/headers sirve para componentes y acciones,
  //    y aquí ya tenemos la petición en la mano.
  const firma = peticion.headers.get('stripe-signature')
  if (!firma) {
    return new Response('Falta la cabecera stripe-signature', { status: 400 })
  }

  // 3. Sin secreto es culpa NUESTRA (500), no de quien llama (400).
  const secreto = process.env.STRIPE_WEBHOOK_SECRET
  if (!secreto) {
    console.error('Falta STRIPE_WEBHOOK_SECRET: no se pueden verificar los avisos de pago.')
    return new Response('Webhook sin configurar', { status: 500 })
  }

  // 4. LA línea que protege esta dirección. Recalcula la firma con el secreto
  //    compartido y la compara: si no cuadra, lanza. Sin ella, cualquiera que
  //    supiera la URL podría mandar un "ya he pagado" y llevarse el pedido.
  let evento: Stripe.Event
  try {
    evento = stripe.webhooks.constructEvent(cuerpo, firma, secreto)
  } catch (error) {
    console.error('Aviso de pago con firma inválida:', error)
    return new Response('Firma inválida', { status: 400 })
  }

  // 5. Solo interesa un evento; los demás se ignoran con un 200. Si algo
  //    falla por dentro se registra y se contesta 200 IGUALMENTE: un 500 haría
  //    que Stripe reintentara, y un reintento sobre algo que falló a medias
  //    puede duplicar el pedido. Entre cobrar dos veces y revisar un registro,
  //    se revisa el registro.
  if (evento.type === 'checkout.session.completed') {
    try {
      await crearPedido(evento.data.object)
    } catch (error) {
      console.error('Error al procesar el aviso de pago:', error)
    }
  }

  // 6. Contestar rápido: Stripe espera un 2xx en pocos segundos.
  return new Response('OK', { status: 200 })
}
