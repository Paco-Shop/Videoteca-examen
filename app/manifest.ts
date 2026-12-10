
import type { MetadataRoute } from 'next'
import { NOMBRE_SITIO, DESCRIPCION_SITIO } from '@/lib/seo'

export default function manifest(): MetadataRoute.Manifest {
  return {
    // Nombre completo que aparece al instalar la aplicación.
    name: `${NOMBRE_SITIO} - Tu videoteca personal`,

    // Nombre corto para los espacios reducidos del dispositivo.
    short_name: NOMBRE_SITIO,

    // Descripción de la aplicación.
    description: DESCRIPCION_SITIO,

    // Idioma principal de la aplicación.
    lang: 'es-ES',

    // Página que se abre al iniciar la aplicación instalada.
    start_url: '/',

    // La aplicación se muestra como una aplicación independiente.
    display: 'standalone',

    // Color de fondo durante la carga de la aplicación.
    background_color: '#eaf5fa',

    // Color principal de la interfaz del navegador.
    theme_color: '#287fa8',

    // Iconos utilizados para instalar la aplicación.
    icons: [
      {
        src: '/icon',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
