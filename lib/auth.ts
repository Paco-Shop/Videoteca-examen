import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { emailOTP, twoFactor } from 'better-auth/plugins'
import { nextCookies } from 'better-auth/next-js'
import  prisma  from '@/lib/prisma'
import { enviarCodigo } from '@/lib/correo'

export const auth = betterAuth({
  appName: 'Videoteca',

  // Dónde se guardan usuarios, sesiones y códigos: tu misma base de datos,
  // a través del cliente de Prisma que ya tenías.
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),

  // Registro y login con email y contraseña.
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Sin email verificado no se puede entrar: el intento devuelve un 403.
    requireEmailVerification: true,
  },

  // Cuándo se manda el correo de verificación del email.
  emailVerification: {
    sendOnSignUp: true, // al registrarse
    sendOnSignIn: true, // y otra vez si intenta entrar sin haber verificado
  },

  // Campos propios del usuario, además de los que trae Better Auth.
  user: {
    additionalFields: {
      rol: {
        type: 'string',
        required: false,
        defaultValue: 'usuario', // todo el mundo nace como 'usuario'
        input: false, // IMPORTANTE: nadie puede mandar su rol en el registro
      },
    },
  },

  plugins: [
    // CÓDIGO 1: el de verificar el email al registrarse.
    emailOTP({
      otpLength: 6,
      expiresIn: 600, // en SEGUNDOS: 10 minutos
      // Convierte el correo de verificación (que por defecto llevaría un
      // enlace) en un código de 6 dígitos.
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP({ email, otp, type }) {
        const asunto =
          type === 'email-verification'
            ? 'Verifica tu email en Videoteca'
            : 'Tu código de acceso a Videoteca'
        await enviarCodigo(email, otp, asunto)
      },
    }),

    // CÓDIGO 2: el segundo factor de cada login.
    twoFactor({
      otpOptions: {
        digits: 6,
        period: 10, // en MINUTOS: 10 minutos
        async sendOTP({ user, otp }) {
          await enviarCodigo(user.email, otp, 'Tu código para entrar en Videoteca')
        },
      },
    }),

    // Deja que Better Auth escriba cookies desde Server Actions.
    // TIENE que ser el último plugin de la lista.
    nextCookies(),
  ],
})
