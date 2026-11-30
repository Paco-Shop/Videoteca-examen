Petición 16. Siguiendo las 21 reglas, y en especial la 20, créame
`actions/acciones-comentarios.ts`.
Empieza con 'use server'. Importa el tipo ResultadoAccion de
'@/actions/acciones-peliculas' (NO lo redefinas) y obtenerUsuario de
'@/lib/sesion'.
Necesito dos funciones:
 1. `crearComentario(datosFormulario: FormData)`
 - Primera línea: obtener el usuario. Si no hay sesión, devuelve
 { exito: false, mensaje: 'Tienes que iniciar sesión para comentar.' }
 SIN tocar la base de datos.
 - Lee `peliculaId` y `texto` del FormData.
 - Valida: el texto no puede estar vacío ni pasar de 300 caracteres.
 - Crea el comentario con usuarioId = usuario.id. El usuarioId NUNCA se lee
 del FormData: se toma de la sesión.
 - revalidatePath(`/peliculas/${peliculaId}`).
2. `borrarComentario(id: string)`
 - Comprueba la sesión igual que arriba.
 - Busca el comentario. Si no existe, mensaje de error.
 - Permiso: solo puede borrarlo su autor (comentario.usuarioId === usuario.id)
 o un administrador (usuario.rol === 'admin'). Si no, devuelve
 { exito: false, mensaje: 'No puedes borrar un comentario que no es tuyo.' }
 - Si puede, lo borra y hace revalidatePath de la ficha de su película.
Las dos devuelven Promise<ResultadoAccion> y envuelven Prisma en try/catch con
mensajes en español.