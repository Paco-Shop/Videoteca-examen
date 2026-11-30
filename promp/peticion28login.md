Petición 28. Siguiendo las 21 reglas, dame el archivo COMPLETO actualizado de
`app/page.tsx`.
Sigue siendo pública y Server Component con export const dynamic = 'forcedynamic'.
- const peliculas = await obtenerPeliculas() de '@/lib/peliculas'
- const usuario = await obtenerUsuario() de '@/lib/sesion'
- const idsVistas = usuario
 ? await obtenerIdsVistasDeUsuario(usuario.id)
 : []
- El FormularioPelicula se queda como está.
- La ListaPeliculas recibe: peliculas, idsVistas, haySesion={usuario !== null},
 tituloVacio="No hay nada aquí todavía" y subtituloVacio="Añade una película o
 serie para empezar."
- Si NO hay usuario, muestra además un aviso discreto con un Link a /login:
 "Inicia sesión para llevar la cuenta de la