
'use client'


import { LogIn, ShieldCheck } from 'lucide-react'
import Boton from '../ui/Boton'

export function FormularioLogin() {
  const {
    paso,
    enviando,
    email,
    manejarEnvioCredenciales,
    manejarEnvioCodigo,
    manejarEnvioCodigoEmail,
    reenviarCodigo,
  } = useLogin()

  if (paso === 'credenciales') {
    return (
      <form
        onSubmit={manejarEnvioCredenciales}
        className="flex flex-col gap-4"
      >
        <input
          name="email"
          type="email"
          required
          placeholder="tu@email.com"
          className="w-full rounded-xl border border-borde-secundario bg-superficie px-4 py-3 text-texto outline-none transition focus:ring-2 focus:ring-primario"
        />

        <input
          name="contrasena"
          type="password"
          required
          placeholder="Contraseña"
          className="w-full rounded-xl border border-borde-secundario bg-superficie px-4 py-3 text-texto outline-none transition focus:ring-2 focus:ring-primario"
        />

        <Boton
          type="submit"
          icono={LogIn}
          cargando={enviando}
        >
          Entrar
        </Boton>
      </form>
    )
  }

  if (paso === 'codigo') {
    return (
      <form
        onSubmit={manejarEnvioCodigo}
        className="flex flex-col gap-4"
      >
        <p className="text-center text-sm text-texto-secundario">
          Hemos enviado un código de 6 dígitos a{' '}
          <span className="font-medium text-texto">{email}</span>.
          Introduce el código para continuar.
        </p>

        <input
          name="codigo"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          className="w-full rounded-xl border border-borde-secundario bg-superficie px-4 py-4 text-center text-2xl font-semibold tracking-[0.5em] text-texto outline-none transition focus:ring-2 focus:ring-primario"
        />

        <Boton
          type="submit"
          icono={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          cargando={enviando}
        >
          Entrar
        </Boton>

        <button
          type="button"
          onClick={reenviarCodigo}
          className="self-center text-sm text-texto-secundario transition hover:text-primario"
        >
          Reenviar código
        </button>
      </form>
    )
  }

  return (
    <form
      onSubmit={manejarEnvioCodigoEmail}
      className="flex flex-col gap-4"
    >
      <p className="text-center text-sm text-texto-secundario">
        Antes de entrar, necesitas verificar tu dirección de email.
        Hemos enviado un código de verificación a{' '}
        <span className="font-medium text-texto">{email}</span>.
        Introduce el código para continuar.
      </p>

      <input
        name="codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="000000"
        className="w-full rounded-xl border border-borde-secundario bg-superficie px-4 py-4 text-center text-2xl font-semibold tracking-[0.5em] text-texto outline-none transition focus:ring-2 focus:ring-primario"
      />

      <Boton
        type="submit"
        icono={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
        cargando={enviando}
      >
        Entrar
      </Boton>

      <button
        type="button"
        onClick={reenviarCodigo}
        className="self-center text-sm text-texto-secundario transition hover:text-primario"
      >
        Reenviar código
      </button>
    </form>
  )
}
