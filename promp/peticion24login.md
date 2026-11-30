Petición 24. Siguiendo las 21 reglas, dame el archivo COMPLETO actualizado de
`lib/peliculas.ts`.
He cambiado el modelo: el campo `vista` ya NO existe en Pelicula. Ahora hay una
tabla intermedia:
model Vista {
 peliculaId String
 pelicula Pelicula @relation(fields: [peliculaId], references: [id], onDelete:
Cascade)
 usuarioId String
 usuario User @relation(fields: [usuarioId], references: [id], onDelete:
Cascade)
 marcadaEn DateTime @default(now())
 @@id([usuarioId, peliculaId])
}
model Pelicula tiene ahora: id, titulo, comentario, guardadaEn, comentarios y
vistas.
El archivo tiene que exportar estas seis funciones (y NINGUNA más: borra
obtenerPeliculasVistas, que ya no sirve):
1. `obtenerPeliculas()` — todas, orderBy { guardadaEn: 'desc' }.
2. `obtenerPeliculaPorId(id: string)` — findUnique, o null.
3. `obtenerPeliculasVistasDeUsuario(usuarioId: string)` — las películas que ese
 usuario ha marcado: where { vistas: { some: { usuarioId } } }.
4. `obtenerPeliculasNoVistasDeUsuario(usuarioId: string)` — las que NO ha
 marcado: where { vistas: { none: { usuarioId } } }.
5. `obtenerIdsVistasDeUsuario(usuarioId: string)` — devuelve string[] con los
 ids de las películas que ha marcado (findMany sobre prisma.vista con
 select de peliculaId, y luego .map).
6. `usuarioHaVisto(usuarioId: string, peliculaId: string)` — devuelve boolean
 (findFirst y comprobar si es null).
Las 1, 3 y 4 devuelven Promise<Pelicula[]> con el tipo importado de
'@prisma/client'. Sin ninguna directiva en el archivo.