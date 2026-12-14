# F0-RESERVASC · #0168

## Skills usadas

- superpowers:test-driven-development para reproducir el fallo sobre A+B con la propiedad y las dos pruebas de Postgres antes de editar el producto.
- superpowers:verification-before-completion para contrastar el verde focal, la verificación, el informe JSON de mutación y los dos diffs.
- Revisé las descripciones de .agents/skills. Las tres corresponden a coordinación o al cierre de Claude. Codex entrega este recibo.

## Bloqueado

Nada pendiente. La primera ejecución intentó reinstalar dependencias y falló por acceso al registro. Comprobé que los lockfiles coinciden y recuperé node_modules desde el repo principal. El segundo intento falló con EPERM al crear la cola en la caché global. La situé en tmp_codex/pesado.

## Cambiado

- src/llm/budget.ts — settle captura la longitud inicial, lee cada índice y proyecta los cinco campos en objetos nuevos dentro de un array ordinario antes de consultar Postgres. Mantiene el redondeo y la sentencia atómica.
- tests/llm/reserva.test.ts — guarda común para 7 casos de A, 2 de B y 2 de C. Añadí 14 propiedades en la frontera SQL y las dos pruebas de fallo y reintento en Postgres. Se mantienen las guardas anteriores a A.

## Encontrado

- En A+B se perdían los 45 micros del ejemplo [[450]] en décimas de micro con subclase, map reemplazado o especie manipulada en ambas vías. El map reemplazado también permitía liquidar sin leer el segundo cargo ilegible.
- El oráculo calcula el techo desde décimas enteras antes de alterar la lista. Semilla 168, 100 ejecuciones por propiedad, incluidos duplicados, vacío y orden no monótono. Además de los seis modos de la mesa probé una lista que crece al leer el primer índice.
- En ambas vías, tras el fallo se conserva la identidad completa, sin asientos ni avisos. Reintentar sobre la misma reserva de 60 asienta 15 y 30, retira la reserva, avisa una vez con 45n y permite reservar 55 pero no 56 de un tope de 100.
- Solo Postgres efímero del envoltorio. Los cambios de A+B quedan en el índice y los de C sin preparar. Sin commits.
- Stryker obtuvo 88/93 = 94,62 %. Cero tiempos agotados y cero sin cobertura. Los 27 errores son de compilación y quedan fuera del denominador de Stryker. Los cinco supervivientes están en las líneas 80, 142, 145, 146 y 157, fuera de la proyección.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas/c-<nombre>.txt. Duraciones de pared en segundos. Todas las tandas con TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se añadió pnpm_config_verify_deps_before_run=false y desde rojo3 N8N_PESADO_DIR="$TMPDIR/pesado".

- mkdir -p tmp_codex/salidas y lecturas locales con context-mode de AGENTS.md, docs/README.md, skills, guía Vitest de Next, reglas de la mesa, código, migración, configuración y registros previos — 0, menos de 1 s por consulta. Las búsquedas de 5433 en verificar.mjs y storeDir en .modules.yaml dieron 1 por falta de coincidencia. El control de destino está en herramientas/lib/postgres.mjs.
- test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3 — 0 antes de cada tanda, menos de 1 s.
- Focal en cada intento — timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
  - rojo — 1, 87 s, sin tests por dependencia.
  - cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml — 0, menos de 1 s.
  - copia — timeout -k 8 280 cp -RP /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/ — 0, 31 s.
  - rojo2 — 1, 2 s, sin tests por EPERM de la cola.
  - rojo3 — 1, 10 s, 8 fallos esperados y 146 correctos.
  - rojo4 — 1, 10 s, 8 fallos esperados y 148 correctos tras añadir crecimiento y conservar el primer contraejemplo.
  - verde — 0, 10 s, 156/156 en 3 archivos.
- verificar — timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes — 0, 28 s, 87 archivos, 2035 correctos, 3 omitidos, 0 fallos. Reserva 45/45. Cobertura de budget.ts 100 % en las cuatro métricas.
- mutar — timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts — 0, 168 s, 712 pruebas iniciales, 94,62 %.
- git diff --check — 0, menos de 1 s.
- git diff --cached --check — 0, menos de 1 s.
- git status --short, git diff --stat y lectura con node del JSON de Stryker — 0, menos de 1 s, dos archivos MM y 120 mutantes clasificados.

Siguiente paso: coordinación audita el acumulado A+B+C y decide su integración.
