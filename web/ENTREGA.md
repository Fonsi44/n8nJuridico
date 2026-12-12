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
