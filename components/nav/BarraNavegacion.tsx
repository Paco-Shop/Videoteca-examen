import Link from 'next/link'
import { obtenerUsuario } from '@/lib/sesion'
import { BotonSalir } from './BotonSalir'
import { EnlaceCarrito } from './EnlaceCarrito'


// Navegación principal de la web: se pinta una sola vez, en app/layout.tsx,
// así que aparece en todas las rutas.
export async function BarraNavegacion() {
  const usuario = await obtenerUsuario()

  return (
    <nav className="border-b border-borde">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 text-sm font-medium">
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/" className="hover:underline">
            Todas
          </Link>

          {/* Siempre visible, también sin sesión: la tienda se puede mirar sin
              cuenta, y esconder el enlace sería esconder el catálogo. */}
          <Link href="/tienda" className="hover:underline">
            Tienda
          </Link>

          {usuario && (
            <>
              <Link href="/vistas" className="hover:underline">
                Vistas
              </Link>

              <Link href="/no-vistas" className="hover:underline">
                No vistas
              </Link>

              <Link href="/pedidos" className="hover:underline">
                Pedidos
              </Link>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {usuario ? (
            <>
              <EnlaceCarrito usuarioId={usuario.id} />

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-texto-secundario">
                  {usuario.name}
                </span>

                {usuario.rol === 'admin' && (
                  <span className="rounded-full border border-borde px-2 py-1 text-xs text-texto-secundario">
                    Administrador
                  </span>
                )}
              </div>

              <BotonSalir />
            </>
          ) : (
            <>
              <Link href="/login" className="hover:underline">
                Entrar
              </Link>

              <Link href="/registro" className="hover:underline">
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}