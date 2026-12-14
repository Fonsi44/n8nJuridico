# F4-ALCANCE

## Skills usadas

- encargo-codex para distinguir el trabajo del carril de la integración reservada al coordinador.
- superpowers:test-driven-development para reproducir primero el fallo con las tres grabaciones y ampliar los casos antes del cambio.
- superpowers:systematic-debugging para aislar el HTTP 503 con fecha aparente, el estado reutilizado y el JSON de una petición ya abortada.
- superpowers:verification-before-completion para comprobar el alcance de cada prueba, los códigos de salida y la mutación por fuente.

## Bloqueado

Queda reservada a coordinación la ejecución real de Playwright con puertos asignados y grabaciones locales. El listado no comprueba el POST único, el diálogo, el foco, las capturas ni la accesibilidad en navegador. La revisión de la página de método también queda en su carril.

## Cambiado

- `web/componentes/chat/Resultado.tsx` muestra una región con título propio por turno, avisos conservados y atribuciones únicas por norma citada o candidata.
- `web/componentes/chat/FechaCopia.tsx` valida HTTP y fecha, reinicia la espera por ruta y aborta y descarta respuestas tardías.
- `web/pruebas/chat-alcance.test.tsx` ejercita las tres grabaciones, variaciones del contrato, errores, carreras y cambio de hoja con HTTP controlado.
- `web/recorridos/chat.spec.ts` comprueba el alcance en cuatro recorridos y registra únicamente métodos de /api/chat en móvil, con retirada del observador en finally.
- `tmp_codex/RESULTADO.md` recoge decisiones y evidencia.

## Encontrado

- HEAD inicial `046eff4`. Las búsquedas de projectmem no dieron coincidencias y el precheck no dio avisos. El rojo inicial falló por ausencia de la región accesible. Al ampliar la prueba fallaron 9 de 13 casos, incluidos el 503 y las dos carreras.
- La fecha corresponde al momento de mostrar el turno. El máximo general se limita a abstenciones sin candidata y lleva la advertencia de su alcance. Se conserva el primer título por id. La selección de citas procede de foliar y excluye la norma modificadora y las referencias retiradas.
- La clave de la ruta separa cada montaje incluso al volver a A. La señal se comprueba tras el GET y tras leer el JSON. La prueba de hoja distingue el sello controlado del 29 de febrero de 2024 de referencia y vigencia. Solo se observaron lecturas de copia y de bloques al cambiar de folio en jsdom.
- La comprobación estática del encargo ya da `true true` en los tres casos. Solo comprueba encabezado y espera. Sin cambios de contrato, búsquedas, mediciones ni núcleo.

## Órdenes ejecutadas

Desde la raíz, con TMPDIR en tmp_codex y límite de 290 segundos por orden de prueba. Salidas en tmp_codex/salidas. Los comandos de consulta de projectmem se ejecutaron desde el repo principal. Las pruebas Vitest y Stryker por cola usaron GIT_DIR=/nonexistent.

- `pwd`, `git status --short`, `git rev-parse --short HEAD`, `git diff --stat`, `git diff --check`, `mkdir -p tmp_codex/salidas`, `node -v`, `pnpm -v` y `node herramientas/pesado.mjs estado` dieron rc 0.
- Lecturas locales con head, tail, grep, rg, sed, cat y find, rc 0 en las consultas de contenido. Las búsquedas sin coincidencias dieron rc 1, incluidas las de memoria y los patrones iniciales de decisiones y configuración de formato. Se localizó docs/DECISIONES.md. La consulta de web/reports/mutation previa al primer informe no encontró el directorio.
- Edición de los cuatro archivos con Python, cat y sed, rc 0. Una edición de la prueba con sed generó transitoriamente una copia .bak junto a ella que se movió a tmp_codex/previo.txt con mv, rc 0. El informe inicial de Stryker se conservó con cp en salidas/mutacion1.txt, rc 0.
- Inspección de grabaciones con `cd web && node --import tsx -e …` y lectura del JSON de Stryker con Node, rc 0. La reproducción estática completa figura en el registro siguiente.
- La primera mutación terminó con rc 0 global, pero FechaCopia solo alcanzó 15/18 (83,33 %). Sobrevivió la escritura de un error de una petición cancelada. Se añadió una prueba en StrictMode que conserva el sello activo cuando rechaza el primer efecto y se ampliaron las comprobaciones de títulos. No se modificó producción tras el build.

Registro de tandas con nombre de salida, rc y orden. Los rc 1 de rojo y rojo2 son los fallos previstos. Los rc 124 de mutacion2 y suite2 corresponden al límite externo de 290 segundos con carga concurrente. Se repitieron por separado. Se limpió el directorio temporal de la mutación interrumpida tras verificar la hora y las dos fuentes instrumentadas.

```text
alcance  rc=0  rg -ni 'alcance visible|fuentes cubiertas|fecha de la copia|recorrido móvil' docs/
brief  rc=0  cd /Users/fonsi/Documents/n8nJuridico && pjm brief
p1  rc=0  cd /Users/fonsi/Documents/n8nJuridico && pjm search 'alcance visible'
p2  rc=0  cd /Users/fonsi/Documents/n8nJuridico && pjm search 'fecha de copia'
pre  rc=0  cd /Users/fonsi/Documents/n8nJuridico && pjm precheck web/componentes/chat/Resultado.tsx
rojo  rc=1  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/chat-alcance.test.tsx pruebas/flujo.test.ts pruebas/copia.test.ts
formato  rc=0  pnpm -C web exec prettier --write pruebas/chat-alcance.test.tsx recorridos/chat.spec.ts
tipos0  rc=0  pnpm -C web typecheck
rojo2  rc=1  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/chat-alcance.test.tsx pruebas/flujo.test.ts pruebas/copia.test.ts
formato2  rc=0  pnpm -C web exec prettier --write componentes/chat/Resultado.tsx componentes/chat/FechaCopia.tsx
tipos  rc=0  pnpm -C web typecheck
verde  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/chat-alcance.test.tsx pruebas/flujo.test.ts pruebas/copia.test.ts
lint  rc=0  pnpm -C web lint
listado  rc=0  pnpm -C web exec playwright test --list
formato3  rc=0  pnpm -C web exec prettier --print-width 100 --write componentes/chat/Resultado.tsx componentes/chat/FechaCopia.tsx pruebas/chat-alcance.test.tsx recorridos/chat.spec.ts
focal  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/chat-alcance.test.tsx pruebas/flujo.test.ts pruebas/copia.test.ts
tipos2  rc=0  pnpm -C web typecheck
lint2  rc=0  pnpm -C web lint
listado2  rc=0  pnpm -C web exec playwright test --list
estatico  rc=0  cd web && TSX_DISABLE_CACHE=1 node --import tsx -e 'const {createElement}=require("react"),{renderToStaticMarkup}=require("react-dom/server"),{Resultado}=require("./componentes/chat/Resultado.tsx"),{decodificar}=require("./lib/chat/flujo.ts");for(const n of ["respuesta","abstencion","abstencion-auditoria"]){const resultado=decodificar()(require("node:fs").readFileSync("fixtures/chat-"+n+".sse"));const html=renderToStaticMarkup(createElement(Resultado,{turno:{pregunta:"Prueba",resultado},seleccionar(){}}));console.log(n,html.includes("Alcance de la consulta"),html.includes("Actualizando la fecha de la copia"))}'
mutacion  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/chat/Resultado.tsx,componentes/chat/FechaCopia.tsx
build  rc=0  node herramientas/pesado.mjs ejecutar -- pnpm -C web build
suite  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
formato4  rc=0  pnpm -C web exec prettier --print-width 100 --write pruebas/chat-alcance.test.tsx
tipos3  rc=0  pnpm -C web typecheck
focal2  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/chat-alcance.test.tsx pruebas/flujo.test.ts pruebas/copia.test.ts
lint3  rc=0  pnpm -C web lint
mutacion2  rc=124  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/chat/Resultado.tsx,componentes/chat/FechaCopia.tsx
suite2  rc=124  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
mutacion3  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/chat/Resultado.tsx,componentes/chat/FechaCopia.tsx
limpieza  rc=0  node -e 'require("node:fs").rmSync("web/.stryker-tmp/sandbox-5qAGGJ",{recursive:true})'
estado  rc=0  git status --short
diff  rc=0  git diff --check
suite3  rc=0  GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
```

### Resultados finales

- Componentes y pruebas de flujo y copia con GIT_DIR=/nonexistent, 24/24 en 3 archivos. De ellas 17 son de chat-alcance. Suite Vitest completa, 495/495 en 52 archivos.
- TypeScript, ESLint, build y git diff --check terminaron con rc 0.
- Stryker registró 85 mutantes, 23 errores de compilación excluidos, 59 detectados de 62 válidos y cero tiempos agotados. FechaCopia alcanzó 16/18 (88,89 %) y Resultado 43/44 (97,73 %). Sobrevivieron la guarda de éxito tras JSON, la sustitución de [ruta] por [] y prefetch a true. El montaje por clave también aísla estados antiguos. El enlace mantiene prefetch={false}.
- Playwright descubrió 146 pruebas en 30 archivos, incluidas las cuatro de chat. No se arrancaron servidores ni se ejecutaron recorridos. Sin commit.

Siguiente paso: Coordinación ejecutará `pnpm -C web exec playwright test recorridos/chat.spec.ts recorridos/lectura.spec.ts` y `pnpm -C web exec playwright test` con puertos reservados y grabaciones locales para acreditar el POST único y el recorrido completo.
