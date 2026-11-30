Petición 15. Siguiendo las 21 reglas, créame `lib/comentarios.ts` con las
funciones de LECTURA de comentarios.
Mi modelo de Prisma es:
model Comentario {
 id String @id @default(cuid())
 texto String
 creadoEn DateTime @default(now())
 peliculaId String
 pelicula Pelicula @relation(fields: [peliculaId], references: [id], onDelete:
Cascade)
 usuarioId String
 usuario User @relation(fields: [usuarioId], references: [id], onDelete:
Cascade)
}
Necesito:
1. `obtenerComentariosDePelicula(peliculaId: string)` — los comentarios de esa
 película, los más recientes primero, incluyendo del usuario SOLO su `name`
 (con include + select: nada de email ni de nada más).
2. Un tipo exportado `ComentarioConAutor` deducido de la propia función con
 Awaited<ReturnType<...>>[number], para NO redefinir ninguna interfaz.
Este archivo NO lleva ninguna directiva.