# Marca y dirección visual: Kaled

**Estado:** aprobada por el usuario el 2026-12-21 (logo B, paleta A, sitio de varias páginas). Referencias: `design/lamina-marca.html` y el [prototipo](https://claude.ai/artifact/G6ebzh1hGoTh3QwKcodSEs). Rediseño «piso de baldosas» del 2026-12-25 sobre el mismo logo y colores: [prototipo](https://claude.ai/artifact/L3v7xibjcxzJNwq2YDxA5G). Reemplaza las escenas 3D.

Es la marca del sitio comercial `kaled.dev`: comercial, gráfica y directa. No comparte logo, colores ni tipografía con angel.os, que queda solo en el portafolio.

## Idea

«La tecnología de tu negocio, en orden». El isotipo es una K hecha con una barra y dos cuartos de círculo. Con esas piezas planas se dibujan todas las imágenes del sitio, cortadas en baldosas que empiezan giradas y se ordenan al verse: la frase, contada con movimiento. Los volcanes de Guatemala son el segundo hilo y cierran cada página.

## Logo

Archivos en `public/brand/`: `mark.svg` (fondos claros), `mark-on-dark.svg`, `mark-mono-dark.svg`, `mark-mono-light.svg`, `icon.svg`, `logo-512.png` (datos estructurados) y `share.png`. Cada página dibuja su propia imagen para compartir con `brandImage` (`src/lib/og-image.tsx`): grafito, isotipo, título en Archivo y franja azul; los trabajos añaden su captura. En código, `Mark` y `Logo` de `src/components/brand.tsx`. El nombre va en Besley 600 a la derecha. No girarlo, separar las piezas ni cambiar sus colores.

## Color

Los tokens viven en `src/styles/site.css`, que también asigna la paleta a las variables de shadcn/ui.

| Token   | Valor     | Uso                                    | Contraste                 |
| ------- | --------- | -------------------------------------- | ------------------------- |
| `ink`   | `#1B1D20` | Grafito: texto, cabeceras, logo        | —                         |
| `blue`  | `#2F55FF` | Azul eléctrico: botones, enlaces, foco | Con blanco 5,4            |
| `sky`   | `#7E97FF` | Acento sobre grafito                   | —                         |
| `deep`  | `#2443D6` | CRM, «Sobre mí» y botones al pasar     | Texto secundario 4,6      |
| `mist`  | `#F0F2F6` | Fondo suave                            | Texto secundario 6,1      |
| `pale`  | `#DCE3FF` | Automatizaciones y bloques claros      | —                         |
| `soft`  | `#565B63` | Texto secundario sobre fondos claros   | Ver `mist`                |
| `ash`   | `#C3C7CD` | Texto secundario sobre grafito         | Con el fondo `ink-3`: 7,8 |
| `line`  | `#D3D6DB` | Separadores decorativos                | —                         |
| `input` | `#7C828B` | Borde de campos (variable `--input`)   | —                         |

## Tipografía

**Archivo** 800 para títulos, con su eje de ancho (62 a 125); **Libre Franklin** (400, 600) para texto e interfaz, a 17 px con interlínea 1,6; **Besley** 600 solo en el nombre del logo. Sin mayúsculas sostenidas ni palabras sueltas resaltadas en los títulos.

El titular de la portada llena el ancho: cada renglón usa el tamaño y el ancho de letra de `src/lib/headline.ts`. Las medidas dependen del texto; si cambia `home.title`, `headline.test.ts` falla hasta calcularlas de nuevo, y mientras tanto el sitio muestra el titular corrido.

## Piso de baldosas

`Floor` (`src/components/floor.tsx`) dibuja en un canvas y llena a su contenedor. Los dibujos están en `src/lib/floor/art.ts`, con las piezas del logo, y el giro en `src/lib/floor/engine.ts`. Son decorativos (`aria-hidden`): el texto contiguo dice lo mismo. Sin JavaScript queda el color de fondo.

| Dibujo                               | Dónde                                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `home`                               | Portada                                                                                   |
| `web`, `crm`, `automation`, `system` | Cada servicio, según el ícono elegido en el panel; `system`, también en el error de carga |
| `person`                             | «Una sola persona» y «Sobre mí»                                                           |
| `letter`                             | Contacto: se ordena conforme se llena el formulario                                       |
| `range`                              | Cierre de página                                                                          |
| `missing`                            | Página no encontrada                                                                      |

`design/escenas` conserva el generador de las escenas 3D anteriores; ya no se usa ninguna en el sitio ni en los correos nuevos.

## Relación con la API

- **Servicios:** el ícono decide color y dibujo (`src/lib/tone.ts`), iguales en la portada, el índice, su página y «Siguiente servicio». Un ícono desconocido usa el de sistemas. La fila de la portada se reparte según cuántos haya publicados.
- **Trabajos:** la captura manda y nunca lleva formas de la marca. Con proporción fija pierde la franja de abajo, donde suelen quedar los avisos de cookies. Sin capturas, se muestra el dibujo `web`.
- Una lista vacía muestra su aviso con cotización y WhatsApp.

## Movimiento

Las baldosas se ordenan una vez al entrar en pantalla y algunas giran al pasar el puntero o tocarlas. Nada se repite solo. Con `prefers-reduced-motion` aparecen ya ordenadas.

## Correos

Plantillas de React Email en `apps/api/src/contact/emails`, con el lenguaje del sitio: barra de grafito con el logo, dibujo a todo el ancho, título grande, bloques de color de borde a borde y botón con un cuarto de círculo. La confirmación muestra los pasos en escalera, como «Cómo trabajo» en teléfono; el aviso, los datos en filas y el mensaje sobre `pale`.

Las imágenes se sirven desde `public/brand/email` en PNG o JPG, porque Gmail no muestra SVG. `sobre.png` y `portada.png` son los dibujos `letter` y `home` a 1200 px de ancho. `contacto.jpg` ya no se usa en correos nuevos, pero no se borra: los ya enviados la cargan. Los clientes de correo no cargan las fuentes de la marca y usan Helvetica y Georgia (solo en el logo).

## Composición

- Bloques de color planos, de borde a borde y sin separación entre ellos. Sin tarjetas, sombras ni degradados.
- Barra de grafito fija, con cada enlace como una baldosa; la página actual va en blanco. Por debajo de 960 px (`nav:`) el menú pasa a un botón.
- `Split` para imagen y texto a mitades, `PageHead` y `SectionHead` para títulos, y las utilidades `gut`, `pad`, `title-page`, `title-section`, `title-block` y `lead`.
- `tones` (`src/lib/tone.ts`) dice qué texto y qué botones van sobre cada fondo.
- En teléfono, los servicios de la portada van en filas con el dibujo a un lado y al otro, el menú ocupa la pantalla e incluye el idioma, y en Contacto el sobre queda encima del formulario.
- Esquinas rectas. El botón principal lleva un cuarto de círculo abajo a la derecha; «Cómo trabajo» termina con otro.
- Botones con el `Button` de shadcn: `CtaButton`, `CtaLink` para enlaces internos y `ExternalLink` con `variant` para otros sitios (siguen siendo enlaces para los lectores de pantalla). Enlaces con texto que nombra la acción.

## Voz

Primera persona, de tú, sin términos técnicos. Se dice qué recibe el cliente. Sin precios, cifras, testimonios ni clientes inventados. Los botones nombran la acción: «Pedir cotización», «Escribirme por WhatsApp».
