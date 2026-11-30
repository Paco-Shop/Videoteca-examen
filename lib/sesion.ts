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
