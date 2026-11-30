Petición 30. Siguiendo las 21 reglas, dame el archivo COMPLETO actualizado de
`app/peliculas/[id]/page.tsx`, a partir del que ya tengo (el de los comentarios).
Lo único que cambia es el botón de vista, que ahora depende del usuario:
- const usuario = await obtenerUsuario() (la ficha es pública: puede ser null)
- const vista = usuario
 ? await usuarioHaVisto(usuario.id, id) de '@/lib/peliculas'
 : false
- El BotonVista se pinta SOLO si hay usuario, con id={pelicula.id} y vista=
{vista}.
TODO lo demás se queda igual y no se toca: título, comentario de la ficha,
fecha, BotonBorrar, EnlaceVolver, el título "Comentarios", el FormularioComentario (o el aviso con el Link a /login si no hay sesión) y la
ListaComentarios con sus tres props.