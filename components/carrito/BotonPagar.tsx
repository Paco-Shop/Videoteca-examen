'use client'

import { CreditCard } from 'lucide-react'
import Boton from '@/components/ui/Boton'
import { usePagar } from '@/hooks/usePagar'

type BotonPagarProps = {
  // Llega como prop desde el servidor: la clave secreta solo existe allí, y
  // en el navegador process.env no la tiene (ni debe tenerla).
  hayPasarela: boolean
  // Hay líneas que piden más unidades de las que quedan.
  hayProblemas: boolean
}

export default function BotonPagar({ hayPasarela, hayProblemas }: BotonPagarProps) {
  const { enviando, manejarClic } = usePagar()

  if (!hayPasarela) {
    return (
      <div className="flex flex-col gap-2">
        <Boton icono={CreditCard} disabled>
          Pagar con tarjeta
        </Boton>
        <p className="text-xs text-texto-terciario">
          El pago con tarjeta no está configurado en este servidor.
        </p>
      </div>
    )
  }

  return (
    <Boton
      icono={CreditCard}
      cargando={enviando}
      disabled={hayProblemas}
      onClick={manejarClic}
    >
      Pagar con tarjeta
    </Boton>
  )
}
