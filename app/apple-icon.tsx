
import { ImageResponse } from 'next/og'

export const size = {
  width: 180,
  height: 180,
}

export const contentType = 'image/png'

/**
 * Genera el icono de Videoteca para dispositivos Apple.
 */
export default function AppleIcono() {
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
          fontSize: 96,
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
