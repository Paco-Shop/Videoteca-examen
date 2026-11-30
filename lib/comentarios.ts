
import  prisma  from '@/lib/prisma'

export async function obtenerComentariosDePelicula(peliculaId: string) {
  return prisma.comentario.findMany({
    where: { peliculaId },
    orderBy: { creadoEn: 'desc' },
    include: {
      usuario: {
        select: {
          name: true,
        },
      },
    },
  })
}

export type ComentarioConAutor = Awaited<
  ReturnType<typeof obtenerComentariosDePelicula>
>[number]
