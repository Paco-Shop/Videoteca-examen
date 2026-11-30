Petición 19. Siguiendo las 21 reglas, créame DOS archivos. El hook
`hooks/useCerrarSesion.ts` YA EXISTE: exporta useCerrarSesion(), que devuelve
{ saliendo, manejarClic }.
ARCHIVO 1: `components/nav/BotonSalir.tsx`
Lleva 'use client'. Solo llama a useCerrarSesion() y pinta el Boton de
'@/components/ui/Boton' con el icono LogOut, texto "Salir", variante fantasma y
cargando={saliendo}. No recibe ninguna prop.
ARCHIVO 2: `components/nav/BarraNavegacion.tsx` — archivo COMPLETO actualizado
a partir del que ya tengo (que tiene el nombre "Videoteca" y los enlaces
"Todas" a / y "Vistas" a /vistas).
Es un Server Component asíncrono: SIN 'use client'. Importa obtenerUsuario de
'@/lib/sesion' y lo llama con await.
- Si NO hay usuario: a la derecha, dos enlaces (Link de next/link): "Entrar" a
 /login y "Crear cuenta" a /registro.
- Si hay usuario: a la derecha, su nombre (usuario.name), y si
 usuario.rol === 'admin' una etiqueta pequeña con el texto "admin" en
 bg-acento con text-texto-sobre-acento, y luego el BotonSalir de
 '@/components/nav/BotonSalir'.
- El enlace "Vistas" solo se muestra si hay usuario.
Mantén los colores de la paleta y que en móvil no se desborde.