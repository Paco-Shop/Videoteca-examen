Petición 17. Siguiendo las 21 reglas, créame DOS archivos. El hook
`hooks/useRegistro.ts` YA EXISTE y NO hay que tocarlo: exporta
`useRegistro()`, que devuelve { paso, enviando, email, manejarEnvioDatos,
manejarEnvioCodigo, reenviarCodigo }, y la constante MIN_CONTRASENA.
`paso` vale 'datos' o 'codigo'.
ARCHIVO 1: `components/registro/FormularioRegistro.tsx` (capa 4)
Lleva 'use client'. NO usa useState, useRef, useEffect ni toast, y NO importa
nada de '@/actions' ni de '@/lib': solo llama a useRegistro() de
'@/hooks/useRegistro' y pinta lo que le devuelve.
- Si paso === 'datos', pinta un <form onSubmit={manejarEnvioDatos}> con:
 - <input name="nombre" type="text"> con placeholder "Tu nombre"
 - <input name="email" type="email" required> con placeholder "tu@email.com"
 - <input name="contrasena" type="password" minLength={MIN_CONTRASENA}> con
 placeholder "Contraseña (mínimo 8 caracteres)"
 - El botón de enviar es el componente Boton de '@/components/ui/Boton' con el
 icono UserPlus de lucide-react, texto "Crear cuenta" y cargando={enviando}.
- Si paso === 'codigo', pinta un <form onSubmit={manejarEnvioCodigo}> con:
 - Un texto que diga que se ha enviado un código de 6 dígitos a {email}.
 - <input name="codigo" inputMode="numeric" autoComplete="one-time-code"
 maxLength={6}> centrado, con letra grande y espaciada, y
 placeholder "000000".
 - El botón de enviar con el icono ShieldCheck, texto "Verificar" y
 cargando={enviando}.
 - Debajo, un <button type="button" onClick={reenviarCodigo}> discreto con el
 texto "Reenviar código".
ARCHIVO 2: `app/registro/page.tsx` (ruta /registro)
Server Component: sin 'use client'. Lleva export const dynamic = 'force-dynamic'.
Importa obtenerUsuario de '@/lib/sesion' y, si ya hay sesión, hace
redirect('/') de 'next/navigation' (quien ya ha entrado no tiene que
registrarse). Si no hay sesión, muestra un título, el FormularioRegistro y un
enlace a /login con el texto "Ya tengo cuenta" (componente Link de next/link).