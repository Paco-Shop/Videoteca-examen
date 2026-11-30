"use client";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { clienteAuth } from "@/lib/auth-cliente";
export const MIN_CONTRASENA = 8;
export function useRegistro() {
  const [paso, setPaso] = useState<"datos" | "codigo">("datos");
  const [enviando, setEnviando] = useState(false);
  const [email, setEmail] = useState("");
  // La contraseña se guarda en memoria solo hasta terminar el registro.
  const contrasenaRef = useRef("");
  // PASO 1: crear la cuenta. Better Auth manda el código de 6 dígitos al email.
  async function manejarEnvioDatos(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datosFormulario = new FormData(evento.currentTarget);
    const nombre = String(datosFormulario.get("nombre") ?? "").trim();
    const correo = String(datosFormulario.get("email") ?? "").trim();
    const contrasena = String(datosFormulario.get("contrasena") ?? "");
    if (nombre === "") {
      toast.error("Escribe tu nombre.");
      return;
    }
    if (contrasena.length < MIN_CONTRASENA) {
      toast.error(`La contraseña necesita ${MIN_CONTRASENA} caracteres como
mínimo.`);
      return;
    }
    setEnviando(true);
    const { error } = await clienteAuth.signUp.email({
      name: nombre,
      email: correo,
      password: contrasena,
    });
    setEnviando(false);
    if (error) {
      toast.error(error.message ?? "No se pudo crear la cuenta.");
      return;
    }
    setEmail(correo);
    contrasenaRef.current = contrasena;
    setPaso("codigo");
    toast.success("Te hemos enviado un código de 6 dígitos a tu email.");
  }
  // PASO 2: verificar el email, entrar y activar el doble factor.
  async function manejarEnvioCodigo(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const codigo = String(
      new FormData(evento.currentTarget).get("codigo") ?? "",
    ).trim();
    if (codigo.length !== 6) {
      toast.error("El código tiene 6 dígitos.");
      return;
    }
    setEnviando(true);
    const verificacion = await clienteAuth.emailOtp.verifyEmail({
      email,
      otp: codigo,
    });
    if (verificacion.error) {
        setEnviando(false);
    toast.error("El código no es válido o ha caducado. Pide otro.");
    return;
  }
  const acceso = await clienteAuth.signIn.email({
    email,
    password: contrasenaRef.current,
  });
  if (acceso.error) {
    setEnviando(false);
    toast.error("Email verificado. Entra desde la página de login.");
    window.location.href = "/login";
    return;
  }
  // Activa el doble factor para TODOS los logins siguientes.
  const segundoFactor = await clienteAuth.twoFactor.enable({
    password: contrasenaRef.current,
    method: "otp",
  });
  contrasenaRef.current = "";
  if (segundoFactor.error) {
    toast.error(
        "Cuenta creada, pero no hemos podido activar el doble factor."
    );
  } else {
    toast.success("¡Cuenta creada! Bienvenido a Videoteca.");
  }
  window.location.href = "/";
}
async function reenviarCodigo() {
  const { error } = await clienteAuth.emailOtp.sendVerificationOtp({
    email,
    type: "email-verification",
  });
  if (error) {
    toast.error("No hemos podido reenviar el código. Espera un minuto.");
    return;
  }
  toast.success("Código reenviado.");
}
return {
  paso,
  enviando,
  email,
  manejarEnvioDatos,
  manejarEnvioCodigo,
  reenviarCodigo,
};
}