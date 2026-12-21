import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'

// Devuelve la sesión completa, o null si no hay nadie dentro.
export async function obtenerSesion() {
  return auth.api.getSession({
    headers: await headers(),
  })
}

// Devuelve solo el usuario, o null.
export async function obtenerUsuario() {
  const sesion = await obtenerSesion()
  return sesion?.user ?? null
}

// Igual que obtenerUsuario, pero si no hay sesión manda al login.
// Úsala en las páginas protegidas: después de llamarla, el usuario existe seguro.
export async function exigirUsuario() {
  const usuario = await obtenerUsuario()
  if (!usuario) {
    redirect('/login')
  }
  return usuario
}

// ¿El que está dentro es administrador?
export async function esAdministrador() {
  const usuario = await obtenerUsuario()
  return usuario?.rol === 'admin'
}

// Como exigirUsuario, pero además exige ser administrador. Es la PRIMERA línea
// de las acciones de producto y de la página de editar, siempre FUERA del
// try/catch: redirect() funciona lanzando una excepción, y un catch se la
// tragaría.
// (a) Esconder el botón del formulario no protege nada: una Server Action es
//     una dirección HTTP que cualquiera puede llamar desde la consola del
//     navegador. Si la comprobación del rol no está en el servidor, no está.
// (b) Con sesión pero sin ser admin se manda al inicio y no al login: pedirle
//     "identifícate" a quien ya lo está sería un callejón sin salida.
// Devuelve el usuario para que quien la llama no tenga que volver a pedirlo.
export async function exigirAdministrador() {
  const usuario = await obtenerUsuario()
  if (!usuario) {
    redirect('/login')
  }
  if (usuario.rol !== 'admin') {
    redirect('/')
  }
  return usuario
}
