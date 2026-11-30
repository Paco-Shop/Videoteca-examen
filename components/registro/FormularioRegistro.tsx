
'use client'

import { useRegistro, MIN_CONTRASENA } from '@/hooks/useRegistro'
import Boton from '@/components/ui/Boton'
import { UserPlus, ShieldCheck } from 'lucide-react'

const clasesInput =
  'w-full rounded-xl border border-borde-secundario bg-superficie px-4 py-3.5 text-texto placeholder:text-texto-terciario outline-none transition focus:border-primario focus:ring-2 focus:ring-primario/20'

export function FormularioRegistro() {
  const {
    paso,
    enviando,
    email,
    manejarEnvioDatos,
    manejarEnvioCodigo,
    reenviarCodigo,
  } = useRegistro()

  if (paso === 'datos') {
    return (
      <form onSubmit={manejarEnvioDatos} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="nombre" className="text-sm font-medium text-texto">
            Nombre
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            placeholder="Tu nombre"
            autoComplete="name"
            className={clasesInput}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium text-texto">
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="tu@email.com"
            autoComplete="email"
            className={clasesInput}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="contrasena"
            className="text-sm font-medium text-texto"
          >
            Contraseña
          </label>
          <input
            id="contrasena"
            name="contrasena"
            type="password"
            minLength={MIN_CONTRASENA}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            className={clasesInput}
          />
          <p className="text-xs text-texto-terciario">
            Utiliza al menos {MIN_CONTRASENA} caracteres.
          </p>
        </div>

        <div className="pt-2">
          <Boton
            type="submit"
            icono={UserPlus}
            cargando={enviando}
          >
            Crear cuenta
          </Boton>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={manejarEnvioCodigo} className="flex flex-col gap-5">
      <div className="rounded-xl bg-superficie-secundaria px-4 py-5 text-center">
        <div className="mb-3 flex justify-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primario/10 text-primario">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <p className="text-sm leading-6 text-texto-secundario">
          Hemos enviado un código de 6 dígitos a{' '}
          <span className="font-semibold text-texto">{email}</span>.
          Introduce el código para verificar tu correo.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="codigo"
          className="text-center text-sm font-medium text-texto"
        >
          Código de verificación
        </label>
        <input
          id="codigo"
          name="codigo"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          className="w-full rounded-xl border border-borde-secundario bg-superficie px-3 py-5 text-center text-3xl font-bold tracking-[0.65em] text-texto outline-none transition placeholder:text-texto-terciario focus:border-primario focus:ring-2 focus:ring-primario/20"
        />
        <p className="text-center text-xs text-texto-terciario">
          Introduce los seis dígitos recibidos por correo.
        </p>
      </div>

      <div className="pt-1">
        <Boton
          type="submit"
          icono={ShieldCheck}
          cargando={enviando}
        >
          Verificar
        </Boton>
      </div>

      <button
        type="button"
        onClick={reenviarCodigo}
        className="self-center rounded-lg px-3 py-2 text-sm font-medium text-texto-secundario transition hover:bg-superficie-secundaria hover:text-primario focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primario"
      >
        Reenviar código
      </button>
    </form>
  )
}
