'use server'

import { redirect } from 'next/navigation'
import type { ResultadoAccion } from '@/actions/acciones-peliculas'
import { lineasSinStock, obtenerCarrito } from '@/lib/carrito'
import { formatearPrecio } from '@/lib/dinero'
import { URL_SITIO } from '@/lib/seo'
import { obtenerUsuario } from '@/lib/sesion'
import { stripe } from '@/lib/stripe'

// Lleva al usuario a la pantalla de pago de Stripe, y NADA MÁS (regla 60).
// Aquí no se crea el pedido, no se toca el stock y no se vacía el carrito:
// entre que el usuario pulsa Pagar y el banco acepta la tarjeta puede cerrar
// la pestaña, quedarse sin batería o perder el wifi. El único que sabe de
// verdad que hay dinero es Stripe, y lo cuenta por el webhook, que es quien
// crea el pedido.
export async function iniciarPago(): Promise<ResultadoAccion> {
  const usuario = await obtenerUsuario()
  if (!usuario) {
    return { exito: false, mensaje: 'Tienes que iniciar sesión para pagar.' }
  }

  // Se declara FUERA del try. La función redirect trabaja lanzando una excepción: si
  // estuviera dentro del try, el catch se la tragaría y el usuario no iría a
  // ninguna parte, con un error genérico y ninguna pista. Es el fallo más
  // típico con Server Actions (regla 51).
  let urlDePago: string | null = null

  try {
    // Los importes salen SIEMPRE de la base de datos, nunca del navegador:
    // si el precio viajara desde el formulario, cualquiera lo cambiaría en la
    // consola y compraría por un céntimo. Stripe cobra lo que se le diga.
    const lineas = await obtenerCarrito(usuario.id)

    if (lineas.length === 0) {
      return { exito: false, mensaje: 'Tu carrito está vacío.' }
    }

    // El stock se comprobó al añadir, pero desde entonces ha podido pasar de
    // todo: otro cliente ha comprado, o el admin lo ha bajado. Se mira otra
    // vez justo antes de cobrar.
    const sinStock = lineasSinStock(lineas)
    if (sinStock.length > 0) {
      const primera = sinStock[0]
      return {
        exito: false,
        mensaje: `De "${primera.producto.nombre}" solo quedan ${primera.producto.stock} unidades. Ajusta el carrito antes de pagar.`,
      }
    }

    const sesion = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineas.map((linea) => ({
        quantity: linea.cantidad,
        price_data: {
          currency: 'eur',
          product_data: {
            name: linea.producto.nombre,
            ...(linea.producto.imagenUrl
              ? { images: [linea.producto.imagenUrl] }
              : {}),
          },
          // Stripe trabaja en CÉNTIMOS, igual que la base de datos: el número
          // se pasa tal cual, sin ninguna conversión.
          unit_amount: linea.producto.precioCentimos,
        },
      })),
      customer_email: usuario.email,
      // Lo ÚNICO con lo que el webhook sabrá de quién es el pago: a él lo
      // llama Stripe, sin sesión ni cookies.
      client_reference_id: usuario.id,
      locale: 'es',
      // {CHECKOUT_SESSION_ID} va con llaves literales: es una plantilla que
      // rellena Stripe al redirigir, no una variable de JavaScript.
      success_url: `${URL_SITIO}/compra/exito?sesion={CHECKOUT_SESSION_ID}`,
      cancel_url: `${URL_SITIO}/compra/cancelada`,
    })

    console.log(
      `Sesión de pago creada: ${sesion.id} por ${formatearPrecio(sesion.amount_total ?? 0)}`,
    )

    urlDePago = sesion.url
  } catch (error) {
    console.error('Error al crear la sesión de pago:', error)
    return {
      exito: false,
      mensaje: 'No se ha podido iniciar el pago. Inténtalo de nuevo en un momento.',
    }
  }

  if (!urlDePago) {
    return { exito: false, mensaje: 'No se ha podido iniciar el pago.' }
  }

  redirect(urlDePago)
}
