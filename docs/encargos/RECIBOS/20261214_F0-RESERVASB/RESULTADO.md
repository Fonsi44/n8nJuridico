# F0-RESERVASB · #0168

## Skills usadas

- superpowers:using-superpowers para seleccionar las guías aplicables al ejecutor.
- superpowers:test-driven-development para comprobar las dos regresiones en rojo sobre el índice inicial antes de cambiar settle y repetirlas en verde.
- superpowers:verification-before-completion para contrastar salidas, recuentos, informe de mutaciones y estado del índice.

## Bloqueado

Nada pendiente. El primer intento focal falló antes de Vitest por descarga automática de pnpm denegada con EPERM. El primer Stryker alcanzó el límite de 280 s. Ambas comprobaciones terminaron al repetirlas.

## Cambiado

- src/llm/budget.ts — settle proyecta solo provider, model, inTok, outTok y micros(eur, true).toString(). Se mantienen el SQL atómico y el callback posterior para liquidación ordinaria y conciliación.
- tests/llm/reserva.test.ts — dos casos independientes con conPostgres y guarda DATABASE_URL y N8N_VERIFICAR === '1'. Verifican fila única, desaparición de la reserva de 60, aviso único de 45n y saldo de 55 sobre 100, con rechazo de 56 y admisión de 55.

## Encontrado

- La revisión de coordinación estaba en el repositorio principal. El índice previo se conservó íntegro, comprobado con git ls-files -s antes y después. Los dos cambios adicionales quedan sin preparar. Sin commit.
- Rojo efectivo b-rojo2 con Postgres efímero del envoltorio en 127.0.0.1:5433. Tres archivos, 138 aprobadas y solo dos fallos de 140, sin omisiones. Se invocó toJSON una vez y el campo adicional 1n provocó TypeError en JSON.stringify.
- Verde b-verde con el mismo envoltorio. Tres archivos, 140/140, incluidas las 29 pruebas de reserva, sin omisiones. En los dos casos se asientan 0,000045 € con proveedor, modelo y tokens exactos. El espía toJSON queda a cero.
- b-verificar superó tipos, lint, cobertura y duplicación. 87 archivos, 2019 aprobadas, 0 fallos y 3 omitidas de 2022 por guardas de plataforma y sandbox en tests/expediente/adaptadores/trabajador-aislado.test.ts. Cobertura de budget.ts del 100 % en las cuatro métricas. Dos clones informados. Pruebas live excluidas.
- b-mutar2 solo sobre src/llm/budget.ts. 696 pruebas iniciales, 115 mutantes, 24 descartados por compilación, 86 muertos de 91 válidos, 5 supervivientes en líneas 76, 138, 141, 142 y 153, 0 sin cobertura y 0 por tiempo agotado. 94,51 % frente al 85 % exigido. No se contabilizó la ejecución interrumpida.

## Órdenes ejecutadas

Inspecciones agrupadas con context-mode, rc 0 por bloque, sin cronometraje individual. ctx_resume sin sesión previa. pwd, mkdir -p tmp_codex/salidas, git status --short, git diff --cached --stat, git diff --stat, git ls-files, command -v, pnpm --version, ls, wc, find, cat, grep, head, tail, sed y node -e para revisar instrucciones, mapa, skills, guía Vitest de Next, revisión, código, migración, configuración, registros e informe JSON. Sin REVISION.md local, leída en el principal. En /Users/fonsi/Documents/n8nJuridico se consultaron pjm brief, pjm search "0168" y pjm precheck para ambos archivos. cmp de package.json y pnpm-lock.yaml con el principal dio rc 0 en ambos. Tres apply_patch correctos, dos para las pruebas antes del rojo y uno para producción.

Cada orden de abajo pasó el control de ausencia de .env.local y web/.env.local incluidos enlaces, rc 0. Entorno TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Tras restaurar node_modules desde el principal se usaron pnpm_config_verify_deps_before_run=false, npm_config_verify_deps_before_run=false, pnpm_config_offline=true, npm_config_offline=true y N8N_PESADO_DIR="$PWD/tmp_codex/pesado". Ejecuciones secuenciales. Salidas en tmp_codex/salidas/b-*.txt.

```
b-rojo | rc 1 | 78 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
b-copia | rc 0 | 48 s | timeout -k 8 280 cp -RP /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
b-rojo2 | rc 1 | 40 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
b-verde | rc 0 | 46 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
b-verificar | rc 0 | 22 s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
b-mutar | rc 124 | 280 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
b-mutar2 | rc 0 | 69 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
b-diff | rc 0 | 0 s | git diff --check
b-indice | rc 0 | 0 s | git diff --cached --check
```

Siguiente paso: coordinación puede auditar el diff acumulado de F0-RESERVAS y F0-RESERVASB.
