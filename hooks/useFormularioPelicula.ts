"use client";
import { useState, useRef, useEffect } from "react";
import type { SubmitEvent, ChangeEvent } from "react";
import imageCompression from "browser-image-compression";
import { crearPelicula } from "@/actions/acciones-peliculas";
import { toast } from "sonner";
export const MAX_TITULO = 80;
// Lo que se le pide a la librería de compresión. OJO: esto NO es la
// optimización de verdad, esa la hace el servidor (lib/imagenes.ts). Esto es
// solo para que la petición QUEPA: una Server Action acepta 2 MB de cuerpo y
// una función de Vercel 4,5 MB, mientras que una foto de móvil pesa entre 4 y
// 12 MB. Sin este paso, «hacer una foto» fallaría siempre.
const OPCIONES_COMPRESION = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  // Comprime en un hilo aparte para que la página no se quede congelada
  // mientras trabaja. Si el navegador no sabe hacerlo, la librería se pasa
  // sola al hilo principal.
  useWebWorker: true,
};
export function useFormularioPelicula() {
  const [enviando, setEnviando] = useState<boolean>(false);
  const [caracteres, setCaracteres] = useState<number>(0);
  // El archivo YA ENCOGIDO, listo para mandar. No es el que eligió el
  // usuario: ese puede pesar diez veces más.
  const [imagen, setImagen] = useState<File | null>(null);
  // La dirección local para la vista previa. La fabrica el navegador y no
  // sube nada a ningún sitio: apunta a un archivo que está en esta máquina.
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [comprimiendo, setComprimiendo] = useState<boolean>(false);
  const formularioRef = useRef<HTMLFormElement>(null);
  const tituloRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    tituloRef.current?.focus();
  }, []);
  // Una dirección creada con createObjectURL retiene el archivo en memoria
  // hasta que se revoca A MANO. Este efecto la libera cuando cambia la vista
  // previa y cuando el formulario desaparece. Sin él, cada foto que el
  // usuario prueba se queda dentro del navegador hasta recargar la página.
  useEffect(() => {
    if (!vistaPrevia) return;
    return () => URL.revokeObjectURL(vistaPrevia);
  }, [vistaPrevia]);
  function contarCaracteres(evento: ChangeEvent<HTMLInputElement>) {
    setCaracteres(evento.target.value.length);
  }
  async function elegirImagen(evento: ChangeEvent<HTMLInputElement>) {
    const elegido = evento.target.files?.[0] ?? null;
    // El input se vacía siempre, y es a propósito: si no, elegir DOS VECES la
    // misma foto no dispararía el onChange la segunda vez (para el navegador
    // el valor no ha cambiado) y parecería que el botón se ha roto.
    evento.target.value = "";
    if (!elegido) return;
    if (!elegido.type.startsWith("image/")) {
      toast.error("Ese archivo no es una imagen.");
      return;
    }
    setComprimiendo(true);
    try {
      // Aquí es donde una foto de 8 MB se queda en menos de 1 MB.
      const encogida = await imageCompression(elegido, OPCIONES_COMPRESION);
      setImagen(encogida);
      setVistaPrevia(URL.createObjectURL(encogida));
    } catch {
      toast.error("No se ha podido preparar la imagen. Prueba con otra.");
    } finally {
      setComprimiendo(false);
    }
  }
  function quitarImagen() {
    setImagen(null);
    // El efecto de arriba se encarga de revocar la dirección anterior.
    setVistaPrevia(null);
  }
  async function manejarEnvio(evento: SubmitEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datosFormulario = new FormData(evento.currentTarget);
    // Los dos campos de archivo NO llevan atributo `name`, así que no entran
    // solos en el FormData. Se añade aquí el archivo encogido que guarda el
    // estado: si entrara el original, viajarían los 8 MB y la petición se
    // pasaría del límite.
    if (imagen) {
      datosFormulario.set("imagen", imagen, imagen.name);
    }
    setEnviando(true);
    try {
      const resultado = await crearPelicula(datosFormulario);
      if (resultado.exito) {
        toast.success(resultado.mensaje);
        formularioRef.current?.reset();
        setCaracteres(0);
        quitarImagen();
        tituloRef.current?.focus();
      } else {
        toast.error(resultado.mensaje);
      }
    } catch {
      toast.error("Ha ocurrido un error al añadir la película.");
    } finally {
      setEnviando(false);
    }
  }
  return {
    enviando,
    caracteres,
    vistaPrevia,
    comprimiendo,
    formularioRef,
    tituloRef,
    contarCaracteres,
    elegirImagen,
    quitarImagen,
    manejarEnvio,
  };
}
