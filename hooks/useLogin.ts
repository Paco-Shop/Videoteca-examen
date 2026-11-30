'use client'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { clienteAuth } from '@/lib/auth-cliente'
export function useLogin() {
 const [paso, setPaso] = useState<'credenciales' | 'codigo' | 'verificarEmail'>
('credenciales')
 const [enviando, setEnviando] = useState(false)
 // El email se pinta en pantalla, asi que va en estado.
 // La contrasena no se pinta: esa vive solo en el ref.
 const [email, setEmail] = useState('')
 const credencialesRef = useRef({ email: '', contrasena: '' })
 // PASO 1: email y contraseña.
 async function manejarEnvioCredenciales(evento:
React.FormEvent<HTMLFormElement>) {
 evento.preventDefault()
 const datosFormulario = new FormData(evento.currentTarget)
 // Se llama `correo` para no tapar el estado `email` de arriba.
 const correo = String(datosFormulario.get('email') ?? '').trim()
 const contrasena = String(datosFormulario.get('contrasena') ?? '')
 credencialesRef.current = { email: correo, contrasena }
 setEmail(correo)
 setEnviando(true)
 const { data, error } = await clienteAuth.signIn.email({ email: correo,
password: contrasena })
 setEnviando(false)
 if (error) {
 // 403 = contraseña correcta, pero el email no está verificado.
 if (error.status === 403) {
 setPaso('verificarEmail')
 toast.error('Tienes que verificar tu email. Te hemos enviado un código.')
 return
 }
 toast.error('Email o contraseña incorrectos.')
 return
 }
 // Con doble factor, la sesión NO se abre todavía: espera el código.
 if (data && 'twoFactorRedirect' in data && data.twoFactorRedirect) {
 setEnviando(true)
 const envio = await clienteAuth.twoFactor.sendOtp()
 setEnviando(false) 
 if (envio.error) {
 toast.error('No hemos podido enviarte el código. Inténtalo otra vez.')
 return
 }
 setPaso('codigo')
 toast.success('Te hemos enviado un código de 6 dígitos a tu email.')
 return
 }
 window.location.href = '/'
 }
 // PASO 2: el código del segundo factor.
 async function manejarEnvioCodigo(evento: React.FormEvent<HTMLFormElement>) {
 evento.preventDefault()
 const codigo = String(new FormData(evento.currentTarget).get('codigo') ??
'').trim()
 if (codigo.length !== 6) {
 toast.error('El código tiene 6 dígitos.')
 return
 }
 setEnviando(true)
 const { error } = await clienteAuth.twoFactor.verifyOtp({ code: codigo })
 setEnviando(false)
 if (error) {
 toast.error('El código no es válido o ha caducado.')
 return
 }
 window.location.href = '/'
 }
 // PASO 2 alternativo: verificar el email pendiente y entrar.
 async function manejarEnvioCodigoEmail(evento: React.FormEvent<HTMLFormElement>)
{
 evento.preventDefault()
 const codigo = String(new FormData(evento.currentTarget).get('codigo') ??
'').trim()
 const { email: correo, contrasena } = credencialesRef.current
 if (codigo.length !== 6) {
 toast.error('El código tiene 6 dígitos.')
 return
 }
 setEnviando(true); const verificacion = await clienteAuth.emailOtp.verifyEmail({ email: correo,
otp: codigo })
 if (verificacion.error) {
 setEnviando(false)
 toast.error('El código no es válido o ha caducado.')
 return
 }
 const acceso = await clienteAuth.signIn.email({ email: correo, password:
contrasena })
 if (acceso.error) {
 setEnviando(false)
 toast.error('Email verificado. Vuelve a intentar entrar.')
 setPaso('credenciales')
 return
 }
 if (acceso.data && 'twoFactorRedirect' in acceso.data &&
acceso.data.twoFactorRedirect) {
 await clienteAuth.twoFactor.sendOtp()
 setEnviando(false)
 setPaso('codigo')
 toast.success('Te hemos enviado un código de 6 dígitos a tu email.')
 return
 }
 await clienteAuth.twoFactor.enable({ password: contrasena, method: 'otp' })
 window.location.href = '/'
 }
 async function reenviarCodigo() {
 const { error } =
 paso === 'codigo'
 ? await clienteAuth.twoFactor.sendOtp()
 : await clienteAuth.emailOtp.sendVerificationOtp({
 email: credencialesRef.current.email,
 type: 'email-verification',
 })
 if (error) {
 toast.error('No hemos podido reenviar el código. Espera un minuto.')
 return
 }
 toast.success('Código reenviado.')
 }
 return {
 paso,
 enviando,
 email,
 manejarEnvioCredenciales,
 manejarEnvioCodigo,
 manejarEnvioCodigoEmail,
reenviarCodigo,
 }
}