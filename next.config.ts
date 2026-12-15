import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image NO carga una imagen de otro dominio si ese dominio no está
    // en esta lista: si no, cualquiera podría usar tu optimizador (y tu
    // factura) para servir sus propias imágenes. El `*` cubre un solo nivel
    // de subdominio, que es justo el identificador de tu almacén.
    // `images.domains` ya no se usa: está deprecada desde Next 14.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },

  /* config options here */
  experimental: {
    agentFeedback: true,
    useOffline: true,
  },
  //cacheComponents: true,
  //partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSerwist(nextConfig);
