# T37-REDACTOR

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las skills del encargo.
- `superpowers:brainstorming` para acotar la regla a `WRITER_SYSTEM` y elegir un ejemplo ficticio. El encargo ya fijaba el diseño y autorizaba su ejecución directa.
- `superpowers:test-driven-development` para observar los dos fallos esperados con el prompt anterior y verificar después el cambio mínimo.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, distinguir la puerta completa de las pruebas parciales y revisar el diff.
- `cierre-de-sesion` para ejecutar el lint del conocimiento y dejar este recibo.

## Bloqueado

- `pnpm verificar` terminó con rc 1 al preparar Postgres. Para mantener Docker aislado del entorno externo al worktree, lo dirigí a un socket local que no estaba disponible. El intento de crear un Postgres dentro de `tmp_codex/` también terminó con rc 1 porque el sandbox denegó `shmget` durante `initdb`.
- La cobertura ejecutada por separado sin Postgres completó 662 pruebas y omitió 14. La puerta por archivo falló en `src/llm/budget.ts` con 51,06 % de líneas, 57,89 % de funciones, 49,09 % de sentencias y 71,42 % de ramas, frente al 90 % requerido.
- La ejecución separada de Stryker sin Postgres completó su prueba inicial de 645 tests. La cola la terminó al tope de 3 minutos con 330 de 3503 mutantes evaluados en el último progreso. Quedó pendiente la puntuación completa.

## Cambiado

- `src/pipeline/prompts.ts` añade a `WRITER_SYSTEM` la obligación de contener todas las cifras con su unidad en las citas literales de la línea, las dos formas permitidas, el mínimo por cita y un ejemplo ficticio.
- `tests/pipeline/prompts.test.ts` comprueba la regla, las dos formas, el mínimo aplicado a la cita de una cifra y el ejemplo.
- `tmp_codex/RESULTADO.md` recoge el resultado y los bloqueos.
- `tmp_codex/salidas/` guarda los registros de ejecución y los artefactos de diagnóstico.
- `node_modules/` aloja las dependencias de las pruebas.

## Encontrado

- El ejemplo usa el plazo de siete meses para renovar una licencia ficticia de observación de cometas. Cada fragmento supera 25 caracteres y 4 palabras. La búsqueda de las frases distintivas en `eval/cases/*.jsonl` dio cero coincidencias.
- Un ensayo local con `auditDraft` aceptó tanto la línea del prompt con dos citas del mismo marcador como una variante con una sola cita larga, usando el texto ficticio como evidencia.
- En la base de este worktree, `src/core/audit.ts` coteja las citas de cada grupo y pasa a `cifrasRespaldadas` el texto de las versiones citadas. El cambio pedido se limita al prompt y sus pruebas.
- Incidencia de red. Copié las dependencias locales antes de ejecutar el rojo, pero `pnpm test` activó automáticamente la reinstalación de dependencias y el registro muestra descargas del registro de paquetes. Esto incumplió la prohibición de red. Las órdenes posteriores de pnpm se ejecutaron con `npm_config_offline=true` y `COREPACK_ENABLE_NETWORK=0`. No hubo llamadas a Anthropic ni al BOE.
- Leí `AGENTS.md`, `docs/README.md` y la guía de Vitest del Next.js instalado. El encargo no cita páginas concretas de conocimiento. La memoria de proyecto se consultó por CLI en el repositorio principal.

## Órdenes ejecutadas

| Orden | rc | Salida resumida |
| --- | ---: | --- |
| `pjm brief` (repo principal) | 0 | Sin avisos activos. |
| `pjm search 'T37-REDACTOR T33 cifra cita'` (repo principal) | 0 | `No matches.` |
| `pjm precheck src/pipeline/prompts.ts` (repo principal) | 0 | `projectmem: no warnings`. |
| `pjm precheck tests/pipeline/prompts.test.ts` (repo principal) | 0 | `projectmem: no warnings`. |
| `cp -cRP /Users/fonsi/Documents/n8nJuridico/node_modules node_modules` | 0 | Copia local de dependencias. |
| `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline/prompts.test.ts` | 1 | Rojo antes de cambiar el prompt. Fallaron las dos pruebas nuevas por ausencia de la regla y del ejemplo. `Tests 2 failed \| 9 passed (11)`. Registro `rojo.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline` | 0 | `Test Files 6 passed (6)` y `Tests 150 passed (150)`. Registro `pipeline.txt`. |
| `pnpm typecheck` | 0 | `tsc --noEmit` sin diagnósticos. Registro `typecheck.txt`. |
| `pnpm lint` | 0 | `eslint --max-warnings 0` sin diagnósticos. Registro `lint.txt`. |
| `initdb -D "$TMPDIR/salidas/pgdata" -U test_t37 -A trust --no-locale -E UTF8` | 1 | `could not create shared memory segment: Operation not permitted`. Registro `initdb.txt`. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm verificar` | 1 | `No se pudo levantar Postgres sano`. El socket Docker aislado devolvió `no such file or directory`. Registro `verificar.txt`. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm test:cobertura --coverage.reportsDirectory=tmp_codex/salidas/coverage` | 1 | `Test Files 35 passed \| 3 skipped (38)`. `Tests 662 passed \| 14 skipped (676)`. La cobertura por archivo quedó por debajo del umbral en `src/llm/budget.ts`. Registro `cobertura-sin-db.txt`. |
| `pnpm duplicados` | 0 | `Found 0 clones.` Registro `duplicados.txt`. |
| `node --import tsx --input-type=module` (ensayo sintético por stdin) | 0 | El auditor acepta las dos citas y la cita larga con el texto ficticio. Registro `ejemplo-auditor.txt`. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm mutar --tempDirName tmp_codex/salidas/stryker --jsonReporter.fileName tmp_codex/salidas/mutaciones.json` | 1 | La CLI rechazó `--jsonReporter.fileName`. Registro `mutaciones-sin-db.txt`. |
| `kill -INT 70906` | 1 | La primera ejecución de Stryker ya había terminado. |
| `node herramientas/pesado.mjs ejecutar --max-min 3 -- pnpm mutar --tempDirName tmp_codex/salidas/stryker --reporters clear-text,progress` | 124 | `Initial test run succeeded. Ran 645 tests`. Último parcial `330/3503 tested`. `pesado: tope; finalizando grupo`. Registro `mutaciones-reintento.txt`. |
| `kill -INT 73296` | 1 | El sandbox denegó el envío manual de la señal. El tope de `pesado` finalizó el grupo. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos de tope de CLAUDE.md (40/40) y DECISIONES.md (30/30). Registro `saber-lint.txt`. |
| `rg -n 'licencia de observación de cometas\|El registro concede un plazo de siete meses' eval/cases/*.jsonl` | 1 | Cero coincidencias. |
| `git diff --check` | 0 | Sin errores de espacios. |
| `git status --short --untracked-files=all` | 0 | Los dos archivos de código permitidos figuran como modificados. Los resultados y dependencias están ignorados. |

Siguiente paso: ejecutar `pnpm verificar` con Postgres local operativo y medir el efecto del prompt con la batería real coordinada.
