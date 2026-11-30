import { createAuthClient } from 'better-auth/react'
import { emailOTPClient, twoFactorClient } from 'better-auth/client/plugins'

export const clienteAuth = createAuthClient({
  plugins: [emailOTPClient(), twoFactorClient()],
})
