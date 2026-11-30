Petición 22. Siguiendo las 21 reglas, dame el archivo COMPLETO actualizado de
`app/peliculas/[id]/page.tsx`, a partir del que ya tengo.
Sigue siendo un Server Component con export const dynamic = 'force-dynamic',
recibe props: PageProps<'/peliculas/[id]'>, hace const { id } = await props.params
y llama a obtenerPeliculaPorId(id); si no existe, notFound().
Lo que hay que AÑADIR debajo de lo que ya muestra:
- await obtenerComentariosDePelicula(id) de '@/lib/comentarios'.
- await obtenerUsuario() y await esAdministrador() de '@/lib/sesion'.
- Un título "Comentarios".
- Si hay usuario, el FormularioComentario de
 '@/components/peliculas/FormularioComentario' con peliculaId={id}.
 Si NO hay usuario, en su lugar un aviso con un Link a /login que diga
 "Inicia sesión para comentar".
- La ListaComentarios de '@/components/peliculas/ListaComentarios' con
 comentarios, usuarioId={usuario?.id ?? null} y esAdministrador.
No toques nada de lo que ya funcionaba (título, comentario de la ficha, fecha,
BotonVista, BotonBorrar, EnlaceVolver).