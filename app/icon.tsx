
import { ImageResponse } from 'next/og'

export const size = {
  width: 512,
  height: 512,
}

export const contentType = 'image/png'

/**
 * Genera el icono principal de Videoteca para navegadores y dispositivos.
 * El fondo ocupa todo el cuadrado para permitir el recorte maskable.
 */
export default function Icono() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#287fa8',
          color: '#ffffff',
          fontSize: 260,
          fontWeight: 700,
        }}
      >
        V
      </div>
    ),
    {
      ...size,
    },
  )
}
