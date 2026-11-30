import nodemailer from 'nodemailer'

const usuario = process.env.GMAIL_USUARIO
const contrasenaApp = process.env.GMAIL_CONTRASENA_APP

const transporte = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: usuario,
    pass: contrasenaApp,
  },
})

export async function enviarCodigo(email: string, codigo: string, asunto: string) {
  // Red de seguridad para desarrollo: si falta la configuración de Gmail,
  // el código se imprime en la terminal del `npm run dev` en vez de perderse.
  if (!usuario || !contrasenaApp) {
    console.log(`\n[CORREO SIN CONFIGURAR] ${asunto}\n  Para: ${email}\n  Código: ${codigo}\n`)
    return
  }

  await transporte.sendMail({
    from: `Videoteca <${usuario}>`,
    to: email,
    subject: asunto,
    text: `Tu código es ${codigo}. Caduca en 10 minutos. Si no has sido tú, ignora este mensaje.`,
    html: `
      <div style="font-family: system-ui, sans-serif; line-height: 1.5">
        <h2>Videoteca</h2>
        <p>Tu código de 6 dígitos es:</p>
        <p style="font-size: 32px; font-weight: 700; letter-spacing: 6px">${codigo}</p>
        <p>Caduca en 10 minutos y solo se puede usar una vez.</p>
        <p style="color: #666">Si no has sido tú, ignora este mensaje.</p>
      </div>
    `,
  })
}
