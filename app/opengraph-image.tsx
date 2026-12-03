
import { ImageResponse } from "next/og";
import {
  NOMBRE_SITIO,
  DESCRIPCION_SITIO,
} from "@/lib/seo";

export const alt = "Videoteca - Catálogo de películas y series";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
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
            fontSize: 88,
            fontWeight: 700,
            color: "#ffffff",
            letterSpacing: "-3px",
          }}
        >
          {NOMBRE_SITIO}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 28,
            fontSize: 30,
            fontWeight: 400,
            color: "#a3a3a3",
            lineHeight: 1.4,
          }}
        >
          {DESCRIPCION_SITIO}
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
