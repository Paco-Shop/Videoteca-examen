
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner"; // <-- AÑADIR
import { BarraNavegacion } from "@/components/nav/BarraNavegacion"; // <-- AÑADIR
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      
      {/* AÑADIR bg-fondo y text-texto: es lo que aplica la paleta a TODA la web */}
 <body className="flex min-h-full flex-col bg-fondo text-texto">
 {/* AÑADIR esta línea: el menú entero vive en components/nav/ */}
 <BarraNavegacion />
 {children}
 {/* AÑADIR esta línea. theme="system" hace que los avisos sigan el
 modo claro/oscuro del sistema, igual que el resto de la paleta */}
 <Toaster position="top-right" richColors theme="system" />
 </body>
 </html>

  );
}
