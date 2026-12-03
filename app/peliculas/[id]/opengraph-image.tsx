
import { ImageResponse } from "next/og";
import { obtenerPeliculaPorId } from "@/lib/peliculas";
import { NOMBRE_SITIO } from "@/lib/seo";

export const alt = "Ficha de una película de Videoteca";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pelicula = await obtenerPeliculaPorId(id);

  const titulo = pelicula?.titulo ?? "Película no encontrada";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#171717",
          padding: "80px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 30,
            fontWeight: 600,
            color: "#a3a3a3",
          }}
        >
          {NOMBRE_SITIO}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 55,
            fontSize: 76,
            fontWeight: 700,
            color: "#ffffff",
            letterSpacing: "-2px",
            lineHeight: 1.2,
            textAlign: "center",
          }}
        >
          {titulo}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 55,
            fontSize: 26,
            fontWeight: 400,
            color: "#a3a3a3",
          }}
        >
          Descubre esta película en {NOMBRE_SITIO}
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
