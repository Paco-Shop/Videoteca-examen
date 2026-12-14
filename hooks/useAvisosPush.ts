'use client'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { clienteAuth } from '@/lib/auth-cliente'
import { guardarSuscripcion, yaAceptoAvisos } from '@/actions/acciones-push'
// La clave PÚBLICA de VAPID. Va con prefijo NEXT_PUBLIC_ porque el navegador
// la necesita para suscribirse, y no pasa nada: es pública por diseño. Con
// ella el navegador comprueba que los avisos vienen de este servidor y no de
// otro que haya robado la dirección de la suscripción.
const CLAVE_PUBLICA = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
/**
* Los estados posibles. No son un capricho: cada uno sale de una combinación
* distinta de las TRES cosas independientes que hay que mirar (y que la mitad
* de los tutoriales confunden en una sola):
*
* 1. El PERMISO del navegador → Notification.permission
* 2. La SUSCRIPCIÓN del dispositivo → registration.pushManager
* 3. La DECISIÓN del usuario → nuestra base de datos
*/
export type EstadoAvisos =
 | 'comprobando' // todavía no se sabe nada
 | 'suscrito' // ya está, no hay nada que preguntar
 | 'preguntar' // hay que pedírselo
 | 'bloqueado' // dijo NO al navegador: desde la web no se puede deshacer
 | 'oculto' // dijo "no, gracias" a nuestro modal en esta visita
// Faltan dos casos de la lista de arriba: "no hay sesión" y "este navegador no
// sabe hacer push". NO son estados, y es a propósito: los dos se SABEN sin
// preguntar a nadie, así que guardarlos en un useState obligaría a llamar a
// setEstado dentro del cuerpo del efecto, y eso el linter de React lo da como
// ERROR (es la regla 35 de la guía anterior). En los dos casos no hay nada que
// hacer, así que el efecto se va sin tocar nada y el estado se queda en
// 'comprobando', que ya hace que el modal no se pinte.
function haySoporte(): boolean {
 return (
 'serviceWorker' in navigator &&
 'PushManager' in window &&
 'Notification' in window
 )
}
/**
* Toda la lógica de los avisos push del lado del navegador.
*
* El componente que lo use solo pinta: aquí está TODO el cálculo.
*/
export function useAvisosPush() {
 // La sesión en el cliente, de Better Auth. `isPending` es imprescindible:
 // mientras se está comprobando, `data` es null y parecería que no hay nadie.
 const { data: sesion, isPending } = clienteAuth.useSession()
 // Solo el identificador, no el objeto entero: el objeto de la sesión es
 // nuevo en cada renderizado y el efecto de abajo se repetiría sin parar.
 const usuarioId = sesion?.user.id ?? null
 const [estado, setEstado] = useState<EstadoAvisos>('comprobando')
 const [activando, setActivando] = useState(false)
 // ¿Este usuario ya aceptó los avisos en algún otro dispositivo? Sale de la
 // base de datos, y sirve para no volver a explicarle lo que ya decidió.
 const [yaDijoSiAntes, setYaDijoSiAntes] = useState(false)
 /**
 * Manda la suscripción al servidor. La convierte con `toJSON()` porque un
 * objeto PushSubscription es una clase del navegador y NO se puede pasar tal
 * cual a una Server Action: hay que mandar datos planos.
 */
 const guardar = useCallback(async (suscripcion: PushSubscription) => {
 const datos = suscripcion.toJSON()
 if (!datos.endpoint || !datos.keys?.p256dh || !datos.keys?.auth) {
 return false
 }
 const resultado = await guardarSuscripcion({
 endpoint: datos.endpoint,
 p256dh: datos.keys.p256dh,
 auth: datos.keys.auth,
 })
 return resultado.exito
 }, [])
 /**
 * Suscribe este navegador. OJO: si el permiso todavía no está concedido,
 * esta llamada es la que hace salir el diálogo del navegador, y por eso solo
* se puede llamar desde un clic del usuario (Firefox y Safari la rechazan si
 * no viene de un gesto).
 */
 const suscribir = useCallback(async () => {
 try {
 // `ready` espera al service worker que YA registró Serwist. No se vuelve
 // a registrar nada: habría dos y se pelearían.
 const registro = await navigator.serviceWorker.ready
 const suscripcion = await registro.pushManager.subscribe({
 // Obligatorio: promete que cada aviso se le enseña al usuario. Los
 // navegadores no permiten push silencioso.
 userVisibleOnly: true,
 // La clave se pasa como texto base64url tal cual. Casi todos los
 // tutoriales (y la documentación de Next) convierten esto a Uint8Array
 // con una función de 12 líneas: ya no hace falta, el navegador acepta
 // la cadena directamente.
 applicationServerKey: CLAVE_PUBLICA,
 })
 return await guardar(suscripcion)
 } catch {
 // Lo normal aquí es que el usuario haya dicho "Bloquear" en el diálogo.
 return false
 }
 }, [guardar])
 // El efecto que decide qué hacer al entrar en la app con la sesión abierta.
 useEffect(() => {
 // Las tres salidas sin hacer nada, y en este orden:
 // isPending → todavía no se sabe si hay sesión. Si no se esperara, se
 // trataría a un usuario con sesión como si no la tuviera.
 // !usuarioId → no hay nadie dentro: no se pregunta nada a nadie.
 // !haySoporte → el navegador no sabe hacer push (Safari en iPhone sin
 // instalar la app, por ejemplo). No hay nada que ofrecer.
 if (isPending || !usuarioId || !haySoporte()) return
 // Si el componente se desmonta a mitad, no tocamos el estado.
 let cancelado = false
 async function comprobar() {
 const registro = await navigator.serviceWorker.ready
 const suscripcionActual = await registro.pushManager.getSubscription()
 if (cancelado) return
 // CASO 1: este navegador ya está suscrito. Se vuelve a guardar a
 // propósito: así la suscripción queda a nombre de quien acaba de entrar
 // (piensa en dos hermanos que usan el mismo ordenador).
 if (suscripcionActual) {
 await guardar(suscripcionActual)
 if (!cancelado) setEstado('suscrito')
 return
 }
// CASO 2: dijo NO al navegador. Desde la página no se puede volver a
 // preguntar: el permiso se cambia en los ajustes del navegador.
 if (Notification.permission === 'denied') {
 setEstado('bloqueado')
 return
 }
 // CASO 3: el permiso YA está concedido en este navegador, pero no hay
 // suscripción (sesión nueva, o se borraron los datos del sitio). Se
 // suscribe solo, sin preguntar nada y sin ningún diálogo: el usuario ya
 // dio su permiso aquí una vez.
 if (Notification.permission === 'granted') {
 const hecho = await suscribir()
 if (!cancelado) setEstado(hecho ? 'suscrito' : 'preguntar')
 return
 }
 // CASO 4: permiso 'default', o sea nunca se le ha preguntado EN ESTE
 // navegador. Hay que preguntar, y antes mirar si ya aceptó en otro
 // dispositivo para no repetirle la explicación.
 const aceptoAntes = await yaAceptoAvisos()
 if (cancelado) return
 setYaDijoSiAntes(aceptoAntes)
 setEstado('preguntar')
 }
 comprobar()
 return () => {
 cancelado = true
 }
 }, [isPending, usuarioId, guardar, suscribir])
 const activar = useCallback(async () => {
 setActivando(true)
 const hecho = await suscribir()
 setActivando(false)
 if (hecho) {
 setEstado('suscrito')
 toast.success('Avisos activados. Te avisaremos de cada película nueva.')
 return
 }
 if (Notification.permission === 'denied') {
 setEstado('bloqueado')
 toast.error('Has bloqueado los avisos. Puedes cambiarlo en los ajustes del navegador.')
 return
 }
 toast.error('No hemos podido activar los avisos. Inténtalo otra vez.')
 }, [suscribir])
 const rechazar = useCallback(() => {
 setEstado('oculto')
 }, [])
 return {
 // Lo único que necesita saber el componente para decidir si se pinta.
 mostrar: estado === 'preguntar',
 yaDijoSiAntes,
 activando,
 activar,
 rechazar,
 }
}
