
import { cache } from "react";
import type { Pelicula } from "@prisma/client";
import prisma from "@/lib/prisma";

export async function obtenerPeliculas(): Promise<Pelicula[]> {
  return prisma.pelicula.findMany({
    orderBy: {
      guardadaEn: "desc",
    },
  });
}

export const obtenerPeliculaPorId = cache(
  async (id: string): Promise<Pelicula | null> => {
    return prisma.pelicula.findUnique({
      where: {
        id,
      },
    });
  },
);

export async function obtenerPeliculasVistasDeUsuario(
  usuarioId: string,
): Promise<Pelicula[]> {
  return prisma.pelicula.findMany({
    where: {
      vistas: {
        some: {
          usuarioId,
        },
      },
    },
    orderBy: {
      guardadaEn: "desc",
    },
  });
}

export async function obtenerPeliculasNoVistasDeUsuario(
  usuarioId: string,
): Promise<Pelicula[]> {
  return prisma.pelicula.findMany({
    where: {
      vistas: {
        none: {
          usuarioId,
        },
      },
    },
    orderBy: {
      guardadaEn: "desc",
    },
  });
}

export async function obtenerIdsVistasDeUsuario(
  usuarioId: string,
): Promise<string[]> {
  const vistas = await prisma.vista.findMany({
    where: {
      usuarioId,
    },
    select: {
      peliculaId: true,
    },
  });

  return vistas.map((vista) => vista.peliculaId);
}

export async function usuarioHaVisto(
  usuarioId: string,
  peliculaId: string,
): Promise<boolean> {
  const vista = await prisma.vista.findFirst({
    where: {
      usuarioId,
      peliculaId,
    },
  });

  return vista !== null;
}
