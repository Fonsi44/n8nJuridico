# F0-CONEXION · #0187

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir el fallo en memoria y Postgres antes de tocar el proveedor y volver a probarlo tras el cambio.
- superpowers:verification-before-completion para comprobar la guarda, las pruebas, el JSON de Stryker y los diffs finales.
- cierre-de-sesion para el cierre de Codex mediante este recibo.

## Bloqueado

Nada pendiente. El worktree carecía de dependencias instaladas. Tras comprobar que coincidían package.json y pnpm-lock.yaml, copié localmente las dependencias ya instaladas en el repo principal. La cola predeterminada de pesado dio EPERM. Usé N8N_PESADO_DIR en tmp_codex y ejecuté las comprobaciones en serie. Sin API, gasto real, medición ni commits.

## Cambiado

- src/llm/anthropic.ts — La captura común deja pendiente cada APIConnectionError, incluido el timeout del SDK. Extraje la liberación con bloqueo por fallo para mantener la complejidad permitida.
- tests/llm/provider.test.ts — Cubre retención, reintento normal y beta, agotamiento, privacidad, saldo, bloqueo ante fallo de liberación HTTP y conciliación con dos topes en esquemas aislados.
- tests/llm/reserva.test.ts — Solo líneas 665, 672 y 687. Los dos controles de liberación usan HTTP 500 y la causa esperada es InternalServerError con estado 500.

## Encontrado

- Rojo previo. Se llamó una vez a release al desconectar. En Postgres solo quedaba la segunda reserva al reintentar y el tope de una llamada permitía una segunda respuesta.
- Conservé las demoras y la política de reintentos. HTTP 408 sigue liberando sin reintento. El timeout del SDK conserva la reserva. Se mantiene la liberación anterior para errores ajenos a APIConnectionError.
- Con importes simulados en microeuros, cada reserva ocupa 3072. Con tope 8000, el segundo intento carga 3150 y quedan 1778 disponibles. La confirmación externa simulada de 90 deja 4760. Con tope 4000, solo se invoca una vez al cliente, el libro queda vacío y hay 928 disponibles. Tras confirmar coste cero vuelven a estar disponibles 4000. Repetir la conciliación por id, micros y fecha UTC con seis decimales falla con «Reserva ausente» y conserva los asientos.
- Stryker completo sobre anthropic.ts. El JSON contiene 179 mutantes, 86 errores de compilación, 84 muertos, 6 supervivientes, 1 sin cobertura y 2 tiempos agotados. Resultado exigido 84 / (84 + 6 + 1 + 2) = 90,32 %. Stryker indica 92,47 % al sumar los dos tiempos agotados al numerador. Los tres mutantes puntuables de la condición de la línea 189 murieron. No se usaron tramos.

## Órdenes ejecutadas

Preparación y lectura agrupadas por paso. Las consultas se filtraron con context-mode. En tmp_codex/salidas/ queda la salida de cada tanda y en tmp_codex/tiempos.txt los tiempos de pared en segundos enteros.

- ctx_resume, pwd, mkdir -p tmp_codex/salidas, git status --short, lectura de AGENTS.md, docs/README.md, skills, eval/PRERREGISTRO.md, respuesta de mesa, proveedor, presupuesto, pruebas, SDK y envoltorios mediante grep, awk, sed, find y wc — 0 en las consultas agrupadas. La guía Vitest de Next se consultó en web/node_modules del principal por ausencia local. pjm search "0187" desde el principal no devolvió coincidencias.
- ls de dependencias ausentes — 1. docker ps filtrado por 5433, node -v y pnpm -v — 0. pnpm exec vitest --version inicial — 1 por instalación automática sin acceso. cmp de manifiesto y lockfile y timeout 100 cp -R del node_modules del principal al local — 0, 20 s. timeout 10 env pnpm_config_verify_deps_before_run=false pnpm exec vitest --version — 0, <1 s.
- Exporté TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false, N8N_LIVE=0 y pnpm_config_verify_deps_before_run=false. Desde rojo2 también N8N_PESADO_DIR="$TMPDIR/pesado". Guarda repetida antes de las comprobaciones — 0, <1 s.

```sh
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3

# rojo 1/0 s por EPERM, rojo2 1/2 s por la regresión esperada, 1 fallo y 108 omitidas
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm test tests/llm/provider.test.ts -t 'reintenta una conexión fallida'
# rojoPg 1/3 s, 2 fallos esperados y 167 omitidas
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'conexión con reserva en Postgres'
# skip 0/1 s y skip3 0/2 s, 112 omitidas por filtro y guarda, ninguna ejecutada
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/provider.test.ts -t 'conexión con reserva en Postgres'
# focal 1/11 s, 168 pasan y falla el caso beta por faltar advisor:true en la prueba
# focal2 0/10 s y focal3 0/10 s, 169 de 169 en dos archivos, incluidos ambos casos de Postgres
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/provider.test.ts tests/llm/reserva.test.ts
# verificar2 1/7 s, complejidad 11 en complete y la prueba PG. Tras simplificar, verificar3 0/15 s
# 88 archivos, 2166 pasan y 3 omitidas, typecheck y lint correctos
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
# conf 0/0 s
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/llm/provider.test.ts", "tests/llm/reserva.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
# mutar 0/70 s, 169 pruebas iniciales, 90,32 % estricto
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts tmp_codex/focal.json
# diff 0/0 s
git diff --check
# cached 0/0 s
git diff --cached --check
```

- Ediciones mediante apply_patch y python3, preparación temporal de la prueba con cat, revisión de git diff --stat y git diff --unified=0, lectura por Node de reports/mutation/mutation.json y git status --short — 0, <1 s por paso. Solo figuran los tres archivos autorizados.

Siguiente paso: auditar #0187 e integrar por coordinación. Mantener pendientes las reservas reales hasta confirmar externamente el fin de cada llamada y sus cargos.
