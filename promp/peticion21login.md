Petición 21. Siguiendo las 21 reglas, créame DOS archivos: primero
`hooks/useBorrarComentario.ts` y después
`components/peliculas/ListaComentarios.tsx`.
ARCHIVO 1: `hooks/useBorrarComentario.ts` (capa 3)
Lleva 'use client'. Usa SOLO useState y useEffect. Recibe `id: string`. Llama a
borrarComentario de '@/actions/acciones-comentarios'. Mismo patrón de doble clic
que useBorrarPelicula: useState `confirmando` (primer clic lo pone a true),
useEffect con setTimeout que lo devuelve a false a los 3 segundos (con cleanup),
y en el segundo clic llama con await a borrarComentario(id) gestionando
`borrando` y mostrando toast.success o toast.error según el resultado.
Devuelve { confirmando, borrando, manejarClic }.
ARCHIVO 2: `components/peliculas/ListaComentarios.tsx` (capa 4)
Lleva 'use client' (porque cada fila necesita el botón de borrar).
Recibe estas props:
 comentarios: ComentarioConAutor[] (tipo importado de '@/lib/comentarios')
 usuarioId: string | null (el id del que está dentro, o null)
 esAdministrador: boolean
Las tres llegan RESUELTAS desde la página: este componente NO lee la sesión.
- Si el array está vacío, muestra el EstadoVacio de '@/components/ui/EstadoVacio'
 con titulo="Todavía no hay comentarios" y subtitulo="Sé el primero en opinar."
- Si hay comentarios, pinta uno por fila con key={comentario.id}: el nombre del
 autor (comentario.usuario.name), la fecha (comentario.creadoEn con
 Intl.DateTimeFormat en español) y el texto. La fecha va dentro de un
 <time dateTime={...}> con la fecha en ISO. Si incluyes también la hora, pásale
 timeZone: 'Europe/Madrid' al formateador: sin eso, el servidor y el navegador
 pueden formatear en husos distintos y React avisa de un error de hidratación.
- El botón de borrar SOLO se pinta si comentario.usuarioId === usuarioId o si
 esAdministrador es true. Usa un subcomponente en el mismo archivo que llame a
 useBorrarComentario(comentario.id) y pinte el Boton con variante peligro,
 icono Trash2, texto "Borrar" y "¿Seguro?" cuando confir