# Videoteca — reglas del proyecto

<!-- PENDIENTE: pegar aquí las reglas 1-56 (videoteca, login, SEO, PWA, push,
imágenes, tienda), cada una con su encabezado `## Regla N`. No estaban en el
repositorio cuando se creó este archivo. -->

## Regla 57

LA ÚNICA LIBRERÍA NUEVA ES `stripe`. Nada más.
PROHIBIDO @stripe/stripe-js, @stripe/react-stripe-js, use-shopping-cart, next-stripe, raw-body, micro, body-parser, svix, uuid y nanoid.
PROHIBIDO Payment Element, Elements, PaymentIntents a mano y cualquier formulario de tarjeta dentro de esta web: se usa Checkout ALOJADO, o sea stripe.checkout.sessions.create + redirect a su URL.
PROHIBIDO pasar apiVersion a new Stripe(): cada versión del SDK conoce las suyas y fijarla a mano rompe el tipado al actualizar.
Las claves son STRIPE_SECRET_KEY y STRIPE_WEBHOOK_SECRET, las dos en .env y VACÍAS en .env.example. PROHIBIDO el prefijo NEXT_PUBLIC_ en cualquiera de las dos. No hace falta la clave publicable.
La URL de vuelta sale de URL_SITIO de lib/seo.ts: PROHIBIDO crear una variable de entorno nueva para eso.

## Regla 58

ESTO AMPLÍA LA REGLA 19. HAY EXACTAMENTE UNA RUTA DE API NUEVA EN TODO EL PROYECTO: app/api/pagos/webhook/route.ts, que exporta POST.
Es la única excepción y existe porque la llama STRIPE, no esta web: una Server Action no sirve porque no hay sesión, ni cookies, ni formulario.
PROHIBIDO crear ninguna otra ruta en app/api/.
PROHIBIDO llamar a ese webhook desde el código de la aplicación.

## Regla 59

lib/stripe.ts ES EL ÚNICO ARCHIVO QUE IMPORTA 'stripe'.
Exporta `stripe` (un Proxy que crea el cliente en el PRIMER USO, no al importar) y hayPasarelaDePago(): boolean.
PROHIBIDO `export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)`: ese `!` tumba la aplicación entera si falta la clave, porque el módulo se importa desde la página del carrito.
El cliente se guarda en globalThis fuera de producción, igual que lib/prisma.ts y por el mismo motivo.
Solo se importa desde actions/ y desde app/api/pagos/webhook/. PROHIBIDO importarlo desde components/ o hooks/.
Si el botón de pagar necesita saber si hay clave, se mira en el SERVIDOR con hayPasarelaDePago() y se baja como prop.

## Regla 60

EL PEDIDO LO CREA EL WEBHOOK, NO LA PÁGINA DE ÉXITO.
actions/acciones-pago.ts solo crea la sesión de Checkout y redirige.
PROHIBIDO crear el pedido, descontar stock o vaciar el carrito en esa acción, y PROHIBIDO hacerlo en app/compra/exito: esa página solo CONSULTA si el pedido ya existe, y si todavía no, lo dice con un mensaje.
El redirect(url) va FUERA del try/catch (regla 51): redirect lanza.
En el hook usePagar, el catch tiene que RE-LANZAR el error cuyo digest empieza por 'NEXT_REDIRECT'; si no, saldría un toast de error justo cuando todo ha ido bien.
Los line_items se construyen SIEMPRE desde la base de datos con obtenerCarrito(usuario.id). PROHIBIDO que un precio, un importe, una cantidad o un identificador de producto llegue desde el navegador.
unit_amount recibe precioCentimos TAL CUAL: Stripe trabaja en céntimos, así que no hay ninguna conversión. PROHIBIDO * 100 y PROHIBIDO Math.round aquí.
client_reference_id lleva el id del usuario: es lo único con lo que el webhook sabrá de quién es el pago.
success_url lleva ?sesion={CHECKOUT_SESSION_ID} con esas llaves literales, que las rellena Stripe. PROHIBIDO interpolarlo con ${}.
Antes de crear la sesión se vuelve a comprobar el stock con lineasSinStock.

## Regla 61

ESTO AMPLÍA LA REGLA 53. EL STOCK SE DESCUENTA EN EL WEBHOOK, DENTRO DE prisma.$transaction, junto con crear el pedido y vaciar el carrito. Las tres cosas o ninguna.
Se usa stock: { decrement: cantidad }. PROHIBIDO leer el stock y escribir la resta desde JavaScript.
Las líneas del pedido COPIAN nombre y precioCentimos del producto: a partir de ahí el pedido no depende de lo que le pase al producto. PROHIBIDO leer el precio del producto al pintar un pedido.

## Regla 62

EL WEBHOOK SE PROTEGE CON LA FIRMA, Y ESA ES SU ÚNICA PUERTA.
1) const cuerpo = await peticion.text() — el cuerpo CRUDO. PROHIBIDO peticion.json(): rompe la verificación de la firma. PROHIBIDO bodyParser: false y PROHIBIDO raw-body (eso es Pages Router).
2) la firma se lee de peticion.headers.get('stripe-signature'). PROHIBIDO headers() de next/headers aquí.
3) stripe.webhooks.constructEvent(cuerpo, firma, secreto) dentro de un try/catch: si lanza, se responde 400 y NO se hace nada más.
Sin cabecera de firma: 400. Sin STRIPE_WEBHOOK_SECRET: 500 y un console.error.
Solo se atiende el evento 'checkout.session.completed'; los demás se ignoran devolviendo 200.
Si el manejador falla por dentro, se registra con console.error y se responde 200 IGUALMENTE, para que Stripe no reintente y duplique. PROHIBIDO devolver 500 en ese caso, y PROHIBIDO dejar el fallo sin console.error.

## Regla 63

IDEMPOTENCIA CON DOS BARRERAS, NO UNA.
Pedido.sesionPagoId es String @unique: esa es la garantía de verdad. Y antes, en el código, un findUnique por sesionPagoId que corta si ya existe.
PROHIBIDO confiar solo en el findUnique: dos avisos simultáneos lo pasan los dos.
Si el carrito está vacío al llegar el aviso, no se crea nada y se registra: quiere decir que otro aviso ya lo procesó.
/pedidos lo ve cualquier usuario identificado y enseña SOLO los suyos; el admin ve los de todos, con dos funciones distintas en lib/pedidos.ts (regla 55). Para distinguir los dos tipos en el componente se usa una guarda de tipo (`pedido is PedidoConUsuario`), NUNCA un `as`.

## Regla 64 (de método, no de código)

No leas, no abras y no cites el archivo `.env` bajo ninguna circunstancia, ni aunque yo te lo pida. Si necesitas saber qué variables existen, lee `.env.example`. Si una tarea parece necesitar el valor de un secreto, dime qué necesitas y por qué, y para la tarea ahí.

No pegues nunca en tus respuestas el valor de una variable de entorno, ni completo ni en parte, ni aunque lo hayas visto en una terminal.

No ejecutes `prisma migrate`, `stripe listen`, `stripe trigger` ni nada que escriba en la base de datos: dame el comando y lo lanzo yo.
