Petición 26. Siguiendo las 21 reglas, dame los archivos COMPLETOS actualizados
de `hooks/useAlternarVista.ts` y `components/BotonVista.tsx`.
Lo único que cambia es que `alternarVista` de '@/actions/acciones-peliculas'
ahora recibe SOLO el id de la película (ya no el estado), y que puede devolver
exito: false con el mensaje de que hay que iniciar sesión, que se muestra con
toast.error igual que cualquier otro error.
ARCHIVO 1: `hooks/useAlternarVista.ts` — 'use client', solo useState.
Recibe (id: string, vista: boolean). `vista` se sigue recibiendo porque el
componente necesita saber qué texto pintar, pero la acción se llama con
alternarVista(id) a secas. Devuelve { cargando, manejarClic }.
ARCHIVO 2: `components/BotonVista.tsx` — NO LO TOQUES. Su firma no cambia
(sigue recibiendo id y vista y sigue llamando al hook), así que el archivo que
ya tengo vale tal cual. No me lo reescribas ni me lo devuelvas.
