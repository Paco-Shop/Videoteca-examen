
import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/seo";

/**
 * Rutas privadas que los robots no deben recorrer.
 */
const RUTAS_PRIVADAS = [
  "/vistas",
  "/no-vistas",
  "/login",
  "/registro",
  "/api/",
];

/**
 * Agentes de inteligencia artificial a los que se aplican reglas específicas.
 */
const ROBOTS_DE_IA = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: RUTAS_PRIVADAS,
      },
      {
        userAgent: ROBOTS_DE_IA,
        allow: ["/", "/llms.txt"],
        disallow: RUTAS_PRIVADAS,
      },
    ],
    sitemap: `${URL_SITIO}/sitemap.xml`,
  };
}
