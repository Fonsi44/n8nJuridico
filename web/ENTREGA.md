# Entrega de Cotejo

Trabajo en la rama `codex/web-workspace` a partir de `d1f3178`. Solo se versiona `web/`. No se ha invocado al núcleo ni a servicios jurídicos o de modelos. La comprobación de conectividad de Postgres se limitó a identidad y permisos, con el entorno cargado por Node y sin volcar datos de conexión. El registro de npm respondió a las consultas de versión.

## Estado actual de la entrega local

La [portada](http://127.0.0.1:3100/) demuestra el cotejo con las grabaciones. En la [mesa](http://localhost:3100/mesa) se puede entrar por correo, crear un expediente y trabajar con material público o propio sin datos de terceros. La vista aislada arranca sin URL de chat. El recorrido con el núcleo lo realiza el coordinador al aceptar.

- **Funcionamiento local.** Consulta de la copia de las normas, historial de pruebas, permisos por asunto, adjuntos, correos .eml, cotejo local de originales por SHA-256, fichas de clientes, citas y tareas con descarga .ics, borradores y exportación a Word y PDF. La aplicación conserva el origen de los archivos y controla el acceso al importar.
- **Cuentas externas.** El registro previo documenta el inicio de sesión en Brave con Google y Microsoft de organización y la apertura de Google Picker. El trabajo posterior comprueba localmente los dos orígenes, la entrada desde la IP, las cancelaciones y el panel de [Conexiones](http://localhost:3100/integraciones). El [acceso](http://localhost:3100/mesa#iniciar-sesion) muestra las marcas de Google y Microsoft. El panel distingue los catorce servicios con iconos y texto. La versión actual requiere repetir la identificación con los proveedores. La cuenta personal de Microsoft sigue sin probarse.
- **Integraciones pendientes de aceptación.** Los catorce servicios se controlan por separado. Faltan grabaciones autorizadas de las API y recorridos reales de importación, renovación y revocación. En OneDrive, correo y contactos hay que tener en cuenta el alcance real de los permisos. No se usaron archivos personales ni se consultaron buzones o libretas.
- **Motor.** El envío a calendarios, listas, editores en la nube y servicios de reuniones está bloqueado hasta disponer del adaptador privado y de la revisión del contenido final. La aprobación del expediente y la salida de fragmentos desde el visor también dependen del motor. El diseño aplicado es el de la versión 4 en `b4f605a`.
- **Documentación.** [Estado y permisos por servicio](INTEGRACIONES.md), [arranque y pruebas](README.md), [revisión visual](DISENO.md). Los apartados siguientes son el registro cronológico de trabajo. Los resultados y pendientes de las primeras entregas se refieren al punto de la rama en que se obtuvieron.

**Última comprobación local.** Pasaron typecheck, lint sin avisos, 206 pruebas en 36 archivos y la compilación. Chrome completó los 146 escenarios con las integraciones visibles y los mismos 146 en la configuración habitual. Las comprobaciones de axe se refieren a los estados recorridos. La base propia tiene 21 migraciones aplicadas y no quedaron esquemas de prueba. Los detalles están al final de este documento.

## Tramo 1. Mesa, tipografía y tema

Se puede abrir la portada, leer el método, pasar a la mesa, elegir y editar una pregunta, abrir órdenes con teclado, cambiar de tema y recorrer los laterales en móvil. El envío pertenece al tramo 2. Se eligió Cotejo como nombre de trabajo. Se usa una cookie de preferencia y CSS para que no haya cambio de tema al hidratar. Las familias se sirven localmente. La selección de complementos de lint evita dependencias pares incompatibles con ESLint 10.

Rojo observado en la cola antes de implementar los tokens (`expected [] to include 'app/tokens.css'`) y en el navegador (CSP ausente y enlace al método sin encontrar). Axe descubrió que el texto de dos elementos del botón de órdenes se concatenaba sin espacio. Se reprodujo en Chrome y se corrigió la separación sin desactivar reglas. Revisión visual de portada, mesa clara, oscura y móvil a 360 px. Las pruebas de axe cubren WCAG A y AA en los estados recorridos y no certifican el cumplimiento completo.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  2 passed (2)
      Tests  3 passed (3)
   Start at  08:45:55
   Duration  1.83s (environment 44%, import 43%, tests 8%, transform 5%, worker 1%)

    Isolate  2 workers spawned · ~455ms startup each (spawn + environment, per file)
             at least ~455ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 121ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 547ms
  Running TypeScript ...
  Finished TypeScript in 1777ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/5) ...
  Generating static pages using 2 workers (1/5)
  Generating static pages using 2 workers (2/5)
  Generating static pages using 2 workers (3/5)
✓ Generating static pages using 2 workers (5/5) in 81ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /mesa
└ ƒ /metodo


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100

Running 4 tests using 1 worker

  ✓  1 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (1.1s)
  ✓  2 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (705ms)
  ✓  3 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (659ms)
  ✓  4 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (913ms)

  4 passed (6.1s)
[rc=0]
```

## Tramo 2. Chat y cotejo

Flujo por SSE con las tres grabaciones en 3199. Se observó el rojo por el foco inactivo al teclear la barra y por los módulos aún ausentes. Se probaron los cortes de 23 bytes, una interrupción previa al final, la respuesta del artículo 9 y las dos abstenciones. Las cuatro frases aprobadas comparten F1. La prueba de retirada se basa en el tipo de `src/core/audit.ts`. No es una observación del núcleo.

Se revisaron capturas de respuesta y abstención. Se conservan las fechas diferenciadas y los avisos literales. El acceso a otras versiones y el visor propio de candidatas llegan en el tramo 3. En este punto únicamente se admite el destino local de grabaciones configurado explícitamente. La sesión y la cuota del tramo 4 deben preceder a cualquier habilitación del destino general. La vista local se sirve con el destino desconectado.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  5 passed (5)
      Tests  11 passed (11)
   Start at  08:57:18
   Duration  3.30s (environment 50%, import 36%, tests 8%, transform 4%, setup 1%, worker 1%)

    Isolate  5 workers spawned · ~383ms startup each (spawn + environment, per file)
             at least ~1.53s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 122ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 1388ms
  Running TypeScript ...
  Finished TypeScript in 2.7s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/6) ...
  Generating static pages using 2 workers (1/6)
  Generating static pages using 2 workers (2/6)
  Generating static pages using 2 workers (4/6)
✓ Generating static pages using 2 workers (6/6) in 725ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia/[id]
├ ƒ /mesa
└ ƒ /metodo


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100

Running 8 tests using 1 worker

  ✓  1 recorridos/chat.spec.ts:4:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.5s)
  ✓  2 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Doble Nacionalidad (1.6s)
  ✓  3 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.7s)
  ✓  4 recorridos/chat.spec.ts:71:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.7s)
  ✓  5 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (718ms)
  ✓  6 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (829ms)
  ✓  7 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (826ms)
  ✓  8 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.3s)

  8 passed (14.3s)
[rc=0]
```

## Tramo 3. Buscador, visor y regla de vigencia

Se observó en rojo la ausencia del enlace «Buscar normas». Se verificó en la copia real la LAU con nueve redacciones del artículo 9, la distinción con el artículo 9 bis y el artículo 12 de la LOPDGDD (`a1-4`). Las consultas a `source_blocks` están acotadas por fuente e identificador de norma y no incluyen búsquedas de texto. Las candidatas de la abstención abren el visor. La comparación verifica que el diff reconstruye íntegramente ambos textos.

La captura móvil reveló que el artículo abierto quedaba fuera del área visible del índice. Se reprodujo el fallo (`viewport ratio 0`) y se centró su entrada desplazando solo el índice. Se separó la presentación de las sustituciones contiguas del diff para facilitar la lectura.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  6 passed (6)
      Tests  15 passed (15)
   Start at  09:04:12
   Duration  1.50s (environment 40%, import 33%, tests 23%, transform 3%, setup 1%, worker 1%)

    Isolate  6 workers spawned · ~127ms startup each (spawn + environment, per file)
             at least ~637ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 15ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 189ms
  Running TypeScript ...
  Finished TypeScript in 894ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/7) ...
  Generating static pages using 2 workers (1/7)
  Generating static pages using 2 workers (3/7)
  Generating static pages using 2 workers (5/7)
✓ Generating static pages using 2 workers (7/7) in 62ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
└ ƒ /normas/[id]


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 12 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:4:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.7s)
  ✓   2 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Doble Nacionalidad (1.3s)
  ✓   3 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.3s)
  ✓   4 recorridos/chat.spec.ts:71:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   5 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (406ms)
  ✓   6 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (474ms)
  ✓   7 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (557ms)
  ✓   8 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.1s)
  ✓   9 recorridos/normas.spec.ts:29:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  10 recorridos/normas.spec.ts:43:1 › la candidata de la abstención abre el visor propio (1.1s)
  ✓  11 recorridos/normas.spec.ts:53:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (539ms)
  ✓  12 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (619ms)

  12 passed (13.6s)
[rc=0]
```

## Ampliación de diseño solicitada durante el encargo

La portada dirige a la mesa y a una demostración que relaciona las frases del alquiler con los pasajes literales del artículo 9. Se sirven la grabación identificada, sus avisos y el diff real. No se entrega al navegador el identificador de la conversación grabada. Se utilizaron las referencias competitivas del encargo, sin copiar contenido ni visitar servicios externos. La dirección visual combina dos grabados vectoriales originales con tipografía local y efectos de profundidad al interactuar. Se comprobó el tema oscuro, la adaptación a móvil y la preferencia de movimiento reducido.

Primero falló el acceso a «Ver un cotejo real». Después axe detectó que el diff desplazable de la demostración no admitía el foco. La región tiene ya nombre y foco por teclado. La revisión de la ilustración llevó a aclarar los cantos del libro para distinguir los pliegos. No se inventaron métricas ni tarifas.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  6 passed (6)
      Tests  15 passed (15)
   Start at  09:11:37
   Duration  2.87s (environment 40%, import 33%, tests 23%, transform 3%, setup 1%, worker 1%)

    Isolate  6 workers spawned · ~240ms startup each (spawn + environment, per file)
             at least ~1.20s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 32ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 309ms
  Running TypeScript ...
  Finished TypeScript in 2.1s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/8) ...
  Generating static pages using 2 workers (2/8)
  Generating static pages using 2 workers (4/8)
  Generating static pages using 2 workers (6/8)
✓ Generating static pages using 2 workers (8/8) in 191ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 14 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:4:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.6s)
  ✓   2 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Doble Nacionalidad (1.7s)
  ✓   3 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.7s)
  ✓   4 recorridos/chat.spec.ts:71:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.7s)
  ✓   5 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (775ms)
  ✓   6 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (849ms)
  ✓   7 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (915ms)
  ✓   8 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.5s)
  ✓   9 recorridos/normas.spec.ts:29:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  10 recorridos/normas.spec.ts:43:1 › la candidata de la abstención abre el visor propio (1.1s)
  ✓  11 recorridos/normas.spec.ts:53:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (887ms)
  ✓  12 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.4s)
  ✓  13 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (939ms)
  ✓  14 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (984ms)

  14 passed (21.8s)
[rc=0]
```

## Aplicación del estudio de competencia

Por autorización posterior y acotada del propietario se consultaron páginas públicas de la competencia. [ESTUDIO.md](./ESTUDIO.md) recoge 48 páginas de 14 marcas, método, fuentes y límites de las 26 capturas. Se usó Firecrawl local por HTTP al faltar el MCP, y Chrome para capturas al fallar el motor de imagen. Los 403 de Tirant e Iberley detuvieron el acceso. No se usaron cuentas, formularios, asistentes, integraciones ni servicios de pago. Solo se versiona el análisis propio.

Se dio prioridad a probar un cotejo antes del registro, con la grabación real y los avisos intactos. Se puede abrir una segunda consulta grabada de abstención, ver las búsquedas y saltar a la ley candidata. No se afirma exclusividad. La fecha de referencia distingue el día de la consulta de la fecha de la redacción y la de actualización de la copia. La muestra y el chat permiten preparar el literal y la procedencia solo sobre el folio aplicado. El grabado del legajo se suma a la portada y a la lupa. En móvil se devuelve el foco a la frase de partida.

Rojo en la compilación anterior con `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e portada.spec.ts --grep 'perderme|preparar|segunda' --timeout=6800`. Fallaron los tres recorridos por ausencia de «Volver a la frase», «Preparar cita» y el aviso «Sin registro».

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  6 passed (6)
      Tests  15 passed (15)
   Start at  09:27:37
   Duration  1.54s (environment 36%, import 33%, tests 26%, transform 4%, setup 1%, worker 1%)

    Isolate  6 workers spawned · ~123ms startup each (spawn + environment, per file)
             at least ~613ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 17ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 368ms
  Running TypeScript ...
  Finished TypeScript in 1355ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/8) ...
  Generating static pages using 2 workers (2/8)
  Generating static pages using 2 workers (4/8)
  Generating static pages using 2 workers (6/8)
✓ Generating static pages using 2 workers (8/8) in 72ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 17 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:4:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.7s)
  ✓   2 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   3 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.3s)
  ✓   4 recorridos/chat.spec.ts:71:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   5 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (393ms)
  ✓   6 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (460ms)
  ✓   7 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (467ms)
  ✓   8 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.1s)
  ✓   9 recorridos/normas.spec.ts:29:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.6s)
  ✓  10 recorridos/normas.spec.ts:43:1 › la candidata de la abstención abre el visor propio (1.1s)
  ✓  11 recorridos/normas.spec.ts:53:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (544ms)
  ✓  12 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (779ms)
  ✓  13 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (584ms)
  ✓  14 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (795ms)
  ✓  15 recorridos/portada.spec.ts:53:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (320ms)
  ✓  16 recorridos/portada.spec.ts:68:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (303ms)
  ✓  17 recorridos/portada.spec.ts:92:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (588ms)

  17 passed (16.5s)
[rc=0]
```

## Revisión de los tramos 1 a 3 al retomar el encargo original

Se revisaron desde el principio las entregas `3f77eba`, `56030ae` y `1a457c8`. En Chrome, sobre la compilación anterior, se comprobó lo siguiente antes de corregirlo.

- `e2e lectura.spec.ts` y `e2e lectura.spec.ts --grep "se vuelve|la paleta|leyenda"` dieron seis fallos. El foco de la paleta llegaba al panel con el contorno suprimido. Las líneas más largas del artículo, la respuesta y los avisos medían 86, 85 y 97 caracteres. El folio conservaba la comparación anterior en otro turno y al repetir F1. La atribución dependía del panel. Intro con filtro vacío borraba el borrador. Axe midió 4,27 a 1 en la tecla con el puntero encima.
- `test pruebas/tokens.test.ts` encontró una carencia en el detector de familias literales. Ahora reconoce abreviaturas y atributos sin depender de un repertorio de fuentes conocidas.
- `e2e normas.spec.ts --grep "sin índice"` detectó que un ámbito de articulado se ignoraba y se daban resultados por título. Se reservó el proveedor del núcleo y se rechaza ese ámbito hasta que esté disponible. No se busca en el texto de los bloques.

Se utiliza la cola para las órdenes anteriores. Se comprobaron en Chrome el salto con Cmd y Ctrl, la opción de desactivar la barra, el foco, el contraste al pasar el puntero y el recuento en líneas reales de la grabación. Es una medición de ese caso con las tipografías cargadas. El ancho en unidades tipográficas no garantiza un máximo matemático para textos arbitrarios. Se corrigió también el retorno a la redacción aplicada al elegir un folio o cambiar de turno. La fuente y la fecha se conservan junto a la respuesta en móvil. Axe cubre además la paleta abierta y los resultados del buscador. Las pestañas con expedientes reales dependen del tramo 4.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  6 passed (6)
      Tests  16 passed (16)
   Start at  09:35:20
   Duration  1.56s (environment 38%, import 34%, tests 23%, transform 3%, setup 1%, worker 1%)

    Isolate  6 workers spawned · ~128ms startup each (spawn + environment, per file)
             at least ~639ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 57ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 323ms
  Running TypeScript ...
  Finished TypeScript in 1071ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/9) ...
  Generating static pages using 2 workers (2/9)
  Generating static pages using 2 workers (4/9)
  Generating static pages using 2 workers (6/9)
✓ Generating static pages using 2 workers (9/9) in 76ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 24 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:4:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.9s)
  ✓   2 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Doble Nacionalidad (1.3s)
  ✓   3 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.3s)
  ✓   4 recorridos/chat.spec.ts:71:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   5 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (457ms)
  ✓   6 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.2s)
  ✓   7 recorridos/lectura.spec.ts:58:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.1s)
  ✓   8 recorridos/lectura.spec.ts:78:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.3s)
  ✓   9 recorridos/lectura.spec.ts:102:1 › la paleta sin selección protege el borrador y permite desactivar la barra (348ms)
  ✓  10 recorridos/lectura.spec.ts:123:1 › la leyenda del atajo mantiene contraste al pasar el puntero (434ms)
  ✓  11 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (443ms)
  ✓  12 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (480ms)
  ✓  13 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (468ms)
  ✓  14 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  15 recorridos/normas.spec.ts:32:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.6s)
  ✓  16 recorridos/normas.spec.ts:46:1 › la candidata de la abstención abre el visor propio (1.1s)
  ✓  17 recorridos/normas.spec.ts:56:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (567ms)
  ✓  18 recorridos/normas.spec.ts:65:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (153ms)
  ✓  19 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (766ms)
  ✓  20 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (555ms)
  ✓  21 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (783ms)
  ✓  22 recorridos/portada.spec.ts:53:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (323ms)
  ✓  23 recorridos/portada.spec.ts:68:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (298ms)
  ✓  24 recorridos/portada.spec.ts:92:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (600ms)

  24 passed (24.0s)
[rc=0]
```

### Encuadre del buscador y del folio

La revisión de la captura de resultados mostró el botón «Buscar» partido en dos líneas en escritorio. El recorrido `e2e lectura.spec.ts --grep "sin partir|cabecera de F1"` midió dos líneas en lugar de una. Se evita que el campo de búsqueda comprima la acción. En móvil se verificó la primera cita y la cabecera de F1 tras cargar regla y sello de la copia en tres repeticiones. No se reprodujo el recorte de una captura anterior una vez cargada la información. Ambos casos quedan como pruebas.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  6 passed (6)
      Tests  16 passed (16)
   Start at  09:37:51
   Duration  1.63s (environment 36%, import 33%, tests 26%, transform 4%, setup 1%, worker 1%)

    Isolate  6 workers spawned · ~127ms startup each (spawn + environment, per file)
             at least ~637ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 16ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 229ms
  Running TypeScript ...
  Finished TypeScript in 880ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/9) ...
  Generating static pages using 2 workers (2/9)
  Generating static pages using 2 workers (4/9)
  Generating static pages using 2 workers (6/9)
✓ Generating static pages using 2 workers (9/9) in 68ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 26 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:4:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.7s)
  ✓   2 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Doble Nacionalidad (1.3s)
  ✓   3 recorridos/chat.spec.ts:51:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.3s)
  ✓   4 recorridos/chat.spec.ts:71:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (3.0s)
  ✓   5 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (442ms)
  ✓   6 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓   7 recorridos/lectura.spec.ts:58:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.8s)
  ✓   8 recorridos/lectura.spec.ts:78:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   9 recorridos/lectura.spec.ts:102:1 › la paleta sin selección protege el borrador y permite desactivar la barra (429ms)
  ✓  10 recorridos/lectura.spec.ts:123:1 › la leyenda del atajo mantiene contraste al pasar el puntero (1.2s)
  ✓  11 recorridos/lectura.spec.ts:129:1 › la acción de buscar se lee sin partir la palabra (313ms)
  ✓  12 recorridos/lectura.spec.ts:144:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.2s)
  ✓  13 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (442ms)
  ✓  14 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (491ms)
  ✓  15 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (501ms)
  ✓  16 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  17 recorridos/normas.spec.ts:32:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.6s)
  ✓  18 recorridos/normas.spec.ts:46:1 › la candidata de la abstención abre el visor propio (1.1s)
  ✓  19 recorridos/normas.spec.ts:56:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (711ms)
  ✓  20 recorridos/normas.spec.ts:65:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (402ms)
  ✓  21 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.8s)
  ✓  22 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (675ms)
  ✓  23 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (812ms)
  ✓  24 recorridos/portada.spec.ts:53:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (352ms)
  ✓  25 recorridos/portada.spec.ts:68:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (332ms)
  ✓  26 recorridos/portada.spec.ts:92:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (616ms)

  26 passed (30.1s)
[rc=0]
```

## Tramo 4a. Cuentas, sesiones, cuota e historial

Se divide el tramo para separar los permisos de la cuenta de los del expediente. Antes de implementar, `e2e cuenta.spec.ts` sobre el servidor de grabaciones dio 200 en lugar de 401 sin sesión, no encontró «Crear cuenta» y devolvió 404 en el alta. Un cuarto rojo al reabrir una consulta tras pulsar «Nueva consulta» mostró un turno ausente. Se fuerza una lectura de documento al seleccionar el historial para revalidar el acceso y los turnos.

Se comprobó la persistencia tras salir, iniciar de nuevo y recargar, las dos clases de resultado, la separación entre dos cuentas, el rechazo de un rol enviado por el cliente, la conservación del borrador móvil y las propiedades de la cookie. Con cuota de prueba dos, tres envíos simultáneos dieron 200, 200 y 429. Se cotejaron las huellas SHA-256 del SSE con los bytes de la respuesta grabada. La cuota de uso normal es veinte. La reserva se consume al admitir el envío, incluido un fallo posterior, como medida conservadora ante el gasto del núcleo.

Se verificó la instalación sobre un esquema desechable y se aplicó para la vista local sobre la base propia `web`, inicialmente sin tablas en el esquema público. Las cuentas de los tests se crean exclusivamente en esquemas temporales. La vista local no configura destino de chat.

```text
$ pnpm -C web db:migrar
$ node --env-file-if-exists=.env.local scripts/migrar.mts
Migraciones aplicadas · 001_cuentas_y_consultas.sql
[rc=0]
$ pnpm -C web db:migrar
$ node --env-file-if-exists=.env.local scripts/migrar.mts
Sin migraciones pendientes.
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  8 passed (8)
      Tests  18 passed (18)
   Start at  09:47:49
   Duration  1.91s (tests 36%, import 30%, environment 29%, transform 4%, setup 1%, worker 1%)

    Isolate  8 workers spawned · ~101ms startup each (spawn + environment, per file)
             at least ~705ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 63ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 305ms
  Running TypeScript ...
  Finished TypeScript in 1032ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/11) ...
  Generating static pages using 2 workers (2/11)
  Generating static pages using 2 workers (5/11)
  Generating static pages using 2 workers (8/11)
✓ Generating static pages using 2 workers (11/11) in 70ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 33 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (16ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (602ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (130ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (858ms)
  ✓  11 recorridos/cuenta.spec.ts:158:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (375ms)
  ✓  13 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓  14 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓  15 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  16 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (324ms)
  ✓  17 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (411ms)
  ✓  18 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (197ms)
  ✓  19 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓  20 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (411ms)
  ✓  21 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (606ms)
  ✓  22 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (505ms)
  ✓  23 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  24 recorridos/normas.spec.ts:32:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  25 recorridos/normas.spec.ts:47:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  26 recorridos/normas.spec.ts:58:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (513ms)
  ✓  27 recorridos/normas.spec.ts:67:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (155ms)
  ✓  28 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (793ms)
  ✓  29 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (550ms)
  ✓  30 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (753ms)
  ✓  31 recorridos/portada.spec.ts:53:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (319ms)
  ✓  32 recorridos/portada.spec.ts:68:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (301ms)
  ✓  33 recorridos/portada.spec.ts:92:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (586ms)

  33 passed (33.7s)
[rc=0]
```

## Tramo 4b. Despacho y expedientes

El titular gestiona el equipo y comparte carpetas por decisión explícita. Los miembros autorizados pueden anotar, resolver tareas y guardar una respuesta o una abstención propia. La ficha recupera los folios, el registro y las tareas. Reformular lleva el texto a un borrador de la cuenta sin enviarlo ni incluirlo en la dirección. El mandato original de aislamiento permanece vigente tras `git rebase --autostash main`, completado sin conflicto sobre `39cbe5a` el 12 de diciembre. Los identificadores anteriores de esta rama cambiaron al reaplicar los commits.

- El primer recorrido de expedientes dio cuatro fallos por acciones ausentes y creación con HTTP 404. Las nueve pruebas de contratos empezaron sin los módulos. Los contratos, mensajes y banderas se detallan en README. La comprobación y el análisis no se exponen ni se simulan.
- La primera pasada completa tras implementar dio 37 recorridos correctos y un fallo al marcar una tarea. Añadí confirmación visual inmediata con reversión en error y comprobación del estado tras recargar.
- La prueba de cambio de visibilidad en otra pestaña obtuvo tres veces HTTP 200 al esperar 409. Ahora se valida la visibilidad esperada bajo el bloqueo del expediente. Tras el aviso, el usuario decide de nuevo. La prueba de dos finalizaciones concurrentes produjo dos entradas en lugar de una. La operación duplicada ya no genera actividad.
- Se revisaron las capturas del asunto a 1440, 1024 y 390 px, del equipo y de la consulta recuperada. Para el rediseño quedan la proporción del carril, el espaciado de los títulos y la eliminación de los dibujos en los estados vacíos.
- Primera y segunda ejecución sobre la base propia, sin insertar cuentas de prueba en el esquema de uso normal.

```text
$ pnpm -C web db:migrar
$ node --env-file-if-exists=.env.local scripts/migrar.mts
Migraciones aplicadas · 002_expedientes.sql
[rc=0]
$ pnpm -C web db:migrar
$ node --env-file-if-exists=.env.local scripts/migrar.mts
Sin migraciones pendientes.
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  9 passed (9)
      Tests  27 passed (27)
   Start at  10:08:41
   Duration  2.14s (tests 37%, import 30%, environment 29%, transform 3%, setup 1%, worker 1%)

    Isolate  9 workers spawned · ~103ms startup each (spawn + environment, per file)
             at least ~822ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 16ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 161ms
  Running TypeScript ...
  Finished TypeScript in 1032ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/14) ...
  Generating static pages using 2 workers (3/14)
  Generating static pages using 2 workers (6/14)
  Generating static pages using 2 workers (10/14)
✓ Generating static pages using 2 workers (14/14) in 86ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test
[WebServer] $ next start -p 3100 --hostname ::1

Running 42 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (16ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.4s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (604ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.2s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (137ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (958ms)
  ✓  11 recorridos/cuenta.spec.ts:158:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓  13 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓  14 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (443ms)
  ✓  15 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓  16 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (690ms)
  ✓  17 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (553ms)
  ✓  18 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (548ms)
  ✓  19 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓  20 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (264ms)
  ✓  21 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (416ms)
  ✓  22 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓  23 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.4s)
  ✓  24 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  25 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (352ms)
  ✓  26 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (410ms)
  ✓  27 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (181ms)
  ✓  28 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓  29 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (458ms)
  ✓  30 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (484ms)
  ✓  31 recorridos/mesa.spec.ts:32:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (449ms)
  ✓  32 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  33 recorridos/normas.spec.ts:32:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  34 recorridos/normas.spec.ts:47:1 › la candidata de la abstención abre el visor propio (1.3s)
  ✓  35 recorridos/normas.spec.ts:58:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (539ms)
  ✓  36 recorridos/normas.spec.ts:67:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (150ms)
  ✓  37 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (780ms)
  ✓  38 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (639ms)
  ✓  39 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (785ms)
  ✓  40 recorridos/portada.spec.ts:53:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (424ms)
  ✓  41 recorridos/portada.spec.ts:68:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (304ms)
  ✓  42 recorridos/portada.spec.ts:92:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (688ms)

  42 passed (44.1s)
[rc=0]
```

## Rediseño 1. Tema, componentes y escucha

Tras leer `docs/web/REDISENO-codex.md` se registró el plan en [DISENO.md](./DISENO.md). Se usaron `frontend-design`, `gemini-frontend-design`, `web-design-guidelines`, `react-best-practices`, `modern-web-guidance` y `a11y-debugging`. La revisión se apoya en los documentos de Next instalados, el registro de shadcn, los repositorios y las fuentes de DISENO.md. Los complementos de navegador y el MCP de Chrome no estaban publicados en este proceso. Se usaron Chrome local, Playwright, el árbol accesible y axe. La captura de Linear carecía de estilos. Se respetaron las restricciones de los servidores estáticos.

Arranqué el MCP `shadcn` por su transporte estándar con la versión consultada por npm desde `web/`. Busqué button, tooltip, resizable y sidebar, comprobé los componentes y utilicé la orden de instalación del MCP sobre el registro `@shadcn`. Se adaptaron al CSS del producto. `components.json` y el lockfile solo afectan al subproyecto. Se consultó `npm view <paquete> version` antes de instalar.

```text
shadcn 4.24.1
modern-web-guidance 1.0.4
radix-ui 1.8.4
react-resizable-panels 4.27.2
cn 0.5.2
class-variance-authority 0.7.1
$ npx --yes shadcn@4.24.1 add @shadcn/button @shadcn/tooltip @shadcn/resizable @shadcn/separator --yes
✔ Created 4 files:
  - componentes/ui/button.tsx
  - componentes/ui/tooltip.tsx
  - componentes/ui/resizable.tsx
  - componentes/ui/separator.tsx
[rc=0]
```

Antes fallaban el test de escucha y los cuatro recorridos de tema y espaciado. El arranque de usuario fija `-H 127.0.0.1 -p 3100` en desarrollo y producción. Verificado en ejecución con la lista de sockets locales. Playwright levanta su instancia aislada en el bucle IPv6 del mismo puerto, con el proveedor de grabaciones en 3199. Se comprobó el tema del sistema eligiéndolo explícitamente en las pruebas que emulan oscuro. La preferencia inicial es clara.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  10 passed (10)
      Tests  28 passed (28)
   Start at  10:13:08
   Duration  2.28s (tests 35%, import 31%, environment 26%, transform 5%, setup 1%, worker 1%)

    Isolate  10 workers spawned · ~94ms startup each (spawn + environment, per file)
             at least ~843ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 61ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 496ms
  Running TypeScript ...
  Finished TypeScript in 1803ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/14) ...
  Generating static pages using 2 workers (3/14)
  Generating static pages using 2 workers (6/14)
  Generating static pages using 2 workers (10/14)
✓ Generating static pages using 2 workers (14/14) in 92ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 46 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.1s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (16ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (593ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (129ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (865ms)
  ✓  11 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (311ms)
  ✓  13 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (564ms)
  ✓  14 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (513ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (500ms)
  ✓  16 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓  17 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓  18 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (414ms)
  ✓  19 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓  20 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (635ms)
  ✓  21 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (529ms)
  ✓  22 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (697ms)
  ✓  23 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓  24 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (253ms)
  ✓  25 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (366ms)
  ✓  26 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓  27 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓  28 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  29 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (339ms)
  ✓  30 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (406ms)
  ✓  31 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (182ms)
  ✓  32 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓  33 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (547ms)
  ✓  34 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (562ms)
  ✓  35 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (482ms)
  ✓  36 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  37 recorridos/normas.spec.ts:32:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  38 recorridos/normas.spec.ts:47:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  39 recorridos/normas.spec.ts:58:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (762ms)
  ✓  40 recorridos/normas.spec.ts:67:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (150ms)
  ✓  41 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (771ms)
  ✓  42 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (548ms)
  ✓  43 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (747ms)
  ✓  44 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (498ms)
  ✓  45 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (358ms)
  ✓  46 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (623ms)

  46 passed (45.7s)
[rc=0]
```

## Rediseño 2. Fotografía y prueba pública

La portada abre el cotejo de la respuesta registrada de la LAU y permite contrastar una segunda grabación de abstención. La búsqueda por título lleva al índice de la copia local. Se retiró el dibujo del tribunal. Las dos fotografías son obras de terceros de Wikimedia Commons con atribución en `/creditos`, CC BY 2.0 y CC BY 3.0 respectivamente. El diseño, la selección, los encuadres CSS y el trazo entre F1 y el literal son propios. No se llamó a servicios de generación.

Las pruebas iniciales detectaron que la regla quedaba fuera de pantalla en móvil, las imágenes provocaban errores de política de estilos y las versiones se confundían al abrir el texto completo. En `grabacion.spec.ts` fallaron primero los cuatro recorridos de contexto, selección de fecha, consistencia y retorno al botón de origen. Se conserva el SSE sin editar. El literal acredita coincidencia de texto y la interpretación exige revisar el artículo, incluidas las excepciones. En el servidor de vista previa se eligieron las nueve fechas de la copia usando la lista y se comparó el texto completo del DOM con la correspondiente redacción de la grabación. Coincidieron las nueve, sin errores de consola. Dos pares tienen texto idéntico pese a tener fechas distintas. Capturas y autocrítica en el apartado 2 de [DISENO.md](./DISENO.md).

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  10 passed (10)
      Tests  28 passed (28)
   Start at  10:42:58
   Duration  3.63s (tests 43%, import 29%, environment 24%, transform 2%, worker 1%, setup 1%)

    Isolate  10 workers spawned · ~138ms startup each (spawn + environment, per file)
             at least ~1.24s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 55ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 185ms
  Running TypeScript ...
  Finished TypeScript in 1962ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/15) ...
  Generating static pages using 2 workers (3/15)
  Generating static pages using 2 workers (7/15)
  Generating static pages using 2 workers (11/15)
✓ Generating static pages using 2 workers (15/15) in 85ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 59 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (3.1s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (2.2s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.6s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.7s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (20ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (4.0s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (602ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.3s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (306ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.2s)
  ✓  11 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (2.6s)
  ✓  12 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (486ms)
  ✓  13 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (873ms)
  ✓  14 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (886ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (1.2s)
  ✓  16 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (1.0s)
  ✓  17 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (1.4s)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (912ms)
  ✓  19 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (315ms)
  ✓  20 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (377ms)
  ✓  21 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (339ms)
  ✓  22 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (306ms)
  ✓  23 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (342ms)
  ✓  24 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓  25 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓  26 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (517ms)
  ✓  27 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.7s)
  ✓  28 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (818ms)
  ✓  29 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (579ms)
  ✓  30 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (560ms)
  ✓  31 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.5s)
  ✓  32 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (312ms)
  ✓  33 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.2s)
  ✓  34 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (446ms)
  ✓  35 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (582ms)
  ✓  36 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (304ms)
  ✓  37 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (362ms)
  ✓  38 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (393ms)
  ✓  39 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.8s)
  ✓  40 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.6s)
  ✓  41 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.7s)
  ✓  42 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (351ms)
  ✓  43 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (448ms)
  ✓  44 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (213ms)
  ✓  45 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.5s)
  ✓  46 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (668ms)
  ✓  47 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (725ms)
  ✓  48 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (779ms)
  ✓  49 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  50 recorridos/normas.spec.ts:32:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  51 recorridos/normas.spec.ts:47:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  52 recorridos/normas.spec.ts:58:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (540ms)
  ✓  53 recorridos/normas.spec.ts:67:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (162ms)
  ✓  54 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (2.1s)
  ✓  55 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (767ms)
  ✓  56 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (812ms)
  ✓  57 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (390ms)
  ✓  58 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (382ms)
  ✓  59 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (830ms)

  59 passed (1.1m)
[rc=0]
```

## Rediseño 3. Mesa y folios

Tras el commit de portada se hizo `git rebase main` sobre `c1acab9`, sin conflictos. El commit de portada pasó de `7f92599` a `bc8ee94`. El de tema y escucha es `be5fe04`.

El editor aparece sobre las preguntas de partida. El carril se puede plegar. El separador de shadcn ajusta la lectura y los folios con teclado o puntero. Los controles se conservan al cruzar el umbral de móvil y el borrador se mantiene. El folio vacío sirve para buscar por título sin chat. La flecha del estado de coincidencia despliega el literal al lado de la frase. El F1 activo se distingue de otros F1 del mismo artículo.

El primer recorrido de `escritorio.spec.ts` falló en los seis casos nuevos. Otra prueba reprodujo el recorte de la fecha a 1024 px. Se corrigieron los márgenes de los folios, el contraste de selección, la transparencia de la animación y la ambigüedad entre los buscadores de la mesa y del índice. Las búsquedas tienen nombres accesibles distintos y el recorrido espera la cabecera de destino. Las comprobaciones de accesibilidad incluyen la selección bajo el puntero. Las fotografías y las fuentes tipográficas se sirven desde la propia aplicación. En la vista local para el propietario se mantiene el chat desconectado.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  10 passed (10)
      Tests  28 passed (28)
   Start at  10:56:36
   Duration  2.21s (import 34%, tests 32%, environment 28%, transform 3%, setup 1%, worker 1%)

    Isolate  10 workers spawned · ~97ms startup each (spawn + environment, per file)
             at least ~871ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 67ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 406ms
  Running TypeScript ...
  Finished TypeScript in 746ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/15) ...
  Generating static pages using 2 workers (3/15)
  Generating static pages using 2 workers (7/15)
  Generating static pages using 2 workers (11/15)
✓ Generating static pages using 2 workers (15/15) in 76ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 66 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.7s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.7s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (16ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (604ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (133ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (878ms)
  ✓  11 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (375ms)
  ✓  13 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (705ms)
  ✓  14 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (609ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (589ms)
  ✓  16 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (898ms)
  ✓  17 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (795ms)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (798ms)
  ✓  19 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (305ms)
  ✓  20 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (362ms)
  ✓  21 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (369ms)
  ✓  22 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (314ms)
  ✓  23 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (248ms)
  ✓  24 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (797ms)
  ✓  25 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (217ms)
  ✓  26 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (377ms)
  ✓  27 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓  28 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓  29 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓  30 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓  31 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓  32 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓  33 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (426ms)
  ✓  34 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓  35 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (650ms)
  ✓  36 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (537ms)
  ✓  37 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (544ms)
  ✓  38 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓  39 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (333ms)
  ✓  40 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (828ms)
  ✓  41 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (366ms)
  ✓  42 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (488ms)
  ✓  43 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (297ms)
  ✓  44 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (360ms)
  ✓  45 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (408ms)
  ✓  46 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓  47 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.4s)
  ✓  48 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  49 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (383ms)
  ✓  50 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (466ms)
  ✓  51 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (187ms)
  ✓  52 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓  53 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (519ms)
  ✓  54 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (537ms)
  ✓  55 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (467ms)
  ✓  56 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  57 recorridos/normas.spec.ts:33:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  58 recorridos/normas.spec.ts:48:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  59 recorridos/normas.spec.ts:59:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (536ms)
  ✓  60 recorridos/normas.spec.ts:68:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (152ms)
  ✓  61 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (858ms)
  ✓  62 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (572ms)
  ✓  63 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (769ms)
  ✓  64 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (325ms)
  ✓  65 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (361ms)
  ✓  66 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (734ms)

  66 passed (1.0m)
[rc=0]
```

## Rediseño 4. Páginas interiores

El paso de portada se confirmó antes de ejecutar `git rebase main` y quedó con la referencia `bc8ee94` después del rebase. La mesa se cerró en `85e6eef`. Los dos scripts de arranque de usuario están fijados a `-H 127.0.0.1 -p 3100`. La revisión de capturas a 1440, 1024 y 390 está en [DISENO.md](./DISENO.md). La web local se arranca sin destino de chat.

El método usa una fotografía de la Biblioteca Nacional con crédito y licencia en `/creditos`. Hay navegación móvil, saltos al alquiler, vacaciones y desistimiento, índice por número con sufijos, enlace al bloque, selector de fecha y navegación entre los borradores legales. En despacho y expediente se redujo el espacio perdido y los recuentos ahora llevan a las secciones. Los planes permanecen ocultos.

En rojo, `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e paginas.spec.ts --timeout=4200` dio 5 fallos. En el recorrido focal posterior, 15 pasaron y axe detectó un contraste intermedio de 4,02 al cambiar de artículo. Se corrigió el estilo y se añadió cobertura del permiso denegado para copiar un enlace.

Al revisar las capturas finales se detectó una lista con una única redacción en el artículo 38. La nueva prueba en rojo (`e2e paginas.spec.ts --grep "1440 px" --timeout=5800`, por la cola) encontró un selector donde se esperaban cero. Se sustituyó por la fecha en texto y se repitieron las cinco comprobaciones.

Comprobaciones adicionales en 127.0.0.1. El texto completo de las nueve fechas de la LAU coincidió con su redacción en la grabación. Cero errores de consola. En oscuro a 390 y 1440 px, axe no detectó infracciones en método, normas, artículo 38 del Estatuto, privacidad y créditos. La portada, el método y la mesa devolvieron HTTP 200.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  10 passed (10)
      Tests  28 passed (28)
   Start at  11:08:53
   Duration  2.20s (environment 35%, import 30%, tests 29%, transform 3%, setup 1%, worker 1%)

    Isolate  10 workers spawned · ~106ms startup each (spawn + environment, per file)
             at least ~958ms faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 14ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 243ms
  Running TypeScript ...
  Finished TypeScript in 945ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/15) ...
  Generating static pages using 2 workers (3/15)
  Generating static pages using 2 workers (7/15)
  Generating static pages using 2 workers (11/15)
✓ Generating static pages using 2 workers (15/15) in 87ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 72 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (16ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (604ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (134ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (860ms)
  ✓  11 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (388ms)
  ✓  13 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (728ms)
  ✓  14 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (637ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (544ms)
  ✓  16 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (904ms)
  ✓  17 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (811ms)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (748ms)
  ✓  19 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (292ms)
  ✓  20 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (344ms)
  ✓  21 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (303ms)
  ✓  22 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (300ms)
  ✓  23 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (247ms)
  ✓  24 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (754ms)
  ✓  25 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (199ms)
  ✓  26 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (360ms)
  ✓  27 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓  28 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓  29 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓  30 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓  31 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓  32 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓  33 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (400ms)
  ✓  34 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓  35 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (743ms)
  ✓  36 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (588ms)
  ✓  37 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (596ms)
  ✓  38 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓  39 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (259ms)
  ✓  40 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (795ms)
  ✓  41 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (375ms)
  ✓  42 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (528ms)
  ✓  43 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (302ms)
  ✓  44 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (380ms)
  ✓  45 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (412ms)
  ✓  46 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓  47 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓  48 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  49 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (352ms)
  ✓  50 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (439ms)
  ✓  51 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (186ms)
  ✓  52 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓  53 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (477ms)
  ✓  54 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (522ms)
  ✓  55 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (506ms)
  ✓  56 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  57 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  58 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.6s)
  ✓  59 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (623ms)
  ✓  60 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (152ms)
  ✓  61 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  62 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.3s)
  ✓  63 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  64 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (553ms)
  ✓  65 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (321ms)
  ✓  66 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (763ms)
  ✓  67 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (864ms)
  ✓  68 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (555ms)
  ✓  69 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (762ms)
  ✓  70 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (342ms)
  ✓  71 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (360ms)
  ✓  72 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (704ms)

  72 passed (1.1m)
[rc=0]
```

## Tramo 5a. Adaptador de originales

Lectura completa de EXPEDIENTE-codex y del diseño del motor del 12 de diciembre. El encargo se refiere a v2 y el documento del worktree ya es v3. Prima este último. En la rama faltaba el almacén que el encargo daba por existente. Se implementa como adaptador local para el periodo de demostración. Al motor le corresponderán el expediente, sus originales y derivados. La web no produce hechos ni dictámenes. Se mantiene apagada la pregunta desde documentos.

Se probaron subida, descarga idéntica, ocultación del nombre, rechazo de formatos y tamaños, dos altas simultáneas, separación de asuntos, cambio de acceso y retirada de un miembro. El almacenamiento usa una clave de contenido por expediente en Postgres, aparte del archivo. Los ensayos usaron documentos creados en las pruebas, el esquema aleatorio y su carpeta desechable. El almacén del propietario no se usó. No se habilita el tratamiento de expedientes de clientes. Se documentan límites del almacén provisional en README.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e documentos.spec.ts --timeout=5200
3 failed (faltaban la acción de subida y las rutas)
$ npm view pdfjs-dist version
6.5.438
$ npm view yauzl version
3.4.0
$ npm view @types/yauzl version
3.4.0
$ npm view sharp version
0.35.6
$ npm view docx version
9.16.2
$ npm view pdfkit version
0.21.0
$ npm view @types/pdfkit version
0.17.7
$ pnpm -C web add -E pdfjs-dist@6.5.438 yauzl@3.4.0 sharp@0.35.6 docx@9.16.2 pdfkit@0.21.0
Done in 1.2s using pnpm v12.8.1
$ pnpm -C web add -DE @types/yauzl@3.4.0 @types/pdfkit@0.17.7
Done in 601ms using pnpm v12.8.1
$ pnpm -C web db:migrar
Migraciones aplicadas · 003_documentos.sql
$ pnpm -C web db:migrar
Sin migraciones pendientes.
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e documentos.spec.ts --timeout=12000
3 passed (4.8s)
```

El primer recorrido focal falló al pedir a Chromium el cuerpo de una subida de tipo File. Para ese transporte la herramienta no lo expone. Se comprueba el tipo, la longitud exacta, la ausencia del nombre en URL y cabeceras, y la igualdad de los bytes recuperados. Se revisaron las capturas del diálogo y la lista en los tres tamaños.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  11 passed (11)
      Tests  29 passed (29)
   Start at  11:18:10
   Duration  2.48s (import 32%, tests 31%, environment 31%, transform 4%, setup 1%, worker 1%)

    Isolate  11 workers spawned · ~101ms startup each (spawn + environment, per file)
             at least ~1.01s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 19ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 176ms
  Running TypeScript ...
  Finished TypeScript in 1082ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/15) ...
  Generating static pages using 2 workers (3/15)
  Generating static pages using 2 workers (7/15)
  Generating static pages using 2 workers (11/15)
✓ Generating static pages using 2 workers (15/15) in 80ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 75 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (16ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.4s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (593ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (140ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (905ms)
  ✓  11 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (387ms)
  ✓  13 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (742ms)
  ✓  14 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (633ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (543ms)
  ✓  16 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (865ms)
  ✓  17 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (808ms)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (716ms)
  ✓  19 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (287ms)
  ✓  20 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (343ms)
  ✓  21 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (321ms)
  ✓  22 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (284ms)
  ✓  23 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (242ms)
  ✓  24 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.7s)
  ✓  25 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (435ms)
  ✓  26 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (443ms)
  ✓  27 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (752ms)
  ✓  28 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (197ms)
  ✓  29 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (394ms)
  ✓  30 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓  31 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓  32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓  33 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓  34 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.7s)
  ✓  35 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓  36 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (401ms)
  ✓  37 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓  38 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (705ms)
  ✓  39 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (527ms)
  ✓  40 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (547ms)
  ✓  41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓  42 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (260ms)
  ✓  43 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (795ms)
  ✓  44 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (366ms)
  ✓  45 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (494ms)
  ✓  46 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (319ms)
  ✓  47 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (378ms)
  ✓  48 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (414ms)
  ✓  49 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓  50 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓  51 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  52 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (370ms)
  ✓  53 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (442ms)
  ✓  54 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (203ms)
  ✓  55 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓  56 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (534ms)
  ✓  57 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (554ms)
  ✓  58 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (513ms)
  ✓  59 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  60 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  61 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  62 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (520ms)
  ✓  63 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (162ms)
  ✓  64 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  65 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.3s)
  ✓  66 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.2s)
  ✓  67 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (547ms)
  ✓  68 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (312ms)
  ✓  69 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (758ms)
  ✓  70 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.0s)
  ✓  71 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (546ms)
  ✓  72 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (768ms)
  ✓  73 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (348ms)
  ✓  74 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (343ms)
  ✓  75 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (691ms)

  75 passed (1.2m)
[rc=0]
```

## Tramo 5b. Lectura de PDF

El visor abre originales del repositorio con control de acceso, paginación, zoom, lectura fluida y selección. No hay acción de chat. Al pulsar «Buscar la norma citada» se resuelve en local la referencia reconocida. Se comprueba que la petición no contiene el párrafo ni datos ajenos a la ley y que antes del clic no hay POST. Se verificaron 9 y 9 bis de la LAU, 12 de la LOPDGDD y 38 del Estatuto. La prueba con dos referencias exige una decisión del lector. La pantalla y su revisión están en DISENO.md. La privacidad provisional se adaptó al nuevo límite.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cita-documento.test.ts
Failed Suites 1 · Cannot find module ../lib/documentos/citas
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e visor.spec.ts --max-failures=1 --timeout=4800
1 failed · faltaba el enlace Abrir PDF
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e visor.spec.ts --grep "privacidad" --timeout=2900
1 failed · faltaba la explicación sobre el visor
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e visor.spec.ts --timeout=11000
7 passed (10.3s)
```

En las primeras ejecuciones aparecieron el fallo de nombre accesible de la ampliación y un 404 de favicon. Se resolvieron ambos sin quitar las comprobaciones de consola.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  12 passed (12)
      Tests  31 passed (31)
   Start at  11:26:38
   Duration  3.11s (environment 37%, tests 32%, import 27%, transform 3%, setup 1%, worker 1%)

    Isolate  12 workers spawned · ~126ms startup each (spawn + environment, per file)
             at least ~1.39s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 46ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 234ms
  Running TypeScript ...
  Finished TypeScript in 1109ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 130ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 82 tests using 1 worker

  ✓   1 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓   2 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.8s)
  ✓   3 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.6s)
  ✓   4 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.6s)
  ✓   5 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (18ms)
  ✓   6 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (4.1s)
  ✓   7 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (662ms)
  ✓   8 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.4s)
  ✓   9 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (138ms)
  ✓  10 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (912ms)
  ✓  11 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓  12 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (377ms)
  ✓  13 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (747ms)
  ✓  14 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (648ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (511ms)
  ✓  16 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (863ms)
  ✓  17 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (811ms)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (762ms)
  ✓  19 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (286ms)
  ✓  20 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (359ms)
  ✓  21 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (339ms)
  ✓  22 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (311ms)
  ✓  23 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (253ms)
  ✓  24 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.0s)
  ✓  25 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (448ms)
  ✓  26 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (443ms)
  ✓  27 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (756ms)
  ✓  28 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (214ms)
  ✓  29 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (386ms)
  ✓  30 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓  31 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓  32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓  33 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓  34 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓  35 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓  36 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (403ms)
  ✓  37 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓  38 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (647ms)
  ✓  39 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (518ms)
  ✓  40 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (544ms)
  ✓  41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓  42 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (243ms)
  ✓  43 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (781ms)
  ✓  44 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (364ms)
  ✓  45 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (476ms)
  ✓  46 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (288ms)
  ✓  47 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (353ms)
  ✓  48 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (391ms)
  ✓  49 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓  50 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓  51 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓  52 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (368ms)
  ✓  53 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (436ms)
  ✓  54 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (176ms)
  ✓  55 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓  56 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (448ms)
  ✓  57 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (616ms)
  ✓  58 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (466ms)
  ✓  59 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  60 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  61 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  62 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (551ms)
  ✓  63 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (153ms)
  ✓  64 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.3s)
  ✓  65 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.3s)
  ✓  66 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.2s)
  ✓  67 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (531ms)
  ✓  68 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (310ms)
  ✓  69 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (795ms)
  ✓  70 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (864ms)
  ✓  71 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (554ms)
  ✓  72 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (760ms)
  ✓  73 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (340ms)
  ✓  74 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (323ms)
  ✓  75 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (677ms)
  ✓  76 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (980ms)
  ✓  77 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (952ms)
  ✓  78 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (883ms)
  ✓  79 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (884ms)
  ✓  80 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (751ms)
  ✓  81 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (154ms)
  ✓  82 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (913ms)

  82 passed (1.3m)
[rc=0]
```

## Tramo 5c. Acceso por asunto

El apartado 7 del diseño v3 exige asignación por asunto. El acceso anterior incluía a futuros miembros. Lo confirmé en el esquema de prueba con un alta posterior a compartir, que recibió HTTP 200. La nueva regla exige pertenencia y asignación a ese expediente. La migración 004 conserva los lectores existentes. Las altas posteriores requieren asignación, incluso al volver al despacho. Se prueba el cambio de lectores sin cambiar de estado compartido y se rechaza el guardado con versión anterior. Los formularios de la web suministran esa versión. La API anterior de compartir sin lista conserva el significado de todos los miembros presentes en la primera apertura. El motor deberá autorizar por su cuenta y aplicar su RLS, según el diseño.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e asignaciones.spec.ts --timeout=4800
2 failed · Expected 404, received 200 y faltaban las casillas de asignación
$ pnpm -C web db:migrar
Migraciones aplicadas · 004_asignaciones.sql
$ pnpm -C web db:migrar
Sin migraciones pendientes.
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e asignaciones.spec.ts expedientes.spec.ts documentos.spec.ts --timeout=10500 --max-failures=2
14 passed (26.0s)
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e asignaciones.spec.ts --grep "elegir" --timeout=5200
1 failed · Expected not checked, received checked
```

Corregido el estado del diálogo al cancelar. Capturas y autocrítica en DISENO.md.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  12 passed (12)
      Tests  31 passed (31)
   Start at  11:32:09
   Duration  5.95s (environment 36%, import 31%, tests 28%, transform 2%, setup 1%, worker 1%)

    Isolate  12 workers spawned · ~234ms startup each (spawn + environment, per file)
             at least ~2.57s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 119ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 493ms
  Running TypeScript ...
  Finished TypeScript in 2.1s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 330ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 84 tests using 1 worker

  ✓   1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.1s)
  ✓   2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.7s)
  ✓   3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.1s)
  ✓   4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.8s)
  ✓   5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.8s)
  ✓   6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.7s)
  ✓   7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (7ms)
  ✓   8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (4.2s)
  ✓   9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (648ms)
  ✓  10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.6s)
  ✓  11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (188ms)
  ✓  12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.2s)
  ✓  13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (2.6s)
  ✓  14 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (648ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.2s)
  ✓  16 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (1.0s)
  ✓  17 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (1.7s)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (1.4s)
  ✓  19 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (1.2s)
  ✓  20 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (1.9s)
  ✓  21 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (428ms)
  ✓  22 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (470ms)
  ✓  23 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (428ms)
  ✓  24 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (348ms)
  ✓  25 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (318ms)
  ✓  26 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (3.2s)
  ✓  27 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (1.7s)
  ✓  28 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (1.0s)
  ✓  29 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (1.2s)
  ✓  30 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (438ms)
  ✓  31 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (707ms)
  ✓  32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.5s)
  ✓  33 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.3s)
  ✓  34 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.0s)
  ✓  35 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.3s)
  ✓  36 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.2s)
  ✓  37 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.6s)
  ✓  38 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (813ms)
  ✓  39 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.3s)
  ✓  40 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (977ms)
  ✓  41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (884ms)
  ✓  42 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (966ms)
  ✓  43 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (2.8s)
  ✓  44 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (527ms)
  ✓  45 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.6s)
  ✓  46 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (530ms)
  ✓  47 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (998ms)
  ✓  48 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (464ms)
  ✓  49 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (581ms)
  ✓  50 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (645ms)
  ✓  51 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.6s)
  ✓  52 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.9s)
  ✓  53 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.7s)
  ✓  54 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (590ms)
  ✓  55 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (658ms)
  ✓  56 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (273ms)
  ✓  57 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.7s)
  ✓  58 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (1.2s)
  ✓  59 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (1.2s)
  ✓  60 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (771ms)
  ✓  61 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.7s)
  ✓  62 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.2s)
  ✓  63 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (2.4s)
  ✓  64 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (1.1s)
  ✓  65 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (698ms)
  ✓  66 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.4s)
  ✓  67 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.1s)
  ✓  68 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (3.5s)
  ✓  69 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (1.7s)
  ✓  70 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (546ms)
  ✓  71 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.2s)
  ✓  72 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.6s)
  ✓  73 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (1.3s)
  ✓  74 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.5s)
  ✓  75 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (521ms)
  ✓  76 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (516ms)
  ✓  77 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.1s)
  ✓  78 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.7s)
  ✓  79 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.5s)
  ✓  80 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.3s)
  ✓  81 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.3s)
  ✓  82 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.2s)
  ✓  83 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (755ms)
  ✓  84 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (2.1s)

  84 passed (2.0m)
[rc=0]
```

## Tramo 5d. Contrato, progreso y revisión

Leí el encargo de expediente después del rediseño y el diseño del motor de principio a fin. Contrasté también las precisiones de v4 en `b4f605a`. El contrato de `web/contratos/motor.ts` sustituye la propuesta anterior de análisis. El proveedor queda ausente, con `WEB_MOTOR=0` y `WEB_PREGUNTAR_DOCUMENTO=0`. La interfaz muestra lo recibido, solicita decisiones y espera la respuesta. No se conectó un motor, no hay aprobación local ni salió contenido a modelos. El contrato deja expresados el contexto firmado, el estado continuo, la estimación y el lanzamiento para el adaptador futuro.

Las pruebas empezaron en rojo al faltar el contrato y el panel. Otras pruebas detectaron dos decisiones que debían rechazarse, asignar una identidad ajena a la mención y confirmar una fecha después de cambiar el OCR. Se corrigieron y se añadió la invalidación por documento nuevo. Se ejercitaron la selección de texto, las posiciones, los cambios y la retirada de menciones, la separación de una identidad ambigua, la fusión explícita, la generalización y el consentimiento de conjunto. Se revisó la interfaz a tres anchuras con axe y capturas. Con la aplicación servida se comprobó que la página y la API están cerradas. Para los componentes sin servicio, esbuild 0.28.2, consultado con npm antes de instalar, agrupa en memoria solo durante las pruebas. No se sirve ningún expediente ficticio desde Next.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  13 passed (13)
      Tests  43 passed (43)
   Start at  11:51:53
   Duration  4.80s (import 36%, environment 29%, tests 28%, transform 4%, setup 1%, worker 1%)

    Isolate  13 workers spawned · ~159ms startup each (spawn + environment, per file)
             at least ~1.90s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 31ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 719ms
  Running TypeScript ...
  Finished TypeScript in 3.1s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 187ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 91 tests using 1 worker

  ✓   1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.3s)
  ✓   2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (3.0s)
  ✓   3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.2s)
  ✓   4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (2.0s)
  ✓   5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.8s)
  ✓   6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.8s)
  ✓   7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (6ms)
  ✓   8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (4.1s)
  ✓   9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (643ms)
  ✓  10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.2s)
  ✓  11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (185ms)
  ✓  12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.3s)
  ✓  13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (2.2s)
  ✓  14 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (609ms)
  ✓  15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.1s)
  ✓  16 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (991ms)
  ✓  17 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (745ms)
  ✓  18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (1.1s)
  ✓  19 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (1.2s)
  ✓  20 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (948ms)
  ✓  21 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (358ms)
  ✓  22 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (491ms)
  ✓  23 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (500ms)
  ✓  24 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (470ms)
  ✓  25 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (363ms)
  ✓  26 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.6s)
  ✓  27 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (555ms)
  ✓  28 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (569ms)
  ✓  29 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (924ms)
  ✓  30 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (348ms)
  ✓  31 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (583ms)
  ✓  32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.2s)
  ✓  33 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.4s)
  ✓  34 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.1s)
  ✓  35 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.0s)
  ✓  36 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓  37 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓  38 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (452ms)
  ✓  39 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓  40 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (839ms)
  ✓  41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (586ms)
  ✓  42 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (613ms)
  ✓  43 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓  44 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (272ms)
  ✓  45 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (891ms)
  ✓  46 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (394ms)
  ✓  47 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (580ms)
  ✓  48 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (306ms)
  ✓  49 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (376ms)
  ✓  50 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (415ms)
  ✓  51 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓  52 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.5s)
  ✓  53 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.7s)
  ✓  54 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (429ms)
  ✓  55 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (511ms)
  ✓  56 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (228ms)
  ✓  57 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓  58 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (538ms)
  ✓  59 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (663ms)
  ✓  60 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (765ms)
  ✓  61 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (453ms)
  ✓  62 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (2.0s)
  ✓  63 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.5s)
  ✓  64 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.6s)
  ✓  65 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (569ms)
  ✓  66 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.0s)
  ✓  67 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (463ms)
  ✓  68 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.8s)
  ✓  69 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.1s)
  ✓  70 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.4s)
  ✓  71 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (738ms)
  ✓  72 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (217ms)
  ✓  73 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.9s)
  ✓  74 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.1s)
  ✓  75 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.2s)
  ✓  76 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (844ms)
  ✓  77 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (481ms)
  ✓  78 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.3s)
  ✓  79 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.3s)
  ✓  80 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (952ms)
  ✓  81 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.2s)
  ✓  82 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (529ms)
  ✓  83 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (536ms)
  ✓  84 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.1s)
  ✓  85 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.6s)
  ✓  86 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.4s)
  ✓  87 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.3s)
  ✓  88 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.2s)
  ✓  89 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.1s)
  ✓  90 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (382ms)
  ✓  91 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.4s)

  91 passed (1.8m)
[rc=0]
```

## Tramo 5e. Del hecho al dictamen

Se completan las pantallas del encargo de expediente tras la misma bandera apagada. La cronología señala la incertidumbre. Se conservan las retiradas, los dos lados de una contradicción y el motivo de una abstención. Las fechas jurídicas llevan su fundamento y requieren confirmación. El dictamen presenta la conclusión, las premisas documentales y legales, el efecto de sus fallos, el aviso permanente, la marca de IA y el historial de versiones. Se mantiene la decisión de no activar «Preguntar al chat» desde el PDF.

Las pruebas iniciales fallaron por falta de las secciones, por aceptar dos fechas de una misma cuestión y por no filtrar un resultado anterior. Otra detectó que un enlace a la LAU de marzo de 2019 resolvía a la última redacción. Se corrigió el visor y se probó la conservación al copiar, además de la negativa si el identificador de norma no corresponde a esa fecha. Se comprobó el cruce entre pasaje, página y documento y se abrió el pasaje en contexto. La copia local indicó 2019-03-06 y BOE-A-2019-3108 para esa redacción del artículo 9 y 20261113T084105Z como actualización de la norma. No se consultó el BOE por red.

La evaluación de las premisas, la firma y la verificación de relaciones corresponden al motor. Solo se han probado los componentes y los contratos con escenas bajo pruebas y la navegación hasta la copia real. La consulta en producción, los eventos de progreso, la aprobación y la generación de dictámenes reales siguen pendientes de proveedor. No se presenta la prueba de componentes como ejecución del motor.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  13 passed (13)
      Tests  47 passed (47)
   Start at  12:01:39
   Duration  4.69s (environment 37%, import 31%, tests 27%, transform 3%, setup 1%, worker 1%)

    Isolate  13 workers spawned · ~173ms startup each (spawn + environment, per file)
             at least ~2.08s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 88ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 399ms
  Running TypeScript ...
  Finished TypeScript in 2.0s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 161ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 100 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.1s)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.6s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.9s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.8s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.8s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.8s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (8ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.8s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (636ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.3s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (202ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.5s)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.8s)
  ✓   14 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (479ms)
  ✓   15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.0s)
  ✓   16 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (965ms)
  ✓   17 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (723ms)
  ✓   18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (1.1s)
  ✓   19 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (991ms)
  ✓   20 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (987ms)
  ✓   21 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (412ms)
  ✓   22 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (492ms)
  ✓   23 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (497ms)
  ✓   24 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (458ms)
  ✓   25 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (374ms)
  ✓   26 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.6s)
  ✓   27 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (694ms)
  ✓   28 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (839ms)
  ✓   29 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (1.1s)
  ✓   30 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (364ms)
  ✓   31 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (526ms)
  ✓   32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.2s)
  ✓   33 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.1s)
  ✓   34 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.1s)
  ✓   35 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.3s)
  ✓   36 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.2s)
  ✓   37 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.5s)
  ✓   38 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (682ms)
  ✓   39 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.0s)
  ✓   40 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (989ms)
  ✓   41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (838ms)
  ✓   42 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (917ms)
  ✓   43 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.6s)
  ✓   44 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (413ms)
  ✓   45 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.1s)
  ✓   46 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (491ms)
  ✓   47 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (740ms)
  ✓   48 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (435ms)
  ✓   49 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (547ms)
  ✓   50 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (604ms)
  ✓   51 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.6s)
  ✓   52 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.5s)
  ✓   53 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.8s)
  ✓   54 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (578ms)
  ✓   55 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (736ms)
  ✓   56 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (346ms)
  ✓   57 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.7s)
  ✓   58 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (710ms)
  ✓   59 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (900ms)
  ✓   60 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (748ms)
  ✓   61 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.8s)
  ✓   62 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.4s)
  ✓   63 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.2s)
  ✓   64 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.3s)
  ✓   65 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.3s)
  ✓   66 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.4s)
  ✓   67 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (565ms)
  ✓   68 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.2s)
  ✓   69 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (844ms)
  ✓   70 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (665ms)
  ✓   71 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (2.2s)
  ✓   72 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (2.0s)
  ✓   73 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.9s)
  ✓   74 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (677ms)
  ✓   75 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.2s)
  ✓   76 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (473ms)
  ✓   77 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.7s)
  ✓   78 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.2s)
  ✓   79 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.5s)
  ✓   80 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (878ms)
  ✓   81 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (267ms)
  ✓   82 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.1s)
  ✓   83 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.1s)
  ✓   84 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.1s)
  ✓   85 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (948ms)
  ✓   86 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (540ms)
  ✓   87 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.3s)
  ✓   88 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.8s)
  ✓   89 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (1.0s)
  ✓   90 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.2s)
  ✓   91 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (503ms)
  ✓   92 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (544ms)
  ✓   93 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.4s)
  ✓   94 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.8s)
  ✓   95 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.7s)
  ✓   96 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.5s)
  ✓   97 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.4s)
  ✓   98 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.3s)
  ✓   99 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (265ms)
  ✓  100 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.6s)

  100 passed (2.1m)
[rc=0]
```

El gancho de enlaces local rechazó en dos intentos el ejemplo de redacción de la LAU con ruta relativa a la raíz. Se corrigió el vínculo en README con el origen de la vista local. La comprobación de enlaces en modo sin red pasó antes de volver a ejecutar el gancho.

## Tramo 6a. Plantillas, borrador y citas

Añadí tres plantillas fijas, selección por párrafo, biblioteca, notas numeradas y un borrador privado por persona y asunto, con guardado expreso y control de versión. Las citas proceden de las respuestas guardadas y se resuelven de nuevo en el servidor. No hay generación de escritos en el motor ni envío a servicios externos.

El rojo inicial mostró la ausencia de `lib/redaccion/escrito` y del enlace «Redactar escrito». Se probaron las tres grabaciones, la eliminación de citas, el intento de sustituir un literal, la escritura concurrente, la privacidad entre miembros, la retirada del permiso y la eliminación expresa de un borrador. Otros dos fallos reproducidos en móvil fueron el corte del título y una inserción al final en vez de en el punto indicado. Los siete recorridos del editor pasaron tras corregirlos. Las pruebas que escriben usan un esquema temporal. La migración se probó antes de desplegarse en la base propia.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/migraciones.test.ts
 Test Files  1 passed (1)
      Tests  1 passed (1)
[rc=0]
$ pnpm -C web db:migrar
$ node --env-file-if-exists=.env.local scripts/migrar.mts
Migraciones aplicadas · 005_borradores.sql
[rc=0]
$ pnpm -C web db:migrar
$ node --env-file-if-exists=.env.local scripts/migrar.mts
Sin migraciones pendientes.
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  14 passed (14)
      Tests  50 passed (50)
   Start at  12:16:12
   Duration  6.12s (environment 34%, import 32%, tests 29%, transform 3%, setup 1%, worker 1%)

    Isolate  14 workers spawned · ~203ms startup each (spawn + environment, per file)
             at least ~2.64s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 29ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 503ms
  Running TypeScript ...
  Finished TypeScript in 2.2s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 222ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 107 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (873ms)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.6s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.9s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.6s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.6s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.7s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (8ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.8s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (635ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.3s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (198ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.1s)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.7s)
  ✓   14 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (571ms)
  ✓   15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.1s)
  ✓   16 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (1.0s)
  ✓   17 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (923ms)
  ✓   18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (1.4s)
  ✓   19 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (1.2s)
  ✓   20 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (1.1s)
  ✓   21 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (474ms)
  ✓   22 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (537ms)
  ✓   23 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (520ms)
  ✓   24 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (471ms)
  ✓   25 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (385ms)
  ✓   26 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.9s)
  ✓   27 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (761ms)
  ✓   28 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (840ms)
  ✓   29 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (1.2s)
  ✓   30 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (421ms)
  ✓   31 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (677ms)
  ✓   32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.4s)
  ✓   33 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.2s)
  ✓   34 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.0s)
  ✓   35 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.3s)
  ✓   36 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.3s)
  ✓   37 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.6s)
  ✓   38 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (658ms)
  ✓   39 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.0s)
  ✓   40 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (1.0s)
  ✓   41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (899ms)
  ✓   42 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (837ms)
  ✓   43 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.5s)
  ✓   44 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (380ms)
  ✓   45 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.0s)
  ✓   46 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (468ms)
  ✓   47 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (730ms)
  ✓   48 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (425ms)
  ✓   49 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (493ms)
  ✓   50 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (669ms)
  ✓   51 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.7s)
  ✓   52 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.6s)
  ✓   53 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.3s)
  ✓   54 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (528ms)
  ✓   55 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (623ms)
  ✓   56 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (281ms)
  ✓   57 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.6s)
  ✓   58 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (659ms)
  ✓   59 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (861ms)
  ✓   60 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (680ms)
  ✓   61 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.7s)
  ✓   62 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.4s)
  ✓   63 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.5s)
  ✓   64 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.3s)
  ✓   65 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.0s)
  ✓   66 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.3s)
  ✓   67 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (545ms)
  ✓   68 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.1s)
  ✓   69 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (638ms)
  ✓   70 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (482ms)
  ✓   71 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.6s)
  ✓   72 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.5s)
  ✓   73 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.8s)
  ✓   74 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (633ms)
  ✓   75 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.1s)
  ✓   76 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (468ms)
  ✓   77 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.7s)
  ✓   78 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.1s)
  ✓   79 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.3s)
  ✓   80 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (681ms)
  ✓   81 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (204ms)
  ✓   82 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.4s)
  ✓   83 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.0s)
  ✓   84 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.9s)
  ✓   85 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (1.1s)
  ✓   86 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (1.0s)
  ✓   87 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.4s)
  ✓   88 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.7s)
  ✓   89 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (976ms)
  ✓   90 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.1s)
  ✓   91 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (445ms)
  ✓   92 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (477ms)
  ✓   93 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.1s)
  ✓   94 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.8s)
  ✓   95 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (3.0s)
  ✓   96 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.6s)
  ✓   97 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (968ms)
  ✓   98 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (2.0s)
  ✓   99 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (978ms)
  ✓  100 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.9s)
  ✓  101 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (2.0s)
  ✓  102 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.7s)
  ✓  103 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.4s)
  ✓  104 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.4s)
  ✓  105 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.2s)
  ✓  106 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (252ms)
  ✓  107 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.5s)

  107 passed (2.3m)
[rc=0]
```

## Tramo 6b. Exportación a Word y PDF

Al pulsar «Exportar» el usuario puede descargar un escrito con el contenido actual, sin guardar una versión ni incluir documentación adjunta. El servidor comprueba cuenta y expediente, rechaza referencias ajenas y reconstruye las notas desde el turno guardado y la copia del BOE. Solo transfiere el resultado al dispositivo del usuario. La generación se hace en memoria. Quedan fuera de esta operación el motor y los servicios en la nube.

La primera prueba unitaria falló al importar el módulo de Word. El primer recorrido llegó hasta la búsqueda del botón «Exportar» tras la pregunta, el folio, la abstención, las dos consultas guardadas, la subida de un PDF y la composición con una cita. Después de implementar las descargas, TypeScript detectó una opción obsoleta en el lector de prueba y axe detectó nombres accesibles incompletos en ambos botones. Se corrigieron. Dos pruebas más reprodujeron la falta del sello en la nota de la pantalla y la ausencia de información sobre la descarga en privacidad. Las dos pasaron tras los cambios.

Se comprobaron los XML de cuerpo, pie y notas del DOCX y las posiciones y el texto de las páginas del PDF con PDF.js. Los casos incluyen Unicode, operadores, caracteres sin representación, un identificador largo, 40 inserciones, permisos, origen, cita inexistente, cambios sin guardar, ausencia de datos ajenos y coincidencia de las fechas entre la pantalla y las descargas. La prueba de navegador usa las grabaciones originales y un esquema desechable de Postgres. Las pruebas no dependen de LibreOffice.

Consulté las versiones con npm antes de incorporar las fuentes estáticas de Fontsource 5.3.1, fontkit 3.0.0 y sus tipos 2.0.9. La fuente variable de la web producía un fallo al cerrar el PDF. Las variantes estáticas permitieron la incrustación. Se reutilizan docx, PDFKit, PDF.js y yauzl. El manifiesto de la ruta de Next incluye los archivos WOFF.

Comprobación de escritorio con los archivos descargados en el recorrido individual. La salida de LibreOffice avisó de la configuración de caché de Fontconfig y completó la conversión. Abrí los dos PNG de impresión y revisé las capturas del diálogo en tres anchos. Los archivos de prueba y el perfil temporal se quedan en directorios ignorados dentro de `web/`.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e exportacion.spec.ts --timeout=16000
  4 passed (10.3s)
[rc=0]
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web exec env HOME="$PWD/web/.cache/salida/home" TMPDIR="$PWD/web/.cache/salida/tmp" soffice -env:UserInstallation=file://$PWD/web/.cache/salida/perfil --headless --convert-to pdf --outdir .cache/salida test-results/vistas/escrito.docx
convert /Users/fonsi/Documents/n8nJuridico-wt-web/web/test-results/vistas/escrito.docx as a Writer document -> /Users/fonsi/Documents/n8nJuridico-wt-web/web/.cache/salida/escrito.pdf using filter : writer_pdf_Export
[rc=0]
$ cd web
$ pdftoppm -f 1 -singlefile -scale-to 930 -png test-results/vistas/escrito.pdf .cache/salida/impreso
$ pdfinfo test-results/vistas/escrito.pdf | grep -E '^Pages|^Page size'
Pages:           1
Page size:       595.28 x 841.89 pts (A4)
$ pdftoppm -f 1 -singlefile -scale-to 930 -png .cache/salida/escrito.pdf .cache/salida/word
$ pdfinfo .cache/salida/escrito.pdf | grep -E '^Pages|^Page size'
Pages:           1
Page size:       595.304 x 841.89 pts (A4)
```

Puertas completas desde el worktree.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  15 passed (15)
      Tests  54 passed (54)
   Start at  12:31:31
   Duration  5.42s (tests 42%, import 34%, environment 19%, transform 3%, setup 1%, worker 1%)

    Isolate  15 workers spawned · ~127ms startup each (spawn + environment, per file)
             at least ~1.78s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 47ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 445ms
  Running TypeScript ...
  Finished TypeScript in 4.2s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 293ms
Turbopack build encountered 1 warning:
./lib/redaccion/tipografia.ts:6:30
Warning: Dynamic filesystem access causes tracing of the whole project
  4 |
  5 | function cargar(ruta: string) {
> 6 |   const datos = readFileSync(join(process.cwd(), ruta));
    |                              ^^^^^^^^^^^^^^^^^^^^^^^^^
  7 |   const fuente = create(datos);
  8 |   if (!("hasGlyphForCodePoint" in fuente)) throw Error("Falta la fuente de impresión.");
  9 |   return { datos, fuente };

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
- remove them.

Import trace:
  App Route:
    ./lib/redaccion/tipografia.ts
    ./lib/redaccion/word.ts
    ./lib/redaccion/exportar.ts
    ./app/api/expedientes/[id]/exportar/route.ts


  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 111 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.3s)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.3s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.1s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.7s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.6s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.6s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (5ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (5.2s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (710ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (2.2s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (211ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (2.2s)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.7s)
  ✓   14 recorridos/diseno.spec.ts:6:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (538ms)
  ✓   15 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.0s)
  ✓   16 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (764ms)
  ✓   17 recorridos/diseno.spec.ts:23:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (680ms)
  ✓   18 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1440 px (1.1s)
  ✓   19 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 1024 px (909ms)
  ✓   20 recorridos/diseno.spec.ts:47:3 › cotejo en la primera pantalla a 390 px (791ms)
  ✓   21 recorridos/diseno.spec.ts:79:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (304ms)
  ✓   22 recorridos/diseno.spec.ts:97:1 › desde la portada se llega a los resultados por título con Intro (400ms)
  ✓   23 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (369ms)
  ✓   24 recorridos/diseno.spec.ts:105:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (325ms)
  ✓   25 recorridos/diseno.spec.ts:132:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (272ms)
  ✓   26 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (3.0s)
  ✓   27 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (546ms)
  ✓   28 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (545ms)
  ✓   29 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (802ms)
  ✓   30 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (235ms)
  ✓   31 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (407ms)
  ✓   32 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.1s)
  ✓   33 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.1s)
  ✓   34 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (3.2s)
  ✓   35 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.4s)
  ✓   36 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.3s)
  ✓   37 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.4s)
  ✓   38 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (586ms)
  ✓   39 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.4s)
  ✓   40 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (1.2s)
  ✓   41 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (758ms)
  ✓   42 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (792ms)
  ✓   43 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.5s)
  ✓   44 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (359ms)
  ✓   45 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (4.6s)
  ✓   46 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (553ms)
  ✓   47 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (648ms)
  ✓   48 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (209ms)
  ✓   49 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (942ms)
  ✓   50 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (493ms)
  ✓   51 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (793ms)
  ✓   52 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (441ms)
  ✓   53 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (480ms)
  ✓   54 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (566ms)
  ✓   55 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.6s)
  ✓   56 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.5s)
  ✓   57 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (4.9s)
  ✓   58 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (667ms)
  ✓   59 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (658ms)
  ✓   60 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (372ms)
  ✓   61 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (2.5s)
  ✓   62 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (705ms)
  ✓   63 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (817ms)
  ✓   64 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (790ms)
  ✓   65 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.6s)
  ✓   66 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.5s)
  ✓   67 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.6s)
  ✓   68 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.8s)
  ✓   69 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.3s)
  ✓   70 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.5s)
  ✓   71 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (570ms)
  ✓   72 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.4s)
  ✓   73 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (872ms)
  ✓   74 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (741ms)
  ✓   75 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (2.2s)
  ✓   76 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (2.5s)
  ✓   77 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (2.3s)
  ✓   78 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (824ms)
  ✓   79 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.5s)
  ✓   80 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (612ms)
  ✓   81 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.9s)
  ✓   82 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.3s)
  ✓   83 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.5s)
  ✓   84 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (954ms)
  ✓   85 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (278ms)
  ✓   86 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.2s)
  ✓   87 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.3s)
  ✓   88 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.2s)
  ✓   89 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (973ms)
  ✓   90 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (554ms)
  ✓   91 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.3s)
  ✓   92 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.5s)
  ✓   93 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (987ms)
  ✓   94 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.2s)
  ✓   95 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (508ms)
  ✓   96 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (539ms)
  ✓   97 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.2s)
  ✓   98 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (3.3s)
  ✓   99 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (3.3s)
  ✓  100 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (3.2s)
  ✓  101 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (1.1s)
  ✓  102 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (2.3s)
  ✓  103 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (1.1s)
  ✓  104 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (2.1s)
  ✓  105 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (2.0s)
  ✓  106 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (2.1s)
  ✓  107 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.8s)
  ✓  108 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.6s)
  ✓  109 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.3s)
  ✓  110 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (343ms)
  ✓  111 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.7s)

  111 passed (2.7m)
[rc=0]
```

## Revisión visual final de la portada

Al seguir F1 en móvil, la captura completa de Chrome mostraba «Saltar al contenido» sobre el texto aunque el enlace quedaba por encima del área visible. Comprobé los límites de la ventana y el desplazamiento con y sin foco. El primer recorrido falló al comparar la imagen con el enlace y sin él. Se corrigió el recorte sin foco. Al repetir la prueba se vio que comparar literalmente toda la imagen daba falsos positivos. Una comparación acotada permitió identificar una diferencia de un píxel en el borde de F1. En [DISENO.md](./DISENO.md) constan los controles y las medidas. El recorrido comprueba también Tab, Intro y el destino del enlace.

Al ampliar las comprobaciones a otras anchuras aparecieron cortes internos de palabras en la cabecera a 821 px y una disposición de tres temas y uno suelto a 320, 360, 370, 821, 840 y 900 px. Los dos recorridos nuevos fallaron primero. Se ajustaron el umbral del menú y el reparto de botones en función del ancho del panel de lectura.

En la vista de `127.0.0.1:3100`, comprobé otra vez las nueve redacciones completas con el contenido de `chat-respuesta.sse`. Las nueve coincidieron. Abrí los cuatro fragmentos de la portada en modo oscuro y comprobé con axe las vistas de 320, 821, 1024 y 1440 px. No aparecieron infracciones. La portada, el método y privacidad respondieron 200 en los tres tamaños exigidos, sin errores de consola.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e diseno.spec.ts --grep "captura de página" --repeat-each=10 --timeout=10000
  10 passed (17.5s)
[rc=0]
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e diseno.spec.ts --grep "marca y las palabras|filas completas|captura de página" --timeout=15000
  3 passed (5.1s)
[rc=0]
```

La compilación terminó con código cero y repitió un aviso de Turbopack sobre la ruta de fuentes de la exportación. La revisión del manifiesto confirmó que se incluían archivos ajenos a la ruta. Se trata por separado en la revisión de empaquetado.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  15 passed (15)
      Tests  54 passed (54)
   Start at  12:44:21
   Duration  6.12s (tests 34%, import 33%, environment 28%, transform 2%, setup 1%, worker 1%)

    Isolate  15 workers spawned · ~169ms startup each (spawn + environment, per file)
             at least ~2.37s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 68ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 702ms
  Running TypeScript ...
  Finished TypeScript in 1694ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 219ms
Turbopack build encountered 1 warning:
./lib/redaccion/tipografia.ts:6:30
Warning: Dynamic filesystem access causes tracing of the whole project
  4 |
  5 | function cargar(ruta: string) {
> 6 |   const datos = readFileSync(join(process.cwd(), ruta));
    |                              ^^^^^^^^^^^^^^^^^^^^^^^^^
  7 |   const fuente = create(datos);
  8 |   if (!("hasGlyphForCodePoint" in fuente)) throw Error("Falta la fuente de impresión.");
  9 |   return { datos, fuente };

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
- remove them.

Import trace:
  App Route:
    ./lib/redaccion/tipografia.ts
    ./lib/redaccion/word.ts
    ./lib/redaccion/exportar.ts
    ./app/api/expedientes/[id]/exportar/route.ts


  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 114 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.4s)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.6s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.7s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.8s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.8s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (7ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (4.0s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (647ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.3s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (203ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.3s)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.6s)
  ✓   14 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (545ms)
  ✓   15 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.0s)
  ✓   16 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (992ms)
  ✓   17 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (802ms)
  ✓   18 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (1.1s)
  ✓   19 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (1.3s)
  ✓   20 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (1.1s)
  ✓   21 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (379ms)
  ✓   22 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (476ms)
  ✓   23 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (528ms)
  ✓   24 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (423ms)
  ✓   25 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (339ms)
  ✓   26 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (571ms)
  ✓   27 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (544ms)
  ✓   28 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (466ms)
  ✓   29 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.5s)
  ✓   30 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (668ms)
  ✓   31 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (642ms)
  ✓   32 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (899ms)
  ✓   33 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (277ms)
  ✓   34 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (474ms)
  ✓   35 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.1s)
  ✓   36 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.1s)
  ✓   37 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.1s)
  ✓   38 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.3s)
  ✓   39 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.8s)
  ✓   40 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.6s)
  ✓   41 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (666ms)
  ✓   42 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.1s)
  ✓   43 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (894ms)
  ✓   44 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (821ms)
  ✓   45 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (787ms)
  ✓   46 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.5s)
  ✓   47 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (353ms)
  ✓   48 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (4.8s)
  ✓   49 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (614ms)
  ✓   50 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (801ms)
  ✓   51 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (263ms)
  ✓   52 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.0s)
  ✓   53 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (491ms)
  ✓   54 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (871ms)
  ✓   55 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (395ms)
  ✓   56 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (487ms)
  ✓   57 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (612ms)
  ✓   58 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.6s)
  ✓   59 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.5s)
  ✓   60 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.8s)
  ✓   61 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (517ms)
  ✓   62 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (597ms)
  ✓   63 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (265ms)
  ✓   64 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.6s)
  ✓   65 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (668ms)
  ✓   66 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (821ms)
  ✓   67 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (769ms)
  ✓   68 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.7s)
  ✓   69 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.3s)
  ✓   70 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.1s)
  ✓   71 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.1s)
  ✓   72 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.1s)
  ✓   73 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.2s)
  ✓   74 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (462ms)
  ✓   75 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.1s)
  ✓   76 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (702ms)
  ✓   77 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (572ms)
  ✓   78 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (2.0s)
  ✓   79 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.9s)
  ✓   80 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (2.0s)
  ✓   81 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (624ms)
  ✓   82 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.2s)
  ✓   83 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (521ms)
  ✓   84 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.9s)
  ✓   85 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.1s)
  ✓   86 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.4s)
  ✓   87 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (758ms)
  ✓   88 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (248ms)
  ✓   89 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.0s)
  ✓   90 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.9s)
  ✓   91 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.0s)
  ✓   92 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (1.0s)
  ✓   93 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (478ms)
  ✓   94 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.2s)
  ✓   95 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.3s)
  ✓   96 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (941ms)
  ✓   97 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.1s)
  ✓   98 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (465ms)
  ✓   99 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (537ms)
  ✓  100 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.1s)
  ✓  101 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.9s)
  ✓  102 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.9s)
  ✓  103 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.8s)
  ✓  104 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (1.0s)
  ✓  105 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (2.0s)
  ✓  106 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (886ms)
  ✓  107 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.9s)
  ✓  108 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.5s)
  ✓  109 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.4s)
  ✓  110 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.3s)
  ✓  111 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.2s)
  ✓  112 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.2s)
  ✓  113 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (286ms)
  ✓  114 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.4s)

  114 passed (2.4m)
[rc=0]
```

## Empaquetado de la ruta de exportación

El aviso de Turbopack se debía a que `readFileSync` recibía una ruta formada con una variable. La comprobación previa del manifiesto de Next falló con código uno. Tenía 568 entradas, cinco fuentes WOFF, 50 entradas de pruebas o grabaciones y siete de documentación del proyecto. Este recuento corresponde al manifiesto de la compilación local. No se publicó la aplicación.

En `lib/redaccion/tipografia.ts` las cuatro rutas son ahora literales estáticas. Se retiró el patrón adicional de `next.config.ts` que incluía un peso no usado. La compilación posterior terminó sin el aviso. El manifiesto de la exportación se limita a 330 entradas y las cuatro fuentes se localizaron en disco. No se ocultó el diagnóstico del compilador.

```text
$ cd web && node --input-type=module <<'JS'
import fs from 'node:fs';
import {dirname,resolve} from 'node:path';
const ruta='.next/server/app/api/expedientes/[id]/exportar/route.js.nft.json';
const {files}=JSON.parse(fs.readFileSync(ruta,'utf8'));
const fuentes=files.filter(p=>p.endsWith('.woff'));
const ajenos=files.filter(p=>!p.includes('node_modules/')&&/(?:^|\/)(?:test-results|pruebas|recorridos|fixtures|\.cache|public|\.env[^/]*)\/?|\.md$/.test(p));
const instalados=fuentes.every(p=>fs.existsSync(resolve(dirname(ruta),p)));
console.log({entradas:files.length,fuentes:fuentes.length,ajenos:ajenos.length,instalados});
if (fuentes.length!==4 || ajenos.length || !instalados) process.exitCode=1;
JS
{ entradas: 330, fuentes: 4, ajenos: 0, instalados: true }
[rc=0]
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e exportacion.spec.ts --timeout=16000
  4 passed (9.8s)
[rc=0]
$ cd web
$ unzip -tqq test-results/vistas/escrito.docx
[rc=0]
$ pdffonts test-results/vistas/escrito.pdf
name                                 type              encoding         emb sub uni object ID
------------------------------------ ----------------- ---------------- --- --- --- ---------
CZZZZZ+Literata-Regular              CID TrueType      Identity-H       yes yes yes      8  0
DZZZZZ+AtkinsonHyperlegible-Bold     CID TrueType      Identity-H       yes yes yes      9  0
EZZZZZ+AtkinsonHyperlegible-Regular  CID TrueType      Identity-H       yes yes yes     10  0
[rc=0]
```

Puertas completas desde el worktree.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  15 passed (15)
      Tests  54 passed (54)
   Start at  12:48:13
   Duration  6.22s (tests 39%, import 30%, environment 26%, transform 3%, setup 1%, worker 1%)

    Isolate  15 workers spawned · ~170ms startup each (spawn + environment, per file)
             at least ~2.38s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 26ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 725ms
  Running TypeScript ...
  Finished TypeScript in 2.6s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/17) ...
  Generating static pages using 2 workers (4/17)
  Generating static pages using 2 workers (8/17)
  Generating static pages using 2 workers (12/17)
✓ Generating static pages using 2 workers (17/17) in 199ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 114 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.2s)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.9s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.8s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.9s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.8s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (6ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.8s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (620ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.3s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (206ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.3s)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.8s)
  ✓   14 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (548ms)
  ✓   15 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.1s)
  ✓   16 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (991ms)
  ✓   17 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (730ms)
  ✓   18 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (1.0s)
  ✓   19 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (911ms)
  ✓   20 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (872ms)
  ✓   21 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (361ms)
  ✓   22 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (520ms)
  ✓   23 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (457ms)
  ✓   24 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (426ms)
  ✓   25 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (356ms)
  ✓   26 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (567ms)
  ✓   27 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (494ms)
  ✓   28 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (465ms)
  ✓   29 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.7s)
  ✓   30 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (683ms)
  ✓   31 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (719ms)
  ✓   32 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (942ms)
  ✓   33 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (248ms)
  ✓   34 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (466ms)
  ✓   35 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.1s)
  ✓   36 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.2s)
  ✓   37 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.0s)
  ✓   38 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.3s)
  ✓   39 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.9s)
  ✓   40 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.4s)
  ✓   41 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (651ms)
  ✓   42 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.0s)
  ✓   43 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (941ms)
  ✓   44 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (829ms)
  ✓   45 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (846ms)
  ✓   46 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.6s)
  ✓   47 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (376ms)
  ✓   48 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (4.6s)
  ✓   49 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (559ms)
  ✓   50 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (763ms)
  ✓   51 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (307ms)
  ✓   52 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.1s)
  ✓   53 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (486ms)
  ✓   54 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (774ms)
  ✓   55 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (422ms)
  ✓   56 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (667ms)
  ✓   57 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (749ms)
  ✓   58 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.7s)
  ✓   59 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.5s)
  ✓   60 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (3.0s)
  ✓   61 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (721ms)
  ✓   62 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (735ms)
  ✓   63 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (326ms)
  ✓   64 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.7s)
  ✓   65 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (1.2s)
  ✓   66 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (837ms)
  ✓   67 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (802ms)
  ✓   68 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.8s)
  ✓   69 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.1s)
  ✓   70 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.1s)
  ✓   71 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.4s)
  ✓   72 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.2s)
  ✓   73 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.2s)
  ✓   74 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (446ms)
  ✓   75 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.0s)
  ✓   76 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (660ms)
  ✓   77 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (536ms)
  ✓   78 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.7s)
  ✓   79 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.5s)
  ✓   80 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.5s)
  ✓   81 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (636ms)
  ✓   82 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.1s)
  ✓   83 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (462ms)
  ✓   84 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.7s)
  ✓   85 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.3s)
  ✓   86 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.5s)
  ✓   87 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (658ms)
  ✓   88 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (277ms)
  ✓   89 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.1s)
  ✓   90 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.2s)
  ✓   91 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.0s)
  ✓   92 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (857ms)
  ✓   93 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (730ms)
  ✓   94 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.3s)
  ✓   95 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.1s)
  ✓   96 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (712ms)
  ✓   97 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (881ms)
  ✓   98 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (393ms)
  ✓   99 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (475ms)
  ✓  100 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.0s)
  ✓  101 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.8s)
  ✓  102 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.7s)
  ✓  103 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.5s)
  ✓  104 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (1.0s)
  ✓  105 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (2.1s)
  ✓  106 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (926ms)
  ✓  107 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.7s)
  ✓  108 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.5s)
  ✓  109 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.2s)
  ✓  110 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.2s)
  ✓  111 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.2s)
  ✓  112 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.2s)
  ✓  113 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (265ms)
  ✓  114 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.5s)

  114 passed (2.4m)
[rc=0]
```

## Cierre del tramo 6

`eec5c22` incorporó las plantillas, el borrador por cuenta y las citas. `0041276` incorporó la descarga con notas en Word y PDF. `0b6768e` corrigió la portada a anchuras intermedias y `ef8edba` acotó el empaquetado. Pasaron typecheck, lint, 54 pruebas, la compilación sin avisos y 114 recorridos con controles de accesibilidad. En esta rama la última batería cubre el recorrido de aceptación con dos consultas grabadas, el folio, la abstención, el alta del expediente, la subida de un PDF, la redacción y la lectura de los dos archivos descargados. Los resultados completos están en los apartados anteriores.

### Estado y relevo para Codex Escritorio

El rediseño y la interfaz del expediente están entregados en esta rama. El último rebase solicitado tomó `c1acab9` como base. Revisé además los cambios de la versión 4 del diseño del motor en `b4f605a`. El motor y el envío de fragmentos desde el visor permanecen desactivados hasta que exista un proveedor y se aplique la aprobación exigida. El uso local sigue limitado a documentos públicos o propios sin datos de terceros. La demostración pública lee las grabaciones. La vista aislada escucha en [127.0.0.1:3100](http://127.0.0.1:3100/) sin URL de chat. El recorrido con el núcleo real queda para la aceptación del coordinador.

Tras leer íntegramente `docs/web/INTEGRACIONES-codex.md` comprobé que Brave estaba instalado pero esta sesión carecía de un canal disponible de la extensión oficial de Codex. No accedí a cuentas ni registré aplicaciones. No hay respuestas de APIs de Google o Microsoft ni recorridos reales de esos servicios verificados en esta entrega. A petición del propietario dejé el [encargo para Codex Escritorio](./PROMPT-INTEGRACIONES-ESCRITORIO.md). El registro gratuito en las consolas y el desarrollo de las integraciones corresponden a esa sesión. La autorización del registro no sustituye la aprobación del contenido final ni levanta las restricciones sobre llamadas reales.

Las comprobaciones de cierre dieron cinco migraciones registradas en la base propia y cero esquemas de prueba pendientes. Comprobé que los artefactos de prueba y la configuración local están ignorados. Los cambios de la rama se limitan a `web/`. No se hizo push ni integración en main.

Verifiqué los siete documentos locales citados en el relevo y la presencia de la especificación en main. Comprobé que las dos URI de retorno coinciden con el encargo de integraciones. Las tres grabaciones del chat siguen idénticas a las de `002a873`.

## Integraciones, tramo 1: entrar con Google y Microsoft
`40c7158` añade el acceso con Google y Microsoft con `@auth/core` 0.41.3: identidades por proveedor y sujeto, enlace por correo solo si el proveedor lo verifica, sin segunda sesión y sin contraseña para esas cuentas (migración `006_identidades.sql`, aplicada en la base de desarrollo).
Pasaron typecheck, lint y 67 pruebas (13 nuevas). **Probado de verdad en Brave:** acceso con Google (identidad y sesión creadas, cierre de sesión) y Microsoft con la cuenta de organización: rechazada al principio por falta de `xms_edov` y aceptada tras añadir ese reclamo opcional en Entra. **Sin probar:** cuenta personal de Microsoft, `build` y `e2e` de este tramo. La primera vista tras volver del proveedor no mostraba la sesión por la cookie `SameSite=Strict`; se corrigió con una página de regreso propia y se comprobó en Brave con Google.
**No empezado:** selectores de Drive y OneDrive, calendario, correo, tokens cifrados, desconexión y el resto. Registro de consolas, URI y desvíos en `web/INTEGRACIONES.md`.

## Integraciones, tramo 2: Google Drive (apagado por defecto)
Se añadió la bóveda de tokens cifrados (`007_conexiones.sql`), el permiso incremental `drive.file` con PKCE y cookie de conexión firmada (la de sesión es Strict y no llega desde Google), la ruta de importación al expediente con origen anotado (`008_origenes_documento.sql`), la CSP ampliada solo si `WEB_GOOGLE_DRIVE=1`, y el botón «Importar de Google Drive» en el expediente. Todo tras `WEB_GOOGLE_DRIVE=1`; sin la bandera responde 404 y la CSP no menciona Google.
Pasaron typecheck, lint y 104 pruebas. **Probado de verdad en Brave:** conexión con Google (consentimiento solo de `drive.file`), tokens guardados cifrados y el Picker cargando con clave y CSP correctas. **No completado:** el Picker pide iniciar sesión dentro de su marco porque Brave bloquea cookies de terceros; sin eso no se pudo elegir un archivo, así que **la importación, el origen anotado, la renovación y la desconexión no se han probado en vivo** y no hay grabaciones. En la prueba de la bóveda y del flujo OAuth escribí prueba y código a la vez en tres funciones triviales (renovación, revocación, banderas). Maquetado del botón sin ajustar a `DISENO.md`.

**Corrección posterior:** «The API developer key is invalid» se debía a mi `Referrer-Policy: no-referrer`, que dejaba sin referente a la clave restringida por URL. Con Drive encendido ahora es `strict-origin` (prueba nueva en `csp.test.ts`). Comprobado en Brave: el Picker abre y lista Drive. No se importó ningún archivo: el Drive del propietario solo tiene documentos personales y de clientes y no se eligió ninguno.

## Integraciones, tramo 3: base de Microsoft (OneDrive sin terminar)
Se añadió `lib/integraciones/microsoft.ts` (URL de autorización con PKCE y alcances de una lista cerrada, intercambio, renovación y lectura estricta de la respuesta) con 6 pruebas hechas primero. Sirve a OneDrive, calendario y correo. **No hay selector de OneDrive, rutas ni descarga**: el selector v8 usa un token de SharePoint distinto del de Graph y su base cambia entre cuenta personal y de organización; se necesita saber qué cuenta (y si tiene OneDrive) antes de construirlo. Typecheck y lint a 0.

## Integraciones · Documentos de la nube (12 de diciembre de 2026)

Se retoman en `f0030d0` los cambios locales de escritorio para OneDrive. La versión recibida daba 124 pruebas correctas. Se conserva la guía de Next generada para este proyecto. Se añade el selector v8 personal, el permiso incremental, la descarga acotada y un único diálogo para elegir el servicio, indicar un título opcional y confirmar que el documento es público o propio y sin terceros. La selección de un archivo queda separada del alcance de lectura general que requiere Microsoft. Ambas importaciones quedan apagadas por defecto.

En las dos rutas se valida la sesión, la asignación y la versión del acceso antes de pedir el archivo y de nuevo al guardarlo. Se verifica el identificador de la ficha y el tamaño recibido, se rechazan descargas parciales y el repositorio valida el formato por contenido. Migración 009 para guardar varios orígenes sobre el mismo SHA-256 sin perder el primero. Se guardan con el documento en la misma transacción de Postgres. La garantía de almacén de ficheros sigue siendo la del tramo 5.

- Primer rojo con `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/importar-documentos.test.ts pruebas/onedrive-importar.test.ts pruebas/microsoft-oauth.test.ts`. Fallaron cuatro pruebas sobre procedencias, reversión del alta, unicidad de la selección y permisos adicionales. La ejecución focal posterior pasó las 23 pruebas.
- Primer rojo con `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e integraciones.spec.ts --timeout=10500 --max-failures=1`. Dio 400 en lugar de 404 al comprobar un asunto ajeno. Tras compilar los cambios pasó un recorrido en Chrome con el esquema desechable y sin conexiones. Revisadas las capturas del diálogo y axe en 1440, 1024 y 390 px.
- La revisión de la primera versión verde (129 unitarias y 115 recorridos) encontró dos casos adicionales. Rojo con `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/drive-importar.test.ts pruebas/onedrive-importar.test.ts` por la respuesta al selector y la descarga parcial. Se responde con el error de selección de v8 para poder elegir otro archivo y se comprueba la longitud respecto a la ficha.
- Dos ejecuciones de `pnpm -C web db:migrar` sobre la base web dieron «Migraciones aplicadas · 009_procedencias.sql» y «Sin migraciones pendientes».
- La extensión del navegador no está conectada en esta sesión. Las guías públicas de los proveedores se consultaron directamente tras el fallo de Firecrawl local. Quedan pendientes los recorridos personales y las grabaciones autorizadas según [el registro](INTEGRACIONES.md). No se abrieron archivos reales ni se contactó con APIs de datos.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  24 passed (24)
      Tests  131 passed (131)
   Start at  15:46:10
   Duration  8.88s (tests 63%, import 21%, environment 11%, transform 2%, setup 1%, worker 1%)

    Isolate  24 workers spawned · ~97ms startup each (spawn + environment, per file)
             at least ~2.24s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 104ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 616ms
  Running TypeScript ...
  Finished TypeScript in 1820ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/23) ...
  Generating static pages using 2 workers (5/23)
  Generating static pages using 2 workers (11/23)
  Generating static pages using 2 workers (17/23)
✓ Generating static pages using 2 workers (23/23) in 101ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/integraciones/google/drive
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive
├ ƒ /api/integraciones/microsoft/onedrive/retorno
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 115 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (1.3s)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.5s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.7s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.6s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (5ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.5s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (641ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.2s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (179ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.2s)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.6s)
  ✓   14 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (495ms)
  ✓   15 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (932ms)
  ✓   16 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (867ms)
  ✓   17 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (723ms)
  ✓   18 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (1.1s)
  ✓   19 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (978ms)
  ✓   20 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (1.2s)
  ✓   21 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (344ms)
  ✓   22 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (469ms)
  ✓   23 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (422ms)
  ✓   24 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (378ms)
  ✓   25 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (330ms)
  ✓   26 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (548ms)
  ✓   27 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (523ms)
  ✓   28 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (434ms)
  ✓   29 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (4.1s)
  ✓   30 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (1.4s)
  ✓   31 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (689ms)
  ✓   32 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (983ms)
  ✓   33 recorridos/escritorio.spec.ts:49:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (331ms)
  ✓   34 recorridos/escritorio.spec.ts:70:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (511ms)
  ✓   35 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.2s)
  ✓   36 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 1024 px (3.2s)
  ✓   37 recorridos/escritorio.spec.ts:81:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.2s)
  ✓   38 recorridos/escritorio.spec.ts:111:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.2s)
  ✓   39 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.2s)
  ✓   40 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.7s)
  ✓   41 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (599ms)
  ✓   42 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.9s)
  ✓   43 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (1.2s)
  ✓   44 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (1.0s)
  ✓   45 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (2.3s)
  ✓   46 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (2.5s)
  ✓   47 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (785ms)
  ✓   48 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (4.9s)
  ✓   49 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (572ms)
  ✓   50 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (746ms)
  ✓   51 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (251ms)
  ✓   52 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.0s)
  ✓   53 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (581ms)
  ✓   54 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (1.4s)
  ✓   55 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (377ms)
  ✓   56 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (442ms)
  ✓   57 recorridos/integraciones.spec.ts:6:1 › documentos de la nube solo aparecen si están configurados y autorizados (484ms)
  ✓   58 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (571ms)
  ✓   59 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (2.2s)
  ✓   60 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.7s)
  ✓   61 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.7s)
  ✓   62 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (508ms)
  ✓   63 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (784ms)
  ✓   64 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (582ms)
  ✓   65 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.6s)
  ✓   66 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (617ms)
  ✓   67 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (654ms)
  ✓   68 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (538ms)
  ✓   69 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.2s)
  ✓   70 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.2s)
  ✓   71 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.1s)
  ✓   72 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.3s)
  ✓   73 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.1s)
  ✓   74 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.9s)
  ✓   75 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (475ms)
  ✓   76 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.1s)
  ✓   77 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (599ms)
  ✓   78 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (485ms)
  ✓   79 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.7s)
  ✓   80 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (2.1s)
  ✓   81 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (2.6s)
  ✓   82 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (1.0s)
  ✓   83 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.6s)
  ✓   84 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (993ms)
  ✓   85 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (2.4s)
  ✓   86 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.5s)
  ✓   87 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.4s)
  ✓   88 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (729ms)
  ✓   89 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (256ms)
  ✓   90 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.2s)
  ✓   91 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (3.0s)
  ✓   92 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.0s)
  ✓   93 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (824ms)
  ✓   94 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (513ms)
  ✓   95 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.2s)
  ✓   96 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.3s)
  ✓   97 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (886ms)
  ✓   98 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (970ms)
  ✓   99 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (409ms)
  ✓  100 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (525ms)
  ✓  101 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.1s)
  ✓  102 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (3.1s)
  ✓  103 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (3.2s)
  ✓  104 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.8s)
  ✓  105 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (948ms)
  ✓  106 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (2.0s)
  ✓  107 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (896ms)
  ✓  108 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.8s)
  ✓  109 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.6s)
  ✓  110 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.6s)
  ✓  111 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.9s)
  ✓  112 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.7s)
  ✓  113 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.3s)
  ✓  114 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (350ms)
  ✓  115 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.8s)

  115 passed (2.6m)
[rc=0]
```

Al reanudar tras la interrupción de los servicios del equipo, una primera comprobación de la base propia devolvió error. Se detuvo el trabajo y se comprobó la conexión de solo lectura al destino configurado. Respondió con la base y el rol web correctos, nueve migraciones y cero esquemas de prueba. El registro npm también respondió. Se reanudó el trabajo sin modificar la red ni los servicios de la máquina.

## Integraciones · permisos de la cuenta y retirada

Se ha sustituido la conexión independiente de cada selector por un panel privado y una autorización por servicio. Cada permiso requiere una sesión vigente, una identidad enlazada, PKCE, estado de un solo uso, firma y comprobación del identificador OpenID. Las renovaciones comprueban la versión guardada. Los permisos anteriores sin identidad verificada requieren autorización nueva. El aviso de resultado pertenece a la sesión que inició la operación y se consume una vez. Se desactiva la descarga de la foto en Microsoft. Se añade `jose` 6.3.1 como dependencia directa, comprobada con `npm view jose version`.

La desconexión sigue disponible con la bandera apagada. La retirada de Google afecta a los servicios del mismo proyecto e identidad. Una baja confirmada en PostgreSQL despierta la orden de operador descrita en el manual cuando está en ejecución. Sin confirmación queda un sobre cifrado temporal por servicio para reintentar durante 24 horas. El límite es provisional. La siguiente limpieza destruye el sobre y deja el aviso de revisión manual. Microsoft requiere que el titular retire el consentimiento en su cuenta. No se ofrece borrado de expedientes mediante este cambio. El navegador de pruebas no tiene credenciales de los proveedores. No se ha ejecutado la orden de operador contra la base de uso ni se han utilizado cuentas reales.

### Correcciones y pruebas de regresión

- Conexiones empezó con fallos por falta de la ruta y de las funciones de autorización. Se comprobaron la vinculación, la desconexión durante el retorno, la expiración y el rechazo de una renovación tardía en el esquema efímero.
- El recorrido de una URL con `?resultado=cancelada` mostraba una cancelación inexistente. Ahora se exige un justificante de servidor. Se corrigieron también el falso éxito de una desconexión vacía, la indicación de vencimiento y el seguimiento de la retirada.
- La primera prueba de bajas dio 4 fallos y 10 aciertos. Con más de diez solicitudes faltaban filas en el contador y se podía repetir el primer lote. El vencimiento hacía desaparecer el aviso. La nueva prueba comprueba también la notificación de PostgreSQL después de confirmar el borrado en un esquema de prueba. Pasaron los 14 casos. El segundo revisor confirmó los cambios mediante revisión estática.
- La primera vuelta completa de estas correcciones encontró el catálogo de acceso externo a HTTP 404 sin proveedores y una comprobación ambigua que coincidía con el aviso de navegación de Next. El catálogo vacío ahora devuelve HTTP 200 y los accesos siguen desactivados. La prueba comprueba el rol y el texto de la alerta concreta y conserva la vigilancia de errores de consola.
- Las migraciones 010, 011 y 012 están aplicadas. La repetición de `pnpm -C web db:migrar` indicó «Sin migraciones pendientes». Se verificó la sintaxis de `scripts/revocar.mts` y la carga del módulo de retirada en Node. El esquema efímero impide llamadas al proveedor. Se han revisado capturas del panel y del diálogo en Chrome aislado a 1440, 1024 y 390 píxeles.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e integraciones.spec.ts escritorio.spec.ts --timeout=35000 --max-failures=1
$ playwright test integraciones.spec.ts escritorio.spec.ts --timeout=35000 --max-failures=1

Running 10 tests using 1 worker

  ✓   1 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (858ms)
  ✓   2 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (214ms)
  ✓   3 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (371ms)
  ✓   4 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓   5 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   6 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   7 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   8 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.2s)
  ✓   9 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓  10 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)

  10 passed (13.5s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  25 passed (25)
      Tests  145 passed (145)
   Start at  16:32:58
   Duration  5.82s (tests 48%, import 29%, environment 16%, setup 3%, transform 3%, worker 1%)

    Isolate  25 workers spawned · ~84ms startup each (spawn + environment, per file)
             at least ~2.02s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 15ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 277ms
  Running TypeScript ...
  Finished TypeScript in 1228ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 79ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 117 tests using 1 worker

  ✓    1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (533ms)
  ✓    2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.8s)
  ✓    3 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    4 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓    5 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓    6 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓    7 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓    8 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓    9 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (600ms)
  ✓   10 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   11 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (141ms)
  ✓   12 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (846ms)
  ✓   13 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   14 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (376ms)
  ✓   15 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (702ms)
  ✓   16 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (667ms)
  ✓   17 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (549ms)
  ✓   18 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (871ms)
  ✓   19 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (816ms)
  ✓   20 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (731ms)
  ✓   21 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (283ms)
  ✓   22 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (320ms)
  ✓   23 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (315ms)
  ✓   24 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (301ms)
  ✓   25 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (248ms)
  ✓   26 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (386ms)
  ✓   27 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (367ms)
  ✓   28 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (304ms)
  ✓   29 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   30 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (501ms)
  ✓   31 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (478ms)
  ✓   32 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (750ms)
  ✓   33 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (228ms)
  ✓   34 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (367ms)
  ✓   35 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   36 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   37 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   38 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓   39 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   40 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   41 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (425ms)
  ✓   42 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   43 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (745ms)
  ✓   44 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (559ms)
  ✓   45 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (534ms)
  ✓   46 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   47 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (261ms)
  ✓   48 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   49 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (390ms)
  ✓   50 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (516ms)
  ✓   51 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (168ms)
  ✓   52 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (826ms)
  ✓   53 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (392ms)
  ✓   54 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (493ms)
  ✓   55 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (281ms)
  ✓   56 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (323ms)
  ✓   57 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (356ms)
  ✓   58 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   59 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   60 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (428ms)
  ✓   61 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   62 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   63 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   64 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (395ms)
  ✓   65 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (477ms)
  ✓   66 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (193ms)
  ✓   67 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   68 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (467ms)
  ✓   69 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (517ms)
  ✓   70 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (488ms)
  ✓   71 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (889ms)
  ✓   72 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (856ms)
  ✓   73 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (779ms)
  ✓   74 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (898ms)
  ✓   75 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (776ms)
  ✓   76 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (871ms)
  ✓   77 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (369ms)
  ✓   78 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (760ms)
  ✓   79 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (492ms)
  ✓   80 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (356ms)
  ✓   81 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓   82 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.3s)
  ✓   83 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.3s)
  ✓   84 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (517ms)
  ✓   85 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (828ms)
  ✓   86 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (383ms)
  ✓   87 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓   88 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓   89 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓   90 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (521ms)
  ✓   91 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (155ms)
  ✓   92 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.5s)
  ✓   93 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓   94 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓   95 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (570ms)
  ✓   96 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (319ms)
  ✓   97 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (764ms)
  ✓   98 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (890ms)
  ✓   99 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (598ms)
  ✓  100 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (749ms)
  ✓  101 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (341ms)
  ✓  102 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (320ms)
  ✓  103 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (703ms)
  ✓  104 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  105 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  106 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  107 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (648ms)
  ✓  108 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  109 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (608ms)
  ✓  110 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  111 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.1s)
  ✓  112 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.0s)
  ✓  113 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (925ms)
  ✓  114 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (937ms)
  ✓  115 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (821ms)
  ✓  116 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (177ms)
  ✓  117 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (938ms)

  117 passed (1.8m)
[rc=0]
```

## Agenda local · tareas, plazos y revisiones

La fecha se introduce manualmente. El expediente diferencia una tarea de un plazo, permite editar ambos y mantiene un único registro de la actividad. La edición y la descarga de un recordatorio comprueban que la versión y los permisos siguen vigentes. La descarga local emplea un título discreto y una fecha civil de día completo. El archivo usa fin exclusivo, identificador estable y secuencia. Google Calendar y Outlook requieren la puerta de salida del motor para la sincronización remota.

`node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e agenda.spec.ts --timeout=8000` falló en los dos casos por la ausencia de «Añadir plazo» y «Editar tarea». La primera ejecución de `test pruebas/agenda.test.ts` falló al importar el módulo pendiente. La siguiente verificó los años bisiestos, el plegado de texto UTF-8 y la edición concurrente en el esquema efímero. `pnpm -C web db:migrar` aplicó 013 y, en la segunda ejecución, indicó «Sin migraciones pendientes». Los 11 recorridos de `e2e agenda.spec.ts expedientes.spec.ts --max-failures=2` pasaron con axe. Revisadas las capturas en los tres anchos de trabajo.

La revisión de permisos reprodujo otra carencia en la API con `test pruebas/agenda.test.ts` (1 fallo, 3 pruebas correctas). Omitir el identificador de acceso permitía un alta de plazo y omitir la versión permitía una resolución sin cotejo. Ahora el servidor exige el alcance al crear, editar o resolver, y exige la versión al editar o resolver. Se mantiene la idempotencia de dos confirmaciones idénticas. El recorrido comprueba también los rechazos HTTP 400 y 409.

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  26 passed (26)
      Tests  149 passed (149)
   Start at  16:42:44
   Duration  6.49s (tests 49%, import 28%, environment 15%, transform 4%, setup 3%, worker 1%)

    Isolate  26 workers spawned · ~87ms startup each (spawn + environment, per file)
             at least ~2.18s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 14ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 207ms
  Running TypeScript ...
  Finished TypeScript in 1733ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 88ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 119 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.5s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (557ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (425ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.8s)
  ✓    5 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.6s)
  ✓    6 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓    7 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓    8 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓    9 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   10 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓   11 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (603ms)
  ✓   12 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   13 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (146ms)
  ✓   14 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (902ms)
  ✓   15 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   16 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (400ms)
  ✓   17 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (716ms)
  ✓   18 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (674ms)
  ✓   19 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (534ms)
  ✓   20 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (892ms)
  ✓   21 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (823ms)
  ✓   22 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (801ms)
  ✓   23 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (272ms)
  ✓   24 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (337ms)
  ✓   25 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (316ms)
  ✓   26 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (290ms)
  ✓   27 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (235ms)
  ✓   28 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (422ms)
  ✓   29 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (394ms)
  ✓   30 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (311ms)
  ✓   31 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.8s)
  ✓   32 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (489ms)
  ✓   33 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (487ms)
  ✓   34 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (736ms)
  ✓   35 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (222ms)
  ✓   36 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (396ms)
  ✓   37 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   38 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   39 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   40 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   41 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   42 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓   43 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (461ms)
  ✓   44 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   45 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (745ms)
  ✓   46 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (557ms)
  ✓   47 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (578ms)
  ✓   48 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   49 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (271ms)
  ✓   50 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   51 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (397ms)
  ✓   52 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (519ms)
  ✓   53 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (173ms)
  ✓   54 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (787ms)
  ✓   55 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (360ms)
  ✓   56 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (532ms)
  ✓   57 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (297ms)
  ✓   58 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (342ms)
  ✓   59 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (344ms)
  ✓   60 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   61 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   62 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (412ms)
  ✓   63 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   64 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   65 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   66 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (396ms)
  ✓   67 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (462ms)
  ✓   68 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (203ms)
  ✓   69 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   70 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (455ms)
  ✓   71 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (539ms)
  ✓   72 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (481ms)
  ✓   73 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (958ms)
  ✓   74 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (915ms)
  ✓   75 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (774ms)
  ✓   76 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (918ms)
  ✓   77 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (812ms)
  ✓   78 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (901ms)
  ✓   79 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (364ms)
  ✓   80 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (782ms)
  ✓   81 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (519ms)
  ✓   82 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (364ms)
  ✓   83 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓   84 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓   85 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.3s)
  ✓   86 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (516ms)
  ✓   87 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (834ms)
  ✓   88 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (396ms)
  ✓   89 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓   90 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓   91 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓   92 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (519ms)
  ✓   93 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (155ms)
  ✓   94 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓   95 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.5s)
  ✓   96 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.4s)
  ✓   97 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (586ms)
  ✓   98 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (333ms)
  ✓   99 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (787ms)
  ✓  100 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (896ms)
  ✓  101 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (587ms)
  ✓  102 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (760ms)
  ✓  103 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (373ms)
  ✓  104 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (316ms)
  ✓  105 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (709ms)
  ✓  106 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  107 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  108 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.2s)
  ✓  109 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (658ms)
  ✓  110 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  111 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (624ms)
  ✓  112 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  113 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (992ms)
  ✓  114 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.0s)
  ✓  115 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (993ms)
  ✓  116 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (963ms)
  ✓  117 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (822ms)
  ✓  118 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (182ms)
  ✓  119 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  119 passed (1.9m)
[rc=0]
```

## Calendarios · revisión y control de envíos

El recordatorio local sigue disponible. El expediente puede preparar el día completo para Google Calendar u Outlook. Las banderas de la interfaz están apagadas. La activación del permiso de escritura y la entrega requieren la puerta de salida privada del motor. Hoy no existe. Se preparan las propuestas, la revisión, el control de cambios y la conciliación de intentos, sin inicializar un proveedor, fabricar aprobaciones ni efectuar peticiones externas. Faltan la implementación y la comprobación de la entrega y los reintentos dentro de la puerta, tal como se precisa en INTEGRACIONES.md.

Al comenzar, `test pruebas/calendario.test.ts` falló por el módulo inexistente y `PRUEBA_CONEXIONES=1` con `e2e calendario.spec.ts` obtuvo 404 donde se esperaba el bloqueo 503. La primera revisión del código detectó la posibilidad de perder un recibo si la transacción local se cerraba durante la entrega. Se añadió una prueba de persistencia del intento después de un fallo de registro. La prueba reproduce el retroceso en PostgreSQL y comprueba que la siguiente solicitud no puede ocupar la referencia. La segunda revisión estática confirmó la corrección. Un intento anterior pendiente bloquea otra entrega hasta conciliarlo. El contrato exige que el motor no transmita nunca una solicitud descartada, incluso si llega tarde.

`pnpm -C web db:migrar` aplicó 014 y 015 y no volvió a aplicarlas en la segunda ejecución. Las pruebas comparan proyecciones locales y huellas con cambios de permisos, datos y OCR. Únicamente se emplean ejemplos del contrato del motor en pruebas y datos locales del esquema efímero. Las capturas del selector se revisaron en los tres anchos, con las opciones visibles y el motor ausente. No hay un recorrido nuevo con la extensión de Brave o Chrome ni grabaciones del proveedor.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e agenda.spec.ts calendario.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1
$ playwright test agenda.spec.ts calendario.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1

Running 6 tests using 1 worker

  ✓  1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.7s)
  ✓  2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (573ms)
  ✓  3 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.8s)
  ✓  4 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.2s)
  ✓  5 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓  6 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.5s)

  6 passed (10.6s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  27 passed (27)
      Tests  153 passed (153)
   Start at  16:54:16
   Duration  5.64s (tests 49%, import 28%, environment 15%, transform 3%, setup 3%, worker 1%)

    Isolate  27 workers spawned · ~75ms startup each (spawn + environment, per file)
             at least ~1.94s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 15ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 250ms
  Running TypeScript ...
  Finished TypeScript in 1464ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 81ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 120 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.5s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (554ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (419ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.8s)
  ✓    5 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (435ms)
  ✓    6 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.6s)
  ✓    7 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓    8 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓    9 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   10 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   11 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   12 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (602ms)
  ✓   13 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   14 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (146ms)
  ✓   15 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (870ms)
  ✓   16 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   17 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (382ms)
  ✓   18 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (744ms)
  ✓   19 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (682ms)
  ✓   20 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (555ms)
  ✓   21 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (922ms)
  ✓   22 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (830ms)
  ✓   23 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (789ms)
  ✓   24 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (298ms)
  ✓   25 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (338ms)
  ✓   26 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (315ms)
  ✓   27 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (292ms)
  ✓   28 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (272ms)
  ✓   29 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (402ms)
  ✓   30 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (391ms)
  ✓   31 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (330ms)
  ✓   32 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.8s)
  ✓   33 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (497ms)
  ✓   34 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (526ms)
  ✓   35 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (803ms)
  ✓   36 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (225ms)
  ✓   37 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (378ms)
  ✓   38 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓   39 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   40 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   41 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   42 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   43 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓   44 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (448ms)
  ✓   45 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   46 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (752ms)
  ✓   47 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (570ms)
  ✓   48 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (553ms)
  ✓   49 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   50 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (286ms)
  ✓   51 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   52 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (408ms)
  ✓   53 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (544ms)
  ✓   54 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (170ms)
  ✓   55 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (797ms)
  ✓   56 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (392ms)
  ✓   57 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (537ms)
  ✓   58 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (321ms)
  ✓   59 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (347ms)
  ✓   60 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (360ms)
  ✓   61 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓   62 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   63 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (425ms)
  ✓   64 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓   65 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   66 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   67 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (409ms)
  ✓   68 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (519ms)
  ✓   69 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (217ms)
  ✓   70 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓   71 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (493ms)
  ✓   72 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (600ms)
  ✓   73 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (507ms)
  ✓   74 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.0s)
  ✓   75 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (930ms)
  ✓   76 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (778ms)
  ✓   77 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (948ms)
  ✓   78 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (788ms)
  ✓   79 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (972ms)
  ✓   80 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (397ms)
  ✓   81 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (826ms)
  ✓   82 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (550ms)
  ✓   83 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (365ms)
  ✓   84 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.4s)
  ✓   85 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓   86 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.4s)
  ✓   87 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (535ms)
  ✓   88 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (895ms)
  ✓   89 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (399ms)
  ✓   90 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓   91 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓   92 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓   93 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (577ms)
  ✓   94 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (170ms)
  ✓   95 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.5s)
  ✓   96 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.5s)
  ✓   97 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.4s)
  ✓   98 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (602ms)
  ✓   99 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (350ms)
  ✓  100 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (812ms)
  ✓  101 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (911ms)
  ✓  102 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (590ms)
  ✓  103 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (741ms)
  ✓  104 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (337ms)
  ✓  105 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (333ms)
  ✓  106 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (743ms)
  ✓  107 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.3s)
  ✓  108 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.3s)
  ✓  109 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  110 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (698ms)
  ✓  111 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.7s)
  ✓  112 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (708ms)
  ✓  113 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.6s)
  ✓  114 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.1s)
  ✓  115 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.0s)
  ✓  116 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (980ms)
  ✓  117 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.0s)
  ✓  118 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (843ms)
  ✓  119 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (186ms)
  ✓  120 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  120 passed (1.9m)
[rc=0]
```

## Integraciones · Correo del expediente y originales locales

La migración 016 añade correo, procedencia y adjuntos al repositorio del expediente. Se puede seleccionar un .eml desde el dispositivo, comprobar el alcance, incorporar el mensaje junto con sus adjuntos y abrir el texto y sus documentos con autorización vigente. El remitente y la fecha son datos declarados. La importación se identifica como local. No se ha accedido a ningún buzón. La política de privacidad sigue en borrador. Se consultaron las versiones en npm antes de fijar `postal-mime` 4.2.1 (MIT-0) y `parse5` 8.1.1 (MIT).

Primero fallaron los dos recorridos de correo y la carga del módulo de lectura. La primera lectura de HTML perdía el texto. Una prueba adicional detectó que un enlace equivocado podía mostrar un adjunto distinto si el recuento coincidía. Ahora se comprueban orden, huellas y las copias cifradas. En revisión se reprodujeron tres fallos con el esquema desechable de PostgreSQL. Faltaba comprobar un duplicado al perderse su fichero, bajar la cuota impedía abrir mensajes existentes y el rechazo diferido del COMMIT dejaba dos originales sin registro. Las tres pruebas de regresión pasaron tras las correcciones. Ante una confirmación incierta se comprueba la base antes de retirar ficheros. Queda documentado en el manual el límite ante corte de proceso o caída persistente de la base.

La batería probó el alta en un expediente privado, la asignación y retirada sin expulsar al miembro del despacho y la lectura de correo y adjunto por rutas independientes. Revisé los dos diálogos y axe en los tres tamaños. Las capturas son de archivos propios generados dentro de la prueba. No constituyen respuestas de los proveedores.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e correos.spec.ts documentos.spec.ts --timeout=35000 --max-failures=1
$ playwright test correos.spec.ts documentos.spec.ts --timeout=35000 --max-failures=1

Running 6 tests using 1 worker

  ✓  1 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.6s)
  ✓  2 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (387ms)
  ✓  3 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (562ms)
  ✓  4 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.8s)
  ✓  5 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (526ms)
  ✓  6 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (527ms)

  6 passed (8.0s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  28 passed (28)
      Tests  162 passed (162)
   Start at  17:12:59
   Duration  6.73s (tests 56%, import 25%, environment 12%, transform 3%, setup 2%, worker 1%)

    Isolate  28 workers spawned · ~75ms startup each (spawn + environment, per file)
             at least ~2.02s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 15ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 316ms
  Running TypeScript ...
  Finished TypeScript in 1480ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 88ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 123 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.6s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (594ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (449ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.9s)
  ✓    5 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (442ms)
  ✓    6 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.6s)
  ✓    7 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓    8 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓    9 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.6s)
  ✓   10 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.3s)
  ✓   11 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (397ms)
  ✓   12 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (542ms)
  ✓   13 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   14 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   15 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (605ms)
  ✓   16 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   17 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (141ms)
  ✓   18 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (871ms)
  ✓   19 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   20 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (394ms)
  ✓   21 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (695ms)
  ✓   22 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (638ms)
  ✓   23 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (546ms)
  ✓   24 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (940ms)
  ✓   25 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (834ms)
  ✓   26 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (793ms)
  ✓   27 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (313ms)
  ✓   28 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (334ms)
  ✓   29 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (339ms)
  ✓   30 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (320ms)
  ✓   31 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (274ms)
  ✓   32 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (445ms)
  ✓   33 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (402ms)
  ✓   34 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (319ms)
  ✓   35 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.7s)
  ✓   36 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (492ms)
  ✓   37 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (520ms)
  ✓   38 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (785ms)
  ✓   39 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (227ms)
  ✓   40 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (394ms)
  ✓   41 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   42 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   43 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   44 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   45 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   46 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   47 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (414ms)
  ✓   48 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   49 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (657ms)
  ✓   50 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (501ms)
  ✓   51 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (523ms)
  ✓   52 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   53 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (288ms)
  ✓   54 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   55 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (415ms)
  ✓   56 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (532ms)
  ✓   57 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (166ms)
  ✓   58 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (793ms)
  ✓   59 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (362ms)
  ✓   60 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (520ms)
  ✓   61 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (310ms)
  ✓   62 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (348ms)
  ✓   63 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (360ms)
  ✓   64 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   65 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)
  ✓   66 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (417ms)
  ✓   67 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   68 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   69 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.4s)
  ✓   70 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (396ms)
  ✓   71 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (458ms)
  ✓   72 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (184ms)
  ✓   73 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   74 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (501ms)
  ✓   75 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (549ms)
  ✓   76 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (488ms)
  ✓   77 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.1s)
  ✓   78 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (922ms)
  ✓   79 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (752ms)
  ✓   80 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (890ms)
  ✓   81 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (789ms)
  ✓   82 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (922ms)
  ✓   83 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (366ms)
  ✓   84 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (782ms)
  ✓   85 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (481ms)
  ✓   86 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (361ms)
  ✓   87 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.4s)
  ✓   88 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓   89 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.4s)
  ✓   90 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (521ms)
  ✓   91 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (843ms)
  ✓   92 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (400ms)
  ✓   93 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓   94 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓   95 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓   96 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (577ms)
  ✓   97 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (162ms)
  ✓   98 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.5s)
  ✓   99 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.5s)
  ✓  100 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.4s)
  ✓  101 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (570ms)
  ✓  102 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (320ms)
  ✓  103 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (816ms)
  ✓  104 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (922ms)
  ✓  105 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (602ms)
  ✓  106 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (746ms)
  ✓  107 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (345ms)
  ✓  108 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (310ms)
  ✓  109 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (763ms)
  ✓  110 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.3s)
  ✓  111 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.3s)
  ✓  112 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.2s)
  ✓  113 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (660ms)
  ✓  114 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  115 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (656ms)
  ✓  116 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  117 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.0s)
  ✓  118 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.0s)
  ✓  119 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.0s)
  ✓  120 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.0s)
  ✓  121 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (838ms)
  ✓  122 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (182ms)
  ✓  123 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  123 passed (2.0m)
[rc=0]
```

## Integraciones · Selección de un correo de Gmail u Outlook

El primer recorrido activo falló al esperar la opción Gmail. El primer test de selección carecía de módulo. Se implementaron selección por Message-ID, ámbitos delegados de lectura separados, consulta acotada al identificador, rechazo de resultados ambiguos y cotejo del original con el valor elegido. No se piden datos del asunto al proveedor. Los permisos son más amplios que la selección y se advierte antes de la acción. La entrada directa en la aplicación sigue siendo el .eml. Los dos buzones siguen apagados. Quedan pendientes el alta y el recorrido real del servicio y sus grabaciones depuradas.

La revisión detectó que un archivo elegido de Drive podía incorporarse después de retirar el servicio. Se reprodujo el alta indebida con el repositorio local en PostgreSQL. Otra prueba reprodujo la confusión entre la vigencia del selector de OneDrive y la del permiso temporal de Graph. Cada nueva petición de contenido comprueba ahora el permiso, su versión y el asunto. Se vuelve a comprobar al guardar y se conserva la distinción de caducidades. Se ensayaron también las cuotas de decodificación, un identificador distinto del elegido y las cabeceras repetidas. No se inventaron respuestas a las API. Las pruebas utilizan mensajes propios y concesiones aleatorias de la base desechable.

Las opciones se comprobaron a 1440, 1024 y 390 píxeles. Comprobé los avisos de permiso, los errores al no haber conexión y la ausencia de opciones con las banderas desactivadas. El acceso a los proveedores está bloqueado por la batería. Las fuentes y las condiciones para probarlos constan en `INTEGRACIONES.md`.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e buzon.spec.ts correos.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1
$ playwright test buzon.spec.ts correos.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1

Running 7 tests using 1 worker

  ✓  1 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.7s)
  ✓  2 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.2s)
  ✓  3 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (325ms)
  ✓  4 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (474ms)
  ✓  5 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.1s)
  ✓  6 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓  7 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)

  7 passed (11.2s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  29 passed (29)
      Tests  168 passed (168)
   Start at  17:23:36
   Duration  6.51s (tests 53%, import 28%, environment 12%, transform 3%, setup 2%, worker 1%)

    Isolate  29 workers spawned · ~69ms startup each (spawn + environment, per file)
             at least ~1.94s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 15ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 294ms
  Running TypeScript ...
  Finished TypeScript in 1596ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 90ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 124 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (517ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (395ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (712ms)
  ✓    6 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (398ms)
  ✓    7 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    8 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   10 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   11 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.0s)
  ✓   12 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (325ms)
  ✓   13 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (483ms)
  ✓   14 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   15 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   16 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (600ms)
  ✓   17 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   18 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (136ms)
  ✓   19 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (843ms)
  ✓   20 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   21 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (373ms)
  ✓   22 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (690ms)
  ✓   23 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (612ms)
  ✓   24 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (526ms)
  ✓   25 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (884ms)
  ✓   26 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (790ms)
  ✓   27 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (713ms)
  ✓   28 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (269ms)
  ✓   29 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (309ms)
  ✓   30 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (296ms)
  ✓   31 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (285ms)
  ✓   32 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (245ms)
  ✓   33 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (386ms)
  ✓   34 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (353ms)
  ✓   35 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (302ms)
  ✓   36 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   37 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (436ms)
  ✓   38 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (590ms)
  ✓   39 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (737ms)
  ✓   40 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (201ms)
  ✓   41 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (363ms)
  ✓   42 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   43 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   44 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   45 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   46 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   47 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓   48 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (443ms)
  ✓   49 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   50 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (725ms)
  ✓   51 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (536ms)
  ✓   52 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (547ms)
  ✓   53 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   54 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (261ms)
  ✓   55 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.5s)
  ✓   56 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (375ms)
  ✓   57 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (507ms)
  ✓   58 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (157ms)
  ✓   59 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (764ms)
  ✓   60 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (352ms)
  ✓   61 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (473ms)
  ✓   62 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (287ms)
  ✓   63 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (320ms)
  ✓   64 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (336ms)
  ✓   65 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   66 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   67 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (403ms)
  ✓   68 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   69 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   70 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   71 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (377ms)
  ✓   72 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (458ms)
  ✓   73 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (186ms)
  ✓   74 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   75 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (466ms)
  ✓   76 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (540ms)
  ✓   77 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (500ms)
  ✓   78 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (981ms)
  ✓   79 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (857ms)
  ✓   80 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (753ms)
  ✓   81 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (847ms)
  ✓   82 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (717ms)
  ✓   83 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (858ms)
  ✓   84 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (361ms)
  ✓   85 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (702ms)
  ✓   86 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (457ms)
  ✓   87 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (336ms)
  ✓   88 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓   89 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.3s)
  ✓   90 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓   91 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (508ms)
  ✓   92 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (792ms)
  ✓   93 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (367ms)
  ✓   94 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓   95 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓   96 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓   97 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (498ms)
  ✓   98 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (162ms)
  ✓   99 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  100 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.3s)
  ✓  101 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  102 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (528ms)
  ✓  103 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (298ms)
  ✓  104 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (758ms)
  ✓  105 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (847ms)
  ✓  106 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (565ms)
  ✓  107 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (708ms)
  ✓  108 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (334ms)
  ✓  109 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (308ms)
  ✓  110 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (680ms)
  ✓  111 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  112 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  113 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.0s)
  ✓  114 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (662ms)
  ✓  115 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  116 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (672ms)
  ✓  117 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  118 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.0s)
  ✓  119 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.0s)
  ✓  120 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.0s)
  ✓  121 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (940ms)
  ✓  122 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (799ms)
  ✓  123 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (186ms)
  ✓  124 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  124 passed (1.9m)
[rc=0]
```

## Integraciones · Escrito editable en Google Docs o Word en OneDrive

El primer recorrido activo encontró un 404 al solicitar la revisión del escrito en lugar del bloqueo explícito sin motor. El primer test de preparación falló por ausencia del módulo. Se añadieron el selector de destino, la vista final, el permiso de cada editor, la orden de preparación y la confirmación por el mismo contrato privado que los calendarios. No hay un cliente de escritura para esos servicios en la web. Se optó por crear copias independientes y rechazar un nombre en conflicto para conservar las ediciones externas.

Se comprobó en PostgreSQL el descarte de la copia local cifrada al modificar el borrador. Una prueba lee el DOCX generado con la respuesta grabada del alquiler. Comprueba el literal, la nota nativa con la fecha de la copia y la exclusión de la pregunta y las referencias internas. Otra prueba reprodujo que un segundo archivo figuraba como actualización. Ahora se anota una nueva exportación incluso al conciliar el recibo después de otra versión.

La primera batería completa de Chrome coincidió al final con la recompilación de las correcciones. Dos páginas del editor no cargaron, con 112 recorridos superados, dos fallidos, uno interrumpido y diez sin ejecutar. Interrumpí esa pasada y comprobé la limpieza del esquema. Reinicié el servidor local con la compilación final y repetí desde cero los nueve recorridos específicos y la batería completa sin recompilar durante la ejecución. Las salidas siguientes son de la compilación final, con las propuestas de los editores bloqueadas sin motor. Sin carga ni conversión externa, consentimientos nuevos o respuestas inventadas.

```text
$ pnpm -C web db:migrar
Migraciones aplicadas · 017_escrito_revisado.sql
$ pnpm -C web db:migrar
Sin migraciones pendientes.
```

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e escrito-nube.spec.ts redaccion.spec.ts calendario.spec.ts --timeout=35000 --max-failures=1
$ playwright test escrito-nube.spec.ts redaccion.spec.ts calendario.spec.ts --timeout=35000 --max-failures=1

Running 9 tests using 1 worker

  ✓  1 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.9s)
  ✓  2 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (1.9s)
  ✓  3 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  4 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  5 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  6 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (608ms)
  ✓  7 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  8 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (606ms)
  ✓  9 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)

  9 passed (15.6s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  30 passed (30)
      Tests  173 passed (173)
   Start at  17:33:33
   Duration  7.74s (tests 56%, import 26%, environment 11%, transform 3%, setup 2%, worker 1%)

    Isolate  30 workers spawned · ~74ms startup each (spawn + environment, per file)
             at least ~2.15s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 14ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 262ms
  Running TypeScript ...
  Finished TypeScript in 1131ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 78ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 125 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (516ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (380ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (644ms)
  ✓    6 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (430ms)
  ✓    7 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    8 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   10 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   11 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.0s)
  ✓   12 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (306ms)
  ✓   13 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (457ms)
  ✓   14 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   15 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   16 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (599ms)
  ✓   17 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   18 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (132ms)
  ✓   19 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (847ms)
  ✓   20 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   21 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (357ms)
  ✓   22 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (683ms)
  ✓   23 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (610ms)
  ✓   24 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (527ms)
  ✓   25 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (847ms)
  ✓   26 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (765ms)
  ✓   27 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (731ms)
  ✓   28 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (278ms)
  ✓   29 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (326ms)
  ✓   30 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (302ms)
  ✓   31 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (270ms)
  ✓   32 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (242ms)
  ✓   33 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (384ms)
  ✓   34 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (359ms)
  ✓   35 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (304ms)
  ✓   36 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.5s)
  ✓   37 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (429ms)
  ✓   38 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (448ms)
  ✓   39 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (364ms)
  ✓   40 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (706ms)
  ✓   41 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (197ms)
  ✓   42 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (353ms)
  ✓   43 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   44 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   45 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   46 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   47 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   48 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (992ms)
  ✓   49 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (392ms)
  ✓   50 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   51 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (716ms)
  ✓   52 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (515ms)
  ✓   53 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (528ms)
  ✓   54 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   55 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (250ms)
  ✓   56 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.4s)
  ✓   57 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (365ms)
  ✓   58 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (460ms)
  ✓   59 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (164ms)
  ✓   60 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (764ms)
  ✓   61 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (352ms)
  ✓   62 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (470ms)
  ✓   63 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (281ms)
  ✓   64 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (317ms)
  ✓   65 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (336ms)
  ✓   66 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.2s)
  ✓   67 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)
  ✓   68 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (381ms)
  ✓   69 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   70 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   71 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   72 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (349ms)
  ✓   73 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (457ms)
  ✓   74 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (186ms)
  ✓   75 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   76 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (447ms)
  ✓   77 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (506ms)
  ✓   78 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (466ms)
  ✓   79 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.9s)
  ✓   80 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (866ms)
  ✓   81 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (725ms)
  ✓   82 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (835ms)
  ✓   83 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (701ms)
  ✓   84 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (829ms)
  ✓   85 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (341ms)
  ✓   86 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (733ms)
  ✓   87 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (470ms)
  ✓   88 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (345ms)
  ✓   89 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.2s)
  ✓   90 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.2s)
  ✓   91 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓   92 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (493ms)
  ✓   93 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (790ms)
  ✓   94 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (365ms)
  ✓   95 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓   96 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓   97 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓   98 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (505ms)
  ✓   99 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (143ms)
  ✓  100 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  101 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  102 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  103 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (547ms)
  ✓  104 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (296ms)
  ✓  105 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (744ms)
  ✓  106 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (864ms)
  ✓  107 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (595ms)
  ✓  108 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (685ms)
  ✓  109 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (333ms)
  ✓  110 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (315ms)
  ✓  111 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (659ms)
  ✓  112 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  113 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  114 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.0s)
  ✓  115 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (615ms)
  ✓  116 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  117 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (610ms)
  ✓  118 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  119 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (994ms)
  ✓  120 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (981ms)
  ✓  121 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (958ms)
  ✓  122 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (933ms)
  ✓  123 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (804ms)
  ✓  124 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (187ms)
  ✓  125 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (922ms)

  125 passed (1.9m)
[rc=0]
```

## Integraciones · Clientes del expediente

Alta y retirada locales, contador en el índice y lista a petición. No se asignan permisos al guardar una dirección. Alcance limitado a fichas propias de prueba. Google People y Contactos de Outlook permanecen tras banderas separadas con consentimiento de solo lectura y comprobación de la dirección completa. Véanse [permisos y evidencia pendiente](INTEGRACIONES.md#fichas-y-libretas-de-contactos).

La primera prueba de navegador no encontró «Añadir cliente». Tras incorporar el formulario pasaron los tres recorridos con opciones visibles. La revisión detectó dos fallos que se reprodujeron en PostgreSQL con `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes.test.ts`. Inicialmente hubo dos fallos y cuatro aciertos. El cifrado dependía de las mayúsculas del identificador recibido y una selección rechazada por conflicto se podía reutilizar. Ahora se usa el UUID devuelto por la base y los conflictos de negocio se comunican tras confirmar el consumo de la selección. Los seis casos pasaron después. La lista muestra también el instante de cada procedencia. Se separó el tratamiento de errores del envío para respetar el tope de complejidad.

La migración se aplicó en la base propia. Dos ejecuciones sucesivas de `pnpm -C web db:migrar` dieron «Migraciones aplicadas · 018_clientes.sql» y «Sin migraciones pendientes». Las pruebas usan esquemas temporales. No se accedió a ninguna libreta de direcciones ni se crearon grabaciones artificiales.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e clientes.spec.ts asignaciones.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1
$ playwright test clientes.spec.ts asignaciones.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1

Running 8 tests using 1 worker

  ✓  1 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (833ms)
  ✓  2 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.4s)
  ✓  3 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (3.2s)
  ✓  4 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (3.2s)
  ✓  5 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (825ms)
  ✓  6 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (2.0s)
  ✓  7 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (2.3s)
  ✓  8 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.9s)

  8 passed (18.8s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  31 passed (31)
      Tests  179 passed (179)
   Start at  17:53:34
   Duration  17.36s (tests 66%, import 21%, environment 8%, transform 3%, setup 2%, worker 1%)

    Isolate  31 workers spawned · ~124ms startup each (spawn + environment, per file)
             at least ~3.71s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 59ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 360ms
  Running TypeScript ...
  Finished TypeScript in 2.5s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 152ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 128 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.7s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (603ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (455ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (2.0s)
  ✓    5 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (978ms)
  ✓    6 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (682ms)
  ✓    7 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (2.0s)
  ✓    8 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (2.0s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (2.0s)
  ✓   10 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.9s)
  ✓   11 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (3.6s)
  ✓   12 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (640ms)
  ✓   13 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (735ms)
  ✓   14 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.8s)
  ✓   15 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (401ms)
  ✓   16 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (656ms)
  ✓   17 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (6ms)
  ✓   18 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (4.0s)
  ✓   19 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (698ms)
  ✓   20 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.4s)
  ✓   21 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (226ms)
  ✓   22 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.3s)
  ✓   23 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.7s)
  ✓   24 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (498ms)
  ✓   25 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (1.0s)
  ✓   26 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (896ms)
  ✓   27 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (792ms)
  ✓   28 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (1.3s)
  ✓   29 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (1.2s)
  ✓   30 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (1.2s)
  ✓   31 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (421ms)
  ✓   32 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (520ms)
  ✓   33 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (491ms)
  ✓   34 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (430ms)
  ✓   35 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (357ms)
  ✓   36 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (593ms)
  ✓   37 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (584ms)
  ✓   38 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (508ms)
  ✓   39 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (2.7s)
  ✓   40 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (862ms)
  ✓   41 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (868ms)
  ✓   42 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (724ms)
  ✓   43 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (1.1s)
  ✓   44 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (340ms)
  ✓   45 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (554ms)
  ✓   46 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (2.2s)
  ✓   47 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (2.3s)
  ✓   48 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (2.2s)
  ✓   49 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (2.5s)
  ✓   50 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (2.5s)
  ✓   51 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.8s)
  ✓   52 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (791ms)
  ✓   53 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (3.0s)
  ✓   54 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (1.0s)
  ✓   55 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (837ms)
  ✓   56 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (784ms)
  ✓   57 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.6s)
  ✓   58 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (400ms)
  ✓   59 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (4.5s)
  ✓   60 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (586ms)
  ✓   61 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (760ms)
  ✓   62 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (267ms)
  ✓   63 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (1.1s)
  ✓   64 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (513ms)
  ✓   65 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (776ms)
  ✓   66 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (443ms)
  ✓   67 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (509ms)
  ✓   68 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (558ms)
  ✓   69 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.9s)
  ✓   70 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (2.0s)
  ✓   71 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (685ms)
  ✓   72 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.6s)
  ✓   73 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.5s)
  ✓   74 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (3.0s)
  ✓   75 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (722ms)
  ✓   76 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (735ms)
  ✓   77 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (322ms)
  ✓   78 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.7s)
  ✓   79 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (758ms)
  ✓   80 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (906ms)
  ✓   81 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (843ms)
  ✓   82 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.7s)
  ✓   83 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (1.5s)
  ✓   84 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (1.2s)
  ✓   85 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (1.4s)
  ✓   86 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (1.2s)
  ✓   87 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (1.5s)
  ✓   88 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (595ms)
  ✓   89 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (1.3s)
  ✓   90 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (876ms)
  ✓   91 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (629ms)
  ✓   92 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (2.1s)
  ✓   93 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (2.1s)
  ✓   94 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (2.1s)
  ✓   95 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (752ms)
  ✓   96 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (1.3s)
  ✓   97 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (561ms)
  ✓   98 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.8s)
  ✓   99 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (2.2s)
  ✓  100 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.4s)
  ✓  101 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (907ms)
  ✓  102 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (281ms)
  ✓  103 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (2.4s)
  ✓  104 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (2.5s)
  ✓  105 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (2.2s)
  ✓  106 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (996ms)
  ✓  107 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (512ms)
  ✓  108 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (1.4s)
  ✓  109 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (1.4s)
  ✓  110 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (973ms)
  ✓  111 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (1.1s)
  ✓  112 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (490ms)
  ✓  113 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (539ms)
  ✓  114 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (1.2s)
  ✓  115 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (3.2s)
  ✓  116 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (3.1s)
  ✓  117 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.9s)
  ✓  118 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (1.0s)
  ✓  119 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (2.2s)
  ✓  120 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (947ms)
  ✓  121 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.9s)
  ✓  122 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.5s)
  ✓  123 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.4s)
  ✓  124 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.5s)
  ✓  125 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.3s)
  ✓  126 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (1.2s)
  ✓  127 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (269ms)
  ✓  128 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.5s)

  128 passed (2.8m)
[rc=0]
```

## Integraciones · Listas de tareas

Se preparan la creación y la actualización de una tarea en Google Tasks o Microsoft To Do. El expediente conserva su descripción interna. El título de destino se revisa aparte. El día y el estado proceden de una versión concreta del expediente. Una edición, una resolución o una reapertura cambia esa versión y obliga a revisar de nuevo. La referencia de entrega se mantiene por tarea, cuenta, identidad y destino. La confirmación presenta el título final sin recortarlo. Se excluyen plazos, notas y listas elegidas por el navegador.

En la primera ejecución de `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/listas.test.ts` fallaron los tres casos por ausencia del servicio y del contrato. Con `PRUEBA_CONEXIONES=1`, el recorrido de listas tampoco encontró la acción. Tras el cambio pasaron los siete casos de listas y calendarios y ambos recorridos. Se reprodujo después la aceptación de una marca Unicode que invertía cifras durante la revisión. El título breve ahora descarta los controles bidireccionales. Se separó la confirmación para mantener el límite de complejidad por función.

Las integraciones requieren la puerta de salida. Ninguna solicitud llegó a una lista real. Quedan pendientes la comprobación de privacidad en destino, las credenciales de los servicios, las grabaciones y las pruebas con las cuentas autorizadas. Detalle y referencias en [Integraciones](INTEGRACIONES.md#google-tasks-y-microsoft-to-do).

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e listas.spec.ts calendario.spec.ts agenda.spec.ts escrito-nube.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1
$ playwright test listas.spec.ts calendario.spec.ts agenda.spec.ts escrito-nube.spec.ts integraciones.spec.ts --timeout=35000 --max-failures=1

Running 8 tests using 1 worker

  ✓  1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.6s)
  ✓  2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (523ms)
  ✓  3 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.7s)
  ✓  4 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (1.9s)
  ✓  5 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.1s)
  ✓  6 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓  7 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓  8 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (1.9s)

  8 passed (14.1s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  32 passed (32)
      Tests  182 passed (182)
   Start at  18:01:59
   Duration  7.36s (tests 59%, import 25%, environment 10%, transform 3%, setup 2%, worker 1%)

    Isolate  32 workers spawned · ~64ms startup each (spawn + environment, per file)
             at least ~1.98s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 14ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 202ms
  Running TypeScript ...
  Finished TypeScript in 1818ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 71ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 129 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (495ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (386ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (667ms)
  ✓    6 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (410ms)
  ✓    7 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    8 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   10 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   11 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.1s)
  ✓   12 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (385ms)
  ✓   13 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (424ms)
  ✓   14 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.1s)
  ✓   15 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (309ms)
  ✓   16 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (458ms)
  ✓   17 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (5ms)
  ✓   18 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   19 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (597ms)
  ✓   20 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   21 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (134ms)
  ✓   22 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (832ms)
  ✓   23 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   24 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (376ms)
  ✓   25 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (697ms)
  ✓   26 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (582ms)
  ✓   27 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (523ms)
  ✓   28 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (863ms)
  ✓   29 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (776ms)
  ✓   30 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (719ms)
  ✓   31 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (293ms)
  ✓   32 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (322ms)
  ✓   33 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (294ms)
  ✓   34 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (291ms)
  ✓   35 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (239ms)
  ✓   36 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (382ms)
  ✓   37 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (356ms)
  ✓   38 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (273ms)
  ✓   39 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   40 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (436ms)
  ✓   41 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (442ms)
  ✓   42 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (382ms)
  ✓   43 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (740ms)
  ✓   44 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (217ms)
  ✓   45 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (351ms)
  ✓   46 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   47 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   48 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   49 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.7s)
  ✓   50 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   51 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.0s)
  ✓   52 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (427ms)
  ✓   53 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   54 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (699ms)
  ✓   55 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (531ms)
  ✓   56 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (524ms)
  ✓   57 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   58 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (253ms)
  ✓   59 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.5s)
  ✓   60 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (361ms)
  ✓   61 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (495ms)
  ✓   62 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (162ms)
  ✓   63 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (762ms)
  ✓   64 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (340ms)
  ✓   65 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (489ms)
  ✓   66 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (283ms)
  ✓   67 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (310ms)
  ✓   68 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (337ms)
  ✓   69 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.2s)
  ✓   70 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.6s)
  ✓   71 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (382ms)
  ✓   72 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   73 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   74 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   75 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (378ms)
  ✓   76 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (456ms)
  ✓   77 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (183ms)
  ✓   78 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   79 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (389ms)
  ✓   80 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (454ms)
  ✓   81 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (513ms)
  ✓   82 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (473ms)
  ✓   83 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (915ms)
  ✓   84 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (835ms)
  ✓   85 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (716ms)
  ✓   86 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (836ms)
  ✓   87 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (710ms)
  ✓   88 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (838ms)
  ✓   89 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (357ms)
  ✓   90 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (726ms)
  ✓   91 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (461ms)
  ✓   92 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (336ms)
  ✓   93 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓   94 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.2s)
  ✓   95 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓   96 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (491ms)
  ✓   97 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (791ms)
  ✓   98 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (356ms)
  ✓   99 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  100 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  101 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  102 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (528ms)
  ✓  103 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (155ms)
  ✓  104 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.6s)
  ✓  105 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.5s)
  ✓  106 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  107 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (558ms)
  ✓  108 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (305ms)
  ✓  109 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (867ms)
  ✓  110 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (876ms)
  ✓  111 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (570ms)
  ✓  112 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (719ms)
  ✓  113 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (343ms)
  ✓  114 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (333ms)
  ✓  115 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (705ms)
  ✓  116 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  117 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  118 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  119 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (682ms)
  ✓  120 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.7s)
  ✓  121 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (635ms)
  ✓  122 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  123 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.0s)
  ✓  124 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.1s)
  ✓  125 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.0s)
  ✓  126 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.0s)
  ✓  127 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (819ms)
  ✓  128 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (181ms)
  ✓  129 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  129 passed (2.0m)
[rc=0]
```

## Integraciones · Citas locales y hora de Madrid

Las citas exigen un intervalo en el mismo día. El horario forma parte de la versión y de la secuencia del archivo iCalendar. Cada extremo debe identificar un instante único en Madrid. El fichero expresa ambos en UTC, marca la franja ocupada y no incorpora invitados ni el contenido interno. Los plazos y las tareas conservan su tratamiento de día completo. La agenda ordena por estado, día y hora.

- Las cuatro pruebas iniciales de `pruebas/citas.test.ts` fallaron y Playwright no encontró «Añadir cita». Se comprobaron la medianoche, los dos cambios de hora, las correcciones y la descarga en navegador. Se añadieron dos restricciones en la base y se amplió el control de versión a las horas. Dos ejecuciones de `pnpm -C web db:migrar` mostraron «Migraciones aplicadas · 019_citas.sql» y «Sin migraciones pendientes».
- Se compararon las versiones disponibles de las implementaciones de Temporal en npm. `npm view temporal-polyfill version` devolvió 1.0.9 (MIT). Las dependencias `temporal-spec` 1.0.1 (Apache-2.0) y `temporal-utils` 1.0.5 (MIT) también se comprobaron con `npm view`. La instalación de pnpm se ensayó en una copia de los manifiestos dentro de la caché de web, con almacén local, sin scripts y con `install --frozen-lockfile --ignore-scripts --offline`. Se incorporaron los tres paquetes, el manifiesto y el lock de web sin cambiar el almacén global.
- Las pruebas de revisión detectaron orden incorrecto dentro de un día y pérdida del aviso por cambio de miembros al editar y al reabrir el formulario. La prueba de orden dio cuatro aciertos y un fallo antes de corregirlo y cinco aciertos después. En Chrome se reprodujo primero el aviso desaparecido y después el botón indebidamente habilitado al reabrir. Se conserva el acceso de apertura del borrador y se exige revisar el nuevo alcance cuando otras personas pueden leerlo. Esta protección se aplica también en las altas de tareas, plazos y notas. La lista de miembros se reserva al titular.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e citas.spec.ts agenda.spec.ts listas.spec.ts calendario.spec.ts asignaciones.spec.ts expedientes.spec.ts --timeout=35000 --max-failures=1
$ playwright test citas.spec.ts agenda.spec.ts listas.spec.ts calendario.spec.ts asignaciones.spec.ts expedientes.spec.ts --timeout=35000 --max-failures=1

Running 18 tests using 1 worker

  ✓   1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (3.0s)
  ✓   2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (664ms)
  ✓   3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (433ms)
  ✓   4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.8s)
  ✓   5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (1.0s)
  ✓   6 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (2.0s)
  ✓   7 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.3s)
  ✓   8 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (309ms)
  ✓   9 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓  10 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓  11 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (442ms)
  ✓  12 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.7s)
  ✓  13 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (811ms)
  ✓  14 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (649ms)
  ✓  15 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (672ms)
  ✓  16 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓  17 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (277ms)
  ✓  18 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (2.3s)

  18 passed (26.1s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  33 passed (33)
      Tests  187 passed (187)
   Start at  18:11:50
   Duration  10.55s (tests 62%, import 22%, environment 8%, transform 4%, setup 2%, worker 1%)

    Isolate  33 workers spawned · ~78ms startup each (spawn + environment, per file)
             at least ~2.49s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 16ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 235ms
  Running TypeScript ...
  Finished TypeScript in 1509ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 104ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 132 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (3.0s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (669ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (474ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.9s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (1.1s)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (794ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (543ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.7s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.6s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.2s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (336ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.5s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (444ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (568ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.5s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (390ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (600ms)
  ✓   20 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   21 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   22 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (613ms)
  ✓   23 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   24 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (154ms)
  ✓   25 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (937ms)
  ✓   26 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.5s)
  ✓   27 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (418ms)
  ✓   28 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (809ms)
  ✓   29 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (683ms)
  ✓   30 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (610ms)
  ✓   31 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (993ms)
  ✓   32 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (930ms)
  ✓   33 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (845ms)
  ✓   34 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (313ms)
  ✓   35 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (372ms)
  ✓   36 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (336ms)
  ✓   37 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (315ms)
  ✓   38 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (279ms)
  ✓   39 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (466ms)
  ✓   40 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (384ms)
  ✓   41 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (343ms)
  ✓   42 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.9s)
  ✓   43 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (542ms)
  ✓   44 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (554ms)
  ✓   45 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (395ms)
  ✓   46 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (750ms)
  ✓   47 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (239ms)
  ✓   48 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (397ms)
  ✓   49 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓   50 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   51 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.7s)
  ✓   52 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓   53 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   54 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓   55 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (425ms)
  ✓   56 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   57 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (841ms)
  ✓   58 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (644ms)
  ✓   59 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (619ms)
  ✓   60 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓   61 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (293ms)
  ✓   62 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.7s)
  ✓   63 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (428ms)
  ✓   64 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (559ms)
  ✓   65 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (186ms)
  ✓   66 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (849ms)
  ✓   67 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (397ms)
  ✓   68 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (558ms)
  ✓   69 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (326ms)
  ✓   70 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (379ms)
  ✓   71 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (399ms)
  ✓   72 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.5s)
  ✓   73 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.5s)
  ✓   74 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (448ms)
  ✓   75 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓   76 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   77 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   78 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (404ms)
  ✓   79 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (505ms)
  ✓   80 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (214ms)
  ✓   81 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓   82 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (476ms)
  ✓   83 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (535ms)
  ✓   84 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (649ms)
  ✓   85 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (537ms)
  ✓   86 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.1s)
  ✓   87 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (958ms)
  ✓   88 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (869ms)
  ✓   89 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (945ms)
  ✓   90 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (844ms)
  ✓   91 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (940ms)
  ✓   92 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (392ms)
  ✓   93 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (854ms)
  ✓   94 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (518ms)
  ✓   95 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (418ms)
  ✓   96 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.5s)
  ✓   97 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓   98 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.4s)
  ✓   99 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (545ms)
  ✓  100 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (885ms)
  ✓  101 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (390ms)
  ✓  102 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  103 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  104 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.3s)
  ✓  105 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (578ms)
  ✓  106 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (180ms)
  ✓  107 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.6s)
  ✓  108 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.6s)
  ✓  109 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.5s)
  ✓  110 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (629ms)
  ✓  111 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (339ms)
  ✓  112 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (855ms)
  ✓  113 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (977ms)
  ✓  114 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (626ms)
  ✓  115 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (787ms)
  ✓  116 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (356ms)
  ✓  117 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (353ms)
  ✓  118 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (768ms)
  ✓  119 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.4s)
  ✓  120 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.3s)
  ✓  121 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.2s)
  ✓  122 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (741ms)
  ✓  123 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.8s)
  ✓  124 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (674ms)
  ✓  125 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.6s)
  ✓  126 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.1s)
  ✓  127 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.2s)
  ✓  128 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.0s)
  ✓  129 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (972ms)
  ✓  130 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (924ms)
  ✓  131 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (192ms)
  ✓  132 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.1s)

  132 passed (2.2m)
[rc=0]
```

## Integraciones · Reuniones en Meet y Teams

Se completa la preparación local de reuniones. En una cita pendiente, «Reunión en línea» ofrece los destinos que estén configurados. Se propone un título neutro y se recupera el horario de la versión guardada. La creación y las actualizaciones necesitan la autorización de salida del motor. El permiso de cada servicio se comprueba por separado. Sin motor se pueden revisar las opciones en pruebas y se rechazan la autorización externa, la salida de datos y la consulta de enlaces.

La web no acepta enlaces, horarios ni invitados desde la orden de salida. El recibo exige un enlace HTTPS del servicio acordado. La web lo cifra por expediente y vincula su lectura al usuario, a la versión y a la entrega. Solo se consulta al pulsar «Abrir reunión». No se incluye en el expediente compartido, en los folios ni en el .ics. El cambio de cita o la desconexión retira el enlace local sin cancelar un evento externo. La [ficha de Meet y Teams](INTEGRACIONES.md#google-meet-y-microsoft-teams) documenta el formato admitido, los alcances y lo que deberá comprobar la puerta.

- Al inicio fallaron la carga de `lib/salidas/vinculo` y la búsqueda del botón «Reunión en línea» en Chrome. La primera revisión detectó que un recibo tardío podía restaurar el enlace después de renovar la autorización. Se reprodujo en PostgreSQL con una prueba fallida de seis. Se guarda la versión del permiso al iniciar el intento y se bloquea durante la conciliación. Al recibir la confirmación tarde se conserva el recibo para evitar duplicados, sin volver a habilitar el enlace obsoleto.
- Ocho pruebas de reuniones cubren, entre otros casos, el bloqueo entre dos transacciones y la separación entre la cita compartida y el enlace del titular. Se comprobaron en Chrome los avisos, la visibilidad por tipo y estado de la cita y la ausencia de acciones de envío y de enlaces ficticios. Se revisaron las capturas a 1440, 1024 y 390 píxeles para ambos destinos, con axe en cada tamaño.
- No se pidieron permisos nuevos en las consolas. Falta el proveedor de salida del motor, así como las grabaciones depuradas y los recorridos con ambas cuentas. Las pruebas de contrato y de persistencia emplean entradas locales, sin atribuirles la condición de respuestas de Google ni de Microsoft.

```text
$ pnpm -C web db:migrar
Migraciones aplicadas · 020_reuniones.sql
[rc=0]
$ pnpm -C web db:migrar
Sin migraciones pendientes
[rc=0]
```

La ejecución adicional de los 133 recorridos activó en conjunto las opciones de los catorce servicios en el entorno de pruebas. Los inicios de sesión externos y la red de proveedores permanecieron bloqueados en ese entorno. La misma batería había pasado con la configuración ordinaria de pruebas. Los dos totales corresponden a los mismos escenarios con distinta configuración.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 133 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.6s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (601ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (442ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.9s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (1.1s)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.4s)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.9s)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.6s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.1s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (357ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.4s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (2.2s)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (495ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.3s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (358ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (545ms)
  ✓   20 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (5ms)
  ✓   21 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   22 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (603ms)
  ✓   23 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   24 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (138ms)
  ✓   25 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (887ms)
  ✓   26 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   27 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (398ms)
  ✓   28 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (758ms)
  ✓   29 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (683ms)
  ✓   30 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (583ms)
  ✓   31 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (955ms)
  ✓   32 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (873ms)
  ✓   33 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (775ms)
  ✓   34 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (303ms)
  ✓   35 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (324ms)
  ✓   36 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (321ms)
  ✓   37 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (289ms)
  ✓   38 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (270ms)
  ✓   39 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (417ms)
  ✓   40 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (401ms)
  ✓   41 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (343ms)
  ✓   42 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.8s)
  ✓   43 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (512ms)
  ✓   44 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (518ms)
  ✓   45 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (2.1s)
  ✓   46 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (771ms)
  ✓   47 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (235ms)
  ✓   48 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (381ms)
  ✓   49 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓   50 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   51 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.7s)
  ✓   52 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   53 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.7s)
  ✓   54 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   55 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (443ms)
  ✓   56 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.7s)
  ✓   57 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (774ms)
  ✓   58 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (573ms)
  ✓   59 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (651ms)
  ✓   60 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   61 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (293ms)
  ✓   62 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.7s)
  ✓   63 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (418ms)
  ✓   64 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (539ms)
  ✓   65 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (185ms)
  ✓   66 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (793ms)
  ✓   67 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (393ms)
  ✓   68 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (542ms)
  ✓   69 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (306ms)
  ✓   70 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (352ms)
  ✓   71 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.4s)
  ✓   72 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.6s)
  ✓   73 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.5s)
  ✓   74 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (460ms)
  ✓   75 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓   76 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   77 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   78 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (402ms)
  ✓   79 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (469ms)
  ✓   80 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (189ms)
  ✓   81 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   82 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (2.0s)
  ✓   83 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (470ms)
  ✓   84 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (566ms)
  ✓   85 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (471ms)
  ✓   86 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (882ms)
  ✓   87 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (877ms)
  ✓   88 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (751ms)
  ✓   89 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (889ms)
  ✓   90 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (786ms)
  ✓   91 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (888ms)
  ✓   92 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (368ms)
  ✓   93 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (792ms)
  ✓   94 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (500ms)
  ✓   95 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (372ms)
  ✓   96 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.4s)
  ✓   97 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓   98 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.4s)
  ✓   99 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (533ms)
  ✓  100 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (888ms)
  ✓  101 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (407ms)
  ✓  102 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  103 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  104 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  105 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (586ms)
  ✓  106 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (165ms)
  ✓  107 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.6s)
  ✓  108 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.6s)
  ✓  109 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.5s)
  ✓  110 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (626ms)
  ✓  111 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (360ms)
  ✓  112 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (868ms)
  ✓  113 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (982ms)
  ✓  114 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (652ms)
  ✓  115 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (806ms)
  ✓  116 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (368ms)
  ✓  117 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (356ms)
  ✓  118 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (809ms)
  ✓  119 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.4s)
  ✓  120 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.4s)
  ✓  121 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.2s)
  ✓  122 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (744ms)
  ✓  123 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.8s)
  ✓  124 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (698ms)
  ✓  125 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.7s)
  ✓  126 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.4s)
  ✓  127 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.1s)
  ✓  128 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.1s)
  ✓  129 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (1.1s)
  ✓  130 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (1.0s)
  ✓  131 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (861ms)
  ✓  132 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (198ms)
  ✓  133 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.2s)

  133 passed (2.4m)
[rc=0]
```

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e reuniones.spec.ts citas.spec.ts agenda.spec.ts listas.spec.ts calendario.spec.ts escrito-nube.spec.ts buzon.spec.ts correos.spec.ts clientes.spec.ts integraciones.spec.ts asignaciones.spec.ts --timeout=35000 --max-failures=1
$ playwright test reuniones.spec.ts citas.spec.ts agenda.spec.ts listas.spec.ts calendario.spec.ts escrito-nube.spec.ts buzon.spec.ts correos.spec.ts clientes.spec.ts integraciones.spec.ts asignaciones.spec.ts --timeout=35000 --max-failures=1

Running 21 tests using 1 worker

  ✓   1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (3.0s)
  ✓   2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (622ms)
  ✓   3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (444ms)
  ✓   4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.9s)
  ✓   5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (1.1s)
  ✓   6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.6s)
  ✓   7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (2.0s)
  ✓   8 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.1s)
  ✓   9 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (330ms)
  ✓  10 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.4s)
  ✓  11 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (2.3s)
  ✓  12 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (482ms)
  ✓  13 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.4s)
  ✓  14 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (363ms)
  ✓  15 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (549ms)
  ✓  16 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (2.1s)
  ✓  17 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.3s)
  ✓  18 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.5s)
  ✓  19 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.6s)
  ✓  20 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (2.2s)
  ✓  21 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.4s)

  21 passed (36.4s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  34 passed (34)
      Tests  195 passed (195)
   Start at  18:23:52
   Duration  10.28s (tests 63%, import 23%, environment 8%, transform 3%, setup 2%, worker 1%)

    Isolate  34 workers spawned · ~72ms startup each (spawn + environment, per file)
             at least ~2.39s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 16ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 315ms
  Running TypeScript ...
  Finished TypeScript in 1972ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 93ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/expedientes/[id]/reunion
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 133 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.7s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (611ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (455ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.9s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (1.1s)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (772ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (524ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.6s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.6s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.6s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.2s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (369ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.4s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (431ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (519ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.4s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (383ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (579ms)
  ✓   20 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (5ms)
  ✓   21 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   22 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (615ms)
  ✓   23 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   24 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (154ms)
  ✓   25 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (916ms)
  ✓   26 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.5s)
  ✓   27 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (398ms)
  ✓   28 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (781ms)
  ✓   29 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (700ms)
  ✓   30 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (591ms)
  ✓   31 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (944ms)
  ✓   32 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (877ms)
  ✓   33 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (827ms)
  ✓   34 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (308ms)
  ✓   35 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (340ms)
  ✓   36 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (324ms)
  ✓   37 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (320ms)
  ✓   38 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (272ms)
  ✓   39 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (469ms)
  ✓   40 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (404ms)
  ✓   41 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (337ms)
  ✓   42 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.8s)
  ✓   43 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (551ms)
  ✓   44 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (573ms)
  ✓   45 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (463ms)
  ✓   46 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (788ms)
  ✓   47 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (247ms)
  ✓   48 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (389ms)
  ✓   49 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓   50 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   51 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.7s)
  ✓   52 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓   53 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.7s)
  ✓   54 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.3s)
  ✓   55 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (501ms)
  ✓   56 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.7s)
  ✓   57 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (822ms)
  ✓   58 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (590ms)
  ✓   59 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (608ms)
  ✓   60 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓   61 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (311ms)
  ✓   62 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.7s)
  ✓   63 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (427ms)
  ✓   64 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (541ms)
  ✓   65 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (189ms)
  ✓   66 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (887ms)
  ✓   67 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (407ms)
  ✓   68 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (576ms)
  ✓   69 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (328ms)
  ✓   70 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (359ms)
  ✓   71 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (378ms)
  ✓   72 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓   73 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.5s)
  ✓   74 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (458ms)
  ✓   75 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓   76 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   77 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   78 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (419ms)
  ✓   79 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (525ms)
  ✓   80 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (219ms)
  ✓   81 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓   82 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (511ms)
  ✓   83 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (512ms)
  ✓   84 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (599ms)
  ✓   85 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (508ms)
  ✓   86 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.1s)
  ✓   87 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (961ms)
  ✓   88 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (806ms)
  ✓   89 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (890ms)
  ✓   90 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (812ms)
  ✓   91 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (920ms)
  ✓   92 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (374ms)
  ✓   93 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (794ms)
  ✓   94 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (519ms)
  ✓   95 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (383ms)
  ✓   96 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.4s)
  ✓   97 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓   98 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.5s)
  ✓   99 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (539ms)
  ✓  100 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (871ms)
  ✓  101 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (361ms)
  ✓  102 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  103 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  104 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  105 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (575ms)
  ✓  106 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (172ms)
  ✓  107 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.6s)
  ✓  108 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.6s)
  ✓  109 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.4s)
  ✓  110 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (598ms)
  ✓  111 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (349ms)
  ✓  112 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (843ms)
  ✓  113 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (933ms)
  ✓  114 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (606ms)
  ✓  115 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (808ms)
  ✓  116 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (351ms)
  ✓  117 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (321ms)
  ✓  118 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (748ms)
  ✓  119 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.4s)
  ✓  120 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.4s)
  ✓  121 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.2s)
  ✓  122 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (688ms)
  ✓  123 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.7s)
  ✓  124 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (649ms)
  ✓  125 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.6s)
  ✓  126 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (537ms)
  ✓  127 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.2s)
  ✓  128 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.1s)
  ✓  129 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (974ms)
  ✓  130 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (876ms)
  ✓  131 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (863ms)
  ✓  132 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (186ms)
  ✓  133 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  133 passed (2.2m)
[rc=0]
```

## Integraciones · Panel de permisos y retirada en Microsoft

Al retirar la autorización de un servicio apagado de Microsoft, la actualización podía quitar la fila con las instrucciones para retirar el consentimiento en el proveedor. En el recorrido inicial de Outlook, Playwright obtuvo `element(s) not found` al buscar ese aviso. La confirmación ahora se muestra en el panel, fuera de la fila. Incluye enlaces a ambos portales de Microsoft para que el usuario elija su cuenta personal o de trabajo, sin abrirlos automáticamente. Se conserva el foco del aviso al actualizar la lista. El usuario puede volver a consultar los enlaces en «Permisos».

La lista indica cuántos permisos locales hay, distingue las retiradas por revisar y permite filtrar los servicios por proveedor cuando hay más de dos. Las funciones apagadas conservan su tratamiento anterior. Con los servicios sin configurar se explican la carga de archivos, el correo local, la agenda y el alta manual de clientes. Se revisó la interfaz de Conexiones y sus confirmaciones en las tres anchuras.

- Otra prueba falló al buscar el recuento en la primera pantalla. En la primera implementación se comprobó el teclado y se detectó que el radio de «Todos» no recibía el clic directo. Se le dio el ancho y la altura de su etiqueta. Se comprobó que la selección actualiza los catorce nombres de servicio y respeta los estados activos e inactivos.
- La revisión señaló que un cambio de filtro o una segunda operación podían desmontar la fila durante una retirada. Una transacción real en el esquema de prueba retuvo la cuenta mientras Chrome comprobaba los dos controles. Los dos estaban habilitados. Ahora los permisos y el selector comparten el bloqueo hasta el final de la actualización. Se revisó el parche por separado.
- Con los servicios apagados, axe devolvió `scrollable-region-focusable` en la vista estrecha. Se dio nombre y acceso de teclado a la región. El recorrido comprueba que la tecla Fin lleva al último aviso con 390 por 575 píxeles. No se omitieron comprobaciones de accesibilidad.

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e integraciones.spec.ts cuenta.spec.ts reuniones.spec.ts --timeout=35000 --max-failures=1
$ playwright test integraciones.spec.ts cuenta.spec.ts reuniones.spec.ts --timeout=35000 --max-failures=1

Running 13 tests using 1 worker

  ✓   1 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (44ms)
  ✓   2 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.5s)
  ✓   3 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (617ms)
  ✓   4 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   5 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (160ms)
  ✓   6 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (921ms)
  ✓   7 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.5s)
  ✓   8 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.3s)
  ✓   9 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.5s)
  ✓  10 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.6s)
  ✓  11 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.4s)
  ✓  12 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (1.2s)
  ✓  13 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.4s)

  13 passed (18.5s)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  34 passed (34)
      Tests  195 passed (195)
   Start at  18:38:38
   Duration  10.08s (tests 66%, import 23%, environment 7%, setup 2%, transform 2%, worker 1%)

    Isolate  34 workers spawned · ~71ms startup each (spawn + environment, per file)
             at least ~2.36s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 16ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 152ms
  Running TypeScript ...
  Finished TypeScript in 1576ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 90ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/expedientes/[id]/reunion
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 135 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.7s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (592ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (458ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.9s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (1.1s)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (762ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (490ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.6s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.1s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (332ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.4s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (447ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (535ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.3s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (382ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (563ms)
  ✓   20 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   21 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   22 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (612ms)
  ✓   23 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   24 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (156ms)
  ✓   25 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (897ms)
  ✓   26 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.5s)
  ✓   27 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (413ms)
  ✓   28 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (785ms)
  ✓   29 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (695ms)
  ✓   30 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (607ms)
  ✓   31 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (949ms)
  ✓   32 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (858ms)
  ✓   33 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (803ms)
  ✓   34 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (303ms)
  ✓   35 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (355ms)
  ✓   36 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (349ms)
  ✓   37 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (314ms)
  ✓   38 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (275ms)
  ✓   39 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (440ms)
  ✓   40 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (395ms)
  ✓   41 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (338ms)
  ✓   42 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.8s)
  ✓   43 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (525ms)
  ✓   44 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (569ms)
  ✓   45 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (442ms)
  ✓   46 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (774ms)
  ✓   47 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (247ms)
  ✓   48 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (408ms)
  ✓   49 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.8s)
  ✓   50 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   51 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.7s)
  ✓   52 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.9s)
  ✓   53 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.7s)
  ✓   54 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.2s)
  ✓   55 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (478ms)
  ✓   56 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   57 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (761ms)
  ✓   58 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (593ms)
  ✓   59 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (579ms)
  ✓   60 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   61 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (295ms)
  ✓   62 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.7s)
  ✓   63 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (414ms)
  ✓   64 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (538ms)
  ✓   65 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (189ms)
  ✓   66 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (840ms)
  ✓   67 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (378ms)
  ✓   68 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (535ms)
  ✓   69 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (297ms)
  ✓   70 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (358ms)
  ✓   71 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (383ms)
  ✓   72 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓   73 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.5s)
  ✓   74 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.3s)
  ✓   75 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (731ms)
  ✓   76 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (460ms)
  ✓   77 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.4s)
  ✓   78 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   79 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   80 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (408ms)
  ✓   81 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (508ms)
  ✓   82 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (200ms)
  ✓   83 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓   84 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (468ms)
  ✓   85 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (511ms)
  ✓   86 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (597ms)
  ✓   87 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (508ms)
  ✓   88 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.1s)
  ✓   89 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (984ms)
  ✓   90 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (833ms)
  ✓   91 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (949ms)
  ✓   92 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (813ms)
  ✓   93 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (958ms)
  ✓   94 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (374ms)
  ✓   95 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (804ms)
  ✓   96 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (535ms)
  ✓   97 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (385ms)
  ✓   98 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.4s)
  ✓   99 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.4s)
  ✓  100 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.3s)
  ✓  101 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (538ms)
  ✓  102 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (876ms)
  ✓  103 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (378ms)
  ✓  104 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.3s)
  ✓  105 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.8s)
  ✓  106 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  107 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (580ms)
  ✓  108 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (166ms)
  ✓  109 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.6s)
  ✓  110 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.6s)
  ✓  111 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.4s)
  ✓  112 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (593ms)
  ✓  113 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (345ms)
  ✓  114 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (824ms)
  ✓  115 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (931ms)
  ✓  116 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (605ms)
  ✓  117 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (787ms)
  ✓  118 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (348ms)
  ✓  119 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (323ms)
  ✓  120 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (768ms)
  ✓  121 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.4s)
  ✓  122 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.4s)
  ✓  123 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  124 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (674ms)
  ✓  125 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.7s)
  ✓  126 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (618ms)
  ✓  127 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  128 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (435ms)
  ✓  129 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (996ms)
  ✓  130 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (987ms)
  ✓  131 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (929ms)
  ✓  132 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (924ms)
  ✓  133 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (778ms)
  ✓  134 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (152ms)
  ✓  135 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (847ms)

  135 passed (2.2m)
[rc=0]
```

## Integraciones · Dirección de entrada y regreso

El catálogo servido en la IP anunciaba `http://localhost:3100/api/auth/signin/google` en la prueba de Chrome. El mismo recorrido desde localhost pasó. Next normalizaba la dirección de bucle de la URL que utilizaba Auth.js. El servidor selecciona ahora el origen de la petición entre los dos registrados para Google y el único registrado para Microsoft. Las pruebas sobre NextRequest verifican que el formulario y los parámetros del retorno se conservan. Se comprobó el catálogo de la aplicación compilada sin iniciar identificación externa.

Desde `127.0.0.1`, «Usar Microsoft en localhost» abre la mesa local en otra pestaña. La dirección solo contiene un fragmento fijo para mostrar el formulario una vez. No se transmite una consulta, un correo ni un permiso a otra pestaña. La decisión de continuar con el proveedor es explícita. El primer recorrido del enlace y el del cambio de tamaño reprodujeron la ausencia del diálogo. Se separó el formulario del menú lateral móvil y se probó la conservación del foco y del campo durante la rotación. Al cerrar se descartan los valores. La primera pasada de lint detectó complejidad 12 en la función de la ruta y una importación sobrante. Se separó la presentación de las respuestas y se retiró la importación.

Los dos recorridos siguientes se ejecutaron con la vista local de producción, en un contexto de Chrome independiente, sin compartir el perfil del propietario. El navegador solo admite GET a las dos direcciones locales, con la API limitada a `/api/auth/providers`. Comprueba los retornos publicados por Cotejo, los dos diálogos y el enlace local. No prueba los proveedores. Las capturas y axe incluyen ambos orígenes en escritorio, tableta y móvil.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test --config=playwright.acceso.config.ts

Running 2 tests using 1 worker

  ✓  1 recorridos/acceso.local.ts:29:3 › el acceso anuncia los retornos registrados desde http://127.0.0.1:3100 (1.4s)
  ✓  2 recorridos/acceso.local.ts:29:3 › el acceso anuncia los retornos registrados desde http://localhost:3100 (821ms)

  2 passed (2.7s)
[rc=0]
```

La revisión del cierre del diálogo detectó que un intento fallido sobrevivía al cerrar y que una espera pendiente podía acabar en una navegación tardía. Antes del cambio, dos recorridos mostraron un aviso residual y un botón bloqueado. Ahora solo se conserva el catálogo de acceso. Cada apertura tiene una solicitud cancelable y descarta su error al cerrarse. La navegación comprueba que la petición y su diálogo sigan vigentes. En los dos casos de error, Chrome corta la primera solicitud de identificación antes de que llegue a Cotejo. No se devuelven respuestas inventadas.

Se ejecutaron de nuevo los cuatro recorridos de acceso. A continuación figuran las dos ejecuciones de la misma batería de Chrome, con las opciones de integración visibles y en su configuración ordinaria. La aplicación de prueba solo usa la base de datos propia y la copia local de lectura. El chat se sirve desde las tres grabaciones del árbol.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test --config=playwright.acceso.config.ts

Running 4 tests using 1 worker

  ✓  1 recorridos/acceso.local.ts:29:3 › el acceso anuncia los retornos registrados desde http://127.0.0.1:3100 (1.4s)
  ✓  2 recorridos/acceso.local.ts:29:3 › el acceso anuncia los retornos registrados desde http://localhost:3100 (801ms)
  ✓  3 recorridos/acceso.local.ts:73:1 › un fallo de acceso queda en el diálogo en el que se produjo (268ms)
  ✓  4 recorridos/acceso.local.ts:89:1 › cerrar mientras se abre el acceso cancela la espera y permite volver a intentarlo (232ms)

  4 passed (3.1s)
[rc=0]
```

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e  --timeout=35000 --max-failures=1
$ playwright test --timeout=35000 --max-failures=1

Running 137 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (534ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (379ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (933ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.2s)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.8s)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (2.9s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (269ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.2s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (2.0s)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (424ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.2s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (306ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (447ms)
  ✓   20 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   21 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   22 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (598ms)
  ✓   23 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   24 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (132ms)
  ✓   25 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (844ms)
  ✓   26 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   27 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (368ms)
  ✓   28 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (233ms)
  ✓   29 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (356ms)
  ✓   30 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (698ms)
  ✓   31 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (614ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (524ms)
  ✓   33 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (845ms)
  ✓   34 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (780ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (703ms)
  ✓   36 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (261ms)
  ✓   37 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (308ms)
  ✓   38 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (303ms)
  ✓   39 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (267ms)
  ✓   40 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (244ms)
  ✓   41 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (387ms)
  ✓   42 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (359ms)
  ✓   43 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (286ms)
  ✓   44 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   45 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (432ms)
  ✓   46 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (438ms)
  ✓   47 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (1.9s)
  ✓   48 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (693ms)
  ✓   49 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (198ms)
  ✓   50 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (352ms)
  ✓   51 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   52 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   54 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   55 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   56 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   57 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (400ms)
  ✓   58 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   59 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (703ms)
  ✓   60 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (534ms)
  ✓   61 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (526ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   63 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (248ms)
  ✓   64 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   65 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (379ms)
  ✓   66 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (496ms)
  ✓   67 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (169ms)
  ✓   68 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (771ms)
  ✓   69 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (354ms)
  ✓   70 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (469ms)
  ✓   71 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (280ms)
  ✓   72 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (315ms)
  ✓   73 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.1s)
  ✓   74 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   75 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   76 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.3s)
  ✓   77 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (1.0s)
  ✓   78 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (394ms)
  ✓   79 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   80 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   81 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.4s)
  ✓   82 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (352ms)
  ✓   83 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (444ms)
  ✓   84 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (190ms)
  ✓   85 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   86 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (1.9s)
  ✓   87 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (447ms)
  ✓   88 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (522ms)
  ✓   89 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (460ms)
  ✓   90 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (954ms)
  ✓   91 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (839ms)
  ✓   92 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (717ms)
  ✓   93 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (845ms)
  ✓   94 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (695ms)
  ✓   95 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (841ms)
  ✓   96 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (342ms)
  ✓   97 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (737ms)
  ✓   98 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (481ms)
  ✓   99 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (337ms)
  ✓  100 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓  101 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.3s)
  ✓  102 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  103 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (478ms)
  ✓  104 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (799ms)
  ✓  105 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (349ms)
  ✓  106 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  107 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  108 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  109 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (497ms)
  ✓  110 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (136ms)
  ✓  111 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  112 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  113 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  114 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (534ms)
  ✓  115 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (293ms)
  ✓  116 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (764ms)
  ✓  117 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (858ms)
  ✓  118 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (564ms)
  ✓  119 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (686ms)
  ✓  120 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (342ms)
  ✓  121 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (307ms)
  ✓  122 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (679ms)
  ✓  123 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  124 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  125 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  126 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (647ms)
  ✓  127 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  128 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (606ms)
  ✓  129 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.6s)
  ✓  130 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.1s)
  ✓  131 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (986ms)
  ✓  132 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (998ms)
  ✓  133 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (952ms)
  ✓  134 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (919ms)
  ✓  135 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (789ms)
  ✓  136 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (162ms)
  ✓  137 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (962ms)

  137 passed (2.2m)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  35 passed (35)
      Tests  200 passed (200)
   Start at  18:54:26
   Duration  8.14s (tests 61%, import 25%, environment 9%, transform 2%, setup 2%, worker 1%)

    Isolate  35 workers spawned · ~62ms startup each (spawn + environment, per file)
             at least ~2.11s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 13ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 258ms
  Running TypeScript ...
  Finished TypeScript in 1438ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 70ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/expedientes/[id]/reunion
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 137 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (516ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (385ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (899ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (680ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (421ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (2.8s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (268ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.1s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (367ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (420ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.0s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (300ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (445ms)
  ✓   20 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   21 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   22 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (593ms)
  ✓   23 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (991ms)
  ✓   24 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (131ms)
  ✓   25 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (827ms)
  ✓   26 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   27 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (396ms)
  ✓   28 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (243ms)
  ✓   29 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (360ms)
  ✓   30 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (687ms)
  ✓   31 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (613ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (524ms)
  ✓   33 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (882ms)
  ✓   34 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (794ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (715ms)
  ✓   36 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (262ms)
  ✓   37 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (319ms)
  ✓   38 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (300ms)
  ✓   39 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (271ms)
  ✓   40 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (238ms)
  ✓   41 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (380ms)
  ✓   42 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (359ms)
  ✓   43 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (289ms)
  ✓   44 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   45 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (431ms)
  ✓   46 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (437ms)
  ✓   47 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (360ms)
  ✓   48 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (724ms)
  ✓   49 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (198ms)
  ✓   50 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (360ms)
  ✓   51 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   52 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   54 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   55 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   56 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   57 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (397ms)
  ✓   58 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   59 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (714ms)
  ✓   60 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (533ms)
  ✓   61 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (524ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   63 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (248ms)
  ✓   64 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.5s)
  ✓   65 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (371ms)
  ✓   66 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (496ms)
  ✓   67 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (145ms)
  ✓   68 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (761ms)
  ✓   69 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (345ms)
  ✓   70 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (495ms)
  ✓   71 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (289ms)
  ✓   72 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (315ms)
  ✓   73 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (322ms)
  ✓   74 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.2s)
  ✓   75 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)
  ✓   76 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.2s)
  ✓   77 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (655ms)
  ✓   78 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (376ms)
  ✓   79 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   80 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   81 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.4s)
  ✓   82 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (348ms)
  ✓   83 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (439ms)
  ✓   84 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (181ms)
  ✓   85 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   86 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (375ms)
  ✓   87 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (441ms)
  ✓   88 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (530ms)
  ✓   89 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (461ms)
  ✓   90 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (901ms)
  ✓   91 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (856ms)
  ✓   92 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (732ms)
  ✓   93 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (846ms)
  ✓   94 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (725ms)
  ✓   95 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (838ms)
  ✓   96 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (351ms)
  ✓   97 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (713ms)
  ✓   98 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (459ms)
  ✓   99 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (346ms)
  ✓  100 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓  101 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.2s)
  ✓  102 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  103 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (508ms)
  ✓  104 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (784ms)
  ✓  105 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (366ms)
  ✓  106 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  107 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  108 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  109 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (514ms)
  ✓  110 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (153ms)
  ✓  111 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  112 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  113 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  114 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (518ms)
  ✓  115 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (327ms)
  ✓  116 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (746ms)
  ✓  117 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (844ms)
  ✓  118 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (557ms)
  ✓  119 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (705ms)
  ✓  120 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (335ms)
  ✓  121 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (302ms)
  ✓  122 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (674ms)
  ✓  123 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  124 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  125 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  126 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (612ms)
  ✓  127 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  128 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (609ms)
  ✓  129 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  130 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (441ms)
  ✓  131 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (1.0s)
  ✓  132 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (984ms)
  ✓  133 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (935ms)
  ✓  134 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (943ms)
  ✓  135 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (778ms)
  ✓  136 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (171ms)
  ✓  137 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (870ms)

  137 passed (2.0m)
[rc=0]
```

## Integraciones · Procedencia y cotejo de originales

### Cambiado

La opción «Cotejar» está en Documentos y Correo del expediente. Tras comprobar el acceso a través de `RepositorioDocumentos`, el servidor contrasta el original cifrado con el tamaño y la huella de su incorporación. La ficha de correo requiere además comprobar los adjuntos contra el mensaje y el almacén, incluida la posición de cada uno. El contrato de la ficha excluye los bytes, cabeceras, claves e identificadores del proveedor. La respuesta es privada y no se almacena en la caché HTTP.

La migración 021 registra la primera subida directa que se observe, incluso si la copia ya llegó de otro modo. Las posiciones de un adjunto repetido siguen siendo distintas. Para las incorporaciones anteriores a la migración solo se presentan las vías que constan. La fecha mostrada es la de incorporación al asunto. El contraste con la copia del dispositivo se realiza con Web Crypto.

### Encontrado

Antes del cambio, en Chrome faltaba «Cotejar documento» y la consulta de la ficha del correo respondió 404. La prueba del repositorio mostró otro fallo. Un correo de un adjunto seguía abriéndose al cambiar su posición a 2 dentro del esquema desechable. Se comprobaba la lista ordenada de huellas, pero se pasaban por alto los huecos en la numeración. Ahora, en ese caso se devuelve 409 tanto al abrir el mensaje como al cotejarlo.

Chrome comparó un PDF con él mismo, con otro que difería en un byte y con uno de distinto tamaño. No observó solicitudes de la página al seleccionar esas copias. También se comprobó el .eml completo, la retirada del acceso y el cierre y reapertura de la ficha. Las capturas y sus límites se describen en [DISENO.md](DISENO.md#cotejar-el-original-de-un-documento-o-un-correo).

### Bloqueado

El cotejo confirma la igualdad de las copias disponibles. Quedan pendientes las entradas reales desde cada proveedor, su documentación depurada y la aceptación del motor. No se conectaron cuentas, ni se consultaron archivos o buzones de terceros.

### Órdenes ejecutadas

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e cotejo.spec.ts
2 failed [rc=1, antes de implementar]
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cotejo.test.ts
6 failed [rc=1, antes de implementar]
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cotejo.test.ts pruebas/correos.test.ts pruebas/importar-documentos.test.ts
19 passed [rc=0]
$ pnpm -C web db:migrar
Migraciones aplicadas · 021_primera_subida.sql
$ pnpm -C web db:migrar
Sin migraciones pendientes.
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e cotejo.spec.ts correos.spec.ts documentos.spec.ts --max-failures=2
8 passed (9.6s) [rc=0]
```

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e  --timeout=35000 --max-failures=1
$ playwright test --timeout=35000 --max-failures=1

Running 139 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.5s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (534ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (399ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (987ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.3s)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.8s)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.6s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (488ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (3.2s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (2.7s)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (488ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.2s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (322ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (539ms)
  ✓   20 recorridos/cotejo.spec.ts:44:1 › cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre (1.3s)
  ✓   21 recorridos/cotejo.spec.ts:85:1 › compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir (1.2s)
  ✓   22 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   23 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.3s)
  ✓   24 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (616ms)
  ✓   25 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.1s)
  ✓   26 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (166ms)
  ✓   27 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (1.0s)
  ✓   28 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.6s)
  ✓   29 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (500ms)
  ✓   30 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (311ms)
  ✓   31 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (458ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (859ms)
  ✓   33 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (752ms)
  ✓   34 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (565ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (906ms)
  ✓   36 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (799ms)
  ✓   37 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (721ms)
  ✓   38 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (264ms)
  ✓   39 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (317ms)
  ✓   40 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (297ms)
  ✓   41 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (279ms)
  ✓   42 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (247ms)
  ✓   43 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (401ms)
  ✓   44 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (386ms)
  ✓   45 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (277ms)
  ✓   46 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.7s)
  ✓   47 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (462ms)
  ✓   48 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (471ms)
  ✓   49 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (2.0s)
  ✓   50 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (734ms)
  ✓   51 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (234ms)
  ✓   52 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (376ms)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   54 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   55 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   56 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   57 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.7s)
  ✓   58 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.3s)
  ✓   59 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (583ms)
  ✓   60 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.8s)
  ✓   61 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (776ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (704ms)
  ✓   63 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (697ms)
  ✓   64 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.4s)
  ✓   65 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (296ms)
  ✓   66 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   67 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (393ms)
  ✓   68 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (597ms)
  ✓   69 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (160ms)
  ✓   70 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (809ms)
  ✓   71 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (405ms)
  ✓   72 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (513ms)
  ✓   73 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (304ms)
  ✓   74 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (388ms)
  ✓   75 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.3s)
  ✓   76 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.4s)
  ✓   77 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   78 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.3s)
  ✓   79 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (1.1s)
  ✓   80 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (422ms)
  ✓   81 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   82 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   83 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   84 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (375ms)
  ✓   85 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (473ms)
  ✓   86 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (187ms)
  ✓   87 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.4s)
  ✓   88 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (2.1s)
  ✓   89 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (547ms)
  ✓   90 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (579ms)
  ✓   91 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (464ms)
  ✓   92 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (1.1s)
  ✓   93 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (925ms)
  ✓   94 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (784ms)
  ✓   95 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (892ms)
  ✓   96 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (739ms)
  ✓   97 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (849ms)
  ✓   98 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (351ms)
  ✓   99 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (704ms)
  ✓  100 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (457ms)
  ✓  101 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (405ms)
  ✓  102 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓  103 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.3s)
  ✓  104 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  105 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (501ms)
  ✓  106 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (767ms)
  ✓  107 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (371ms)
  ✓  108 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  109 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  110 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  111 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (521ms)
  ✓  112 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (151ms)
  ✓  113 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  114 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  115 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  116 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (521ms)
  ✓  117 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (310ms)
  ✓  118 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (749ms)
  ✓  119 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (845ms)
  ✓  120 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (542ms)
  ✓  121 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (708ms)
  ✓  122 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (334ms)
  ✓  123 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (310ms)
  ✓  124 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (659ms)
  ✓  125 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  126 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.3s)
  ✓  127 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  128 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (637ms)
  ✓  129 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  130 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (619ms)
  ✓  131 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.6s)
  ✓  132 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.2s)
  ✓  133 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (993ms)
  ✓  134 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (1.0s)
  ✓  135 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (967ms)
  ✓  136 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (974ms)
  ✓  137 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (799ms)
  ✓  138 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (184ms)
  ✓  139 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (1.0s)

  139 passed (2.4m)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  36 passed (36)
      Tests  206 passed (206)
   Start at  21:58:32
   Duration  9.49s (tests 59%, import 27%, environment 9%, transform 2%, setup 2%, worker 1%)

     Import  181 modules were evaluated 260 times · 2.03s total, 27% of tracked time
             ~618ms faster with isolate: false — shared modules are evaluated once per worker instead of once per file
             learn more: https://vitest.dev/guide/improving-performance#test-isolation

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 15ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 560ms
  Running TypeScript ...
  Finished TypeScript in 2.9s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 91ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/cotejo/[tipo]/[original]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/expedientes/[id]/reunion
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 139 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (517ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (399ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (893ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (664ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (418ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (2.8s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (267ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.1s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (372ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (449ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.6s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (307ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (496ms)
  ✓   20 recorridos/cotejo.spec.ts:44:1 › cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre (1.2s)
  ✓   21 recorridos/cotejo.spec.ts:85:1 › compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir (1.2s)
  ✓   22 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   23 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓   24 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (593ms)
  ✓   25 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   26 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (134ms)
  ✓   27 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (827ms)
  ✓   28 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   29 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (424ms)
  ✓   30 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (276ms)
  ✓   31 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (374ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (719ms)
  ✓   33 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (608ms)
  ✓   34 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (529ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (850ms)
  ✓   36 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (759ms)
  ✓   37 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (721ms)
  ✓   38 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (272ms)
  ✓   39 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (328ms)
  ✓   40 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (302ms)
  ✓   41 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (267ms)
  ✓   42 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (237ms)
  ✓   43 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (382ms)
  ✓   44 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (356ms)
  ✓   45 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (276ms)
  ✓   46 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   47 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (431ms)
  ✓   48 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (441ms)
  ✓   49 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (357ms)
  ✓   50 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (701ms)
  ✓   51 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (201ms)
  ✓   52 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (358ms)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   54 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   55 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   56 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   57 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   58 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   59 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (402ms)
  ✓   60 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   61 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (706ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (525ms)
  ✓   63 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (524ms)
  ✓   64 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   65 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (248ms)
  ✓   66 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.4s)
  ✓   67 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (368ms)
  ✓   68 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (478ms)
  ✓   69 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (163ms)
  ✓   70 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (780ms)
  ✓   71 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (350ms)
  ✓   72 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (486ms)
  ✓   73 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (282ms)
  ✓   74 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (319ms)
  ✓   75 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (336ms)
  ✓   76 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.2s)
  ✓   77 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)
  ✓   78 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.1s)
  ✓   79 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (646ms)
  ✓   80 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (392ms)
  ✓   81 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   82 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   83 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.4s)
  ✓   84 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (354ms)
  ✓   85 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (444ms)
  ✓   86 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (187ms)
  ✓   87 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   88 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (389ms)
  ✓   89 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (437ms)
  ✓   90 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (502ms)
  ✓   91 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (459ms)
  ✓   92 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (845ms)
  ✓   93 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (839ms)
  ✓   94 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (715ms)
  ✓   95 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (836ms)
  ✓   96 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (710ms)
  ✓   97 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (846ms)
  ✓   98 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (352ms)
  ✓   99 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (750ms)
  ✓  100 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (481ms)
  ✓  101 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (346ms)
  ✓  102 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.3s)
  ✓  103 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.3s)
  ✓  104 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  105 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (507ms)
  ✓  106 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (810ms)
  ✓  107 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (359ms)
  ✓  108 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  109 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  110 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  111 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (499ms)
  ✓  112 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (154ms)
  ✓  113 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  114 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.3s)
  ✓  115 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  116 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (576ms)
  ✓  117 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (347ms)
  ✓  118 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (810ms)
  ✓  119 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (888ms)
  ✓  120 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (556ms)
  ✓  121 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (717ms)
  ✓  122 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (338ms)
  ✓  123 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (304ms)
  ✓  124 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (683ms)
  ✓  125 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  126 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  127 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  128 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (602ms)
  ✓  129 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  130 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (612ms)
  ✓  131 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  132 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (467ms)
  ✓  133 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (981ms)
  ✓  134 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (965ms)
  ✓  135 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (931ms)
  ✓  136 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (900ms)
  ✓  137 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (796ms)
  ✓  138 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (160ms)
  ✓  139 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (994ms)

  139 passed (2.1m)
[rc=0]
```

## Integraciones · volver a la importación después de revisar un permiso

### Cambiado

Desde documentos, correo y clientes se llega a la fila exacta del proveedor en otra pestaña. Se conserva el formulario y se desmarca la confirmación de uso. La pestaña de permisos no recibe referencias del expediente ni datos escritos. Una vez en el servicio, Tab permite llegar a su acción si está disponible.

La importación de archivos conserva el diálogo hasta que se puede abrir el selector. Si el servicio devuelve 409 porque falta autorización, se explica en el formulario. La conexión se inicia expresamente desde la cuenta. Escape cancela la espera y se limpia el título al cerrar. La comprobación de los permisos y la preparación del selector tienen un límite de veinte segundos.

### Encontrado

Antes del cambio se perdían el mensaje o la dirección al navegar, y la selección de un archivo sin permiso cerraba el diálogo. Se reprodujo el fallo en los tres formularios. Otra prueba reprodujo la imposibilidad de cancelar la espera del selector. El navegador podía resolver el fragmento antes de recibir el listado completo y dejar el foco fuera del servicio. Se enfocó la fila al montar el panel, comprobando que pertenece a la lista. La primera captura de Gmail mostraba el icono pegado al contorno. La prueba midió 0 píxeles de margen. El fondo se extiende ahora hacia los lados para que el contorno quede separado del icono.

### Bloqueado

El recorrido prueba la interfaz, el estado sin permisos y la cancelación en el entorno local. Quedan pendientes el consentimiento y la selección con proveedores reales. No se usaron cuentas externas, respuestas inventadas ni datos de los proveedores.

### Órdenes ejecutadas

- `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e permisos-pendientes.spec.ts` falló en los tres casos iniciales. La prueba de cancelación con `-g 'cancelar la espera'` falló también antes de habilitar la cancelación. Tras corregir el foco pasaron los cuatro casos.
- Un arranque de Playwright coincidió con la reconstrucción de `.next` en la cola y no encontró el identificador de compilación. Al repetir por separado la prueba de margen con `-g 'Importar correo'` se reprodujo el fallo real (`Expected: >= 8`, `Received: 0`). Las pasadas de aceptación se hicieron después de la compilación.
- `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e permisos-pendientes.spec.ts buzon.spec.ts clientes.spec.ts integraciones.spec.ts` terminó con `14 passed (35.9s)`. Revisé las capturas a 1.440, 1.024 y 390 px. El detalle se recoge en [DISEÑO](DISENO.md#revisión-del-enlace-de-permisos).

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e  --timeout=35000 --max-failures=1
$ playwright test --timeout=35000 --max-failures=1

Running 144 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.9s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (575ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (408ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (948ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.3s)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (1.8s)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (2.9s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (265ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.2s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (2.0s)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (419ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.6s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (298ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (479ms)
  ✓   20 recorridos/cotejo.spec.ts:44:1 › cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre (1.2s)
  ✓   21 recorridos/cotejo.spec.ts:85:1 › compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir (1.2s)
  ✓   22 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   23 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   24 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (594ms)
  ✓   25 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   26 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (130ms)
  ✓   27 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (829ms)
  ✓   28 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   29 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (374ms)
  ✓   30 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (231ms)
  ✓   31 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (353ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (675ms)
  ✓   33 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (594ms)
  ✓   34 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (511ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (864ms)
  ✓   36 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (727ms)
  ✓   37 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (714ms)
  ✓   38 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (265ms)
  ✓   39 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (327ms)
  ✓   40 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (324ms)
  ✓   41 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (271ms)
  ✓   42 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (238ms)
  ✓   43 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (389ms)
  ✓   44 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (376ms)
  ✓   45 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (286ms)
  ✓   46 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   47 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (420ms)
  ✓   48 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (441ms)
  ✓   49 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (1.9s)
  ✓   50 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (710ms)
  ✓   51 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (199ms)
  ✓   52 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (353ms)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   54 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   55 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   56 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   57 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   58 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   59 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (419ms)
  ✓   60 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   61 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (692ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (525ms)
  ✓   63 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (532ms)
  ✓   64 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   65 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (237ms)
  ✓   66 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.5s)
  ✓   67 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (366ms)
  ✓   68 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (510ms)
  ✓   69 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (173ms)
  ✓   70 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (747ms)
  ✓   71 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (352ms)
  ✓   72 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (456ms)
  ✓   73 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (289ms)
  ✓   74 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (320ms)
  ✓   75 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.1s)
  ✓   76 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   77 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   78 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.2s)
  ✓   79 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (1.0s)
  ✓   80 recorridos/integraciones.spec.ts:287:1 › desde el enlace de un servicio llego a su acción con el teclado y puedo cambiar de proveedor (1.1s)
  ✓   81 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (377ms)
  ✓   82 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   83 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   84 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.4s)
  ✓   85 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (346ms)
  ✓   86 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (412ms)
  ✓   87 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (180ms)
  ✓   88 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   89 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (1.9s)
  ✓   90 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (451ms)
  ✓   91 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (495ms)
  ✓   92 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (429ms)
  ✓   93 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (981ms)
  ✓   94 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (837ms)
  ✓   95 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (732ms)
  ✓   96 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (852ms)
  ✓   97 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (704ms)
  ✓   98 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (825ms)
  ✓   99 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (344ms)
  ✓  100 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (719ms)
  ✓  101 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (452ms)
  ✓  102 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (338ms)
  ✓  103 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.2s)
  ✓  104 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.2s)
  ✓  105 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  106 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (516ms)
  ✓  107 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (775ms)
  ✓  108 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (340ms)
  ✓  109 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.1s)
  ✓  110 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  111 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  112 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (518ms)
  ✓  113 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (149ms)
  ✓  114 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.3s)
  ✓  115 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.3s)
  ✓  116 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  117 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (533ms)
  ✓  118 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (299ms)
  ✓  119 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (745ms)
  ✓  120 recorridos/permisos-pendientes.spec.ts:70:3 › Importar correo conserva el formulario al revisar cada permiso en otra pestaña (1.0s)
  ✓  121 recorridos/permisos-pendientes.spec.ts:70:3 › Añadir cliente conserva el formulario al revisar cada permiso en otra pestaña (762ms)
  ✓  122 recorridos/permisos-pendientes.spec.ts:91:1 › un selector sin permiso no abandona el expediente ni empieza una autorización automática (1.5s)
  ✓  123 recorridos/permisos-pendientes.spec.ts:138:1 › puedo cancelar la espera del selector sin iniciar otro permiso ni recuperar el título al reabrir (483ms)
  ✓  124 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (843ms)
  ✓  125 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (565ms)
  ✓  126 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (706ms)
  ✓  127 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (319ms)
  ✓  128 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (311ms)
  ✓  129 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (666ms)
  ✓  130 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  131 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  132 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  133 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (606ms)
  ✓  134 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  135 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (593ms)
  ✓  136 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  137 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.1s)
  ✓  138 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (970ms)
  ✓  139 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (999ms)
  ✓  140 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (950ms)
  ✓  141 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (943ms)
  ✓  142 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (778ms)
  ✓  143 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (163ms)
  ✓  144 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (969ms)

  144 passed (2.4m)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  36 passed (36)
      Tests  206 passed (206)
   Start at  22:25:55
   Duration  24.89s (tests 69%, import 20%, environment 7%, transform 2%, setup 2%, worker 1%)

    Isolate  36 workers spawned · ~140ms startup each (spawn + environment, per file)
             at least ~4.90s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 39ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 333ms
  Running TypeScript ...
  Finished TypeScript in 2.1s ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 158ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/cotejo/[tipo]/[original]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/expedientes/[id]/reunion
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 144 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (518ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (379ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.6s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (880ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (644ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (416ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (2.8s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (275ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.1s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (368ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (418ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.0s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (304ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (471ms)
  ✓   20 recorridos/cotejo.spec.ts:44:1 › cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre (1.2s)
  ✓   21 recorridos/cotejo.spec.ts:85:1 › compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir (1.1s)
  ✓   22 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   23 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.1s)
  ✓   24 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (590ms)
  ✓   25 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   26 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (133ms)
  ✓   27 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (812ms)
  ✓   28 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   29 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (382ms)
  ✓   30 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (243ms)
  ✓   31 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (349ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (637ms)
  ✓   33 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (592ms)
  ✓   34 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (507ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (828ms)
  ✓   36 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (762ms)
  ✓   37 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (714ms)
  ✓   38 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (276ms)
  ✓   39 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (317ms)
  ✓   40 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (299ms)
  ✓   41 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (265ms)
  ✓   42 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (236ms)
  ✓   43 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (362ms)
  ✓   44 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (356ms)
  ✓   45 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (271ms)
  ✓   46 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.5s)
  ✓   47 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (432ms)
  ✓   48 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (439ms)
  ✓   49 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (358ms)
  ✓   50 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (708ms)
  ✓   51 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (212ms)
  ✓   52 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (349ms)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.6s)
  ✓   54 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.6s)
  ✓   55 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   56 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   57 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.6s)
  ✓   58 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   59 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (397ms)
  ✓   60 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   61 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (693ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (525ms)
  ✓   63 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (531ms)
  ✓   64 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   65 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (241ms)
  ✓   66 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.5s)
  ✓   67 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (364ms)
  ✓   68 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (459ms)
  ✓   69 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (156ms)
  ✓   70 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (751ms)
  ✓   71 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (347ms)
  ✓   72 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (485ms)
  ✓   73 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (288ms)
  ✓   74 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (317ms)
  ✓   75 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (319ms)
  ✓   76 recorridos/integraciones.spec.ts:57:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.2s)
  ✓   77 recorridos/integraciones.spec.ts:99:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)
  ✓   78 recorridos/integraciones.spec.ts:157:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.2s)
  ✓   79 recorridos/integraciones.spec.ts:221:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (645ms)
  ✓   80 recorridos/integraciones.spec.ts:287:1 › desde el enlace de un servicio llego a su acción con el teclado y puedo cambiar de proveedor (961ms)
  ✓   81 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (394ms)
  ✓   82 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   83 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   84 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   85 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (353ms)
  ✓   86 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (420ms)
  ✓   87 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (181ms)
  ✓   88 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   89 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (393ms)
  ✓   90 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (443ms)
  ✓   91 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (517ms)
  ✓   92 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (461ms)
  ✓   93 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (914ms)
  ✓   94 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (844ms)
  ✓   95 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (724ms)
  ✓   96 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (837ms)
  ✓   97 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (695ms)
  ✓   98 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (831ms)
  ✓   99 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (335ms)
  ✓  100 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (709ms)
  ✓  101 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (435ms)
  ✓  102 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (336ms)
  ✓  103 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.2s)
  ✓  104 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.2s)
  ✓  105 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  106 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (499ms)
  ✓  107 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (760ms)
  ✓  108 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (362ms)
  ✓  109 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  110 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  111 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  112 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (496ms)
  ✓  113 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (149ms)
  ✓  114 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  115 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  116 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  117 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (513ms)
  ✓  118 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (300ms)
  ✓  119 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (741ms)
  ✓  120 recorridos/permisos-pendientes.spec.ts:70:3 › Importar correo conserva el formulario al revisar cada permiso en otra pestaña (350ms)
  ✓  121 recorridos/permisos-pendientes.spec.ts:70:3 › Añadir cliente conserva el formulario al revisar cada permiso en otra pestaña (357ms)
  ✓  122 recorridos/permisos-pendientes.spec.ts:91:1 › un selector sin permiso no abandona el expediente ni empieza una autorización automática (312ms)
  ✓  123 recorridos/permisos-pendientes.spec.ts:138:1 › puedo cancelar la espera del selector sin iniciar otro permiso ni recuperar el título al reabrir (311ms)
  ✓  124 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (864ms)
  ✓  125 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (540ms)
  ✓  126 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (689ms)
  ✓  127 recorridos/portada.spec.ts:54:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (340ms)
  ✓  128 recorridos/portada.spec.ts:69:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (307ms)
  ✓  129 recorridos/portada.spec.ts:93:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (660ms)
  ✓  130 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.2s)
  ✓  131 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  132 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.0s)
  ✓  133 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (616ms)
  ✓  134 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  135 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (591ms)
  ✓  136 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  137 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (423ms)
  ✓  138 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (973ms)
  ✓  139 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (994ms)
  ✓  140 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (914ms)
  ✓  141 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (915ms)
  ✓  142 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (783ms)
  ✓  143 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (157ms)
  ✓  144 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (962ms)

  144 passed (2.1m)
[rc=0]
```

## Integraciones · reconocer las cuentas y los servicios

### Cambiado

La pantalla de cuenta muestra «Continuar con Google» e «Iniciar sesión con Microsoft». Los dos símbolos proceden de las guías de identificación. En la IP, la explicación sobre el paso a localhost se asocia al enlace de Microsoft. El control de Google emplea un subconjunto local de Google Sans Medium con licencia OFL. Los dos nombres se mantienen disponibles para lectores de pantalla y cuando no se cargan imágenes.

Las acciones de conexión y selección de archivos de Google Drive llevan el recurso original, el verbo, el nombre completo y una descripción emergente. El panel de Conexiones y los selectores de origen o destino comparten catorce pictogramas de Lucide. Los controles de selección conservan la navegación nativa con teclado.

La [relación de fuentes y usos](INTEGRACIONES.md#identidad-de-los-proveedores-en-la-interfaz) recoge las guías oficiales consultadas. En el aviso legal se identifica al titular de cada grupo de marcas. Se mantiene la revisión previa del propietario para publicar la web.

### Encontrado

La comprobación inicial de Chrome falló en los dos orígenes porque no había imágenes en los botones. Los cinco casos de panel, correo, contacto, Drive y atribución también fallaron antes de implementar los cambios. La comparación de recortes de pantalla confundía diferencias de rasterización con dibujos distintos. Al medir los trazos del navegador se observaron siete formas distintas para catorce servicios. Los selectores de origen carecían de iconos.

La primera captura con los símbolos mostraba posiciones diferentes y dos líneas en el botón de Microsoft a 320 px. Se añadieron comprobaciones del espacio inicial, de las líneas de texto, del orden de tabulación y de la carga de las imágenes en los dos temas. El lint señaló la selección dinámica de iconos y la complejidad de una prueba. Una tabla estática identifica el icono de cada servicio. La prueba comprueba por separado las direcciones de retorno.

### Bloqueado

Las guías de identidad y de Google Drive permiten los usos concretos documentados. Antes de usar otras marcas gráficas de los productos habría que acreditar el permiso para el uso previsto. La revisión local no acredita consentimiento real ni una aprobación de Cotejo por los proveedores. Los límites de las integraciones y de la salida de datos siguen vigentes. No se modificaron cuentas, credenciales ni registros externos.

### Órdenes ejecutadas

- Tras comprobar la disponibilidad de Firecrawl en el puerto local 3002 sin obtener conexión, se consultaron las guías públicas enlazadas en INTEGRACIONES y sus recursos estáticos, respetando las reglas de los sitios. Los PNG se conservaron sin cambios. Se comprobó con `cmp` que los tres ficheros servidos por el sitio local coinciden con los descargados. La fuente de 8.924 bytes se sirve desde la misma aplicación.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test --config=playwright.acceso.config.ts -g 'el acceso anuncia los retornos'` dio `2 failed` antes de implementar los botones. Tras la primera versión, con `-g 'ambos accesos'`, se comprobó la segunda línea y la diferencia entre los márgenes de los dos controles.
- `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e integraciones.spec.ts permisos-pendientes.spec.ts portada.spec.ts -g 'cada servicio conserva|revisar cada permiso|selector sin permiso|la portada conserva'` dio `5 failed` antes de los cambios. La primera batería de nueve ficheros con los nuevos iconos dio `25 passed`.
- En la revisión a 320 × 740, el botón de creación de cuenta quedaba fuera de vista en la IP y parcialmente visible en localhost. Se ajustaron los espacios en pantallas bajas. Se volvió a comprobar en ambas direcciones con el servidor de vista previa limitado a la dirección de bucle local.
- `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e permisos-pendientes.spec.ts -g 'símbolos del selector'` dio `1 passed`. La prueba recorre los dos orígenes de archivo con el teclado y cuenta cualquier intento de petición externa.

- La primera pasada completa tras añadir las marcas con `PRUEBA_CONEXIONES=1` se detuvo con 139 casos correctos, uno fallido y seis sin ejecutar. El recorrido del visor detectó el bloqueo de un estilo en línea al abrir el expediente. El fallo se reprodujo al cargar la importación de Drive y se observó en el símbolo del panel el mismo atributo de estilo añadido por `next/image`. Los controles de cuenta también lo incluían. Las marcas usan ahora las propiedades de Next sin el atributo de estilo, como las fotografías del sitio, y con el PNG original. La política de seguridad y el test del visor permanecen intactos.
- Los recorridos específicos detectaron también que Outlook pasaba a una segunda fila en escritorio y que «OneDrive personal» ocupaba dos líneas. Se amplió el espacio de los selectores de archivo y calendario. Se añadieron comprobaciones del número de filas y de la legibilidad de las opciones.
- Al aislar el cambio de imágenes, `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e integraciones.spec.ts visor.spec.ts permisos-pendientes.spec.ts -g 'cada servicio conserva|solo la referencia seleccionada|símbolos del selector'` dio `5 passed`. Los tres tamaños del visor volvieron a pasar con la política original.

- `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e calendario.spec.ts integraciones.spec.ts visor.spec.ts -g 'puedo revisar la fecha|documentos de la nube|cada servicio conserva|solo la referencia seleccionada.*1440'` terminó con `4 passed (6.4s)` tras la corrección. La [revisión visual de Conexiones y los selectores](DISENO.md#revisión-de-conexiones-y-los-selectores) recoge los tamaños de las capturas y los cambios de composición. Los cinco casos de acceso siguientes corresponden al servidor local en la IP y en localhost, sin iniciar sesión en los proveedores.

```text
$ node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test --config=playwright.acceso.config.ts

Running 5 tests using 1 worker

  ✓  1 recorridos/acceso.local.ts:65:3 › el acceso anuncia los retornos registrados desde http://127.0.0.1:3100 (1.9s)
  ✓  2 recorridos/acceso.local.ts:65:3 › el acceso anuncia los retornos registrados desde http://localhost:3100 (1.1s)
  ✓  3 recorridos/acceso.local.ts:107:1 › ambos accesos se distinguen en modo oscuro y conservan sus nombres al cambiar de tamaño (1.2s)
  ✓  4 recorridos/acceso.local.ts:137:1 › un fallo de acceso queda en el diálogo en el que se produjo (269ms)
  ✓  5 recorridos/acceso.local.ts:153:1 › cerrar mientras se abre el acceso cancela la espera y permite volver a intentarlo (232ms)

  5 passed (5.3s)
[rc=0]
```

```text
$ PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e  --timeout=35000 --max-failures=1
$ playwright test --timeout=35000 --max-failures=1

Running 146 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.5s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (535ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (406ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.8s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (978ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (2.4s)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (2.2s)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.5s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.5s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.5s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (3.4s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (300ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.5s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (2.2s)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (464ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.4s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (311ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (496ms)
  ✓   20 recorridos/cotejo.spec.ts:44:1 › cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre (1.2s)
  ✓   21 recorridos/cotejo.spec.ts:85:1 › compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir (1.2s)
  ✓   22 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (3ms)
  ✓   23 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓   24 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (596ms)
  ✓   25 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   26 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (131ms)
  ✓   27 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (846ms)
  ✓   28 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   29 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (428ms)
  ✓   30 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (245ms)
  ✓   31 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (365ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (698ms)
  ✓   33 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (632ms)
  ✓   34 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (548ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (884ms)
  ✓   36 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (806ms)
  ✓   37 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (723ms)
  ✓   38 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (282ms)
  ✓   39 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (317ms)
  ✓   40 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (350ms)
  ✓   41 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (287ms)
  ✓   42 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (249ms)
  ✓   43 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (365ms)
  ✓   44 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (356ms)
  ✓   45 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (296ms)
  ✓   46 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   47 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (433ms)
  ✓   48 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (451ms)
  ✓   49 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (1.9s)
  ✓   50 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (718ms)
  ✓   51 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (234ms)
  ✓   52 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (351ms)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   54 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.8s)
  ✓   55 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   56 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   57 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   58 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   59 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (427ms)
  ✓   60 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.6s)
  ✓   61 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (729ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (544ms)
  ✓   63 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (547ms)
  ✓   64 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   65 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (249ms)
  ✓   66 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.6s)
  ✓   67 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (370ms)
  ✓   68 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (528ms)
  ✓   69 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (180ms)
  ✓   70 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (789ms)
  ✓   71 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (351ms)
  ✓   72 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (470ms)
  ✓   73 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (286ms)
  ✓   74 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (332ms)
  ✓   75 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (1.2s)
  ✓   76 recorridos/integraciones.spec.ts:73:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.3s)
  ✓   77 recorridos/integraciones.spec.ts:115:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.4s)
  ✓   78 recorridos/integraciones.spec.ts:173:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.2s)
  ✓   79 recorridos/integraciones.spec.ts:237:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (1.0s)
  ✓   80 recorridos/integraciones.spec.ts:303:1 › cada servicio conserva su nombre y tiene un símbolo propio al recorrer las conexiones (396ms)
  ✓   81 recorridos/integraciones.spec.ts:342:1 › desde el enlace de un servicio llego a su acción con el teclado y puedo cambiar de proveedor (1.1s)
  ✓   82 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (382ms)
  ✓   83 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   84 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   85 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   86 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (364ms)
  ✓   87 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (429ms)
  ✓   88 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (181ms)
  ✓   89 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   90 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (2.0s)
  ✓   91 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (450ms)
  ✓   92 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (532ms)
  ✓   93 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (464ms)
  ✓   94 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (980ms)
  ✓   95 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (839ms)
  ✓   96 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (720ms)
  ✓   97 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (868ms)
  ✓   98 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (719ms)
  ✓   99 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (833ms)
  ✓  100 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (355ms)
  ✓  101 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (722ms)
  ✓  102 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (477ms)
  ✓  103 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (327ms)
  ✓  104 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.2s)
  ✓  105 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.2s)
  ✓  106 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  107 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (522ms)
  ✓  108 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (799ms)
  ✓  109 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (367ms)
  ✓  110 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.2s)
  ✓  111 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  112 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  113 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (500ms)
  ✓  114 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (141ms)
  ✓  115 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  116 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  117 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  118 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (545ms)
  ✓  119 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (318ms)
  ✓  120 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (760ms)
  ✓  121 recorridos/permisos-pendientes.spec.ts:70:3 › Importar correo conserva el formulario al revisar cada permiso en otra pestaña (1.1s)
  ✓  122 recorridos/permisos-pendientes.spec.ts:70:3 › Añadir cliente conserva el formulario al revisar cada permiso en otra pestaña (804ms)
  ✓  123 recorridos/permisos-pendientes.spec.ts:93:1 › un selector sin permiso no abandona el expediente ni empieza una autorización automática (1.6s)
  ✓  124 recorridos/permisos-pendientes.spec.ts:150:1 › puedo cancelar la espera del selector sin iniciar otro permiso ni recuperar el título al reabrir (486ms)
  ✓  125 recorridos/permisos-pendientes.spec.ts:193:1 › los símbolos del selector son locales y el teclado permite cambiar de cuenta en tema oscuro (1.7s)
  ✓  126 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (845ms)
  ✓  127 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (555ms)
  ✓  128 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (891ms)
  ✓  129 recorridos/portada.spec.ts:62:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (344ms)
  ✓  130 recorridos/portada.spec.ts:77:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (290ms)
  ✓  131 recorridos/portada.spec.ts:101:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (685ms)
  ✓  132 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.3s)
  ✓  133 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  134 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  135 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (609ms)
  ✓  136 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  137 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (706ms)
  ✓  138 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.5s)
  ✓  139 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (2.1s)
  ✓  140 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (997ms)
  ✓  141 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (984ms)
  ✓  142 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (973ms)
  ✓  143 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (934ms)
  ✓  144 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (793ms)
  ✓  145 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (157ms)
  ✓  146 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (866ms)

  146 passed (2.5m)
[rc=0]
```

```text

$ pnpm -C web typecheck
$ tsc --noEmit
[rc=0]

$ pnpm -C web lint
$ eslint . --max-warnings 0
[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web test
$ vitest run

 RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-web/web


 Test Files  36 passed (36)
      Tests  206 passed (206)
   Start at  22:58:28
   Duration  9.29s (tests 65%, import 23%, environment 8%, setup 2%, transform 2%, worker 1%)

    Isolate  36 workers spawned · ~63ms startup each (spawn + environment, per file)
             at least ~2.19s faster with isolate: false — reuses workers across files instead of one per file

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web build
$ next build
▲ Next.js 16.5.1 (Turbopack)
- Environments: .env.local
✓ Running next.config.ts took 14ms
- Experiments (use with caution):
  · cpus: 2

  Creating an optimized production build ...
✓ Compiled successfully in 199ms
  Running TypeScript ...
  Finished TypeScript in 1505ms ...
  Collecting page data using 2 workers ...
  Generating static pages using 2 workers (0/21) ...
  Generating static pages using 2 workers (5/21)
  Generating static pages using 2 workers (10/21)
  Generating static pages using 2 workers (15/21)
✓ Generating static pages using 2 workers (21/21) in 92ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/auth/[...auth]
├ ƒ /api/chat
├ ƒ /api/copia
├ ƒ /api/copia/[id]
├ ƒ /api/cuenta
├ ƒ /api/despacho
├ ƒ /api/expedientes
├ ƒ /api/expedientes/[id]
├ ƒ /api/expedientes/[id]/agenda
├ ƒ /api/expedientes/[id]/borrador
├ ƒ /api/expedientes/[id]/clientes
├ ƒ /api/expedientes/[id]/clientes/consultar
├ ƒ /api/expedientes/[id]/correos
├ ƒ /api/expedientes/[id]/correos/[correo]
├ ƒ /api/expedientes/[id]/correos/importar
├ ƒ /api/expedientes/[id]/cotejo/[tipo]/[original]
├ ƒ /api/expedientes/[id]/documentos
├ ƒ /api/expedientes/[id]/documentos/[documento]
├ ƒ /api/expedientes/[id]/documentos/[documento]/norma
├ ƒ /api/expedientes/[id]/escrito
├ ƒ /api/expedientes/[id]/exportar
├ ƒ /api/expedientes/[id]/importar/google-drive
├ ƒ /api/expedientes/[id]/importar/onedrive
├ ƒ /api/expedientes/[id]/motor
├ ƒ /api/expedientes/[id]/recordatorio
├ ƒ /api/expedientes/[id]/reunion
├ ƒ /api/integraciones/[proveedor]/[servicio]
├ ƒ /api/integraciones/google/drive/retorno
├ ƒ /api/integraciones/google/drive/token
├ ƒ /api/integraciones/microsoft/onedrive/token
├ ƒ /api/normas/[id]/bloques/[bloque]
├ ƒ /api/sesion
├ ƒ /api/visor/pdf.worker.mjs
├ ƒ /creditos
├ ƒ /despacho
├ ƒ /expedientes/[id]
├ ƒ /expedientes/[id]/documentos/[documento]
├ ƒ /expedientes/[id]/motor
├ ƒ /expedientes/[id]/redaccion
├ ○ /icon.svg
├ ƒ /integraciones
├ ƒ /legal/[pagina]
├ ƒ /mesa
├ ƒ /metodo
├ ƒ /normas
├ ƒ /normas/[id]
└ ƒ /precios


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

[rc=0]

$ node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
$ playwright test

Running 146 tests using 1 worker

  ✓    1 recorridos/agenda.spec.ts:6:1 › puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario (2.4s)
  ✓    2 recorridos/agenda.spec.ts:61:1 › el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar (528ms)
  ✓    3 recorridos/asignaciones.spec.ts:18:1 › una incorporación posterior al despacho no da acceso a un asunto ya compartido (386ms)
  ✓    4 recorridos/asignaciones.spec.ts:30:1 › el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho (1.7s)
  ✓    5 recorridos/asignaciones.spec.ts:94:1 › al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite (898ms)
  ✓    6 recorridos/buzon.spec.ts:6:1 › el buzón solo se consulta por identificador con autorización y permiso de lectura separado (667ms)
  ✓    7 recorridos/calendario.spec.ts:4:1 › puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío (411ms)
  ✓    8 recorridos/chat.spec.ts:7:1 › la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia (1.5s)
  ✓    9 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Doble Nacionalidad (1.4s)
  ✓   10 recorridos/chat.spec.ts:54:3 › abstención con opción de reformular por Arrendamientos Urbanos (1.4s)
  ✓   11 recorridos/chat.spec.ts:74:1 › desde el móvil se llega a la cita sin enviar de nuevo la pregunta (1.4s)
  ✓   12 recorridos/citas.spec.ts:5:1 › guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado (2.9s)
  ✓   13 recorridos/citas.spec.ts:83:1 › la API comprueba el horario de una cita y no admite horarios al editar tareas (266ms)
  ✓   14 recorridos/clientes.spec.ts:6:1 › incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto (2.1s)
  ✓   15 recorridos/clientes.spec.ts:61:1 › busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones (505ms)
  ✓   16 recorridos/clientes.spec.ts:125:1 › las fichas siguen los permisos por asunto, incluidos el alta y la retirada (440ms)
  ✓   17 recorridos/correos.spec.ts:7:1 › incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente (2.1s)
  ✓   18 recorridos/correos.spec.ts:67:1 › la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador (289ms)
  ✓   19 recorridos/correos.spec.ts:105:1 › la asignación al expediente rige el correo y el adjunto también después de retirarla (468ms)
  ✓   20 recorridos/cotejo.spec.ts:44:1 › cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre (1.2s)
  ✓   21 recorridos/cotejo.spec.ts:85:1 › compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir (1.1s)
  ✓   22 recorridos/cuenta.spec.ts:9:1 › el chat exige sesión antes de aceptar una consulta (4ms)
  ✓   23 recorridos/cuenta.spec.ts:16:1 › el alta abre una sesión y mis conversaciones se recuperan después de salir (3.2s)
  ✓   24 recorridos/cuenta.spec.ts:59:1 › el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE (595ms)
  ✓   25 recorridos/cuenta.spec.ts:82:1 › la cuenta solo recibe su propio historial y puede recuperar también una abstención (1.0s)
  ✓   26 recorridos/cuenta.spec.ts:113:1 › el alta solo admite el correo y la clave del titular, y el cierre termina la sesión (132ms)
  ✓   27 recorridos/cuenta.spec.ts:130:1 › en móvil el acceso desde el compositor conserva la pregunta sin enviarla (829ms)
  ✓   28 recorridos/cuenta.spec.ts:159:1 › desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta (1.4s)
  ✓   29 recorridos/cuenta.spec.ts:177:1 › el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar (379ms)
  ✓   30 recorridos/cuenta.spec.ts:208:1 › el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar (230ms)
  ✓   31 recorridos/diseno.spec.ts:7:1 › primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional (356ms)
  ✓   32 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1440 px (691ms)
  ✓   33 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 1024 px (611ms)
  ✓   34 recorridos/diseno.spec.ts:24:3 › la portada da espacio a las letras y permite cambiar el tema a 390 px (520ms)
  ✓   35 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1440 px (846ms)
  ✓   36 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 1024 px (794ms)
  ✓   37 recorridos/diseno.spec.ts:48:3 › cotejo en la primera pantalla a 390 px (713ms)
  ✓   38 recorridos/diseno.spec.ts:80:1 › al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje (266ms)
  ✓   39 recorridos/diseno.spec.ts:98:1 › desde la portada se llega a los resultados por título con Intro (324ms)
  ✓   40 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 1440 px (299ms)
  ✓   41 recorridos/diseno.spec.ts:106:3 › fotografía de apertura y prueba completa visibles desde el inicio a 390 px (266ms)
  ✓   42 recorridos/diseno.spec.ts:133:1 › la portada sirve sus fotos sin excepciones en la política de seguridad (237ms)
  ✓   43 recorridos/diseno.spec.ts:144:1 › la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado (373ms)
  ✓   44 recorridos/diseno.spec.ts:186:1 › la marca y las palabras de la cabecera se leen enteras en tabletas estrechas (367ms)
  ✓   45 recorridos/diseno.spec.ts:219:1 › los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas (286ms)
  ✓   46 recorridos/documentos.spec.ts:16:1 › subo un PDF con título propio y descargo el mismo original sin divulgar su nombre (1.6s)
  ✓   47 recorridos/documentos.spec.ts:63:1 › el acceso al contenido depende del expediente, también tras retirar un miembro (432ms)
  ✓   48 recorridos/documentos.spec.ts:94:1 › solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño (447ms)
  ✓   49 recorridos/escrito-nube.spec.ts:5:1 › Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor (365ms)
  ✓   50 recorridos/escritorio.spec.ts:4:1 › puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta (705ms)
  ✓   51 recorridos/escritorio.spec.ts:52:1 › la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador (195ms)
  ✓   52 recorridos/escritorio.spec.ts:73:1 › se puede consultar una norma desde la columna de folios sin enviar la pregunta (358ms)
  ✓   53 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1440 px (1.7s)
  ✓   54 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 1024 px (1.7s)
  ✓   55 recorridos/escritorio.spec.ts:84:3 › la consulta empieza en el editor y conserva el literal a 390 px (1.6s)
  ✓   56 recorridos/escritorio.spec.ts:114:1 › se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal (1.8s)
  ✓   57 recorridos/expedientes.spec.ts:5:1 › puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha (1.5s)
  ✓   58 recorridos/expedientes.spec.ts:48:1 › el titular puede incorporar una cuenta al despacho y retirarla (1.1s)
  ✓   59 recorridos/expedientes.spec.ts:72:1 › se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones (398ms)
  ✓   60 recorridos/expedientes.spec.ts:105:1 › puedo guardar la respuesta y la abstención sin publicar el resto de la conversación (2.5s)
  ✓   61 recorridos/expedientes.spec.ts:151:1 › compartir la carpeta requiere una acción del titular y se puede volver a privado (708ms)
  ✓   62 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la nota (538ms)
  ✓   63 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la tarea (513ms)
  ✓   64 recorridos/expedientes.spec.ts:172:3 › si cambia el acceso no se comparte sin confirmar la consulta (1.3s)
  ✓   65 recorridos/expedientes.spec.ts:221:1 › la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas (252ms)
  ✓   66 recorridos/exportacion.spec.ts:71:1 › de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF (3.5s)
  ✓   67 recorridos/exportacion.spec.ts:129:1 › la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto (364ms)
  ✓   68 recorridos/exportacion.spec.ts:154:1 › si hay un carácter que el PDF no imprime el editor permite descargarlo en Word (498ms)
  ✓   69 recorridos/exportacion.spec.ts:174:1 › la política aclara dónde se prepara la copia del escrito y qué queda guardado (153ms)
  ✓   70 recorridos/grabacion.spec.ts:4:1 › los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original (769ms)
  ✓   71 recorridos/grabacion.spec.ts:40:1 › en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó (358ms)
  ✓   72 recorridos/grabacion.spec.ts:61:1 › la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico (488ms)
  ✓   73 recorridos/grabacion.spec.ts:76:1 › en móvil se vuelve al F1 que se pulsó en la respuesta completa (282ms)
  ✓   74 recorridos/grabacion.spec.ts:88:1 › a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto (311ms)
  ✓   75 recorridos/integraciones.spec.ts:8:1 › documentos de la nube solo aparecen si están configurados y autorizados (339ms)
  ✓   76 recorridos/integraciones.spec.ts:73:1 › puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión (1.2s)
  ✓   77 recorridos/integraciones.spec.ts:115:1 › puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente (1.3s)
  ✓   78 recorridos/integraciones.spec.ts:173:1 › la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar (1.1s)
  ✓   79 recorridos/integraciones.spec.ts:237:1 › puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor (645ms)
  ✓   80 recorridos/integraciones.spec.ts:303:1 › cada servicio conserva su nombre y tiene un símbolo propio al recorrer las conexiones (332ms)
  ✓   81 recorridos/integraciones.spec.ts:342:1 › desde el enlace de un servicio llego a su acción con el teclado y puedo cambiar de proveedor (979ms)
  ✓   82 recorridos/lectura.spec.ts:31:1 › la orden de ver folios deja el foco visible en el panel (395ms)
  ✓   83 recorridos/lectura.spec.ts:45:1 › el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres (1.3s)
  ✓   84 recorridos/lectura.spec.ts:60:1 › una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior (2.3s)
  ✓   85 recorridos/lectura.spec.ts:82:1 › se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno (2.5s)
  ✓   86 recorridos/lectura.spec.ts:108:1 › la paleta sin selección protege el borrador y permite desactivar la barra (349ms)
  ✓   87 recorridos/lectura.spec.ts:129:1 › la leyenda del atajo mantiene contraste al pasar el puntero (464ms)
  ✓   88 recorridos/lectura.spec.ts:135:1 › la acción de buscar se lee sin partir la palabra (179ms)
  ✓   89 recorridos/lectura.spec.ts:150:1 › en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar (1.3s)
  ✓   90 recorridos/listas.spec.ts:5:1 › la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos (411ms)
  ✓   91 recorridos/mesa.spec.ts:4:1 › la mesa permite recorrer expedientes, consulta y folios con el teclado (451ms)
  ✓   92 recorridos/mesa.spec.ts:19:1 › la preferencia se aplica antes de hidratar y respeta el sistema (514ms)
  ✓   93 recorridos/mesa.spec.ts:33:1 › en móvil ambos laterales se abren y cierran sin perder el contexto (468ms)
  ✓   94 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1440 px (896ms)
  ✓   95 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1440 px (839ms)
  ✓   96 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 1024 px (714ms)
  ✓   97 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 1024 px (843ms)
  ✓   98 recorridos/motor-resultados.spec.ts:13:3 › puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a 390 px (730ms)
  ✓   99 recorridos/motor-resultados.spec.ts:49:3 › las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a 390 px (831ms)
  ✓  100 recorridos/motor-resultados.spec.ts:113:1 › un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto (334ms)
  ✓  101 recorridos/motor-resultados.spec.ts:127:1 › la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL (700ms)
  ✓  102 recorridos/motor-resultados.spec.ts:159:1 › el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica (477ms)
  ✓  103 recorridos/motor.spec.ts:6:1 › la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba (322ms)
  ✓  104 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1440 px (1.2s)
  ✓  105 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 1024 px (1.3s)
  ✓  106 recorridos/motor.spec.ts:31:3 › puedo revisar el avance y las menciones de la página a 390 px (1.2s)
  ✓  107 recorridos/motor.spec.ts:60:1 › puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión (480ms)
  ✓  108 recorridos/motor.spec.ts:107:1 › la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo (783ms)
  ✓  109 recorridos/motor.spec.ts:142:1 › tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto (371ms)
  ✓  110 recorridos/normas.spec.ts:4:1 › del título al índice y del artículo al cambio de redacción (1.1s)
  ✓  111 recorridos/normas.spec.ts:38:1 › la regla del folio conserva cuál se aplicó al comparar con otra (1.7s)
  ✓  112 recorridos/normas.spec.ts:53:1 › la candidata de la abstención abre el visor propio (1.2s)
  ✓  113 recorridos/normas.spec.ts:64:1 › el índice móvil permite saltar al artículo sin escribir el id de bloque (499ms)
  ✓  114 recorridos/normas.spec.ts:73:1 › pedir el texto sin índice no confunde el articulado con una coincidencia de título (155ms)
  ✓  115 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1440 px (1.4s)
  ✓  116 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 1024 px (1.4s)
  ✓  117 recorridos/paginas.spec.ts:5:3 › método, selección de normas e índice legal accesibles a 390 px (1.3s)
  ✓  118 recorridos/paginas.spec.ts:46:1 › el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro (546ms)
  ✓  119 recorridos/paginas.spec.ts:68:1 › sin permiso de portapapeles deja seleccionada la URL exacta del apartado (318ms)
  ✓  120 recorridos/paginas.spec.ts:87:1 › desde el índice del expediente se llega a las notas y a la actividad (742ms)
  ✓  121 recorridos/permisos-pendientes.spec.ts:70:3 › Importar correo conserva el formulario al revisar cada permiso en otra pestaña (368ms)
  ✓  122 recorridos/permisos-pendientes.spec.ts:70:3 › Añadir cliente conserva el formulario al revisar cada permiso en otra pestaña (354ms)
  ✓  123 recorridos/permisos-pendientes.spec.ts:93:1 › un selector sin permiso no abandona el expediente ni empieza una autorización automática (322ms)
  ✓  124 recorridos/permisos-pendientes.spec.ts:150:1 › puedo cancelar la espera del selector sin iniciar otro permiso ni recuperar el título al reabrir (315ms)
  ✓  125 recorridos/permisos-pendientes.spec.ts:193:1 › los símbolos del selector son locales y el teclado permite cambiar de cuenta en tema oscuro (654ms)
  ✓  126 recorridos/portada.spec.ts:4:1 › la portada lleva a los límites del método y a la mesa (829ms)
  ✓  127 recorridos/portada.spec.ts:16:1 › el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta (596ms)
  ✓  128 recorridos/portada.spec.ts:39:1 › la portada conserva sus acciones y sus avisos en móvil y modo oscuro (869ms)
  ✓  129 recorridos/portada.spec.ts:62:1 › desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme (332ms)
  ✓  130 recorridos/portada.spec.ts:77:1 › se puede preparar una cita del ejemplo con el literal, la norma y las fechas (314ms)
  ✓  131 recorridos/portada.spec.ts:101:1 › una segunda grabación explica una abstención y ofrece la candidata sin enviar datos (677ms)
  ✓  132 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1440 px (2.3s)
  ✓  133 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 1024 px (2.2s)
  ✓  134 recorridos/redaccion.spec.ts:19:3 › redacto con los literales del expediente y recupero el borrador privado a 390 px (2.1s)
  ✓  135 recorridos/redaccion.spec.ts:75:1 › puedo empezar sin una consulta y un segundo editor no puede pisar el borrador (604ms)
  ✓  136 recorridos/redaccion.spec.ts:97:1 › el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan (1.6s)
  ✓  137 recorridos/redaccion.spec.ts:128:1 › puedo descartar una versión propia de forma expresa sin borrar el asunto (581ms)
  ✓  138 recorridos/redaccion.spec.ts:148:1 › en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita (1.6s)
  ✓  139 recorridos/reuniones.spec.ts:28:1 › la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador (437ms)
  ✓  140 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1440 px (996ms)
  ✓  141 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 1024 px (985ms)
  ✓  142 recorridos/visor.spec.ts:45:3 › solo la referencia seleccionada viaja a la copia local desde el PDF a 390 px (936ms)
  ✓  143 recorridos/visor.spec.ts:82:1 › puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua (938ms)
  ✓  144 recorridos/visor.spec.ts:101:1 › puedo arrastrar el puntero sobre la línea impresa y quitar la selección (800ms)
  ✓  145 recorridos/visor.spec.ts:120:1 › privacidad explica qué se consulta desde el visor y limita las subidas a la demostración (162ms)
  ✓  146 recorridos/visor.spec.ts:128:1 › si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar (981ms)

  146 passed (2.1m)
[rc=0]
```
