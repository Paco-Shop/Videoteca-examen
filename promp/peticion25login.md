Petición 25. Siguiendo las 21 reglas, y en especial la 20, dame el archivo
COMPLETO actualizado de `actions/acciones-peliculas.ts`.
Cambia SOLO lo relativo a las vistas; crearPelicula y borrarPelicula se quedan
como están (el catálogo sigue siendo compartido).
1. Añade el import de obtenerUsuario de '@/lib/sesion'.
2. La función auxiliar `refrescarPaginas()` ahora recibe un peliculaId opcional
 y revalida: '/', '/vistas', '/no-vistas' y, si le llega el id, también
 `/peliculas/${peliculaId}`.
3. `alternarVista(peliculaId: string)` se reescribe entera:
 - Primera línea: const usuario = await obtenerUsuario(). Si no hay sesión,
 devuelve { exito: false, mensaje: 'Tienes que iniciar sesión para marcar
 películas.' } SIN tocar la base de datos.
 - Busca si ya existe la marca de ESE usuario para ESA película:
 prisma.vista.findFirst({ where: { usuarioId: usuario.id, peliculaId } }).
 - Si existe, bórrala con deleteMany({ where: { usuarioId: usuario.id,
peliculaId } }).
 Si no existe, créala con create({ data: { usuarioId: usuario.id, peliculaId }
}).
 - El usuarioId SIEMPRE sale de la sesión, nunca de un parámetro.
 - Llama a refrescarPaginas(peliculaId) y devuelve el mensaje 'Marcada como
 vista.' o 'Marcada como pendiente.' según lo que haya hecho.
 - Todo dentro de try/catch, devolviendo ResultadoAccion.
La función sigue recibiendo un solo argumento (el id de la película).
