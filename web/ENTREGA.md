# Entrega de Cotejo

Trabajo en la rama `codex/web-workspace` a partir de `d1f3178`. Solo se versiona `web/`. No se ha invocado al núcleo ni a servicios jurídicos o de modelos. La comprobación de conectividad de Postgres se limitó a identidad y permisos, con el entorno cargado por Node y sin volcar datos de conexión. El registro de npm respondió a las consultas de versión.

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
