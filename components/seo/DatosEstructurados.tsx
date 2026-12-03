import type { Thing, WithContext } from 'schema-dts'
/**
* Inyecta datos estructurados en la página como JSON-LD.
*
* Es un Server Component: no lleva 'use client' y no pinta nada visible.
*
* El .replace() NO es decorativo: convierte cada `<` en su equivalente unicode
* para que un título de película que contenga `</script>` no pueda cerrar la
* etiqueta y colar código en la página (inyección XSS).
*/
export function DatosEstructurados({ datos }: { datos: WithContext<Thing> }) {
return (
<script
type="application/ld+json"
dangerouslySetInnerHTML={{
__html: JSON.stringify(datos).replace(/</g, '\\u003c'),
}}
/>
)
}
