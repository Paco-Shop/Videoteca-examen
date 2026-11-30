Petición 29. Siguiendo las 21 reglas, créame TRES archivos.
ARCHIVO 1: `app/vistas/page.tsx` — archivo COMPLETO actualizado. Ruta PROTEGIDA.
Server Component con export const dynamic = 'force-dynamic'.
- Primera línea de la función: const usuario = await exigirUsuario() de
 '@/lib/sesion'. Si no hay sesión, esa función ya redirige a /login.
- const peliculas = await obtenerPeliculasVistasDeUsuario(usuario.id)
- La ListaPeliculas recibe peliculas, haySesion={true}, e
 idsVistas={peliculas.map((pelicula) => pelicula.id)}.
- tituloVacio="Todavía no has visto ninguna película" y
 subtituloVacio="Marca una película como vista para que aparezca aquí."
- El título de la página y el contador, como ya los tenía.
ARCHIVO 2: `app/no-vistas/page.tsx` — NUEVO. Ruta PROTEGIDA (/no-vistas).
Igual que el anterior pero:
- const peliculas = await obtenerPeliculasNoVistasDeUsuario(usuario.id)
- idsVistas={[]}
- Título "Pendientes de ver", tituloVacio="No te queda ninguna pendiente" y
 subtituloVacio="Has visto todas las películas del catálogo."
- export const metadata con title: "No vistas".
ARCHIVO 3: `components/nav/BarraNavegacion.tsx` — archivo COMPLETO actualizado
a partir del que ya tengo, añadiendo UN enlace más.
Sigue siendo Server Component asíncrono con await obtenerUsuario().
- Enlaces: "Todas" a / (siempre visible), y "Vistas" a /vistas y "No vistas" a
 /no-vistas, estos dos SOLO si hay usuario.
- Lo demás igual: nombre del usuario, la etiqueta "admin" si
 usuario.rol === 'admin', el BotonSalir, y los enlaces "Entrar" y "Crear
 cuenta" c