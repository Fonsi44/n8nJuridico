# F0-RECUPERACION

## Skills usadas

- superpowers:test-driven-development para los controles sintéticos en rojo, implementación, verde y regresión de estado desconocido.
- superpowers:verification-before-completion para comprobar la fuente final, los códigos de salida, la cobertura y la mutación focal.
- cierre-de-sesion en su modalidad Codex, con este recibo. encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Nada pendiente del alcance solicitado. Faltaban las dependencias y no se pudieron descargar. Se reutilizaron las ya instaladas del repo principal tras cotejar el lockfile. La cola predeterminada devolvió EPERM y se usó una cola local en tmp_codex. Postgres temporal del verificador en Docker local, con GITHUB_ACTIONS=false y N8N_LIVE=0.

## Cambiado

- eval/recuperacion.ts — contratos estructurales y cálculo puro por caso con motivos cerrados, relevancia por primera visita, cobertura y supervivencia.
- tests/eval/recuperacion.test.ts — 15 pruebas sintéticas de identidad, cortes, clases, UTF-8, trozos, pérdida de evidencia y ausencia de filtraciones.

## Encontrado

- La declaración congelada y ReferenciaValidada son entradas de confianza. La identidad de salida procede de la declaración y la clase de la referencia. La comparación del recorrido incluye la entrada pública completa. Para fuera y canario se espera fechaHecho nula. La réplica queda en el recorrido cotejado, sin exponerla en el resultado. F0-AGREGADOS deberá mantener la asociación con el manifiesto.
- Cada visita identifica la versión con su huella. Una huella distinta en el mismo bloque solo obtiene grado 1. Se limita la selección a limites.evidencias antes del corte de cinco. Un corte válido conserva las listas. Un estado desconocido se invalida incluso en casos sin métricas.
- Cada evidencia aporta la copia íntegra observada, el texto efectivamente entregado con su prefijo y el inicio en bytes dentro de la copia. Se contrasta el fragmento completo. El ordinal se comprueba sobre la copia con líneas vacías. Cada trozo lleva también parte positiva y SHA-256 del texto prefijado, como en src/indice/trozos.ts. La ausencia de lista equivale a no observado, una lista vacía a cero.
- Verificador y redactor se contrastan por separado con los pasajes seleccionados de la misma respuesta. «ambos» mide su intersección. El denominador siempre es el conjunto requerido. Sin captura, oráculo, datos reales, agregados ni cambios de producto.
- La puerta de duplicación informó de dos coincidencias en archivos preexistentes ajenos. El único timeout de mutación corresponde a invertir el incremento del bucle del ideal. Sobrevivieron ocho mutantes relativos al párrafo y los límites del fragmento. No se modificaron umbrales.

## Órdenes ejecutadas

Se usó context-mode para consultas y salidas extensas. Registros de ejecución en tmp_codex/salidas/*.txt y códigos en tmp_codex/estados. Las escrituras de código, pruebas y recibo terminaron con 0.

- ctx_resume, git status --short, lecturas con awk, grep, sed, head, rg y find de AGENTS.md, docs/README.md, protocolo, skills, guía Vitest de Next, referencias, pruebas, índice y configuración — 0 en las consultas de contenido. Los sondeos de node_modules y sus binarios dieron 1 al faltar. ps devolvió EPERM.
- (cd /Users/fonsi/Documents/n8nJuridico && pjm precheck eval/recuperacion.ts) — 0, sin avisos. docker ps y comprobación del puerto 5433 — 0.
- export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 — 0. mkdir -p tmp_codex/salidas — 0.
- test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local — 0 antes de las comprobaciones.
- timeout -k 8 280 pnpm install --frozen-lockfile --offline — 1, faltaba un paquete.
- timeout -k 8 280 pnpm install --frozen-lockfile --store-dir "$TMPDIR/store" — 1, red denegada.
- cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml — 0.
- timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/ — 0 según la salida de copia. pnpm intentó reinstalar al ejecutar la prueba y faltaban binarios locales.
- base=/Users/fonsi/Documents/n8nJuridico/node_modules; ln -s "$base/.pnpm" node_modules/.pnpm; cp -R "$base"/.bin "$base"/.modules.yaml "$base"/* node_modules/ — 0. node_modules/.bin/vitest --version — 0, 5.1.2. Enlace de dependencias en node_modules ignorado.
- export pnpm_config_verify_deps_before_run=false — 0 desde rojo2 para evitar reinstalaciones. export N8N_PESADO_DIR="$PWD/tmp_codex/pesado" — 0 desde rojo3 por EPERM.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts — rojo 1 por instalación, rojo2 1 por permisos de cola, rojo3 y rojo4 1 por módulo aún inexistente, verde 0 con 13 pruebas, rojo5 1 con 14 verdes y fallo esperado por estado desconocido, final-focal 0 con 15 de 15.
- timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes — verificar 2 por tipo ensanchado, verificar2 1 por complejidad, verificar3 0 con 2306 aprobadas, final-verificar 0 con 90 archivos, 2308 aprobadas y 3 omitidas. Cobertura de recuperacion.ts del 100 % en sentencias, ramas, funciones y líneas.
- node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/recuperacion.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));' — 0 en config y final-config.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json — 0 en mutar (89,88 %, 264 mutantes) y final-mutar (95,29 %, 269 mutantes, umbral 85 %). Ejecuciones completas, una por vez, sin tramos.
- node con cotejo de reports/mutation/mutation.json, fuente y tmp_codex/focal.json — 0. Único archivo eval/recuperacion.ts idéntico a la fuente final, única prueba tests/eval/recuperacion.test.ts. De los 269 instrumentados, 161 eliminados, 1 timeout, 8 supervivientes, 0 sin cobertura y 99 errores de compilación de mutantes excluidos por Stryker.
- git diff --check — 0. git diff --cached --check — 0. Comprobación directa de espacios finales en ambos archivos nuevos con Node — 0. git status --short — 0, solo los dos archivos autorizados sin seguimiento.

Siguiente paso: auditar los dos archivos y la interfaz para F0-AGREGADOS antes de integrar.
