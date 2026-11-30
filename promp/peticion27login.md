Petición 27. Siguiendo las 21 reglas, dame los archivos COMPLETOS actualizados
de `components/TarjetaPelicula.tsx` y `components/ListaPeliculas.tsx`.
Ahora el estado de "vista" NO viene dentro de la película: llega por props ya
resuelto desde la página (regla 17).
ARCHIVO 1: `components/TarjetaPelicula.tsx` (sin 'use client')
Props, además de la que ya tenía:
 pelicula: Pelicula (tipo de '@prisma/client'; ya NO tiene campo vista)
 vista: boolean (¿la ha visto EL USUARIO que está mirando?)
 haySesion: boolean
- El aspecto distinto de las vistas se decide con la prop `vista`, no con
 pelicula.vista.
- El BotonVista de '@/components/BotonVista' se pinta SOLO si haySesion es true,
 con id={pelicula.id} y vista={vista}.
- El resto igual: el título como Link a /peliculas/${pelicula.id}, el comentario
 si existe, la fecha con Intl.DateTimeFormat y el BotonBorrar.
ARCHIVO 2: `components/ListaPeliculas.tsx` (sin 'use client')
Props:
 peliculas: Pelicula[]
 idsVistas: string[] (los ids que el usuario ha marcado)
 haySesion: boolean
 tituloVacio: string
 subtituloVacio: string
- Si peliculas está vacío, el EstadoVacio de '@/components/ui/EstadoVacio' con
 tituloVacio y subtituloVacio.
- Si hay películas, una TarjetaPelicula por cada una con key={pelicula.id},
 vista={idsVistas.includes(pelicula.id)} y 