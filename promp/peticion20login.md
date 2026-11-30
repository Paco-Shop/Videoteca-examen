Petición 20. Siguiendo las 21 reglas, créame DOS archivos: primero
`hooks/useFormularioComentario.ts` y después
`components/peliculas/FormularioComentario.tsx`.
ARCHIVO 1: `hooks/useFormularioComentario.ts` (capa 3)
Lleva 'use client'. Usa SOLO useState y useRef. Recibe `peliculaId: string`.
Exporta la constante MAX_TEXTO = 300 y la función useFormularioComentario.
Es el único que llama a crearComentario de '@/actions/acciones-comentarios' y el
único que usa toast de sonner. Mismo patrón que useFormularioPelicula:
- useState `enviando` (boolean) y useState `caracteres` (number).
- useRef al <form> para limpiarlo con formularioRef.current?.reset() al acertar.
- manejarEnvio(evento): preventDefault, construye el FormData con
 new FormData(evento.currentTarget) y llama con await a
 crearComentario(datosFormulario).
- Tras el await: si exito, toast.success, reset del formulario y contador a 0;
 si no, toast.error con el mensaje que devuelve la acción.
Devuelve { enviando, caracteres, formularioRef, contarCaracteres, manejarEnvio }.
ARCHIVO 2: `components/peliculas/FormularioComentario.tsx` (capa 4)
Lleva 'use client'. Recibe `peliculaId: string`. Solo llama al hook y pinta.
- <form ref={formularioRef} onSubmit={manejarEnvio}> y NUNCA <form action=...>.
- Un <input type="hidden" name="peliculaId" value={peliculaId}> para que viaje
 en el FormData.
- Un <textarea name="texto"> de 3 filas, maxLength={MAX_TEXTO}, placeholder
 "Escribe tu comentario", con onChange={contarCaracteres} y debajo
 "caracteres/MAX_TEXTO" que se ponga en color de error al llegar al máximo.
- El Boton de '@/components/ui/Boton' con el icono MessageSquarePlus, texto
 "Comentar" y cargando={enviando}.