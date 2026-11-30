
'use client'



import { LogOut } from 'lucide-react'
import Boton from '../ui/Boton'
import { useCerrarSesion } from '@/hooks/useCerrarSesion'

export function BotonSalir() {
  const { saliendo, manejarClic } = useCerrarSesion()

  return (
    <Boton
      onClick={manejarClic}
      icono={LogOut}
      variante="fantasma"
      cargando={saliendo}
    >
      Salir
    </Boton>
  )
}
