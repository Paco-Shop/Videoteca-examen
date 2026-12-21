// Las ÚNICAS conversiones de dinero del proyecto. El dinero vive siempre en
// céntimos y en un entero (regla 50); solo aquí se pasa de céntimos a texto y
// de texto a céntimos. Si hubiera un `/ 100` suelto por otro archivo, acabaría
// habiendo diez, cada uno redondeando a su manera.
//
// Este archivo NO importa prisma, ni la sesión, ni nada del servidor: solo hace
// cuentas con números. Por eso, y solo por eso, se puede importar desde un
// componente de cliente aunque esté en lib/. La regla de las capas va por lo
// que hay dentro del archivo, no por la carpeta.

// Se crea una sola vez y se reutiliza: construir un Intl.NumberFormat es caro.
// No hace falta ninguna librería de dinero: Intl ya viene en JavaScript, sabe
// poner la coma decimal, el punto de millar y el símbolo detrás como se hace
// en España. Ojo: entre el número y el € pone un espacio duro (carácter 160)
// para que el navegador no parta la línea ahí. No hay que "arreglarlo".
const FORMATO_EUROS = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  // En español, por norma, los números de cuatro cifras no llevan punto de
  // millar (1000,00 €). Se fuerza para que todos los precios se lean igual.
  useGrouping: 'always',
})

// 1250 -> "12,50 €". La división entre 100 solo se hace al pintar, y eso no
// afecta a ninguna cuenta: las sumas se hacen siempre con enteros.
export function formatearPrecio(centimos: number): string {
  return FORMATO_EUROS.format(centimos / 100)
}

// Lo que escribe el admin -> céntimos. Devuelve null en vez de lanzar porque
// un precio mal escrito es un caso previsto, no una excepción: la acción lo
// convierte en un mensaje para la persona.
export function precioACentimos(texto: string): number | null {
  // En un teclado español se escriben tanto la coma como el punto.
  const limpio = texto.trim().replace(',', '.')
  if (limpio === '') return null

  const euros = Number(limpio)
  if (!Number.isFinite(euros) || euros <= 0) return null

  // Se redondea al entero más cercano y NUNCA se trunca hacia abajo: 19.99 * 100
  // da 1998.9999999999998 en coma flotante, y truncar lo dejaría en 1998,
  // perdiendo un céntimo en cada producto. Redondear lo devuelve a 1999, que
  // es lo que escribió el admin.
  return Math.round(euros * 100)
}

// 1250 -> "12.50", con punto y sin símbolo, porque es el formato que entiende
// el value de un <input type="number"> al editar un producto.
export function centimosATexto(centimos: number): string {
  return (centimos / 100).toFixed(2)
}
