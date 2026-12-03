
/**
 * URL pública del sitio, sin barra final.
 */
export const URL_SITIO = (process.env.URL_SITIO ?? 'http://localhost:3000').replace(/\/+$/, '')

/**
 * Nombre oficial del sitio.
 */
export const NOMBRE_SITIO = 'Videoteca'

/**
 * Descripción del sitio para buscadores y modelos de inteligencia artificial.
 */
export const DESCRIPCION_SITIO =
  'Catálogo de películas y series con comentarios de usuarios. Entra para marcar las películas y series que ya has visto.'
