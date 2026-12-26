# Progreso del portafolio

Este archivo registra el trabajo **verificado** del portafolio y su CMS. Actualízalo al terminar cada etapa; una casilla marcada debe corresponder a código o documentación existente, no a una intención.

## Estado actual

- **Etapa activa:** 18 (lanzamiento y cambio de dominio). Cada paso en producción, Vercel o DNS se confirma antes con el usuario. Las etapas 15, 16 y 17 quedaron completas el 2026-12-21.
- **Última revisión:** 2026-11-17 (rediseño «angel.os» del sitio público).
- **Siguiente entrega:** cambio de dominio (18). Para el sitio comercial faltan el número de WhatsApp, publicar los cuatro servicios y marcar los trabajos como casos desde el panel. Antes de desplegar hay que aplicar la migración 0015 en producción. Otros pendientes: el archivo opcional de certificados, completar desde el panel el perfil (presentación real y título profesional) y los tipos de proyecto, y decidir si se añade un campo de contexto o empresa para filtrar proyectos (p. ej. «En Bold»).

### Base disponible

- [x] Monorepo con pnpm y Turborepo; web Next.js y API NestJS con Fastify.
- [x] PostgreSQL en Docker con comandos `pnpm db up` y `pnpm db down`.
- [x] Drizzle configurado con la tabla de proyectos y su migración inicial.
- [x] Tailwind CSS v4, shadcn/ui compartido y galería `/components`.
- [x] Dirección inicial de arquitectura en `docs/architecture.md` y skills locales en `.agents/skills`.
- [x] Portada pública, archivo y detalle de proyectos con una identidad visual documentada en `DESIGN.md`.
- [x] Autenticación y estructura del panel administrativo.
- [x] Creación, consulta y edición de borradores de proyectos.
- [x] Publicación y retirada de proyectos con listado y detalle públicos.
- [x] Habilidades con borrador, publicación y retirada, panel y sección pública.
- [x] Experiencia laboral con borrador, publicación y retirada, panel y sección pública.
- [x] Educación con borrador, publicación y retirada, panel y sección pública.
- [x] Certificados con borrador, publicación y retirada, panel y sección pública (sin archivo).
- [x] Perfil con borrador y versión publicada separados, panel y sección pública.
- [x] Imágenes de proyectos en PostgreSQL, con carga administrativa, texto alternativo y entrega pública limitada a proyectos publicados.

## Etapas

Trabajar **una etapa a la vez**. No empezar la siguiente hasta verificar la actual y actualizar este archivo. Si una decisión cambia el alcance, anotar el motivo antes de continuar.

### 1. Modelo inicial de proyectos — completada

- [x] Definir los campos mínimos de un proyecto y las reglas de borrador/publicación, siguiendo `docs/architecture.md`.
- [x] Implementar la tabla de proyectos en Drizzle con identificador no secuencial, slug único, estado, orden y fechas.
- [x] Generar y revisar la migración SQL, sin borrar datos ni aplicar cambios destructivos.
- [x] Verificar tipos, lint y generación de migraciones.
- [x] Registrar aquí las decisiones tomadas y cualquier pendiente.

**Criterio de cierre:** el esquema y la migración representan proyectos editables y publicables; aún no hay rutas de escritura abiertas al público.

**Decisiones:** un proyecto tiene UUID, título, slug, resumen de texto plano, descripción Markdown, enlaces opcionales de demo y código, tecnologías, posición, estado y fechas de creación/actualización. `draft` es el estado inicial; `published` exige resumen y descripción no vacíos. El slug es único entre todos los estados. Las imágenes se añaden en la etapa 5. La descripción se almacena como contenido no confiable; las futuras rutas validarán entradas y URL, y la vista pública deberá renderizar Markdown de forma segura y consultar solo `published`. Las futuras escrituras deberán actualizar `updatedAt`.

### Entrega técnica previa a la etapa 2 — migración a NestJS completada

El usuario solicitó migrar primero el backend de Express a NestJS y conservar Drizzle. La decisión está documentada en `docs/adr/0001-nestjs-fastify.md`.

- [x] Reemplazar Express por NestJS con Fastify y conservar las tres rutas existentes.
- [x] Mantener PostgreSQL, el esquema de proyectos y las migraciones Drizzle sin cambios.
- [x] Verificar tipos, lint, pruebas, compilación e imagen Docker con una instancia temporal.
- [x] Confirmar que los recuentos de proyectos y migraciones permanecen iguales.

**Verificación adicional:** `pnpm lint`, `pnpm test` y `pnpm build` pasan en el monorepo; los archivos modificados pasan Prettier. `pnpm check` se detiene en `format:check` por 21 archivos preexistentes fuera de esta entrega (skills locales y metadatos Drizzle); queda pendiente corregir ese formato global en una tarea separada.

**Estado posterior:** el formato global ya no bloquea `pnpm check`; el comando completo pasó el 2026-10-22 durante la etapa 2.

### 2. Acceso administrativo

- [x] Elegir y documentar el mecanismo de autenticación/sesión en `docs/adr/`.
- [x] Implementar inicio y cierre de sesión para un administrador.
- [x] Proteger en el servidor todas las rutas privadas y preparar la estructura del panel.
- [x] Cubrir los casos de acceso permitido y denegado con pruebas de comportamiento.

**Criterio de cierre:** una persona sin sesión no puede leer ni modificar borradores.

**Verificación:** el guard NestJS deniega por defecto las rutas no públicas; `GET /admin/session` responde `401` sin sesión y con una sesión vencida, y `200` con una vigente. En el navegador, `/admin` redirige al login sin sesión; el inicio válido abre el panel y el cierre revoca el acceso. Aún no existen rutas de borradores ni operaciones de contenido.

### 3. Borradores de proyectos

- [x] Crear rutas de API para crear, listar y editar borradores con validación y autorización.
- [x] Construir la lista y el formulario de proyectos en el panel usando `@repo/ui`.
- [x] Comprobar los flujos principales y los errores desde el navegador.

**Criterio de cierre:** un administrador puede guardar un borrador y recuperarlo para editarlo; el público no puede verlo.

**Decisiones:** la API ofrece `GET` y `POST /admin/projects/drafts`, y `GET` y `PUT /admin/projects/drafts/:id`; solo opera sobre `draft`. El guard global valida la sesión y las escrituras comprueban el origen. El formulario propone un slug editable; la API rechaza campos desconocidos y cambios de estado, valida los campos en tiempo de ejecución y devuelve errores por campo y `409` para slugs duplicados. La lista se ordena por posición, creación e ID. No se cambió el esquema ni se añadieron publicación, eliminación o vistas públicas.

**Verificación:** `pnpm check` completo pasó con `TEST_DATABASE_URL` apuntando a PostgreSQL temporal: 20 pruebas de API (incluidas 6 de persistencia HTTP) y la prueba del paquete logger. En Chromium, sobre la compilación de producción local: acceso sin sesión redirigido al login; creación de borrador incompleto con slug sugerido; edición, listado y recuperación de todos los campos guardados; errores de tecnologías y slug duplicado con el formulario conservado; cierre de sesión seguido de redirección en la edición y `401` al leer directamente el borrador desde la API. La base existente conservó 0 proyectos y 2 migraciones antes y después. Las pruebas de persistencia se habilitan con `TEST_DATABASE_URL`; el procedimiento está documentado en `README.md`.

### 4. Publicación y páginas públicas

- [x] Añadir la acción de publicar o retirar un proyecto.
- [x] Mostrar solo proyectos publicados en la web, con página de listado y detalle por slug.
- [x] Resolver actualización de caché y estados vacíos.
- [x] Probar que un borrador nunca aparece en las rutas públicas.

**Criterio de cierre:** un proyecto publicado aparece en la web y uno retirado deja de aparecer.

**Decisiones:** `POST /admin/projects/:id/publish` y `POST /admin/projects/:id/unpublish` requieren sesión administrativa y origen válido. Publicar exige resumen y descripción no vacíos; ambas transiciones actualizan `updatedAt`. El panel separa borradores y publicados; un proyecto retirado vuelve a ser borrador editable. `GET /projects` y `GET /projects/:slug` filtran por `published`; la web usa `/projects` y `/projects/[slug]`. Las lecturas públicas usan `no-store` y páginas dinámicas. El Markdown omite HTML, imágenes y destinos de enlace inseguros. La portada de demostración permanece hasta una etapa posterior; no se cambió el esquema ni se avanzó a medios.

**Verificación:** `pnpm check` completo pasó con PostgreSQL temporal migrado: 25 pruebas de API y la prueba del paquete logger, además de formato, lint y compilación. En Chromium sobre la compilación de producción local, el borrador no apareció en el listado y su detalle devolvió `404`; el intento de publicar incompleto mostró errores de resumen y descripción; tras completar y publicar, apareció en listado y detalle con Markdown seguro; al retirarlo desapareció de ambos y volvió a borradores. La página 404 personalizada conservó el estado HTTP `404`. La base existente mantuvo 0 proyectos y 2 migraciones.

**Ajuste local verificado:** se configuraron archivos `.env` ignorados por Git para conectar la API de desarrollo a PostgreSQL y habilitar el administrador local. `GET /status/db`, `GET /projects` y la página `/projects` responden `200` en los puertos habituales. El inicio y cierre de sesión funcionan en Chromium; un error de acceso aparece como toast de shadcn/ui. `pnpm check` volvió a pasar después del ajuste de interfaz (17 pruebas de API sin `TEST_DATABASE_URL`; las 8 pruebas de persistencia ya habían pasado en la verificación de la etapa).

**Entrega visual posterior a la etapa 4:** `DESIGN.md` define el folio técnico, sus tokens, tipografía, composición, interacción, accesibilidad y criterios móviles. La portada de prueba se sustituyó por una portada pública que lee los proyectos publicados; archivo, detalle, estado vacío, error y 404 comparten esa identidad. Los tokens y componentes compartidos de shadcn/ui se ajustaron sin cambiar los flujos del panel. No se modificaron el esquema, las rutas de publicación ni los datos.

**Verificación de la entrega visual:** `pnpm check` completo pasó: formato, lint, 17 pruebas de API y la prueba de logger, y compilación. Las 8 pruebas de persistencia permanecieron omitidas porque esta ejecución no definió `TEST_DATABASE_URL`. En Chrome local se comprobó R&R Asociados en portada, archivo, detalle y panel; navegación entre páginas, 404, foco visible y enlace para saltar al contenido. A 375 px, portada, archivo y detalle no presentaron desplazamiento horizontal; también se revisaron en escritorio. Una sesión nueva no registró errores ni advertencias de consola durante la navegación. Los estados vacío y de error se implementaron, pero no se reprodujeron en esta verificación con la base que contiene el proyecto publicado.

**Carga de proyectos propios:** se añadieron y publicaron desde el CMS El Master (`el-master`), Lourdes Gómez (`lourdes-gomez`) y Cardo (`cardo`) en posiciones 1, 2 y 3, conservando R&R Asociados en la posición 0. Los textos describen secciones visibles de los sitios enlazados; tecnologías y enlaces de código quedaron vacíos por falta de datos confirmados. En Chrome se verificaron los cuatro proyectos en `/projects`, el detalle y la URL externa de cada proyecto nuevo; no aparecieron errores ni advertencias de consola. No se cambió el esquema ni se inició la etapa 5.

**Proyectos a cargo durante el trabajo en Bold:** se añadieron y publicaron QuincenaToGo (`quincena-to-go`) y Loginsa (`loginsa`) en posiciones 4 y 5. Sus resúmenes y detalles indican, según la información del usuario, que estuvieron a su cargo durante su trabajo en Bold; el detalle enlaza a `https://www.bold.gt/`. Las funciones descritas se comprobaron en los sitios públicos. Tecnologías, fechas, puesto y resultados no se añadieron. En Chrome se verificaron los seis proyectos en `/projects`, los dos nuevos detalles, los enlaces a los sitios y a Bold, y la consola sin errores ni advertencias. La sección de experiencia de la etapa 6 y los medios de la etapa 5 siguen pendientes.

### 5. Medios de proyectos — completada

- [x] Elegir y documentar almacenamiento de imágenes en `docs/adr/`.
- [x] Implementar carga, validación, texto alternativo y asociación con proyectos.
- [x] Integrar selección múltiple, drag and drop y pegado en creación y edición, con texto alternativo individual y reintentos sin perder el formulario.
- [x] Elegir destacada y mostrar vistas previas en portada/archivo y carrusel accesible en el detalle.
- [x] Probar permisos, límites, errores, destacada y visibilidad pública mediante API y Chrome.
- [x] Completar la carga manual de capturas pendientes y cerrar la etapa.

**Decisión:** `docs/adr/0003-project-media-storage.md` define PostgreSQL `bytea` para los binarios y metadatos asociados por UUID. La migración `0002_fancy_zaran.sql` crea solo `project_media`. La API acepta PNG, JPEG o WebP de hasta 5 MiB, comprueba tipo y firma, exige texto alternativo y sesión en el panel, y solo sirve binarios públicos cuando el proyecto está publicado. El panel permite cargar y eliminar imágenes de borradores o publicados; el detalle público muestra las imágenes sin rediseñar portada ni archivo.

**Verificación hasta ahora:** antes de la migración había seis proyectos publicados y dos migraciones; después hay seis y tres. `drizzle-kit check` y `pnpm check` pasaron. En una base temporal migrada pasaron 26 pruebas de API, incluidas nueve de persistencia que cubren carga, límites, origen, sesión, asociación, acceso privado, publicación y retirada; la base temporal se eliminó. Tras habilitar acceso a URL de archivo en la extensión de Chrome, se seleccionó un PNG desde el formulario, se escribió el texto alternativo y apareció «Imagen cargada». La vista previa privada y el detalle público mostraron la imagen, decodificada a 320 × 180; no hubo errores ni advertencias de consola. La nueva imagen temporal `fcf014c9-b4ef-4e33-9089-bca56def0ec1` sigue asociada a R&R Asociados mientras se espera la confirmación necesaria para eliminarla definitivamente. El cierre de la etapa y el recuento final de medios quedan pendientes de esa limpieza.

**Capturas listas para carga manual:** `capturas-proyectos/` contiene tres PNG de cada uno de los seis sitios públicos (18 en total), con un `README.md` que identifica la página o sección y propone texto alternativo. Se verificaron visualmente las 18 capturas: todas son distintas, miden 1440 × 900 px y pesan menos de 5 MiB. `pnpm check` pasó tras añadirlas: formato, lint, 17 pruebas de API y una de logger, y compilación; las nueve pruebas de persistencia se omitieron en esta ejecución porque no se definió `TEST_DATABASE_URL` (ya habían pasado con PostgreSQL temporal). El usuario indicó que las subirá desde el panel; esta preparación no cambió los medios almacenados en PostgreSQL.

**Mejora del formulario y presentación (2026-10-22):** el mismo formulario crea/edita borradores y gestiona sus imágenes; en publicados mantiene los textos de solo lectura y permite editar medios. Admite selección múltiple, arrastre y pegado, texto alternativo obligatorio por imagen, eliminación al guardar con restauración previa y selección de destacada. Guarda primero el borrador y conserva el ID, archivos, textos y cargas confirmadas ante fallos parciales. Los encabezados UUID `Idempotency-Key` permiten reintentar creación/carga aunque la API haya guardado y se pierda la respuesta. La migración aditiva `0003_solid_warbird.sql` añade la marca de destacada y su índice único; sin elección se usa la primera imagen por fecha e ID. Portada/archivo muestran esa vista previa y el detalle usa el carrusel shadcn/ui con teclado, botones en español e indicador anunciado, sin reproducción automática ni transición animada.

**Verificación de esta mejora:** `pnpm check` completo pasó con PostgreSQL aislado: formato, lint, 36 pruebas de API (12 con persistencia), una de logger y compilación. Las pruebas cubren sesión ausente/revocada, origen, asociación, tipo/firma/tamaño, texto alternativo, destacada concurrente, alternativa al eliminarla, publicación/retirada y reintentos sin duplicación. En Chrome se verificaron creación y edición, selección de archivo, drag and drop mediante eventos `DataTransfer`, pegado real con Ctrl+V, guardado fallido, segunda carga fallida con dos cargas conservadas, reintento y pérdida de respuestas tras guardar tanto proyecto como imagen. Se comprobó edición de imágenes publicadas con contenido bloqueado, rechazo de SVG y más de 5 MiB, cambio y eliminación de destacada, vistas previas de portada/archivo, carrusel con botones/teclado, retirada y proyectos sin imágenes. Escritorio y 375 px no mostraron desbordamiento; la revisión final de consola mostró solo mensajes informativos de desarrollo y ningún error de ejecución.

**Rediseño del hero y grid:** el detalle integra título y resumen sobre un panel oscuro con una galería asimétrica de mayor tamaño y miniaturas seleccionables. La destacada abre el carrusel; en móvil la galería ocupa la primera fila. Archivo y selección de portada usan un grid de tres columnas en escritorio, dos en tamaño intermedio y una en móvil; los proyectos sin imagen muestran una composición tipográfica. Se actualizó `DESIGN.md`. Chrome verificó seis proyectos en el grid, portada, detalle con y sin imágenes, selección de miniaturas y teclado; escritorio y 375 px sin desbordamiento ni errores de ejecución registrados. `pnpm check` completo pasó: formato, lint, 24 pruebas de API y una de logger, y compilación. Las 12 pruebas de persistencia se omitieron en esta ejecución al no definir `TEST_DATABASE_URL`; ya habían pasado en la entrega funcional. Este rediseño no ejecutó escrituras de contenido ni cambios de esquema.

**Ajuste del carrusel:** se eliminó el pie de imagen visible y se conserva el atributo `alt` para accesibilidad. Flechas activas con fondo petróleo y símbolos blancos; estados deshabilitados sin transparencia, indicador de posición reforzado y miniatura activa con borde contrastado. Chrome verificó ausencia de pies, atributo alternativo presente, navegación y colores efectivos en escritorio; a 375 px no hubo desbordamiento. Formato y lint web correctos.

**Navegación circular (2026-10-23):** el carrusel con varias imágenes pasa de la última a la primera y viceversa. Chrome verificó ambos extremos con Cardo y ambas flechas habilitadas; formato y lint web correctos. No hay reproducción automática.

**Galería amplia y visor (2026-10-23):** se sustituyó el panel asimétrico por una imagen al ancho del detalle, con controles inferiores discretos y sin miniaturas. Clic abre un visor de toda la pantalla con shadcn/ui Dialog, imagen completa, navegación circular con botones/teclado, cierre mediante botón o Escape y retorno del foco a la imagen seleccionada. La galería de fondo queda inactiva mientras el visor está abierto. Chrome verificó escritorio y 375 px, visor de 375 × 812 px, ambas direcciones, cierre, foco y proyectos sin imágenes, sin desbordamientos ni errores de ejecución registrados. `pnpm check` pasó con 24 pruebas API y una de logger; las 12 de persistencia se omitieron por no definir `TEST_DATABASE_URL`. El ajuste final de accesibilidad se volvió a verificar con tipos, lint y compilación web. No hubo escrituras de contenido ni cambios de esquema.

**Cabecera integrada (2026-10-23):** el título vuelve a encabezar el detalle, con resumen y enlaces a la derecha en escritorio y la galería amplia justo debajo. En móvil se apilan título, resumen y galería. Chrome verificó el orden y ausencia de desbordamiento a 1440 y 375 px; formato, tipos y lint web correctos. Se conserva el visor ampliado.

**Tarjetas según referencia (2026-10-23):** listado y selección de portada usan dos columnas y tarjetas editoriales con imagen 2:1 sin marco, título compacto, resumen y enlace. Las tecnologías existentes, cuando las hay, se presentan como etiquetas sobre el título. La vista previa llena el marco y se alinea arriba; el detalle conserva la imagen completa y el visor. Chrome verificó seis tarjetas, dos columnas a 1440 px, una a 375 px, imágenes sin padding y sin desbordamiento. Formato, tipos y lint web correctos. No se añadieron autores, fechas ni categorías ficticias.

**Conservación de datos:** antes y después se verificaron seis proyectos publicados y tres medios originales. Todos los campos de los proyectos, asociaciones, textos alternativos, MIME, fechas y hashes de los binarios originales coinciden con la referencia inicial. Solo se eliminaron los dos proyectos y la sesión creados para esta verificación; no se inició Compose ni se reiniciaron servicios manualmente. La imagen temporal histórica `fcf014c9-b4ef-4e33-9089-bca56def0ec1` ya no estaba presente al comenzar esta mejora; esta entrega no la eliminó. La carga manual de las capturas restantes sigue pendiente y la etapa 6 no se inició.

**Cierre de la etapa (2026-10-23):** se verificó en PostgreSQL que los seis proyectos publicados tienen tres imágenes PNG cada uno (18 en total) y que el `md5` de los bytes coincide con los 18 archivos de `capturas-proyectos/`. Los textos alternativos eran nombres de archivo; por petición del usuario se sustituyeron por los textos sugeridos de `capturas-proyectos/README.md` mediante una única transacción SQL puntual (18 filas, identificadas por `md5(bytes)`, actualizando `updated_at`). Después se comprobó que IDs, hashes y destacadas no cambiaron y que siguen 6 proyectos y 18 medios. Cardo no tiene destacada explícita y usa la alternativa documentada. Esa corrección no pasó por la API porque el panel no ofrece edición masiva de textos.

### 6. Resto del contenido — completada

Implementar cada tipo en una entrega separada, con su esquema, edición, publicación y vista pública:

- [x] Habilidades (entrega 1, 2026-10-23).
- [x] Experiencia laboral (entrega 2, 2026-10-23).
- [x] Educación: diversificado/bachillerato, universidad u otro (entrega 3, 2026-10-23).
- [x] Certificados y diplomas, sin archivo adjunto (entrega 4, 2026-10-23).
- [x] Perfil, enlaces y datos de contacto públicos (entrega 5, 2026-10-23).

**Habilidades — decisiones y verificación (2026-10-23):** la migración aditiva `0004_fair_bushwacker.sql` crea `skill_status` y `skills` (UUID, nombre y categoría de hasta 80 caracteres, posición, estado, fechas, restricciones de no vacío, nombre único sin distinguir mayúsculas e índice por estado/posición). La categoría fue inicialmente texto libre; ver más abajo la lista controlada. No hay relación con proyectos, niveles de dominio ni habilidades iniciales; la base real conserva 0 habilidades y la portada muestra el estado vacío. Como en proyectos, solo se editan borradores: una habilidad publicada se retira antes. Rutas `GET/POST /admin/skills`, `GET/PUT /admin/skills/:id`, `POST /admin/skills/:id/publish|unpublish` (sesión y origen válidos en escrituras) y `GET /skills` público con solo publicadas. Panel en `/admin/skills`; sección «Habilidades» en la portada (`#habilidades`), agrupada por categoría, con enlace en la cabecera.

`pnpm check` completo pasó con PostgreSQL temporal migrado (contenedor aislado ya eliminado): formato, lint, 64 pruebas de API (incluidas las de `skills.test.ts` y la matriz 401 ampliada) y compilación. En Chrome, sobre la compilación de producción con API y web apuntando a esa base temporal (para no crear datos de prueba reales): acceso sin sesión redirige al login; creación y recuperación de un borrador; nombre duplicado en otra capitalización con error en el campo y toast; el borrador no aparece en la portada; publicar lo muestra; la publicada abre en solo lectura; retirar la devuelve a borrador y restablece el estado vacío. A 375 px se detectó y corrigió un desbordamiento de la cabecera causado por el nuevo enlace; tras el ajuste, portada y lista del panel no desbordan. La migración real pasó de 4 a 5 con 6 proyectos y 18 medios intactos. Verificación complementaria: con el registro de consola activo antes de cargar `/admin/skills/new`, la carga completa no registró mensajes; el envío del formulario vacío (con la validación nativa del navegador desactivada para la prueba) mostró «Usa entre 1 y 80 caracteres.» en nombre y categoría, un toast y el formulario conservado, sin mensajes de consola.

**Categorías controladas de habilidades (2026-10-23):** por petición del usuario, la categoría pasa de texto libre a una lista administrable. Las categorías solo se usan en habilidades (los demás tipos del modelo no las necesitan), por lo que no se creó un sistema genérico. `skill_categories` (UUID, nombre único sin distinguir mayúsculas, posición, fechas) y `skills.category_id` con `ON DELETE RESTRICT`. Migraciones `0005_early_katie_power.sql` (tabla, columna nueva y respaldo de datos) y `0006_sloppy_mockingbird.sql` (columna obligatoria y retiro de la columna de texto); se dividió en dos porque el generador pedía confirmar un renombre interactivo. Rutas `/admin/skill-categories`, panel en `/admin/skills/categories`, selector nativo en el formulario de habilidades y aviso cuando no hay categorías. La portada ordena los grupos por posición de categoría. No hay eliminación de categorías.

**Verificación de las categorías:** la migración se probó sobre una base temporal en el estado de la migración 0004 con tres habilidades (categorías «Frontend», «frontend » y «Backend»): se conservaron las tres con su estado, las dos primeras se fusionaron y se crearon dos categorías. Esa prueba detectó que el respaldo distinguía por un espacio final; se corrigió con `btrim` antes de aplicarlo. Las pruebas de persistencia detectaron además un conteo de habilidades siempre en 0 por una columna sin calificar en la subconsulta; corregido. `pnpm check` completo pasó con PostgreSQL temporal: 87 pruebas de API (incluida la nueva suite de categorías y la matriz 401 ampliada). En Chrome, con una pila temporal: aviso sin categorías, creación de categoría desde el formulario, duplicado `409`, selector ordenado por posición, `categoryId` inexistente con error por campo, publicación y portada agrupada y ordenada por categoría; escritorio y 375 px sin desbordamiento en las cinco pantallas y sin errores de consola. La base real pasó de 5 a 7 migraciones con 6 proyectos, 18 medios y 0 habilidades intactos, y 0 categorías.

**Experiencia laboral — decisiones y verificación (2026-10-23):** la migración aditiva `0007_amusing_ikaris.sql` crea `experience_status` y `experiences` (UUID, organización y puesto de hasta 120 caracteres, inicio y fin como `date` en mes/año, descripción de texto plano opcional, logros `text[]` de hasta 10 textos de 300 caracteres, posición, estado y fechas; restricciones de no vacío, `end_date IS NULL OR end_date >= start_date` y máximo de logros). Decisiones confirmadas con el usuario: obligatorios organización, puesto e inicio; fechas mes/año (`AAAA-MM` en la API); cargo actual = fin vacío; logros como lista de textos cortos; orden público por posición, inicio descendente e ID; publicación igual que habilidades (solo se edita un borrador, se retira antes de editar). No hay relación con proyectos ni datos iniciales: no se cargó ninguna trayectoria (tampoco la de Bold, QuincenaToGo o Loginsa); el usuario los ingresará desde el panel. Rutas `GET/POST /admin/experience`, `GET/PUT /admin/experience/:id`, `POST /admin/experience/:id/publish|unpublish` y `GET /experience` público con solo publicadas. Panel en `/admin/experience` (enlace «Experiencia» en la navegación) y sección `#experiencia` en la portada con estado vacío y enlace en la cabecera; en móvil la cabecera pasa el menú a una segunda fila para que quepan los cuatro enlaces.

`pnpm check` completo pasó con PostgreSQL temporal migrado, sin pruebas omitidas: 133 pruebas de API (la nueva suite `experience.test.ts` cubre persistencia, validación por campo, UUID `400`/`404`, sesión ausente `401` y origen ajeno `403`, ciclo borrador → publicado → retirado, orden por posición e inicio y las restricciones de la base probadas directamente; la matriz 401 de `auth.test.ts` incluye las seis rutas privadas), formato, lint y compilación. La migración se probó además sobre una copia de los datos reales (6 proyectos, 18 medios, 7 migraciones): quedó en 8 migraciones con el mismo hash de medios y 0 experiencias. En Chrome, con una pila temporal (API, web y PostgreSQL aislados, accedida por `127.0.0.1` para no mezclar la cookie con la pila de desarrollo de `localhost`): acceso sin sesión redirige al login; formulario vacío con la validación nativa desactivada muestra errores en organización, puesto e inicio; fin anterior al inicio muestra el error en `endDate` y conserva el formulario; el borrador guardado no aparece en la portada (estado vacío); publicar lo muestra con «Actual», descripción y logros; la publicada abre en solo lectura; retirar la devuelve a borrador y restablece el estado vacío. Consola sin mensajes. Chrome no permite ventanas de 375 px; el ancho móvil se comprobó con iframes del mismo origen de 375 px: se detectó un desbordamiento de la cabecera (426 px) por el cuarto enlace, corregido; portada, archivo, lista y formulario del panel quedan sin desbordamiento (como máximo 375 px). La base real pasó de 7 a 8 migraciones con 6 proyectos, 18 medios y 0 habilidades intactos y 0 experiencias; la pila y el contenedor temporales se eliminaron.

**Selector de fechas (2026-10-23):** por petición del usuario, los campos de inicio y fin dejan de usar `<input type="month">` nativo y usan `MonthPicker` (`packages/ui/src/components/month-picker.tsx`), compuesto con el `Popover` y el `Calendar` de shadcn/ui; el fin ofrece «Quitar fecha de fin» para cargos actuales. `AGENTS.md` ahora prohíbe controles de fecha nativos. En Chrome, con una pila temporal: elegir inicio y fin, guardar, recuperar los valores (`2026-10`), quitar el fin y guardar como cargo actual; a 375 px el popover cabe y no hay desbordamiento; consola sin mensajes. `pnpm check` completo en verde.

**Formularios con React Hook Form (2026-10-23):** por petición del usuario, los formularios del panel (proyectos, habilidades, categorías, experiencia) y el de inicio de sesión usan React Hook Form con esquemas Zod (`zodResolver`), `Controller` y los `Field` de shadcn/ui mediante `FormField` (`apps/web/src/components/form-field.tsx`). `apps/web/src/lib/form.ts` reúne las reglas de Zod compartidas, el aviso de sesión vencida y `applyServerErrors`, que copia los `fields` de la API al formulario. La validación del cliente reproduce los mensajes de la API, que sigue siendo la autoridad. El selector de categoría de habilidades pasa a `Select` de shadcn y `MonthPicker` es un componente controlado. El inicio de sesión valida con React Hook Form y después envía el formulario de forma nativa para que la ruta del servidor fije la cookie y redirija. El editor de imágenes de proyectos y el botón de cerrar sesión se migraron después (ver más abajo). En Chrome, con una pila temporal: errores por campo con formularios vacíos, categoría creada, habilidad con `Select`, proyecto con slug sugerido, URL y tecnologías duplicadas inválidas, slug duplicado (`409`) mostrado en el campo, experiencia con fin anterior al inicio y cargo actual, inicio de sesión vacío y válido; los cinco formularios sin desbordamiento a 375 px y sin errores de consola. `pnpm check` completo en verde (133 pruebas de API).

**Migración completa a React Hook Form (2026-10-23):** el editor de imágenes de proyectos deja su estado propio y pasa al mismo formulario del proyecto: `FormProvider` en `DraftForm`, `useFieldArray` para `images` (clave, texto alternativo, marca de retirada, vista previa, archivo pendiente o imagen asociada) y un campo `featured` con el `RadioGroup` de shadcn. El texto alternativo de cada imagen es un `FormField` (esquema Zod de 1 a 300 caracteres; los errores de carga del servidor se asignan con `setError` a `images.N.altText`). Se conserva la lógica de guardado: carga con `Idempotency-Key`, edición de textos, eliminación al guardar con restauración previa, destacada y errores parciales sin perder el formulario. El cierre de sesión es `LogoutForm` (React Hook Form sin campos y envío nativo) y las etiquetas nativas de la galería de componentes usan `Label`. Ya no queda ningún `<input>`, `<select>`, `<textarea>`, `<label>` ni `<button>` nativos en `apps/web`. En Chrome, con una pila temporal: dos imágenes añadidas por el input de archivos con errores por imagen, guardado con la segunda como destacada (confirmado en PostgreSQL), edición de un texto, retirada de una imagen con opción de restaurar y destacada restante, cierre de sesión que revoca la sesión (0 sesiones); a 375 px el formulario con imágenes no desborda y la consola no tuvo errores. `pnpm check` completo en verde (133 pruebas de API). El arrastre y el pegado de imágenes no se repitieron en esta pasada (la lógica no cambió).

**Educación — decisiones y verificación (2026-10-23):** la migración aditiva `0008_right_nehzno.sql` crea `education_status`, `education_level` y `education` (UUID, institución y programa de hasta 120 caracteres, nivel `secondary`/`university`/`other`, inicio y fin `date` en mes/año, descripción opcional de texto plano, posición, estado y fechas; restricciones de no vacío, `end_date IS NULL OR end_date >= start_date` e índice por estado/posición). Reglas propuestas por coherencia con experiencia: obligatorios institución, nivel, programa e inicio; fin vacío = «En curso»; fechas `AAAA-MM` (1900–2099); orden público por posición, inicio descendente e ID; `PUT` solo sobre borradores y retirar antes de editar. Sin campo extra para «otro» (el programa lo describe) ni datos iniciales: no se cargó ningún dato académico. Rutas `GET/POST /admin/education`, `GET/PUT /admin/education/:id`, `POST /admin/education/:id/publish|unpublish` (sesión y origen válidos en escrituras) y `GET /education` público con solo publicadas y sin campos de auditoría. Panel en `/admin/education` (enlace «Educación», formulario RHF + Zod + `FormField` + `applyServerErrors`, `Select` de nivel y `MonthPicker`) y sección `#educacion` en la portada con estado vacío y enlace en la cabecera; no se creó una abstracción común con experiencia (se reutilizan solo las clases `experience-*` de la línea de tiempo y se añadió `education-level`). Al caber ya cinco enlaces, la cabecera móvil reduce el espacio entre enlaces (de 0,75 a 0,5 rem).

`pnpm check` completo pasó con PostgreSQL temporal migrado, sin pruebas omitidas: 179 pruebas de API (la nueva suite `education.test.ts` cubre persistencia, validación por campo, nivel inválido, UUID `400`/`404`, `401` sin sesión, `403` con origen ajeno, ciclo borrador → publicado → retirado, solo lectura del publicado, orden, respuesta pública sin `status` ni fechas de auditoría y restricciones de la base; la matriz 401 incluye las seis rutas nuevas), formato, lint y compilación. Migración probada sobre una copia de los datos reales (6 proyectos, 18 medios con el mismo hash, 8 migraciones): pasó a 9 con 0 registros de educación; después se aplicó a la base real con el mismo resultado (6/18, 9 migraciones, 0 educación). En Chrome, con una pila temporal (API, web y PostgreSQL aislados, por `127.0.0.1`): `/admin/education` sin sesión redirige al login; formulario vacío con errores en institución, nivel, programa e inicio; fin anterior al inicio con el error en `endDate` y los datos conservados; quitar el fin y guardar; recuperar y editar el borrador; el borrador no aparece en `GET /education` ni en la portada (estado vacío); publicar lo muestra («Universidad», programa, institución, «En curso»); el publicado abre con el `fieldset` deshabilitado; retirar lo devuelve a borrador. `curl` con `Origin` ajeno recibe `403` y sin sesión `401`. Selección de nivel con teclado y selector de mes con clic; a 375 px (iframes del mismo origen) portada, lista y formulario no desbordan y la cabecera deja margen; consola sin mensajes. Una pestaña se congeló una vez al abrir el selector de mes tras usar el `Select`; no se reprodujo en una pestaña nueva con el mismo flujo. La pila y el contenedor temporales se eliminaron.

**Certificados — decisiones y verificación (2026-10-23):** la migración aditiva `0009_robust_spirit.sql` crea `certificate_status` y `certificates` (UUID, nombre de hasta 160 y emisor de hasta 120 caracteres, `issue_date` mes/año, URL de verificación y descripción opcionales, posición, estado y fechas; restricciones de no vacío e índice por estado/posición). Decisión confirmada con el usuario: **sin archivo adjunto** en esta entrega (PDF/imagen quedan pendientes, siguiendo el ADR 0003 si se añaden). Reglas: obligatorios nombre, emisor y fecha de emisión (`AAAA-MM`); la URL admite solo HTTP(S) sin credenciales; orden por posición, emisión descendente e ID; mismo ciclo de publicación que educación. Rutas `GET/POST /admin/certificates`, `GET/PUT /admin/certificates/:id`, `POST /admin/certificates/:id/publish|unpublish` y `GET /certificates` público sin campos de auditoría. Panel en `/admin/certificates` y sección `#certificados` con enlace «Verificar certificado» que abre en otra pestaña con `noopener noreferrer`. Con seis enlaces la cabecera pública móvil permite el salto de línea (`flex-wrap`) y el menú del panel también, porque desbordaba a 375 px (468 px) con el quinto enlace.

`pnpm check` completo pasó con PostgreSQL temporal, sin pruebas omitidas: 220 pruebas de API (la nueva suite `certificates.test.ts` cubre persistencia, validación por campo incluida la URL con `javascript:`, `ftp:`, credenciales y longitud, `400`/`404`, `401`, `403`, ciclo borrador → publicado → retirado, orden, respuesta pública sin campos de auditoría y restricciones de la base; la matriz 401 incluye las seis rutas nuevas). Migración probada sobre una copia de los datos reales (6 proyectos, 18 medios con el mismo hash) y aplicada a la base real: 9 → 10 migraciones, 6/18 intactos y 0 certificados. En Chrome con pila temporal: formulario vacío con errores por campo, `javascript:alert(1)` rechazada con el formulario conservado, guardado y recuperación, el borrador no aparece en la API pública ni en la portada, publicar lo muestra con el enlace de verificación, el publicado abre en solo lectura, retirar restablece el estado vacío; origen ajeno `403` y sin sesión `401`; portada y panel sin desbordamiento a 375 px (iframes). Una primera prueba en navegador detectó un error propio de ruta (`/api/admin/certificatess`) que mostraba «No se pudo conectar»; se corrigió y se repitió el flujo completo. Pila y contenedor temporales eliminados.

**Perfil — decisiones y verificación (2026-10-23):** la migración aditiva `0010_daffy_bug.sql` crea `profile_version` y `profile` (clave primaria `version`: un único borrador y una única versión publicada; nombre, presentación, ubicación y correo opcionales según corresponda, `links jsonb` de hasta 10 elementos y fechas; restricciones de no vacío y de arreglo). Decisiones confirmadas con el usuario: **borrador y publicado separados** (el perfil público no cambia ni se oculta mientras se edita) y contacto limitado a **correo y enlaces**, sin teléfono. Rutas `GET`/`PUT /admin/profile`, `POST /admin/profile/publish|unpublish` y `GET /profile` público (solo la versión publicada, `404` si no existe). Panel en `/admin/profile` con indicador de cambios sin publicar y lista de enlaces con `useFieldArray`; sección `#perfil` en la portada con estado vacío y enlace en la cabecera. No se cargó ningún dato personal.

`pnpm check` completo pasó con PostgreSQL temporal, sin pruebas omitidas: 253 pruebas de API (la nueva suite `profile.test.ts` cubre borrador vacío, recorte y valores por defecto, validación por campo —correo, enlaces con `javascript:`/`ftp:`/credenciales/duplicados/más de 10—, `400` al publicar sin borrador, que lo público no cambia hasta publicar, `hasUnpublishedChanges`, retirada que conserva el borrador, `401`/`403`, que la respuesta pública solo expone cinco campos y las restricciones de la base; la matriz 401 incluye las cuatro rutas privadas). Migración probada sobre una copia de los datos reales (6 proyectos, 18 medios con el mismo hash) y aplicada a la base real: 10 → 11 migraciones, 6/18 intactos y 0 filas de perfil. En Chrome con pila temporal: formulario vacío con errores en nombre, presentación y etiqueta/URL del enlace; Publicar deshabilitado sin borrador; guardar borrador (el público sigue en `404` y estado vacío); publicar; editar el nombre, guardar y ver «Cambios sin publicar» mientras lo público conserva el nombre anterior; publicar los cambios; retirar (la portada vuelve al estado vacío y un segundo retiro da `404`); origen ajeno `403` y sin sesión `401`; portada con `mailto:` y enlace externo con `noopener noreferrer`; portada y panel sin desbordamiento a 375 px con siete enlaces en la cabecera (iframes de 375 px). Pila y contenedor temporales eliminados.

**Cierre de la etapa 6 (2026-10-23):** están implementados proyectos aparte, habilidades, experiencia, educación, certificados y perfil, cada uno con borrador, publicación, panel y sección pública. Quedan fuera de alcance, y registrados como pendientes, el archivo opcional de certificados y la carga del contenido real por el usuario.

### 7. Rediseño público «angel.os» — completada (2026-11-17)

Implementa el lienzo aprobado «angel.os» y sustituye por completo la dirección «nocturno violeta» del sitio público. El panel `/admin` no cambió.

- [x] Tokens `--os-*` y `.os-theme` en `globals.css`; Syne 800 y JetBrains Mono solo en el shell público (el panel conserva Sora).
- [x] Grupo de rutas `app/(public)` con shell común: barra superior con reloj de Guatemala, escritorio, dock con `aria-current`, bandeja de ventanas y cinta.
- [x] Ventanas arrastrables con minimizar, cerrar, restablecer y traer al frente (`lib/os/desktop.ts` + `DesktopProvider`); apiladas sin arrastre por debajo de 820 px.
- [x] Siete páginas con datos del CMS: inicio con arranque de primera visita, explorador con filtros por `projectType`, detalle como navegador con pestañas y visor, terminal, `git log` con línea de tiempo, carpeta de estudios con certificados y correo con el formulario existente.
- [x] Error, 404 del detalle y 404 general con ventana de error dentro del shell.
- [x] Eliminados `public-site`, `public-lists`, `project-carousel`, `mobile-nav` y todo el bloque CSS público anterior; sin selector de tema público.
- [x] Vitest en `apps/web` con 28 pruebas (escritorio, filtros/vista previa, línea de tiempo, arranque).
- [x] `DESIGN.md` reescrito y `docs/architecture.md` actualizado.

**Decisiones:** no se inventaron datos: la maqueta traía foto, «dato curioso», lugar del puesto y filtro «En Bold», que no existen en el modelo y se omitieron. Los filtros del explorador salen de `projectType`; como hoy ningún proyecto lo tiene, solo aparece «Todos». Los hashes de commits son los primeros 7 caracteres del UUID; los nombres de archivo de estudios se derivan del programa. El arranque usa un script inline mínimo para decidir antes del primer pintado y evitar el parpadeo; `sessionStorage` siempre con `try/catch`. Los enlaces con forma de botón usan `buttonVariants` sobre `<a>`/`Link` para no perder la semántica de enlace. Los estilos de página viven en `apps/web/src/styles/os/*.css` sin capa, para prevalecer sobre las utilidades de shadcn.

**Verificación:** `pnpm check` completo en verde (formato, lint, 28 pruebas web, 78 pruebas de API con 205 de persistencia omitidas por no definir `TEST_DATABASE_URL` —esta entrega no toca la API— y compilación). Con `agent-browser` sobre el servidor de desarrollo y los datos locales: las 7 rutas a 1440 y 375 px sin desplazamiento horizontal (se corrigieron dos desbordes a 375 px), un `h1` y un `main` por página y la entrada del dock activa; arrastre de una ventana (900,36 → 700,232 y z al frente), `□` la devuelve a su sitio, cerrar pasa el foco al chip de la bandeja y restaurar lo devuelve a la ventana, minimizar deja el chip discontinuo; hover en el explorador actualiza la vista previa; pestañas del detalle con clic y flechas, visor con flechas, Escape y retorno del foco; commits que se expanden y barras de la línea de tiempo que abren su commit; carpeta `certificados/` con estado vacío; formulario con errores por campo, envío real a la API local (503 por falta de Resend, toast mostrado) y estado de éxito con avión de papel simulando la respuesta 200; arranque visible en la primera carga de la sesión y oculto en la siguiente; Tab llega primero a «Saltar al contenido» con foco naranja de 3 px; con `prefers-reduced-motion` no hay arranque ni animaciones y la terminal se ve completa; consola sin errores; `/admin/login` conserva Sora y su paleta.

**Pendientes:** no se envió un correo real (Resend sin configurar en local); no se probó el error del servidor ni la recarga de `error.tsx` en navegador; Chrome se ejecutó con `--no-sandbox` solo contra `localhost` porque el sistema no permite su sandbox; la sección de certificados solo se vio vacía.

### Ajuste de usabilidad de angel.os (2026-11-17)

Tras revisar kaled.dev con datos reales, el diseño era poco intuitivo para personas no técnicas. Se aplicaron todas las mejoras propuestas sin cambiar la identidad:

- [x] Dock fijo y siempre visible; la bandeja pasa a un botón «Ventanas» con contador, panel plegable y «Restaurar todo».
- [x] Títulos de ventana en español llano con el nombre de archivo en gris; sin hashes, `HEAD` ni «commits» en la trayectoria (etiqueta «Actual» y leyenda en la línea de tiempo).
- [x] Disposición por columnas según el alto real: las ventanas, notas y accesos directos ya no se tapan con textos largos del CMS (en producción tapaban la nota del inicio y el botón «Abrir sitio» del detalle).
- [x] Pista de primera visita que explica el menú y las ventanas; cerrar equivale a minimizar y todo se recupera en «Ventanas».
- [x] Filtros de proyectos solo para tipos con 2 o más proyectos; texto de filtro recortado con puntos suspensivos.
- [x] Título de estudios sin cortes a mitad de palabra; archivos de estudios rotulados con el programa.

**Verificación:** 33 pruebas web (nuevas: columnas, ocultar/restaurar, arrastre fuera de columna, `□` vuelve a la columna, elementos sin bandeja, filtros con mínimo de 2). En Chrome local a 1456×828: dock visible sin desplazar, pista y «Entendido», cerrar «Proyectos recientes» sube «Datos de contacto», panel «Ventanas» con «1 oculta» y «Restaurar todo»; trayectoria, detalle y estudios revisados. Con `agent-browser` a 375 px: siete rutas sin desbordes y dock compacto visible. El contenido largo de producción no se reprodujo en local; la disposición por columnas está cubierta por pruebas.

### Dock lateral y responsive (2026-11-17)

- [x] El dock pasa de la parte inferior a una barra lateral fija a la izquierda; «Ventanas» queda debajo y su panel abre a la derecha. Barra superior y cinta a ancho completo.
- [x] Teléfono: barra superior fija con botón «Menú» y menú lateral (`Sheet`) con las secciones; sin controles de ventana ni pista; vista previa del explorador oculta; tarjetas a una columna bajo 480 px; accesos directos compactos.
- [x] Si las columnas no caben lado a lado, todo se apila en una columna (antes se encimaban a 1024 y 1280 px en proyectos y detalle).

**Verificación:** 35 pruebas web (nuevas: dos columnas cuando caben y columna única cuando se pisarían). `agent-browser`: 0 solapes entre ventanas y elementos en las siete rutas a 1024, 1280 y 1536 px; a 375 px sin desbordes, dock oculto, menú lateral con la sección activa y Escape devolviendo el foco a «Menú». Chrome local a 1568 px: dock lateral, barra superior completa y panel «Ventanas» con «Restaurar todo».

### 8. Pantallas medianas y detalle de proyecto — completada (2026-11-17)

En kaled.dev el dock lateral fijo tapa el borde izquierdo de las ventanas en pantallas de menos de ~1600 px (laptops de 1366, 1440 y 1536 px), y el detalle de proyecto apila ficha y notas en una columna de 420 px que deja medio escritorio vacío y corta el título a mitad de palabra.

- [x] Dock plegable entre 821 y 1599 px: riel flotante (sin desplazar el contenido) con botón ☰ y sección activa; se despliega encima y se cierra con un enlace, Escape, clic fuera o al navegar.
- [x] Columna «pie» en el apilado: empieza debajo de la columna más alta.
- [x] Notas del proyecto divididas por encabezados: introducción ancha y secciones en tarjetas.
- [x] Miniatura de proyecto compartida entre el explorador y «Otros proyectos».
- [x] Detalle como caso de estudio: navegador y ficha arriba, notas y otros proyectos a todo el ancho debajo; título de la ficha sin cortes a mitad de palabra.
- [x] Verificar pruebas, lint, compilación y navegador.

**Verificación:** 46 pruebas web (nuevas: 5 de la columna `pie` y 6 de `splitNotesSections`), `eslint` y `next build` correctos. En Chrome local (viewport real de 1536 px): riel con ☰ y sección activa, explorador y detalle sin quedar tapados; el dock se abre encima, Escape lo cierra y devuelve el foco a «Abrir menú», un clic fuera también lo cierra y elegir «Sobre mí» navega y lo pliega. Con iframes del mismo origen: 1024 px en Trayectoria y detalle (columna única, riel, sin «Guatemala, GT»), 1920 px con dock completo y notas debajo de navegador y ficha, y 390 px con menú `Sheet`, dock oculto y sin desplazamiento horizontal.

**Pendientes:** `agent-browser` no está instalado y `resize_window` de Chrome no cambió el viewport, así que 1280, 1366, 1440, 1599 y 1600 px no se revisaron uno por uno. Los datos locales solo tienen una sección después de la introducción; falta revisar en producción las notas con varias secciones y una ficha con tecnologías.

### 9. Menú deslizante con pestaña — completada (2026-11-17)

En todo el escritorio (≥ 821 px) el dock pasa a un menú lateral flotante que arranca oculto fuera del borde izquierdo y se desliza con una pestaña anclada a su borde derecho. Sustituye el dock siempre visible y el riel de pantallas medianas; el teléfono conserva su `Sheet`.

- [x] Panel fijo con `translateX(-100%)` cerrado y `.is-open` a `translateX(0)` con `transition: transform 0.3s ease`, sin desplazar el contenido ni bloquear clics o scroll.
- [x] Pestaña «Menú» con flecha › (‹ al estar abierto) y contador de ventanas ocultas, anclada con `left: 100%` y `aria-expanded`; es el único control para abrir y cerrar (se quitó el botón «‹ Cerrar» interno a pedido del usuario).
- [x] Cierre con Escape (foco a la pestaña), clic fuera, al elegir una sección y al navegar; enlaces ocultos inaccesibles con `inert`.
- [x] «Ventanas» abre a la derecha sin tapar la pestaña; pista de primera visita actualizada.
- [x] Verificar pruebas, lint, compilación y navegador.

**Decisiones:** sustituye el riel de la etapa 8 y el dock siempre visible desde 1600 px, a pedido del usuario. Se conserva el `Sheet` del teléfono. El panel cerrado es `inert` para que sus enlaces fuera de la pantalla no reciban foco.

**Verificación:** 46 pruebas web, `eslint`, `tsc` y `next build` correctos. En Chrome local a 1536 px: cerrado solo asoma la pestaña en `x: 0`; al tocarla el panel se desliza y la pestaña se mueve a `x: 116` con `aria-expanded="true"` y el foco en «Proyectos»; Escape lo cierra y devuelve el foco a la pestaña; un clic fuera y elegir «Sobre mí» también lo cierran; cerrado, el panel es `inert`. Al minimizar «Vista previa», la pestaña muestra el contador y su nombre accesible pasa a «Abrir menú (1 ventana oculta)»; el panel «Ventanas» abre a 12 px a la derecha de la pestaña. Con iframes del mismo origen: a 1920 px la pestaña en el borde izquierdo y el menú cerrado; a 390 px el menú deslizante oculto, botón «Menú» visible y sin desplazamiento horizontal.

**Pendientes:** no se revisó con `prefers-reduced-motion` en el navegador (la regla global ya anula las transiciones).

### 10. Marca personal — completada (2026-11-17)

Isotipo elegido entre las propuestas: **Muesca K en bloque** (bloque lima con la K vaciada y un punto naranja en el hueco entre sus brazos). Hasta ahora el sitio no tenía logo ni favicon.

- [x] Archivos de marca en `apps/web/public/brand/` (SVG a color y en un solo color, PNG de 64 a 1024 px) generados con un script reproducible.
- [x] Favicon (`icon.svg`), icono de Apple e imagen para compartir (Open Graph) del sitio público.
- [x] Logo en la barra superior y en el menú lateral del teléfono.
- [x] Sección «Marca» en `DESIGN.md`.
- [x] Verificar pruebas, lint, compilación y navegador.

**Decisiones:** el usuario revisó cuatro rondas de propuestas (desde el sitio, abstractas desde A·K·R·S, concretas y variantes de la K) en una página privada y eligió «Muesca K en bloque». La fuente Syne 800 de la imagen para compartir se incluye en `apps/web/assets/fonts/` con su licencia OFL y se lee del disco, como indica la guía de `opengraph-image` de Next; `outputFileTracingIncludes` la añade a la salida `standalone`. `metadataBase` apunta a `https://kaled.dev` para que la imagen tenga URL absoluta. `sharp` es dependencia de desarrollo solo para exportar los PNG.

**Verificación:** 49 pruebas web (nuevas: los SVG de `public/brand` e `icon.svg` coinciden con la geometría del componente), `eslint`, `tsc` y `next build` correctos; el build lista `/icon.svg`, `/apple-icon.png` y `opengraph-image`, y la salida `standalone` contiene la fuente. En el servidor local: `/icon.svg` responde `image/svg+xml`, la página enlaza el favicon y el icono de Apple, y la imagen para compartir responde PNG de 1200×630 con el nombre del perfil (se corrigió un desborde del título). PNG exportados revisados a la vista (bordes nítidos, transparencia y versión sobre negro). En Chrome a 1536 px el isotipo aparece en la barra superior y, en un iframe de 390 px, en el menú lateral.

**Pendientes:** comprobar la vista previa al compartir un enlace real de kaled.dev tras desplegar.

### 11. Panel con la marca angel.os — completada (2026-11-22)

El panel `/admin` conservaba su identidad anterior (paleta morada y Sora). A pedido del usuario adopta angel.os: tema oscuro por defecto con un claro derivado (se mantiene el selector), Syne 800 en títulos y JetBrains Mono en el resto, y el logo.

- [x] Paleta de `:root` (claro hueso) y `.dark` (angel.os) en `globals.css`.
- [x] Syne y JetBrains Mono en el panel; Sora retirada.
- [x] Tarjetas con borde y sombra dura; ítem activo de la barra lateral en lima.
- [x] Logo en la barra lateral y en el acceso.
- [x] Verificar pruebas, lint, compilación y navegador en ambos temas.

**Decisiones:** a pedido del usuario el panel deja su identidad morada: oscuro por defecto, claro derivado (hueso) con selector, Syne en títulos y JetBrains Mono en el resto. `--destructive` no cambió. La letra del panel y la del sitio ahora salen del mismo `osFontClasses` en el layout raíz.

**Verificación:** 49 pruebas web, `eslint`, `tsc` y `next build` correctos. En Chrome local, `/admin/login` en oscuro y en claro (logo, título en Syne, tarjeta con sombra, botón lima), `/components` en claro y el detalle público sin cambios. Contrastes calculados: texto 16,8:1 (claro) y 16,8:1 (oscuro), grises 5,4 a 7,4:1, botón 14,7:1 y foco naranja 3,9:1 (claro) y 6,8:1 (oscuro).

**Pendientes:** no se revisaron las pantallas con sesión (barra lateral con el logo, listados, formularios, diálogos y menú móvil) porque el proyecto solo guarda el hash de la contraseña y no hay credenciales de prueba; hay que recorrerlas iniciando sesión en ambos temas. Los bordes de los campos tienen poco contraste (1,7:1 en claro, 1,5:1 en oscuro), igual que con la paleta anterior y en el sitio público.

### 12. APIs web modernas en angel.os — completada (2026-11-22)

A pedido del usuario se aplican las guías de [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (Chrome, Edge, Firefox y MDN). `pnpm dlx modern-web-guidance@latest legacy-scan apps/web/src` y `retrieve <guía>` guiaron cada cambio.

- [x] `legacy-scan`: el único hallazgo (`ime-safe-enter-submit`) se corrige en `components/admin/tag-input.tsx`; Enter y coma ya no agregan la etiqueta mientras un IME compone texto (`isComposing` o `keyCode 229` en Safari).
- [x] Prioridad de imágenes (`optimize-image-priority`): la primera captura del detalle, la primera tarjeta de `/projects` y la vista previa cargan con `loading="eager"` y `fetchPriority="high"`; el resto sigue diferido.
- [x] Transición de vista (`same-document-transitions`): `<ViewTransition>` de React con `name` por slug (`projectTransitionName`) une la miniatura de `/projects` y de «Otros proyectos» con la primera captura del detalle; CSS `.os-morph` en `shell.css` y sin animación con movimiento reducido.
- [x] Menú lateral con Popover API (`declarative-dialog-popover-control`, `animate-to-from-top-layer`): `popover="auto"` y `popoverTarget` reemplazan los listeners de Escape y clic fuera, el `inert` y el `requestAnimationFrame` del foco; entrada con `@starting-style`, salida con `transition-behavior: allow-discrete` y `overlay`.
- [x] Trayectoria con el `Accordion` de shadcn: lista `ol`/`li`, un trabajo abierto a la vez, altura animada y `hiddenUntilFound` para que Ctrl+F encuentre y abra los detalles cerrados.
- [x] `text-wrap: balance` en títulos y `pretty` en párrafos y listas del sitio público.
- [x] Arrastre de ventanas: la posición se escribe en el nodo durante el arrastre y el reductor recibe un solo `move` al soltar (menos renders, mejor INP); `clamp` se exporta de `lib/os/desktop.ts`.

**Decisiones:** no se reemplazan componentes shadcn/Base UI existentes (visor `Dialog`, `Sheet`, `Tabs`, `Collapsible`) por `<dialog>` nativo. Speculation Rules queda fuera porque la guía lo descarta en SPA y la navegación con `<Link>` es del cliente. `content-visibility` tampoco se aplica: la guía lo reserva para bloques grandes bajo el pliegue y aquí las páginas son cortas y las ventanas de escritorio están a la vista. La animación `os-swap` de las pestañas ya es CSS pura y se conserva. El tamaño del título del inicio se calcula en el servidor, no en el cliente, y se conserva.

**Verificación:** 49 pruebas web, `eslint`, `tsc`, Prettier y `next build` correctos. En Chrome local a 1440 px: `fetchpriority="high"` solo en la imagen principal; el menú abre con foco en el enlace activo, la pestaña se desliza 116 px con el panel, Escape cierra y devuelve el foco a la pestaña, el clic fuera cierra y la bandeja abre sin cerrar el menú; la navegación de `/projects` a `/projects/ryr-asociados` crea el par `::view-transition-group(proyecto-ryr-asociados)`; el arrastre mueve y conserva la ventana; la Trayectoria es exclusiva, con `hidden="until-found"` en los cerrados y foco al tocar una barra de la línea de tiempo.

**Verificación a 375 px y con movimiento reducido:** Chrome sin interfaz por CDP (`Emulation.setDeviceMetricsOverride` y `setEmulatedMedia`). A 375 px, en `/`, `/projects`, `/projects/ryr-asociados` y `/experiencia`: sin desborde horizontal, dock y panel ocultos, botón «Menú» visible y acordeón exclusivo. Con `prefers-reduced-motion: reduce`: el menú abre sin transición (0 s) y la navegación a un proyecto solo conserva dos animaciones internas de React de duración 0; sin la preferencia la transición crea 15 animaciones.

**Pendientes:** en Firefox y Safari la salida del menú es instantánea (sin `overlay`), como prevé la guía; no se probó en esos navegadores.

### 13. Avatar de Kaled con vida — completada (2026-11-23)

A pedido del usuario, el avatar (`avatar-kaled.svg`) deja de ser una imagen fija y pasa a ser parte del escritorio.

- [x] Capas del avatar: `avatar-kaled-base.svg` (ojos sin pupilas) más pupilas, párpados y expresiones como rectángulos en `lib/os/avatar.ts` (`gazeOffset`, `gazeDirection`, `moodShapes`).
- [x] `ProfileAvatar` interactivo: ojos que siguen el cursor, parpadeo, mirada errante, salto y confeti al clic; sin movimiento con `prefers-reduced-motion`.
- [x] Mascota con globos de diálogo por página (`lib/os/mascot.ts`), aviso de ventanas guardadas, saltito periódico, cierre y preferencia recordada.
- [x] Sesión «kaled · en línea» en la barra superior (interruptor de la mascota) y «iniciando sesión como…» en el arranque.
- [x] Expresiones: `worried` en errores, `confused` en 404 y `happy` con confeti al enviar el formulario.

**Verificación:** 62 pruebas web (13 nuevas de `avatar` y `mascot`), `tsc` y `eslint --max-warnings 0` correctos. En Chrome local a 1440 px: mascota en `/projects` y `/contacto`, clic con confeti y cambio de frase, ojos hacia el cursor, arranque con el avatar, barra superior y 404 con «?».

**Pendientes:** el estado «enviado» del formulario (avatar feliz con confeti) no se probó para no mandar un correo real; la verificación en móvil se limitó a que la mascota y el botón de la barra se ocultan por CSS (< 821 px).

### 14. Internacionalización del sitio público (es/en) — completada (2026-11-23)

Decisión en `docs/adr/0004-internacionalizacion.md`: solo la interfaz pública, con `next-intl` y prefijo de idioma (`/es/…`, `/en/…`). El panel, los errores de la API y el contenido del CMS siguen en español.

- [x] `next-intl` instalado y configurado en `next.config.js`.
- [x] `i18n/routing.ts`, `i18n/request.ts`, `i18n/navigation.ts` y `proxy.ts` con `matcher` que excluye admin, API y estáticos.
- [x] Rutas públicas movidas a `app/[locale]/(public)` y `<html lang>` dinámico.
- [x] Navegación (`lib/os/routes.ts`, `activeRoute`) con claves de traducción y prefijo.
- [x] Textos de `components/os/*` y páginas públicas extraídos a `messages/es.json`.
- [x] Mascota con claves de mensaje y plural ICU.
- [x] Formulario de contacto con esquema Zod localizado.
- [x] Fechas y períodos según el idioma.
- [x] `messages/en.json` completo y selector de idioma ES/EN (barra superior y menú móvil).
- [x] Metadata por idioma, hreflang y OG image.
- [x] Prueba de claves y variables iguales entre `es.json` y `en.json`.

**Verificación:** 65 pruebas web, `tsc --incremental false`, `eslint --max-warnings 0`, `prettier --check` y `next build --webpack` correctos. Con el build en producción: `/` redirige a `/en` o `/es` según `Accept-Language`; `/sobre-mi` sin prefijo redirige; `<html lang>`, título, canónica, hreflang y `og:locale` cambian por idioma; `/en/nada` da 404; `/admin/login` y `/api/*` no pasan por el proxy.

**Pendientes:** no se probó a 375 px ni con movimiento reducido el selector de idioma ni los textos más largos en inglés; el contenido del CMS y los errores de la API siguen en español (ver ADR 0004); la ruta de la imagen para compartir (`/[locale]/opengraph-image-<hash>`) no se verificó con el trazado de la fuente en `standalone`.

### 15. Marca del sitio comercial — completada (2026-12-21)

- [x] Elegir la dirección visual: corporativa y sobria (2026-12-21).
- [x] Primera propuesta: logo, paleta con contraste AA y tipografía, documentados en `apps/site/DESIGN.md`, con lámina en `apps/site/design/`.
- [x] Segunda propuesta en grafito y blanco, con prototipo de inicio, servicio y cotización en Claude Design.
- [x] Tercera ronda: tres opciones de logo y color con más presencia (A grafito y azul eléctrico, B azul noche y celeste, C vino y rosa claro), con el prototipo completo de cada una.
- [x] El usuario eligió el logo B (barra y dos cuartos de círculo) con la paleta A (grafito y azul eléctrico) y pidió un sitio de varias páginas, no una landing (2026-12-21). Prototipo: inicio, servicios (índice y cuatro detalles), trabajos (índice y cuatro detalles), cómo trabajo, sobre mí y contacto.
- [x] Pasar la versión aprobada a `public/brand`, `DESIGN.md` y la lámina.
- [x] Aprobación del usuario (pidió construir el prototipo).

**Criterio de cierre:** el usuario aprueba logo y paleta. Los assets actuales quedan solo en el portafolio.

### 16. Servicios y casos en la API y el panel — completada (2026-12-21)

- [x] Tabla `services` y campos de caso en `projects` (migración aditiva 0015).
- [x] Rutas privadas y públicas de servicios, y `GET /projects/showcase`.
- [x] Sección «Servicios» y campos «Caso de éxito» en el panel.
- [x] Cuatro servicios redactados en ambos idiomas como borradores (`db:seed-services`).

**Decisiones:** ver ADR 0005. Sin precios; Zoho CRM es el único CRM que se nombra. El guardado de Experiencia y Servicios comparte `lib/resource-mutation.ts`.

**Verificación:** 308 pruebas de API con PostgreSQL temporal migrado, 65 pruebas web, formato, lint, tipos y build. En navegador, sobre la compilación de producción local: borrador incompleto guardado con slug sugerido y publicación rechazada con sus motivos; servicio completo publicado y visible en `GET /services`; proyecto marcado y publicado como caso; listado a 1024 y 375 px. En la base local se aplicó la migración y se crearon los borradores. Pendiente: producción.

### 17. Sitio comercial `apps/site` — completada (2026-12-21)

- [x] Inicio, servicios, trabajos, cómo trabajo, sobre mí, contacto y privacidad en español e inglés.
- [x] WhatsApp y formulario con `SITE_ORIGIN` aceptado solo en `/contact`.
- [x] SEO, Docker y variables.

**Decisiones:** los slugs son iguales en ambos idiomas. El detalle de un trabajo muestra el resumen comercial, las capturas y el enlace; «Sobre el proyecto» y «Qué incluye» del prototipo se omiten porque el modelo no tiene esos textos en ambos idiomas. Sin `WHATSAPP_NUMBER` los botones se ocultan. `FormField` y `applyServerErrors` viven en `packages/ui`.

**Verificación:** `pnpm check` con PostgreSQL temporal migrado (315 pruebas de API, 65 de web y 17 del sitio) e imagen Docker. En navegador, sobre la compilación `standalone` y una base temporal: formulario enviado con correo simulado y claves de prueba de Turnstile, servicio en el asunto; 20 rutas a 375, 768, 900 y 1440 px sin desborde; menú con teclado; contenido retirado con `404` y fuera del mapa del sitio; páginas sin contenido y con la API caída.

**Pendientes:** foto opcional en «Sobre mí»; correo y Turnstile reales; las promesas de «Cómo trabajo» y el aviso de privacidad deben ser revisados por el usuario.

#### Ajuste: imágenes y correos (2026-12-21)

- [x] Nueve escenas 3D propias, hechas con las piezas del logo, en portada, servicios, cabeceras, cierre y páginas de error.
- [x] Correos con React Email: aviso con botones de correo y WhatsApp, y confirmación al cliente en español o inglés.
- [x] Verificado: `pnpm check` con PostgreSQL temporal (API 318, web 65, sitio 17 pruebas); envío del formulario contra un Resend simulado con los dos correos recibidos; sin desborde horizontal ni imágenes rotas en 10 rutas, 2 idiomas y 6 anchos.
- [ ] Ver los correos en Gmail con un envío real, al lanzar.

Revisión de servicios (solo lectura): el dominio `kaled.dev` está verificado en Resend y la API de producción ya tiene las variables de Resend y Turnstile. Faltan `SITE_ORIGIN`, el proyecto `portfolio-site` y `portafolio.kaled.dev`.

### 18. Lanzamiento y cambio de dominio

- [x] Migración 0015 en producción, cuatro servicios cargados como borradores y despliegue de API y panel (2026-12-22).
- [x] Portafolio y panel en `portafolio.kaled.dev` (registro A en Cloudflare, sin proxy), con `WEB_ORIGIN` y `SITE_ORIGIN` nuevos. Verificado: páginas, certificado, login que rechaza una clave falsa y Turnstile sin error de dominio.
- [x] Proyecto `portfolio-site` desplegado en su URL de Vercel, con las redirecciones de rutas anteriores en `next.config.js`.
- [x] Cuatro servicios y tres casos (R&R Asociados, El Master y Lourdes Gómez) publicados desde el panel con la aprobación del usuario.
- [x] `kaled.dev` y `www` movidos a `portfolio-site`. Verificado en producción: 30 páginas en dos idiomas, redirecciones de rutas anteriores, sitemap, certificados, orígenes del formulario y 64 combinaciones de página y ancho sin desborde.
- [x] Las capturas de los trabajos se reducen a WebP en el servidor (de 1 MB a menos de 50 KB) y siguen sin caché, para que retirarlas tenga efecto inmediato.
- [x] Número de WhatsApp (`WHATSAPP_NUMBER`) en producción de `portfolio-site` (2026-12-25). Verificado: los enlaces abren el chat correcto con el mensaje escrito, en los dos idiomas.
- [x] Un correo real desde cada sitio (2026-12-23). Verificado por el usuario: llegaron el aviso desde `portafolio.kaled.dev` y, desde `kaled.dev`, el aviso y la confirmación al cliente.
- [x] Redirecciones de rutas anteriores pasadas de temporales a permanentes (2026-12-23, PR #2). Verificado por el usuario: `kaled.dev/projects` responde `HTTP/2 308`.

#### SEO y Open Graph de los dos sitios (2026-12-24)

- [x] `kaled.dev`: imagen para compartir propia en cada página (`opengraph-image`, Besley y Libre Franklin incluidas en `assets/fonts` con su licencia OFL), con la captura en cada trabajo; Open Graph y tarjeta de X completos con `og:locale:alternate`; descripciones recortadas a 160 caracteres.
- [x] `kaled.dev`: grafo schema.org (negocio con su catálogo de servicios, sitio y persona), `Service` y `CreativeWork` en los detalles, `CollectionPage` con `ItemList` en los índices, `ProfilePage` y `ContactPage`, y migas de pan. La persona usa el `@id` del portafolio para unir los dos dominios.
- [x] `kaled.dev`: manifiesto, logo PNG de 512 px para los datos estructurados, capturas en el mapa del sitio, `robots.txt` que deja indexar `/api/media/` y `noindex` en la página 404.
- [x] `portafolio.kaled.dev`: `robots.txt` y `sitemap.xml` (páginas fijas y proyectos, con capturas, fecha de cambio y hreflang), que antes no existían.
- [x] `portafolio.kaled.dev`: `noindex, nofollow` en todo `/admin` y en `/components`; `noindex` en las 404.
- [x] `portafolio.kaled.dev`: Open Graph y tarjeta de X completos en cada página, título de la portada con el nombre y título del perfil, descripción propia por página y la presentación del perfil en portada y «Sobre mí».
- [x] `portafolio.kaled.dev`: imagen para compartir por proyecto con su captura en una ventana de angel.os; las demás páginas usan la de marca, que ahora escribe el texto en JetBrains Mono.
- [x] `portafolio.kaled.dev`: `Person`, `WebSite`, `ProfilePage`, `CollectionPage`, `CreativeWork` y migas de pan; enlace a `kaled.dev` en «Otros canales» de contacto.

**Decisiones:** las imágenes se dibujan con `next/og`; Satori no lee WebP, así que kaled.dev convierte la captura a JPEG con `sharp` y el portafolio la omite si no es PNG o JPEG. Una página con Open Graph propio pierde la imagen del segmento padre, por eso cada ruta tiene su `opengraph-image`. El panel no se bloquea en `robots.txt` para que los buscadores vean su `noindex`. `outputFileTracingIncludes` de los dos `next.config.js` pasa a `/**` para que cada imagen lleve sus fuentes; en el sitio comercial es un commit aparte y no toca las redirecciones.

**Verificación:** `pnpm check` en verde (sitio 23, web 67 y API 88 pruebas; las de persistencia omitidas porque esta entrega no toca la API). Con las compilaciones de producción y una API simulada: etiquetas `og:*`, `twitter:*`, canónica y hreflang en páginas de los dos sitios y los dos idiomas; las imágenes probadas (4 del sitio y las 7 del portafolio) responden PNG de 1200 × 630, y se revisaron a la vista la portada y un trabajo o proyecto de cada sitio; JSON-LD, `robots.txt`, `sitemap.xml` y manifiesto con el contenido esperado; `/admin/login` y `/components` con `noindex`; las fuentes aparecen en el trazado de cada ruta de imagen. Solo lectura en producción: `portafolio.kaled.dev/robots.txt` daba 404 y el mapa de `kaled.dev` coincide con el código.

**Pendientes:** probar las vistas previas reales tras desplegar (validador de Facebook o LinkedIn, y la prueba de resultados enriquecidos de Google). El nombre de la persona en el portafolio sale del perfil publicado; kaled.dev usa «Angel Kaled Rodriguez».

#### Google Analytics y Search Console (2026-12-25)

- [x] Search Console: `kaled.dev` como propiedad de dominio (cubre los subdominios), verificada con un registro TXT en Cloudflare. Los mapas de `kaled.dev` (28 páginas) y `portafolio.kaled.dev` (30) enviados y leídos con estado «Correcto».
- [x] Analytics: cuenta «Kaled» y propiedad `kaled.dev`, con hora de Guatemala y sin compartir datos con Google.
- [x] `apps/site`: Google Analytics carga solo si el visitante acepta. La decisión se cambia desde el pie; al rechazar se borran las cookies `_ga`. Evento `generate_lead` al enviar el formulario, solo con el servicio elegido. Aviso de privacidad actualizado en los dos idiomas.
- [x] `GA_MEASUREMENT_ID` en producción de `portfolio-site` y despliegue (PR #8). Verificado en `kaled.dev`: aviso visible, nada se carga antes de aceptar y la visita aparece en tiempo real.
- [x] `generate_lead` marcado como evento clave y Search Console vinculado con Analytics.
- [x] `apps/site`: política de privacidad ampliada y páginas nuevas `/cookies` y `/terminos`, en los dos idiomas, con enlaces en el pie y en el mapa del sitio.
- [x] Páginas legales en producción (PR #9): las seis responden 200.
- [x] `generate_lead` recibido en Analytics con un envío real del formulario y contado como evento clave.
- [x] Cloudflare Email Routing: `contacto@kaled.dev` reenvía al correo del usuario. Verificado con un mensaje real, marcado «Reenviado» en Cloudflare. Los registros de Resend no cambiaron.
- [x] DMARC en modo de observación (`p=none`), con informes a `contacto@kaled.dev`.
- [ ] Revisión de los textos legales por el usuario (idealmente con un abogado).
- [ ] Revisar los informes DMARC hacia finales de enero de 2027 y, si no hay problemas, pasar a `p=quarantine`.

**Verificación:** en local con el ID real: ninguna petición a Google antes de aceptar, vistas de página al aceptar y al navegar (respuesta 204), y sin cookies `_ga` tras rechazar.

Vercel empaqueta la API desde `apps/api/src` y no resuelve archivos `.tsx`: el primer despliegue falló unos minutos por eso y se volvió a la versión anterior. Antes de cambiar la estructura de la API conviene probar `vercel build`.

#### Rediseño de `kaled.dev` sobre la misma marca (2026-12-25)

A pedido del usuario, con la portada vista antes en un prototipo. En producción desde el 2026-12-25 (PR #11). La reemplaza el «piso de baldosas», más abajo.

- [x] Portada: las piezas de la K se ordenan al entrar (`HeroScene`), los servicios forman una K y una cordillera cierra la página.
- [x] Servicios: escena propia en el índice; cada página conserva el color y la forma de su mosaico, y la escena viaja entre las dos.
- [x] Trabajos: escena propia, primer trabajo a todo el ancho y captura en «Siguiente trabajo».
- [x] «Cómo trabajo» en escalera, «Sobre mí» recompuesta, recuadro de WhatsApp con forma de cuarto e índice en las páginas legales.
- [x] `escenas.py`: escenas `servicios`, `trabajos`, `cordillera` y capas de `inicio`; también funciona en Mac (Metal).
- [x] Revisión del usuario y despliegue.

**Verificación:** compilación, formato, lint y pruebas en verde (sitio 29, web 67, API 88; 230 de persistencia omitidas sin base de datos). Compilación de producción con una API simulada: 14 páginas en 8 anchos (320 a 1920 px) sin desbordes ni textos cortados y consola limpia; animación, `prefers-reduced-motion`, sin JavaScript, transiciones, menú móvil y `?servicio=`. No se probó el envío del formulario ni un teléfono real.

#### `kaled.dev`: piso de baldosas (2026-12-25)

El usuario pidió un cambio más drástico, con el mismo logo y los mismos colores, y aprobó el [prototipo](https://claude.ai/artifact/L3v7xibjcxzJNwq2YDxA5G). En producción desde el 2026-12-25 (PR #12).

- [x] Dibujos planos con las piezas de la K, en baldosas que se ordenan al verse (`Floor`). Reemplazan las escenas 3D.
- [x] Todas las páginas en bloques de color de borde a borde; titulares en Archivo y barra fija.
- [x] El ícono de cada servicio decide su color y su dibujo. Sin cambios en la API.
- [x] Contacto: el sobre se ordena conforme se llena el formulario.
- [x] Aviso de cookies más compacto: en teléfono ya no tapa los botones de la portada.
- [x] Teléfono: menú a pantalla completa con el idioma, servicios en filas alternadas, sobre encima del formulario, botones parejos y pie en dos columnas.
- [x] Revisión del usuario y despliegue.
- [x] Aviso de cookies como franja delgada abajo, sin tapar el pie.
- [x] Correos de contacto con el mismo estilo: aviso y confirmación en español e inglés.
- [ ] Ver los correos nuevos en Gmail con un envío real.

**Verificación:** compilación de producción con una API simulada: 13 rutas (y la portada y un servicio en inglés) entre 320 y 1920 px, sin desbordes y con la consola limpia; API con un solo servicio de ícono desconocido, trabajos sin capturas ni enlace, listas vacías y API caída; menú móvil, `?servicio=`, errores por campo y envío simulado del formulario. No se probó el envío real ni un teléfono real.

## Registro de entregas

| Fecha      | Etapa     | Resultado                                                                                                                             | Verificación                                                                                                                                                                                  | Pendientes                                                                                                   |
| ---------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 2026-10-21 | Base      | Infraestructura, componentes y dirección de arquitectura disponibles.                                                                 | Inspección del repositorio.                                                                                                                                                                   | Iniciar etapa 1.                                                                                             |
| 2026-10-21 | 1         | Esquema y migración aditiva de proyectos implementados y aplicados a PostgreSQL local.                                                | Tipos, lint y `drizzle-kit check` correctos; SQL revisado; restricciones probadas en transacción con `ROLLBACK` y tabla vacía.                                                                | Etapa 2: elegir y documentar autenticación, proteger rutas privadas y probar acceso permitido/denegado.      |
| 2026-10-21 | Técnica   | API migrada a NestJS con Fastify; Drizzle y datos conservados.                                                                        | Tipos, lint, 5 pruebas, compilación e imagen Docker correctos; tres rutas probadas en contenedor temporal; proyectos 0 y migraciones 1 antes y después.                                       | Etapa 2: acceso administrativo con origen único; corregir formato global preexistente en tarea separada.     |
| 2026-10-22 | 2         | Sesiones administrativas revocables, guard privado por defecto y panel inicial.                                                       | `pnpm check` completo; 10 pruebas de API; `drizzle-kit check`; migración aditiva aplicada; navegador: acceso denegado, inicio válido y cierre; API real: sesión vencida `401`, vigente `200`. | Etapa 3: borradores; configurar credenciales y origen en cada despliegue antes de habilitar el panel.        |
| 2026-10-22 | 3         | Rutas privadas de borradores y lista/formulario con `@repo/ui`, validación y errores por campo.                                       | `pnpm check`; 20 pruebas de API con PostgreSQL temporal; navegador: crear, editar, recuperar, errores y acceso denegado sin sesión; base existente sin cambios (0 proyectos, 2 migraciones).  | Etapa 4 pendiente: publicación y páginas públicas.                                                           |
| 2026-10-22 | 4         | Publicación y retirada desde el panel; listado y detalle públicos con Markdown seguro.                                                | `pnpm check` con PostgreSQL temporal: 25 pruebas de API; Chromium: borrador oculto, publicación visible, retirada y 404; base existente: 0 proyectos y 2 migraciones.                         | Etapa 5 pendiente: medios de proyectos; portada pública completa aún pendiente.                              |
| 2026-10-22 | 4 visual  | `DESIGN.md`, portada de portafolio y rediseño de archivo, detalle y estados; tokens compartidos.                                      | `pnpm check`; Chrome: R&R Asociados en portada, archivo, detalle y panel; 375 px y escritorio, teclado, navegación, 404 y consola sin errores nuevos.                                         | Etapa 5 pendiente; estados vacío y error aún sin reproducción en navegador con esta base.                    |
| 2026-10-22 | Contenido | El Master, Lourdes Gómez y Cardo creados y publicados con texto basado en sus sitios.                                                 | Chrome: cuatro proyectos en `/projects`; detalles y enlaces externos de los tres nuevos; consola sin errores ni advertencias.                                                                 | Etapa 5 pendiente; completar tecnologías o enlaces de código solo con datos confirmados.                     |
| 2026-10-22 | Contenido | QuincenaToGo y Loginsa publicados con contexto de trabajo en Bold.                                                                    | Chrome: seis proyectos en `/projects`; ambos detalles, enlaces a sitios y Bold; consola sin errores ni advertencias.                                                                          | Etapas 5 y 6 pendientes; no se añadieron medios ni sección de experiencia.                                   |
| 2026-10-22 | 5 parcial | Medios en PostgreSQL; carga y asociación privadas; entrega pública filtrada por publicación; ADR y migración aditiva.                 | `drizzle-kit check`; `pnpm check`; 26 pruebas de API con base temporal; Chrome: selección y carga directa, vista previa y detalle público; seis proyectos conservados.                        | Añadir capturas de los seis sitios y resolver la imagen temporal de prueba antes de cerrar la etapa.         |
| 2026-10-22 | 5 parcial | Tres capturas PNG por cada uno de los seis proyectos guardadas en `capturas-proyectos/`, con fuentes y textos alternativos sugeridos. | Revisión visual de las 18 capturas; PNG de 1440 × 900 px, cada uno por debajo de 5 MiB.                                                                                                       | El usuario subirá las imágenes; resolver la imagen temporal y cerrar la etapa después de verificar la carga. |

| 2026-10-22 | 5 mejora | Formulario con archivos/arrastre/pegado, alternativas individuales, destacada, reintentos, carrusel y vistas previas; migración aditiva aplicada. | `pnpm check`: 36 pruebas API y una de logger; Chrome: creación/edición, cargas y errores, reintentos con respuestas perdidas, teclado, 375 px y escritorio; seis publicados y tres medios originales sin cambios. | Completar capturas manuales restantes; etapa 5 sigue activa. |

| 2026-10-22 | 5 visual | Hero asimétrico con galería y miniaturas; grid de proyectos en archivo y portada; diseño documentado. | `pnpm check`; Chrome: seis proyectos, escritorio y 375 px, miniaturas, teclado y estados sin imágenes; 24 pruebas API y una de logger, 12 de persistencia omitidas. | Completar las capturas manuales pendientes; etapa 5 activa. |

| 2026-10-23 | 5 cierre | Capturas verificadas en PostgreSQL y textos alternativos sustituidos por los descriptivos del README. | 18 hashes coinciden con los archivos; 18 filas actualizadas en una transacción; 6 proyectos y 18 medios sin cambios. | Ninguno; etapa cerrada. |

| 2026-10-23 | 6 habilidades | Modelo, migración 0004, API, panel y sección pública de habilidades. | `pnpm check`: 64 pruebas API con PostgreSQL temporal; Chrome: ciclo borrador → publicado → retirado, errores por campo, solo lectura de publicadas, escritorio y 375 px; base real 6/18/5 migraciones. | Experiencia laboral, educación, certificados y perfil; añadir las habilidades reales desde el panel. |

| 2026-10-23 | 6 categorías | Lista controlada de categorías para habilidades; migraciones 0005 y 0006 con respaldo de datos. | `pnpm check`: 87 pruebas API con PostgreSQL temporal; migración probada con datos; Chrome: flujo completo, 375 px y consola limpia; base real 6/18/0, 7 migraciones. | Crear las categorías y habilidades reales desde el panel; experiencia laboral. |

| 2026-10-23 | 6 experiencia | Modelo, migración 0007, API, panel y sección pública de experiencia laboral. | `pnpm check`: 133 pruebas API con PostgreSQL temporal, sin omitidas; Chrome: ciclo borrador → publicado → retirado, errores por campo, solo lectura, estado vacío, 375 px sin desbordamiento y consola limpia; base real 6/18, 8 migraciones. | Educación, certificados y perfil; cargar la experiencia real desde el panel. |

| 2026-10-23 | 6 educación | Modelo, migración 0008, API, panel y sección pública de educación. | `pnpm check`: 179 pruebas API con PostgreSQL temporal, sin omitidas; migración probada con copia de los datos reales y aplicada (6/18, 9 migraciones, 0 educación); Chrome: ciclo borrador → publicado → retirado, errores por campo, fechas inválidas, solo lectura, 375 px y consola limpia. | Certificados y perfil; cargar la educación real desde el panel. |

| 2026-10-23 | 6 certificados | Modelo, migración 0009, API, panel y sección pública de certificados (sin archivo). | `pnpm check`: 220 pruebas API con PostgreSQL temporal, sin omitidas; migración con copia de datos reales y aplicada (6/18, 10 migraciones, 0 certificados); Chrome: ciclo completo, errores por campo, URL insegura rechazada, solo lectura, 375 px sin desbordamiento. | Perfil y contacto; archivo opcional de certificados; cargar los certificados reales desde el panel. |

| 2026-10-23 | 6 perfil | Modelo con borrador y versión publicada, migración 0010, API, panel y sección pública del perfil. | `pnpm check`: 253 pruebas API con PostgreSQL temporal, sin omitidas; migración con copia de datos reales y aplicada (6/18, 11 migraciones, 0 perfil); Chrome: borrador, publicación, cambios sin publicar, retirada, errores por campo, 375 px. | Archivo opcional de certificados; cargar el contenido real desde el panel. |

| 2026-10-23 | Panel UI | Rediseño del panel: barra lateral y shell compartido, inicio con resumen, listados con búsqueda/filtros y confirmación al retirar, formularios con secciones y barra fija; listado de proyectos movido a `/admin/projects`. Sin cambios de API, esquema ni migraciones. | `pnpm format:check`, `pnpm lint`, 253 pruebas de API con PostgreSQL temporal y `next build` (en copia aislada) correctos; Chrome sobre pila temporal: login, inicio, listado de proyectos (tabla y tarjetas), formulario de experiencia con errores por campo, publicar y retirar con confirmación, menú móvil (foco atrapado, Escape, retorno del foco), una región `main`, sin errores de consola. | No verificados en navegador: crear/editar/publicar/retirar de cada uno de los seis tipos (solo experiencia completo y la confirmación en proyectos), perfil y habilidades; 375 px medido sin elementos fuera de ancho con la ventana mínima de 500 px; modo oscuro no incluido; `agent-browser` no estaba instalado y se usó Chrome. |

| 2026-10-23 | Edición de publicados | Los registros publicados se editan sin retirarlos: la versión visible no cambia hasta publicar. Columna `pending` (migración 0011), `PUT` guarda cambios pendientes, `publish` los aplica, nuevo `discard`, `unpublish` conserva la última versión editada; formularios y listados con «Cambios sin publicar» y «Descartar cambios». | `pnpm exec tsc` y lint de API y web correctos; 254 pruebas de API con PostgreSQL temporal (nuevas: cambios pendientes en los cinco recursos, sin fuga de `pending` en rutas públicas); Chrome sobre pila temporal: guardar borrador de un publicado (la API pública sigue con la versión anterior), badge en formulario, descartar con confirmación. | Migración 0011 **no aplicada** a la base real (se probó solo en una temporal): ejecutar `pnpm --filter api db:migrate`. En el navegador no se ejecutó «Publicar» sobre un publicado con cambios (cubierto por pruebas de API) ni el flujo con proyectos y habilidades. |

| 2026-10-23 | Perfil y portada | Campo opcional «Título profesional» en el perfil (migración 0012, API, formulario y hero) y grid de proyectos de 3 columnas en escritorio, 2 hasta 1024 px y 1 hasta 640 px. | `tsc` y lint correctos; 256 pruebas de API con PostgreSQL temporal; Chrome: título como subtítulo del hero (claro/oscuro) y 3 columnas en escritorio; reglas CSS de 2 y 1 columnas confirmadas en las hojas de estilo (no se pudo redimensionar el viewport). | Migración 0012 **no aplicada** a ninguna base real (local ni producción): `pnpm --filter api db:migrate`. Producción despliega desde `main`, así que migrar antes de subir. |

| 2026-10-23 | Sitio multipágina y contacto | Portada reducida a hero, proyectos y accesos; nuevas páginas `/sobre-mi`, `/experiencia`, `/educacion` (con certificados) y `/contacto`; navegación y listas públicas compartidas. Formulario de contacto (React Hook Form + Zod) con Turnstile (`@marsidev/react-turnstile`) y endpoint `POST /contact` en la API que verifica el token. `ContactMailer` envía con Resend (SDK `resend`) y responde 503 si falta configuración. | `tsc`, lint y Prettier de web y API correctos; 5 pruebas nuevas de contacto (origen, validación por campo, Turnstile inválido, 503 sin Resend); Chrome con claves de prueba de Cloudflare: las seis rutas responden 200 y el formulario completo verifica, recibe 503, muestra el aviso y reinicia el widget. | Configurar `TURNSTILE_SITE_KEY` (web) y `TURNSTILE_SECRET_KEY` (API) en Vercel; crear la clave de Resend y configurar `RESEND_API_KEY`, `CONTACT_TO_EMAIL` y `CONTACT_FROM_EMAIL` en `portfolio-api` (dominio `kaled.dev` ya verificado en Resend). No verificado: envío real de un correo; 375 px ni modo oscuro de las páginas nuevas; `pnpm check` completo no ejecutado. |
| 2026-10-23 | Paginación, rendimiento y menú móvil | Los 11 listados de la API aceptan `page`/`pageSize` (20 por defecto, máximo 100) y responden `{ items, total, page, pageSize, totalPages }`; la web recorre todas las páginas donde necesita el conjunto completo y las listas del panel (habilidades, categorías, experiencia, educación, certificados) tienen paginación. Pool de `pg` acotado (`DATABASE_POOL_MAX`, `DATABASE_STATEMENT_TIMEOUT_MS`), `@fastify/helmet`, `@fastify/compress`, `trustProxy` e índice `projects_status_position_idx` (migración 0013). Menú de navegación móvil en panel lateral hasta 600 px. | `tsc`, lint y Prettier correctos; 265 pruebas de API con PostgreSQL temporal (incluidas pruebas de paginación y parámetros inválidos); cabeceras de seguridad y gzip comprobados con `curl` en la API local. | El menú móvil solo se verificó en el HTML y el CSS (el navegador no estaba conectado). |

| 2026-10-23 | Sitio público comercial | Tarjetas y filas de proyectos sin badges de tecnologías; cada tarjeta tiene «Ver sitio en vivo» (solo con `demoUrl` válida) y «Ver detalle del proyecto». El detalle añade «De qué trata», «Sobre el proyecto», «Tecnologías utilizadas» y un bloque final de contacto. Textos públicos reescritos con tono orientado a clientes; `safeExternalUrl` extraída a `lib/safe-url.ts`. Sin cambios de API ni esquema. | `tsc`, ESLint y Prettier de web correctos. | No verificado en navegador (escritorio, 375 px ni modo oscuro); revisar los textos del hero y el CTA, que son propuestas de redacción. |

| 2026-10-23 | Rediseño del detalle de proyecto | Hero dividido (título, resumen y botones a la izquierda, captura destacada a la derecha), franja de tecnologías, descripción, galería «Así se ve» y CTA con fondo de acento. Propuestas A/B en un lienzo de diseño; se implementó una mezcla. Sin cambios de API ni esquema. | `tsc`, ESLint y Prettier de web correctos; el servidor local responde 200 en `/projects/ryr-asociados` con las clases nuevas. | No verificado visualmente (escritorio, 375 px, modo oscuro); ese proyecto no tiene tecnologías, así que la franja no se comprobó con datos. |

| 2026-10-23 | Ficha y carrusel del detalle | Campos opcionales `projectType`, `projectYear` y `projectRole` en el proyecto (migración 0014, API, formulario «Ficha del proyecto» en el panel). El detalle muestra la ficha junto a la descripción y el carrusel de imágenes pasa al hero en lugar de la imagen destacada; se quita la galería duplicada. | `tsc`, ESLint y Prettier correctos; 265 pruebas de API con PostgreSQL temporal (nuevas: campos de la ficha y sus límites); migración aplicada a la base local (`portfolio-db-1`); el servidor local sirve el detalle con carrusel en el hero y la ficha. | Migración 0014 **no aplicada** a producción: `pnpm --filter api db:migrate` antes de subir a `main`. No verificado visualmente (escritorio, 375 px, modo oscuro) ni con la ficha llena desde el panel. |

### Ajuste del formulario de contacto (2026-10-24)

- [x] Añadir teléfono obligatorio, validado en web y API, e incluirlo en el correo.
- [x] Marcar nombre, correo, teléfono y mensaje con «(obligatorio)» y el atributo `required`.
- [x] Verificar 22 pruebas de contacto, `pnpm lint` y `pnpm build`.
- [ ] Verificar visualmente escritorio y móvil y los errores en navegador; no hay navegador conectado y `agent-browser` no está instalado.

| Fecha      | Entrega                      | Resultado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Verificación                                                                                                                                                                       | Pendientes                                                                                                                                          |
| ---------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-10-24 | Teléfono en contacto         | `phone` obligatorio en `POST /contact`, con 8–15 dígitos y hasta 40 caracteres; acepta código de país opcional, espacios, guiones y paréntesis, recorta espacios exteriores y se incluye en el correo. Los cuatro campos del formulario indican que son obligatorios.                                                                                                                                                                                                                                          | 22 pruebas de contacto correctas (validación, formatos, recorte, bloqueo antes de verificar/enviar y contenido del correo); `pnpm lint` y `pnpm build` correctos.                  | Verificación visual y de errores en navegador pendiente por falta de navegador conectado. No se envió correo real; Resend se simula en las pruebas. |
| 2026-10-24 | Proyectos recomendados       | `GET /projects/:slug/related` (público, `no-store`) recomienda hasta tres proyectos por tecnologías compartidas, con desempate por tipo y orden; sin coincidencias completa por orden. El detalle muestra la sección «Otros proyectos» con `ProjectCard` y la oculta si no hay resultados. `pnpm check` completo pasó con `TEST_DATABASE_URL` apuntando a un PostgreSQL temporal en Docker (283 pruebas de API, incluidas las nuevas de relacionados) y compilación. No se revisó visualmente en el navegador. |
| 2026-11-17 | Rediseño angel.os            | Sitio público reemplazado por el escritorio «angel.os»: shell con barra, reloj, dock, bandeja y cinta; ventanas arrastrables; siete páginas con metáforas de sistema operativo y datos del CMS; errores y 404 en el mismo lenguaje; diseño anterior eliminado. Panel sin cambios.                                                                                                                                                                                                                              | `pnpm check` completo; 28 pruebas web nuevas; `agent-browser` en 1440 y 375 px: arrastre, bandeja, filtros, pestañas y visor, formulario, teclado, arranque y movimiento reducido. | Correo real sin probar; error del servidor sin reproducir; filtro por empresa sin campo en el modelo.                                               |
| 2026-11-17 | Usabilidad angel.os          | Dock fijo, bandeja «Ventanas» plegable, títulos claros, disposición por columnas sin solapes, pista de primera visita y filtros útiles.                                                                                                                                                                                                                                                                                                                                                                        | 33 pruebas web; Chrome local en escritorio y `agent-browser` a 375 px.                                                                                                             | Revisar en producción con los textos reales tras desplegar.                                                                                         |
| 2026-11-17 | Dock lateral y responsive    | Dock lateral fijo, menú lateral en teléfono y columna única cuando las columnas no caben.                                                                                                                                                                                                                                                                                                                                                                                                                      | 35 pruebas web; `agent-browser` a 375, 1024, 1280 y 1536 px; Chrome local.                                                                                                         | Revisar en producción tras desplegar.                                                                                                               |
| 2026-11-17 | Pantallas medianas y detalle | Dock plegable en un riel entre 821 y 1599 px; detalle como caso de estudio con notas por secciones a todo el ancho y miniaturas de otros proyectos; columna `pie` en el apilado.                                                                                                                                                                                                                                                                                                                               | 46 pruebas web, lint y build; Chrome local a 1536 px e iframes a 390, 1024 y 1920 px.                                                                                              | Revisar en producción y a 1280–1600 px.                                                                                                             |
| 2026-11-17 | Menú deslizante              | El dock pasa a un menú lateral oculto con pestaña «Menú» anclada que se desliza en 0,3 s en todo el escritorio; cierre con Escape, botón, clic fuera y navegación.                                                                                                                                                                                                                                                                                                                                             | 46 pruebas web, lint, tsc y build; Chrome local a 1536 px e iframes a 390 y 1920 px.                                                                                               | Revisar en producción tras desplegar.                                                                                                               |
| 2026-11-17 | Marca personal               | Isotipo «Muesca K en bloque»: archivos SVG/PNG en `public/brand`, favicon, icono de Apple, imagen para compartir y logo en la barra superior y el menú del teléfono.                                                                                                                                                                                                                                                                                                                                           | 49 pruebas web, lint, tsc y build; servidor local y Chrome.                                                                                                                        | Probar la vista previa de un enlace real tras desplegar.                                                                                            |
| 2026-11-22 | Panel con angel.os           | El panel adopta la marca: paleta angel.os en oscuro (por defecto) y claro derivado, Syne y JetBrains Mono, tarjetas con sombra dura y logo en la barra lateral y el acceso.                                                                                                                                                                                                                                                                                                                                    | 49 pruebas web, lint, tsc y build; Chrome en el acceso (ambos temas) y la galería.                                                                                                 | Revisar con sesión iniciada la barra lateral, listados, formularios y diálogos.                                                                     |
| 2026-11-22 | APIs web modernas            | Guías de Modern Web Guidance: IME seguro en etiquetas, prioridad de imágenes, transición miniatura → detalle, menú con Popover API, Trayectoria con Accordion y `hidden="until-found"`, `text-wrap` y arrastre sin render por movimiento.                                                                                                                                                                                                                                                                      | 49 pruebas web, lint, tsc, Prettier y build; Chrome local a 1440 px (menú, transición, arrastre y acordeón); Chrome sin interfaz a 375 px y con movimiento reducido.               | Probar en Firefox y Safari.                                                                                                                         |
| 2026-11-23 | Avatar con vida              | Avatar interactivo (ojos que siguen el cursor, parpadeo, clic con confeti), mascota con globos por página, sesión en la barra y el arranque, y expresiones en errores, 404 y envío del formulario.                                                                                                                                                                                                                                                                                                             | 62 pruebas web, `tsc` y `eslint`; Chrome local a 1440 px.                                                                                                                          | Probar el estado «enviado» con un correo real y revisar en móvil.                                                                                   |
| 2026-11-23 | 14                           | Sitio público en español e inglés con `next-intl`, prefijo de idioma, selector ES/EN, metadatos hreflang y formulario localizado.                                                                                                                                                                                                                                                                                                                                                                              | 65 pruebas web, tipos, lint, formato y `next build --webpack`; build en producción: redirecciones, `lang`, hreflang, 404 y admin/API sin proxy.                                    | Probar a 375 px y con movimiento reducido; contenido del CMS y errores de la API siguen en español.                                                 |
| 2026-12-21 | 16                           | Servicios bilingües y proyectos como casos de éxito en la API y el panel, con cuatro servicios en borrador.                                                                                                                                                                                                                                                                                                                                                                                                    | 308 pruebas de API, 65 web, lint, formato y build; flujo completo en navegador local.                                                                                              | Aplicar la migración 0015 en producción antes de desplegar.                                                                                         |
| 2026-12-21 | 15 y 17                      | Marca Kaled definitiva y sitio comercial `apps/site` de varias páginas en español e inglés.                                                                                                                                                                                                                                                                                                                                                                                                                    | `pnpm check` con PostgreSQL temporal, imagen Docker y recorrido en navegador (detalle en la etapa 17).                                                                             | Número de WhatsApp, publicar servicios y casos, y etapa 18.                                                                                         |

## Reglas para futuras sesiones

1. Leer este archivo, `AGENTS.md` y `docs/architecture.md` antes de editar.
2. Trabajar solo en la etapa activa, salvo corrección explícita del usuario.
3. Mantener las casillas y el registro fieles a lo implementado y verificado.
4. No marcar una etapa como terminada si falta su criterio de cierre; anotar bloqueos concretos.
5. Conservar los cambios existentes del repositorio y no borrar datos de PostgreSQL.
