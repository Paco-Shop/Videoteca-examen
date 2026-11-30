/*
  Warnings:

  - You are about to drop the column `vista` on the `Pelicula` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Pelicula" DROP COLUMN "vista";

-- CreateTable
CREATE TABLE "Vista" (
    "peliculaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "marcadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vista_pkey" PRIMARY KEY ("usuarioId","peliculaId")
);

-- AddForeignKey
ALTER TABLE "Vista" ADD CONSTRAINT "Vista_peliculaId_fkey" FOREIGN KEY ("peliculaId") REFERENCES "Pelicula"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vista" ADD CONSTRAINT "Vista_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
