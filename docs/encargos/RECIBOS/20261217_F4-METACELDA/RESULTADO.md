# F4-METACELDA · #0284 · pedido 000444

## Skills usadas

- superpowers:test-driven-development para escribir primero la regresión y observar el fallo de las aserciones antes de cambiar la celda.
- superpowers:verification-before-completion para contrastar la focal, la suite, la cobertura por archivo, el informe de Stryker y los diffs.
- cierre-de-sesion del repo para la entrega de Codex mediante este RESULTADO.md. Las otras dos skills del repo corresponden al coordinador.

## Bloqueado

Nada pendiente. En context-mode Docker denegó el acceso al socket de Colima. Repetí la misma focal en la terminal ordinaria autorizada y seguí allí con el verificador y la cola compartida, sin cambiar permisos, gestor ni variables de la cola.

## Cambiado

- `src/llm/observacion.ts` crea la celda con `Object.create(null) as Celda` y le asigna su propia petición. Mantiene ambos borrados y el cierre síncrono.
- `tests/llm/observacion.test.ts` añade un hijo Node acotado a 5 s con código fijo, sin shell, desde la raíz relativa al test. Importa la fuente antes de alterar los descriptores y los restaura en finally. La marca previa a la aserción distingue el fallo de arranque del fallo de resultados. El padre comprueba la marca y el código de salida.
- `tmp_codex/RESULTADO.md` recoge el diagnóstico y las comprobaciones. Salidas auxiliares en `tmp_codex/salidas/`.

## Encontrado

La celda ordinaria exponía propiedades heredadas tanto al nacer como después de delete. Tras el cierre o el primer depósito, otra entrega podía recuperar la identidad borrada a través del prototipo. La corrección limita todas las lecturas a propiedades propias. No cambian validación, promesas, proveedor, gasto ni evaluación.

- Rojo real con el test nuevo sobre la fuente original. Pasaron 24 pruebas y falló 1 con ERR_ASSERTION. Sin depósito devolvió max_tokens/77, tras cerrar y depositar devolvió end_turn/19, y tras dos entregas devolvió max_tokens/37, incluso con una primera parada inválida. El control de una entrega legítima devolvió null/0.
- Verde focal con 25 de 25. Verificación completa con 93 archivos, 3599 pruebas aprobadas y 4 omitidas de 3603, sin fallos. Tipos, lint y duplicados pasaron. Los dos clones detectados están fuera de los archivos del encargo.
- Cobertura en `coverage/coverage-final.json` para observacion.ts del 100 % en sentencias (17/17), ramas (17/17), funciones (6/6) y líneas (16/16). Global en el mismo orden del 99,70 %, 98,82 %, 99,65 % y 99,93 %.
- Stryker 10.1.1 solo sobre observacion.ts. Inventario independiente de 61 mutantes cotejado con el JSON por operador, inicio, fin y sustitución, normalizando de base 0 a 1. Fuente idéntica, 61 IDs únicos, cero ausencias, extras o duplicados. Neto **34 / (61 − 27) = 100 %**. Los 34 Killed tienen prueba responsable y aserción fallida. Ninguna muerte por tiempo en Vitest, cero Timeout, cero sin cobertura y **ningún vivo**.
- Killed (34) `1,2,4,6,8,10,12,13,14,15,16,18,19,21,22,24,25,27,28,30,31,32,33,35,36,41,45,46,47,49,54,58,59,60`.
- CompileError excluidos (27) `0,3,5,7,9,11,17,20,23,26,29,34,37,38,39,40,42,43,44,48,50,51,52,53,55,56,57`.
- La regresión del hijo figura como test 1919 y aparece cero veces en coveredBy y killedBy. La evidencia específica del aislamiento es el rojo y el verde del hijo. Stryker atribuye las muertes a las demás pruebas.

### Huellas

Base `22348cb375d53b22f20dca2a0cd80aaf52fa4ec3`. SHA-256 de los artefactos comprobados.

| Archivo | SHA-256 |
| --- | --- |
| src/llm/observacion.ts | `558875bce92497fa2476161e896f3b639df37add2a3d296809df345d5529b360` |
| tests/llm/observacion.test.ts | `97f26df0dfcd45fd49b97d0af8a92176d6aeaec8290fd69faf0d3f579516985b` |
| git diff de ambos | `d2c3043d75bab22b051d1b9ca1f6402e3dc42bdcf36d304154fb5300cf152763` |
| reports/mutation/mutation.json | `2a7ee7fbbd893be5af5df2c389a9095bd986dcd7b32f2b20299004dae7aa359b` |
| tmp_codex/salidas/inventario.txt | `a19ea5349c625982d1ed89fc0881835e0f980ab1dc2ecbe01570a6563136a1e3` |

## Órdenes ejecutadas

En cada shell, `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"` con rc 0. Node v24.22.2 y pnpm 12.8.1. Las dependencias instaladas señalan el mismo almacén v11 que el repo principal. Sin instalación, red ni proveedor real. Postgres temporal gestionado por el verificador en 127.0.0.1:5433.

| Orden o comprobación | rc | Tiempo y salida |
| --- | ---: | --- |
| `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3` | 0 | También antes de cada ejecución con el verificador |
| `pjm brief`, `pjm search 0284`, `pjm precheck src/llm/observacion.ts`, `pjm precheck tests/llm/observacion.test.ts` desde el principal | 0 cada una | Consulta de #0284 |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts` en context-mode | 1 | 0 s, rojo.txt, fallo de acceso a Docker antes de Vitest |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts` en terminal | 1 | 3 s, rojo-terminal.txt, fallo esperado |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts` tras corregir | 0 | 2 s, verde.txt |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 49 s, verificar.txt, Vitest 40,28 s |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/observacion.ts` | 0 | 119 s, mutar.txt |
| `timeout -k 8 280 node --input-type=module` por stdin con Instrumenter local | 1 | Al adaptador de registro le faltaba isDebugEnabled |
| Misma orden con `isDebugEnabled() { return false }` | 0 | inventario.txt, 61 mutantes |
| `git diff --check` | 0 | Sin incidencias |
| `git diff --cached --check` | 0 | Sin incidencias |

Otras comprobaciones de lectura y preparación con rc 0 por bloque en context-mode. `pwd`, `mkdir -p tmp_codex/salidas`, `ls`, `wc`, `which`, `node -v`, `pnpm -v`, `git rev-parse HEAD`, `git status --short`, `git diff --stat`, `shasum -a 256`, `git diff -- src/llm/observacion.ts tests/llm/observacion.test.ts | shasum -a 256`, consultas filtradas con grep, awk, sed, head, tail y Python por stdin para documentación, skills, fuentes, configuración, logs, cobertura y cotejo del informe. Los cambios se aplicaron con apply_patch. Sin commits ni cambios de rama.

Siguiente paso: el coordinador puede auditar el diff y cerrar #0284 tras integrarlo.
