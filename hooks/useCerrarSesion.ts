'use client'
import { useState } from 'react'
import { toast } from 'sonner'
import { clienteAuth } from '@/lib/auth-cliente'
export function useCerrarSesion() {
 const [saliendo, setSaliendo] = useState(false)
 async function manejarClic() {
 setSaliendo(true)
 const { error } = await clienteAuth.signOut()
 if (error) {
 setSaliendo(false)
 toast.error('No se pudo cerrar la sesión.')
 return
 }
 window.location.href = '/'
 }
 return { saliendo, manejarClic }
}