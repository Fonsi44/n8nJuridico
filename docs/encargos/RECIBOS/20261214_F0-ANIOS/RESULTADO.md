# F0-ANIOS · #0172

## Skills usadas

- superpowers:test-driven-development para los dos ciclos de rojo y verde.
- superpowers:verification-before-completion para la verificación completa, la mutación y el cotejo.
- cierre-de-sesion en su modalidad Codex, con este recibo. Encargo e integración corresponden al coordinador.

## Bloqueado

Sin bloqueo funcional pendiente. La orden de mutación sin segmentos agotó los 280 s más el cierre (rc 124, 68/255, 13 tiempos agotados). Se descartó la ejecución parcial entera. Se terminó por tramos, con las 78 pruebas de plan y sin tiempos agotados. El conjunto de 87 archivos de prueba se ejecutó en la verificación sin mutantes.

## Cambiado

- src/pipeline/plan.ts — Clasifica la cifra según el prefijo de artículo, la unidad, los decimales y el contexto temporal. Una lectura ambigua produce null en el turno y en la validación del historial.
- tests/pipeline/plan.test.ts — Tablas, controles de fechas y turnos y dos propiedades de 1000 casos cada una con semilla fija 20261214.

## Encontrado

- HEAD local 4629979. Sin cambios previos. Se reprodujo #0172 en esta base. No se modificaron parsePlan, los reintentos ni F4-FECHAS.
- Rojo previo al código registrado en rojo3.txt. Fallaron 19 de 78 pruebas. SMI, IVA y marcadores temporales devolvían hoy. Artº, intervalos y alternativas de artículos, decimales, EUR y € antepuesto se confundían con años. Verde de 78/78.
- Se pide precisión incluso con propuesta coincidente cuando hay ambigüedad. Se consideran indicios inmediatos SMI, IVA, en, año, ejercicio, desde, hasta, durante y para. Se conserva la lectura de cantidad con «de» o «del» en los ejemplos de importe. El criterio es léxico, sin rangos de años ni reloj real.
- Primer lint con complejidad 15/10. Se retiraron los valores predeterminados del desglose de capturas, que ya se distinguen por la alternativa del patrón. Otro rojo (1/78) mostró que «en 2015,3000 euros» consumía la segunda cifra como decimal. Se acotó a una o dos cifras decimales. Verde de 78/78.
- Verificación final sin mutantes rc 0. Typecheck y lint correctos. 87 archivos, 2036 pruebas aprobadas y 3 omitidas por condiciones de plataforma o sandbox de trabajador-aislado.test.ts. Cobertura de plan.ts 100 % en las cuatro métricas. Duplicados globales 2 (0,11 %). Sin live ni mediciones. Comprobaciones git limpias.
- Faltaban node_modules y la guía de Next local. Se consultó la guía Vitest de la instalación principal y se copiaron las dependencias ignoradas al worktree tras cotejar package.json y pnpm-lock.yaml. El primer pnpm intentó revalidar la instalación y descargar paquetes. El entorno bloqueó las peticiones al registro. Se restauró la copia y se forzó pnpm sin conexión y sin reinstalación. La cola habitual dio EPERM en context-mode y se usó el directorio de cola dentro de tmp_codex. Postgres solo por el envoltorio de producto.
- Mutación. El intento con --testFiles produjo 24,09 % y se usó solo como inventario completo. En esta versión el filtro global causa activación en tiempo de ejecución incluso para mutantes estáticos (mutant-test-planner.js, líneas 105 y 148). Sobrevivieron incluso todos los cambios de stopwords. El intento de pasar ignorePatterns por CLI se interpretó como ruta de configuración. Se copió la configuración a tmp_codex/focal.json con las demás pruebas en ignorePatterns y timeoutMS 10000, manteniendo el umbral del 85 %, la comprobación TS y la activación estática. Informes en tmp_codex/salidas/parte*.json.
- Cotejo de la fuente y el multiconjunto de claves (ruta, línea y columna de inicio y fin, operador y reemplazo) con tmp_codex/cotejar.cjs. Coincidencia exacta de 255/255, incluidos 16 multilínea. Por fuente, 193 muertos, 26 supervivientes, 35 errores de compilación y 1 error de ejecución del mutante del esquema en línea 31. Cero tiempos agotados y cero sin cobertura. 88,13 % según el denominador de Stryker (193/219), 87,73 % incluso contando el error de ejecución en el denominador (193/220).

| Líneas | rc | s | Muertos | Supervivientes | Errores | % Stryker |
|---|---:|---:|---:|---:|---:|---:|
| 1–50 | 1 | 75 | 15 | 8 | 13 | 65,22 |
| 51 | 1 | 93 | 32 | 14 | 0 | 69,57 |
| 52–84 | 0 | 242 | 61 | 4 | 15 | 93,85 |
| 85–94 | 0 | 44 | 69 | 0 | 1 | 100 |
| 95–108 | 0 | 18 | 16 | 0 | 7 | 100 |

## Órdenes ejecutadas

Las lecturas y ediciones se agrupan por paso. Las duraciones de las comprobaciones incluyen la cola y están redondeadas a segundos. Véanse los registros homónimos en tmp_codex/salidas/.

- rc 0 para ctx_resume, mkdir -p tmp_codex/salidas, git status --short, git rev-parse --short HEAD, lectura de AGENTS.md, docs/README.md, skills, guía Vitest, fuentes, pruebas y configuración con awk, grep, head, sed, find y Node. Sin página de conocimiento citada.
- rc 0 desde el principal para pjm brief, pjm search "0172", pjm precheck src/pipeline/plan.ts, pjm precheck tests/pipeline/plan.test.ts y pjm search "SMI 2019".
- rc 1 en la búsqueda inicial de node_modules y las guías ausentes. rc 0 en cmp de manifiesto y lockfile, pnpm store path, pnpm config get, node -v, pnpm -v y stryker run --help.
- rc 0 al comprobar la ausencia de .env.local y web/.env.local, incluidos enlaces, antes de las pruebas. Entorno TMPDIR=$PWD/tmp_codex, GITHUB_ACTIONS=false, N8N_LIVE=0. Desde rojo2 se añadió pnpm_config_offline=true y pnpm_config_verify_deps_before_run=false. Desde rojo3 se añadió N8N_PESADO_DIR=$PWD/tmp_codex/pesado.
- rc 0 en los parches, ajuste con Python, creación de configuración temporal y cotejador, lectura con Node de informes y escritura del recibo. La lista expandida de patrones del intento tramo1 queda en tmp_codex/ordenes.txt.

```text
deps rc=0 41s timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules .
rojo rc=1 85s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
restaurar rc=0 54s timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/ && test -x node_modules/.bin/vitest
rojo2 rc=1 1s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
rojo3 rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verde rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verificar rc=1 8s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
rojoComa rc=1 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verdeComa rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verificar2 rc=0 76s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutacion rc=124 281s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
completa rc=1 135s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts --timeoutMS 10000
tramo1 rc=1 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 --timeoutMS 10000 --ignorePatterns [lista ampliada en ordenes.txt]
parte1 rc=1 75s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json
parte2 rc=1 93s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-51 tmp_codex/focal.json
parte3 rc=0 242s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-84 tmp_codex/focal.json
parte4 rc=0 44s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:85-94 tmp_codex/focal.json
parte5 rc=0 18s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:95-108 tmp_codex/focal.json
cotejo rc=0 0s node tmp_codex/cotejar.cjs
diff rc=0 0s git diff --check
cached rc=0 0s git diff --cached --check
```

Siguiente paso: auditar #0172 y el cotejo por fuente antes de integrar.
