
import { randomUUID } from 'node:crypto'
import { createSerwistRoute } from '@serwist/turbopack'

// Huella única de esta versión del respaldo offline.
const revision = randomUUID()

export const {
  dynamic,
  dynamicParams,
  revalidate,
  generateStaticParams,
  GET,
} = createSerwistRoute({
  // Archivo donde está definido el Service Worker.
  swSrc: 'app/sw.ts',

  // Recurso adicional que se almacena para utilizarlo sin conexión.
  additionalPrecacheEntries: [
    {
      url: '/sin-conexion',
      revision,
    },
  ],

  // Utiliza esbuild nativo para compilar el Service Worker.
  useNativeEsbuild: true,
})
