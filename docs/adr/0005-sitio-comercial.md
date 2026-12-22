# ADR 0005: sitio comercial con API y panel compartidos

**Estado:** aceptado (etapa 16, 2026-12-21).

## Contexto

El portafolio angel.os sirve para buscar trabajo, pero es demasiado técnico para vender servicios. Hace falta un sitio comercial, en español e inglés, sin duplicar el CMS.

## Decisión

Agregar un segundo frontend, `apps/site`, que ocupará `kaled.dev`. El portafolio y el único panel siguen en `apps/web` y pasan a `portafolio.kaled.dev`. Ambos leen la misma API y la misma base de datos.

- Los servicios son una capacidad nueva del CMS (`services`), con borrador, publicación y cambios pendientes. Cada texto tiene columna en español y en inglés; publicar exige los dos idiomas.
- Un caso de éxito es un proyecto publicado con `showcase` activo y un resumen comercial en ambos idiomas. Sale solo por `GET /projects/showcase`; las rutas del portafolio no exponen esos campos.
- El panel conserva `WEB_ORIGIN` como único origen de escritura. El sitio comercial tendrá su propio origen, aceptado solo para el formulario de contacto.

## Consecuencias

La traducción por columnas se limita al contenido comercial; el resto del CMS sigue en español (ADR 0004). El código que lee las columnas nuevas no puede desplegarse antes de aplicar la migración 0015. Mover el dominio exige cambiar `WEB_ORIGIN` en la web y la API a la vez.
