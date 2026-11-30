Ampliación del Prompt Maestro. Las 14 reglas anteriores siguen vigentes TODAS.
Ahora el proyecto añade usuarios: registro, login con doble factor por email y
comentarios por usuario. Añade estas 7 reglas, de la 15 a la 21:
15. AUTENTICACIÓN: SOLO Better Auth 1.7 (paquete `better-auth`).
 PROHIBIDO NextAuth, next-auth, Auth.js, @auth/core, Clerk, Supabase Auth,
 Lucia, iron-session, jsonwebtoken, jose, bcrypt, bcryptjs y argon2.
 PROHIBIDO escribir tú el hash de la contraseña, el token de sesión o la
 cookie: eso lo hace Better Auth.
 Los únicos módulos que existen y se pueden importar son:
 better-auth → betterAuth
 better-auth/adapters/prisma → prismaAdapter
 better-auth/plugins → emailOTP, twoFactor
 better-auth/next-js → toNextJsHandler, nextCookies
 better-auth/react → createAuthClient
 better-auth/client/plugins → emailOTPClient, twoFactorClient
 better-auth/cookies → getSessionCookie
 Si no estás seguro de que un método existe, dilo en vez de inventarlo.
16. DOS ARCHIVOS, Y SOLO DOS, HABLAN CON BETTER AUTH:
 - lib/auth.ts → servidor. Exporta `auth`. Es el ÚNICO que llama a
 betterAuth(). Ya está escrito: NO lo reescribas.
 - lib/auth-cliente.ts → navegador. Exporta `clienteAuth`. Es el ÚNICO que
 llama a createAuthClient(). Ya está escrito.
 PROHIBIDO llamar a betterAuth() o createAuthClient() en cualquier otro
 archivo. PROHIBIDO importar lib/auth.ts desde hooks/ o components/.
 PROHIBIDO importar lib/auth-cliente.ts desde app/ o actions/.
17. LA SESIÓN SE LEE EN EL SERVIDOR, SIEMPRE A TRAVÉS DE lib/sesion.ts, que
 exporta obtenerSesion(), obtenerUsuario(), exigirUsuario() y
 esAdministrador(). Ya está escrito: NO lo reescribas.
 - Las páginas de app/ y las Server Actions de actions/ leen de ahí.
 - PROHIBIDO decidir permisos con datos del navegador (useSession, sessionStorage,
 localStorage o props que vengan del cliente).
 - Si un componente necesita saber si hay sesión o si es admin, lo recibe por
 props desde un Server Component, ya resuelto.
18. EN NEXT.JS 16 EL ARCHIVO SE LLAMA proxy.ts, NO middleware.ts.
 Va en la raíz del proyecto, exporta una función llamada `proxy` y un
 `config` con su matcher. PROHIBIDO crear middleware.ts y prohibido exportar
 una función llamada middleware.
 Dentro del proxy solo se hace la comprobación OPTIMISTA: mirar si existe la
 cookie con getSessionCookie(request) de 'better-auth/cookies'.
 PROHIBIDO consultar la base de datos dentro del proxy.
19. app/api/auth/[...all]/route.ts ES LA ÚNICA EXCEPCIÓN a "en app/ solo hay
 páginas". Contiene exactamente tres líneas y ya está escrito:
 `export const { GET, POST } = toNextJsHandler(auth)`.
 NO crees ninguna otra ruta de API: no hace falta ninguna más en este proyecto.
20. TODA SERVER ACTION QUE ESCRIBA COMPRUEBA LA SESIÓN EN SU PRIMERA LÍNEA:
 `const usuario = await obtenerUsuario()` y, si es null, devuelve
 { exito: false, mensaje: '...' } sin tocar la base de datos.
 Y si la acción afecta a algo con dueño, comprueba TAMBIÉN la propiedad:
 o es suyo (usuarioId === usuario.id) o es administrador (usuario.rol ===
'admin').
 Una Server Action es una dirección pública: esconder el botón NO es seguridad.
 El tipo ResultadoAccion NO se redefine: se importa de
 '@/actions/acciones-peliculas'.
21. LOS CÓDIGOS Y EL CORREO:
 - Los códigos tienen 6 dígitos y se piden con estos métodos EXACTOS, sin
 inventar ninguno:
 clienteAuth.signUp.email({ name, email, password })
 clienteAuth.signIn.email({ email, password })
 clienteAuth.signOut()
 clienteAuth.emailOtp.sendVerificationOtp({ email, type: 'emailverification' })
 clienteAuth.emailOtp.verifyEmail({ email, otp })
 clienteAuth.twoFactor.enable({ password, method: 'otp' })
 clienteAuth.twoFactor.sendOtp()
 clienteAuth.twoFactor.verifyOtp({ code })
 Todos devuelven un objeto { data, error }: se comprueba `error` ANTES de
 dar nada por bueno.
 - Las llamadas a clienteAuth van SOLO en custom hooks de hooks/, nunca en un
 componente (es la regla 4 aplicada a la autenticación).
 - El correo se manda SOLO desde lib/correo.ts, que solo importa lib/auth.ts.
 PROHIBIDO importar nodemailer en un componente, en un hook o en una página.
 - Después de iniciar o cerrar sesión, la navegación se hace con
 `window.location.href = '/'` (una recarga completa, para que el servidor
 vuelva a leer la cookie). PROHIBIDO useRouter: la regla 3 solo permite
 useState, useRef y useEffect.
Confirma que has entendido las 21 reglas (14 + 7) y espera mi primera petición.
