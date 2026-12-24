# Marca y dirección visual: Kaled

**Estado:** aprobada por el usuario el 2026-12-21 (logo B, paleta A, sitio de varias páginas). Referencias: `design/lamina-marca.html` y el [prototipo](https://claude.ai/artifact/G6ebzh1hGoTh3QwKcodSEs).

Es la marca del sitio comercial `kaled.dev`: corporativa y sobria. No comparte logo, colores ni tipografía con angel.os, que queda solo en el portafolio.

## Idea

«La tecnología de tu negocio, en orden». El isotipo es una K hecha con una barra y dos cuartos de círculo. Esas mismas piezas, en volumen, forman las escenas del sitio; planas, las viñetas y el fondo ampliado de algunas cabeceras. Son el único gesto llamativo; lo demás es tranquilo.

## Logo

Archivos en `public/brand/`: `mark.svg` (fondos claros), `mark-on-dark.svg`, `mark-mono-dark.svg`, `mark-mono-light.svg`, `icon.svg`, `logo-512.png` (datos estructurados) y `share.png`. Cada página dibuja su propia imagen para compartir con `brandImage` (`src/lib/og-image.tsx`): grafito, isotipo, título en Besley y franja azul; los trabajos añaden su captura. En código, `Mark` y `Logo` de `src/components/brand.tsx`. El nombre va en Besley 600 a la derecha. No girarlo, separar las piezas ni cambiar sus colores.

## Color

Los tokens viven en `src/styles/site.css`, que también asigna la paleta a las variables de shadcn/ui.

| Token   | Valor     | Uso                                       | Contraste                 |
| ------- | --------- | ----------------------------------------- | ------------------------- |
| `ink`   | `#1B1D20` | Grafito: texto, cabeceras, logo           | —                         |
| `blue`  | `#2F55FF` | Azul eléctrico: botones, enlaces, foco    | Con blanco 5,4            |
| `sky`   | `#7E97FF` | Acento sobre grafito                      | —                         |
| `deep`  | `#2443D6` | Cierre de página y un mosaico de servicio | Texto secundario 4,6      |
| `mist`  | `#F0F2F6` | Fondo suave                               | Texto secundario 6,1      |
| `pale`  | `#DCE3FF` | Cuarto mosaico de servicio                | —                         |
| `soft`  | `#565B63` | Texto secundario sobre fondos claros      | Ver `mist`                |
| `ash`   | `#C3C7CD` | Texto secundario sobre grafito            | Con el fondo `ink-3`: 7,8 |
| `line`  | `#D3D6DB` | Separadores decorativos                   | —                         |
| `input` | `#7C828B` | Borde de campos (variable `--input`)      | —                         |

## Tipografía

**Besley** (500, 600) para títulos y **Libre Franklin** (400, 600) para texto e interfaz, a 17 px con interlínea 1,6. Sin mayúsculas sostenidas ni palabras sueltas resaltadas en los títulos.

## Escenas

Imágenes 3D propias, hechas con las piezas del logo y la paleta de la marca. Dan volumen y personalidad sin fotos de banco; los volcanes sitúan a Kaled en Guatemala. Se generan con `design/escenas/escenas.py` (Blender como módulo de Python) y salen como WebP de fondo transparente en `src/assets/scenes`, así que sirven sobre cualquier color de la marca.

| Escena                                    | Dónde                                     |
| ----------------------------------------- | ----------------------------------------- |
| `inicio`                                  | Portada                                   |
| `web`, `crm`, `automatizacion`, `sistema` | Mosaicos y página de cada servicio        |
| `proceso`                                 | «Cómo trabajo»                            |
| `escritorio`                              | «Una sola persona» y «Sobre mí»           |
| `contacto`                                | Cierre, contacto y correo de confirmación |
| `suelto`                                  | Página no encontrada y error              |

Se colocan con `Scene` (`src/components/scene.tsx`). Son decorativas (`alt` vacío): el texto contiguo dice lo mismo. Una por sección como máximo.

Para cambiar una: `uv venv -p 3.13 ENTORNO`, `uv pip install -p ENTORNO bpy pillow` (ocupa cerca de 1 GB, fuera del repositorio), `ENTORNO/bin/python design/escenas/escenas.py SALIDA --borrador crm`, y sin `--borrador` para la versión final. Pide una GPU NVIDIA (OptiX).

## Correos

Plantillas de React Email en `apps/api/src/contact/emails`: cabecera de grafito con el logo, contenido sobre blanco y botones azules. Las imágenes se sirven desde `public/brand/email` en PNG o JPG, porque Gmail no muestra SVG. Los clientes de correo no cargan las fuentes de la marca y usan Georgia y Helvetica.

## Composición

- Cabecera oscura en cada página; en el inicio y en cada trabajo, las capturas reales montan sobre su borde.
- Contenido alineado a la izquierda, con las utilidades `wrap`, `section-y`, `title-page` y `title-section`.
- Radio de 4 px. Sin sombras ni degradados.
- Botones de 50 px de alto con el `Button` de shadcn: `CtaButton`, `CtaLink` para enlaces internos y `ExternalLink` con `variant` para otros sitios (siguen siendo enlaces para los lectores de pantalla). Enlaces con texto que nombra la acción.
- Recuadros (mosaicos de servicio, tarjetas de trabajos, avisos de contacto) con `SiteCard`, el `Card` de shadcn sin borde ni relleno propios: cada uso pone su fondo y su espacio.
- El menú pasa a un botón «Menú» por debajo de 820 px (`nav:`).
- Movimiento solo como respuesta a una acción, desactivado con `prefers-reduced-motion`.

## Voz

Primera persona, de tú, sin términos técnicos. Se dice qué recibe el cliente. Sin precios, cifras, testimonios ni clientes inventados. Los botones nombran la acción: «Pedir cotización», «Escribirme por WhatsApp».
