Petición 18. Siguiendo las 21 reglas, créame DOS archivos. El hook
`hooks/useLogin.ts` YA EXISTE y NO hay que tocarlo: exporta `useLogin()`, que
devuelve { paso, enviando, email, manejarEnvioCredenciales, manejarEnvioCodigo,
manejarEnvioCodigoEmail, reenviarCodigo }. `paso` vale 'credenciales',
'codigo' o 'verificarEmail'.
ARCHIVO 1: `components/login/FormularioLogin.tsx` (capa 4)
Lleva 'use client'. NO usa useState, useRef, useEffect ni toast y no importa
nada de '@/lib': solo llama a useLogin() y pinta.
- Si paso === 'credenciales': <form onSubmit={manejarEnvioCredenciales}> con
 <input name="email" type="email" required> y
 <input name="contrasena" type="password" required>, y el Boton de
 '@/components/ui/Boton' con el icono LogIn, texto "Entrar" y
 cargando={enviando}.
- Si paso === 'codigo': <form onSubmit={manejarEnvioCodigo}> con el input
 name="codigo" (inputMode="numeric", autoComplete="one-time-code",
 maxLength={6}, centrado y con letra grande), el Boton con icono ShieldCheck y
 texto "Entrar", y un <button type="button" onClick={reenviarCodigo}> con
 "Reenviar código". Explica arriba que el código se ha enviado a {email}.
- Si paso === 'verificarEmail': lo mismo pero con onSubmit=
{manejarEnvioCodigoEmail}
 y un texto que avise de que falta verificar el email antes de entrar.
ARCHIVO 2: `app/login/page.tsx` (ruta /login)
Server Component: sin 'use client'. Lleva export const dynamic = 'force-dynamic'.
Si obtenerUsuario() de '@/lib/sesion' devuelve un usuario, redirect('/').
Si no, muestra el título, el FormularioLogin y un enlace a /registro con el
texto "No tengo cuenta" (Link de next/link).