-- CreateTable
CREATE TABLE "Producto" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "precioCentimos" INTEGER NOT NULL,
    "imagenUrl" TEXT,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Producto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LineaCarrito" (
    "id" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL DEFAULT 1,
    "agregadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "productoId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,

    CONSTRAINT "LineaCarrito_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LineaCarrito_usuarioId_idx" ON "LineaCarrito"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "LineaCarrito_usuarioId_productoId_key" ON "LineaCarrito"("usuarioId", "productoId");

-- AddForeignKey
ALTER TABLE "LineaCarrito" ADD CONSTRAINT "LineaCarrito_productoId_fkey" FOREIGN KEY ("productoId") REFERENCES "Producto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LineaCarrito" ADD CONSTRAINT "LineaCarrito_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
