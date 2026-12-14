
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { BarraNavegacion } from "@/components/nav/BarraNavegacion";
import AvisoSinConexion from "@/components/pwa/AvisoSinConexion";
import ModalInstalacion from "@/components/pwa/ModalInstalacion";
import { ModalAvisosPush } from "@/components/push/ModalAvisosPush";
import { SerwistProvider } from "@serwist/turbopack/react";
import {
  URL_SITIO,
  NOMBRE_SITIO,
  DESCRIPCION_SITIO,
} from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),

  title: {
    default: `${NOMBRE_SITIO} | Tu catálogo de películas y series`,
    template: "%s | Videoteca",
  },

  description: DESCRIPCION_SITIO,

  applicationName: NOMBRE_SITIO,

  // Define cómo se comporta la app instalada en iPhone.
  appleWebApp: {
    capable: true,
    title: NOMBRE_SITIO,
    statusBarStyle: "default",
  },

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    siteName: NOMBRE_SITIO,
    locale: "es_ES",
    url: "/",
    title: `${NOMBRE_SITIO} | Tu catálogo de películas y series`,
    description: DESCRIPCION_SITIO,
  },

  twitter: {
    card: "summary_large_image",
    title: `${NOMBRE_SITIO} | Tu catálogo de películas y series`,
    description: DESCRIPCION_SITIO,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

// Hay dos colores porque el proyecto adapta automáticamente la interfaz
// al modo claro y al modo oscuro del sistema.
export const viewport: Viewport = {
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "#eaf5fa",
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: "#0b1d2b",
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-fondo text-texto">
        <SerwistProvider swUrl="/serwist/sw.js">
          {/* El aviso va antes de la navegación para que el estado de conexión sea visible desde el principio. */}
          <AvisoSinConexion />
          <BarraNavegacion />
          {children}
          <ModalInstalacion />
          {/* Va dentro de SerwistProvider para que el Service Worker esté registrado antes de suscribirse. */}
          <ModalAvisosPush />
          <Toaster position="top-right" richColors theme="system" />
        </SerwistProvider>
      </body>
    </html>
  );
}
