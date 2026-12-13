# G-CONCILIACION · Carril B · 13/12/2026

Base local `9f5a9dc`. Las tres órdenes de aceptación terminaron con rc 0. La condición de ejecución sin tráfico externo quedó incumplida por la instalación automática de dependencias durante el rojo.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables. Las tres skills del repositorio reservan el lanzamiento, la integración y el cierre de Claude al coordinador. Para Codex indican este recibo.
- `superpowers:test-driven-development` y su guía de pruebas para exigir el módulo ausente antes de implementarlo, comprobar el verde y refactorizar.
- `superpowers:systematic-debugging` para identificar la causa de la complejidad 15, aislar el cotejo y comprobar las opciones efectivas de pnpm 12.
- `superpowers:verification-before-completion` para comprobar los códigos finales, la cobertura por archivo, los estados de Stryker y los archivos pendientes.

## Bloqueado

- No se puede certificar «sin tráfico». Faltaba `node_modules`. Copié las dependencias del repo principal con el mismo lockfile y establecí `npm_config_offline=true` y `COREPACK_ENABLE_NETWORK=0`. La primera ejecución de pnpm 12.8.1 volvió a instalar dependencias y registró GET a registry.npmjs.org y 643 paquetes descargados en `tmp_codex/salidas/rojo.txt`. Corregí el prefijo a `pnpm_config_offline=true` y fijé `pnpm_config_verify_deps_before_run=false` para evitar otra instalación implícita. Comprobé los valores efectivos con pnpm. La descarga inicial ya se había producido. No llamé a Anthropic ni ejecuté pruebas live.
- No hay bloqueos técnicos pendientes de las tres órdenes. La garantía operativa de cero peticiones externas sin aprobación de la spec §13, línea 298, sigue pendiente de G-PROXY y del despliegue. Esta entrega prueba la comparación de dos instantáneas sintéticas.

## Cambiado

- `src/salida/conciliacion.ts` incorpora los tres tipos, la validación estricta, la conciliación por id y la lectura secuencial con copia.
- `tests/salida/conciliacion.test.ts` aporta 36 casos con dictámenes completos, bytes sintéticos, entradas congeladas, fuentes diferidas y fallos sin datos.
- `tmp_codex/RESULTADO.md` recoge decisiones, incidencias y comprobaciones.

## Encontrado

- Mantengo como sobrante toda observación sin autorización consumida. Cuando existe una sola marca por lado, una diferencia también figura en distintas. Si hay autorizaciones repetidas, basta que una esté consumida para no marcar sobrante, pero el duplicado siempre invalida y nunca se elige una pareja arbitraria.
- Una faltante sin consumo sigue visible y por sí sola permite conformidad. La consumida ausente la impide. Las dos listas se agrupan antes de recorrer la unión de ids ordenada. Solo se devuelven ids y el booleano.
- Zod valida UUID en minúsculas, los dos destinos de registro.ts, SHA-256 hexadecimal minúsculo, entero seguro no negativo y consumo booleano. Su primera copia conserva lista y marcas antes de leer autorizaciones. El error genérico descarta los datos de las fuentes.
- Las pruebas usan SHA-256 de bytes finales, incluidos octetos inválidos en UTF-8. Dos ids con idénticos bytes se cuentan por separado. La matriz adicional cubrió 120 combinaciones de multiplicidad, consumos y diferencias. Ningún caso observado sin autorización consumida resultó conforme.
- La puerta, el proxy, la separación real de las fuentes, el cierre del periodo y la ejecución periódica quedan fuera del cambio. No se instalaron servicios ni se modificaron controles, rama o índice.
- Se comprobó el contenedor local en 5433 y la ruta de `entornoPostgres` que exige 127.0.0.1:5433 y crea y elimina una base propia `verif_*`. Se desactivaron las variables heredadas DATABASE_URL y GITHUB_ACTIONS y se usó N8N_LIVE=0. La verificación usó el flujo temporal del repositorio. Los tests directos y Stryker se ejecutaron sin DATABASE_URL.

## Órdenes ejecutadas

Temporales con `TMPDIR="$PWD/tmp_codex"`, salidas largas en `tmp_codex/salidas/`. Las comprobaciones largas llevaron `timeout -k 6 275` o un límite inferior. Los rc de las órdenes agrupadas se indican por operación.

| Orden o consulta | rc | Resultado |
|---|---:|---|
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `ls -la tmp_codex`, `mkdir -p tmp_codex/salidas` | 0 | Worktree inicialmente limpio |
| `rg` de antecedentes de Postgres y pnpm en MEMORY.md, `sed` del antecedente T67 | 0 | Se contrastó el aislamiento con el código actual |
| `cat`, `wc`, `head`, `tail`, `sed`, `grep` de AGENTS.md, docs/README.md, trampas-encargos, skills y writing-good-tests.md | 0 | Reglas y documentación leídas |
| `sed` del plan 3 y la spec, `rg` de D7, D33, D35 y de conciliación por periodo o por petición | 0 | G-CONCILIACION antecede a G-PROXY |
| En el principal, `pjm brief` | 0 | Consulta de solo lectura |
| Primer bucle `pjm $a` para search y ambos precheck | 2 cada una | zsh pasó los argumentos juntos. Se repitieron separados |
| `pjm search "conciliación"`, `pjm precheck src/salida/conciliacion.ts`, `pjm precheck tests/salida/conciliacion.test.ts` en el principal | 0 cada una | Sin coincidencias ni avisos |
| `rg -n 'MarcaPeticion\|conciliarPeriodo\|function conciliar\(' src/salida tests/salida` | 1 | No había implementación ni pruebas |
| `head`, `sed`, `rg`, `ls` de fuentes vecinas, scripts, tsconfig, Vitest, Stryker, ESLint, jscpd y Postgres | 0 | Contratos locales y umbrales |
| `command -v`, `which docker`, `node --version`, `pnpm --version`, `uname -s`, `df -h .`, `timeout 12 docker ps --format …` | 0 | Node 24.22.2, pnpm 12.8.1 y n8njuridico-db-1 |
| `ls -ld node_modules`, `ls …/docs/01-app/03-api-reference`, `rg … .npmrc pnpm-workspace.yaml` | 1, 1, 2 | Faltaban la instalación, esa ruta antigua y .npmrc |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `timeout 150 cp -cR ../n8nJuridico/node_modules node_modules` | 0, 0 | Mismo lockfile y copia local ignorada |
| `find`, `cat`, `head`, `grep` en node_modules/next/dist/docs/app/guides/testing/vitest.md | 0 | Guía local de Vitest |
| `node herramientas/pesado.mjs estado` y lecturas acotadas de salidas | 0 | Seguimiento de la cola compartida |
| `cat > tests/salida/conciliacion.test.ts` | 0 | Pruebas escritas primero |
| `GIT_DIR=/nonexistent pnpm test -- tests/salida/conciliacion.test.ts` | 1 | Rojo esperado, Cannot find module '../../src/salida/conciliacion'. Descarga registrada en rojo.txt |
| `pnpm config get offline`, `pnpm config get verifyDepsBeforeRun` con las variables corregidas | 0, 0 | true y false |
| `node -e` y `node --input-type=module` con Zod | 0 | Rechazo de mayúsculas y campos extra |
| `cat > src/salida/conciliacion.ts` | 0 | Implementación inicial |
| `GIT_DIR=/nonexistent pnpm test tests/salida/conciliacion.test.ts` | 0 | Verde, 36 de 36 en verde.txt |
| `node_modules/.bin/eslint src/salida/conciliacion.ts tests/salida/conciliacion.test.ts` | 1 | Complejidad 15 frente a 10. Se extrajo cotejarMarcas |
| `apply_patch` de refactorización y `pnpm verificar --sin-mutantes` | 0, 0 | Primera verificación superada, verificar1.txt |
| `ls -ld reports* coverage*` | 1 | El informe de mutación todavía no existía |
| `apply_patch` de los casos duplicados y de parámetros readonly | 0, 0 | Ajustes anteriores a las verificaciones finales |
| `GIT_DIR=/nonexistent pnpm test -- tests/salida` | 0 | 1282 pasaron y 108 omitidos. El script reenvía -- a Vitest y abarcó 72 archivos, sin-git.txt |
| `GIT_DIR=/nonexistent pnpm test tests/salida` | 0 | Filtro efectivo de salida, 58 de 58 en 3 archivos, focal.txt |
| `pnpm verificar --sin-mutantes` | 0 | Typecheck, lint, cobertura y duplicados. 72 archivos, 1389 pasaron y 1 omitido. Cobertura global de líneas 99,96 %, ramas 98,31 %. Duplicación 0,07 % fuera del cambio, verificar.txt |
| `pnpm mutar --mutate src/salida/conciliacion.ts` | 0 | Solo ese archivo. 100,00 % frente al 85 % exigido. De 84 mutantes, 60 muertos y 24 errores de compilación, 0 supervivientes, 0 sin cobertura y 0 tiempos agotados, mutar.txt |
| `node --input-type=module` con assert y las 120 combinaciones sintéticas | 0 | 120 dictámenes completos coincidentes, matriz.txt |
| `node` sobre coverage/coverage-final.json y reports/mutation/mutation.json | 0 | En conciliacion.ts, 38/38 sentencias, 26/26 ramas, 7/7 funciones y estados de mutación confirmados |
| `git diff --stat`, `git diff --check`, `git ls-files --others --exclude-standard`, `git status --short` | 0 | Solo los dos archivos nuevos de producto y pruebas, sin añadir al índice |
| `cat > tmp_codex/RESULTADO.md`, comprobación de apartados y estado final | 0 | Recibo local |

Siguiente paso: el coordinador debe valorar la incidencia de descarga, auditar la clasificación de las observaciones sin consumo y reservar la acreditación operativa para G-PROXY y el despliegue.
