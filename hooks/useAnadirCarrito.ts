'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { anadirAlCarrito } from '@/actions/acciones-carrito'

// Los topes de subir() y bajar() entre 1 y el stock son COMODIDAD: evitan que
// el usuario pida lo imposible sin enterarse. La comprobación que manda está
// en anadirAlCarrito, en el servidor, que además cuenta lo que ya tiene en el
// carrito (aquí no se sabe).
export function useAnadirCarrito(productoId: string, stock: number) {
  const [unidades, setUnidades] = useState<number>(1)
  const [anadiendo, setAnadiendo] = useState<boolean>(false)

  const agotado = stock <= 0
  const puedeSubir = unidades < stock
  const puedeBajar = unidades > 1

  function subir() {
    setUnidades((actual) => Math.min(actual + 1, stock))
  }

  function bajar() {
    setUnidades((actual) => Math.max(actual - 1, 1))
  }

  async function manejarClic() {
    if (anadiendo || agotado) return

    setAnadiendo(true)

    try {
      const resultado = await anadirAlCarrito(productoId, unidades)

      if (resultado.exito) {
        toast.success(resultado.mensaje)
        setUnidades(1)
      } else {
        toast.error(resultado.mensaje)
      }
    } catch {
      toast.error('Ha ocurrido un error al añadir al carrito.')
    } finally {
      setAnadiendo(false)
    }
  }

  return {
    unidades,
    anadiendo,
    agotado,
    puedeSubir,
    puedeBajar,
    subir,
    bajar,
    manejarClic,
  }
}
