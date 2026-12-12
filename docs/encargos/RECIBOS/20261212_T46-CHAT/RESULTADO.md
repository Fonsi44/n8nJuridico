# T46-CHAT · Historial de consultas solapadas

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las skills del encargo.
- `superpowers:brainstorming` para contrastar el alcance con el diseño ya fijado en el encargo.
- `superpowers:systematic-debugging` para rastrear las dos escrituras y reproducir su intercalado y la pregunta huérfana.
- `superpowers:test-driven-development` para conseguir los tres fallos esperados antes de modificar el código y volver a ejecutar las regresiones.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la cobertura y el diff.
- `cierre-de-sesion` para revisar documentación y dejar este recibo según las reglas del coordinador.

## Bloqueado

`pnpm verificar` queda sin aprobar. La primera ejecución se detuvo por cobertura de ramas. Esa cobertura quedó corregida y comprobada en el área. La repetición con la base aislada se detuvo en pruebas ajenas al chat que dependen del entorno Postgres de la suite general, entre ellas `public.llm_spend`.

## Cambiado

- `src/server/chat.ts` toma el historial antes del pipeline y guarda el intercambio completo antes de emitir el resultado final.
- `src/server/conversations.ts` añade `appendExchange` con bloqueo de conversación, marcas de reloj por fila y rollback en Postgres, y una sola inserción del par en memoria.
- `tests/server/chat.test.ts` reproduce la llegada invertida de respuestas y el fallo del pipeline, y comprueba la auditoría y el historial de la repregunta.
- `tests/integration/conversations.db.test.ts` verifica los pares en un esquema propio, varias escrituras concurrentes y el rollback al rechazar la respuesta.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y la evidencia local.

## Encontrado

- La primera escritura dejaba visible la pregunta mientras el pipeline seguía en curso. El historial de la segunda consulta podía incluir esa pregunta y el orden final era `p1, p2, r2, r1`.
- **Decisión de producto.** Una consulta cuyo pipeline falla no deja ningún mensaje. En una consulta que abre conversación puede quedar el identificador de una conversación vacía, porque se crea al obtener el historial.
- La lectura del historial comprueba la existencia de la conversación para conservar el rechazo previo al pipeline de un identificador inexistente. Para conversaciones existentes conserva el límite de mensajes y el orden anterior. `appendMessage` sigue disponible para sus consumidores actuales.
- Postgres 17.11 estuvo disponible por socket Unix local. El Postgres propio bajo el worktree no pudo iniciar por `shmget: Operation not permitted`. Se usaron una base desechable y esquemas específicos para las regresiones. El script estándar `pnpm verificar` eligió automáticamente la base de desarrollo configurada por el repositorio para su suite general.
- En la primera invocación de `pnpm test`, pnpm validó la instalación copiada y descargó dependencias del registro automáticamente. Ese acceso incumplió la restricción de red. Las siguientes invocaciones fijaron `COREPACK_ENABLE_NETWORK=0`, `npm_config_offline=true` y `N8N_LIVE=0`. Los pipelines de prueba fueron dobles.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `cat AGENTS.md docs/README.md` y lectura de guías | 0 | Reglas del worktree, mapa de documentación y guía Route Handlers del Next.js instalado. |
| `pjm brief`, `pjm search T46-CHAT` y `pjm precheck` de ambos archivos de producción | 0 cada una | Sin coincidencia de T46-CHAT ni advertencias de precheck. |
| Copia local de `node_modules` | 0 | Dependencias disponibles para la primera ejecución. |
| `initdb -D "$TMPDIR/pg" -A trust --no-locale` | 1 | El sandbox denegó `shmget`. |
| `psql -X -h /tmp -d postgres -Atc 'SELECT version()'` | 0 | PostgreSQL 17.11. |
| `createdb -h /tmp <base desechable>` y `psql … -c 'CREATE SCHEMA t46'` | 0 cada una | Base de prueba y esquema creados. |
| `vitest run tests/server/chat.test.ts tests/integration/conversations.db.test.ts -t 'solapadas\|excepciones del pipeline'` | 1 esperado | Tres aserciones fallaron con el código anterior. En memoria y Postgres apareció `p1` antes de `p2`. El fallo del pipeline dejó la pregunta `Hola`. |
| `pnpm test tests/server/chat.test.ts -t 'solapadas\|excepciones del pipeline'` | 1 esperado | Dos rojos en memoria, además de la instalación automática descrita arriba. |
| `vitest run tests/server tests/integration/conversations.db.test.ts` | 0 | 4 archivos y 46 tests aprobados. |
| `pnpm test tests/server tests/integration/conversations.db.test.ts` | 0 | Resultado final de área: 4 archivos y 47 tests aprobados. Incluye Postgres real. |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/typecheck.tsbuildinfo` | 0 | TypeScript sin errores. |
| `pnpm lint` | 0 | ESLint sin errores. |
| `pnpm verificar --tempDirName tmp_codex/stryker-verificar --reporters clear-text,progress` | 1 | 845 tests aprobados, pero la primera versión de los tests dejó 83,33 % de ramas en `conversations.ts` y la cobertura detuvo la cadena. |
| `vitest run --coverage --coverage.reportsDirectory=tmp_codex/salidas/cobertura --maxWorkers=2` con base aislada | 1 | 833 aprobados y 12 fallos de otros módulos. La base aislada carece de `public.llm_spend` y los tests de reservas quedaron sin su esquema esperado. |
| Vitest focal con cobertura de ambos archivos | 0 | Tras añadir el caso de escrituras a conversaciones inexistentes, ramas de 97,67 % en conjunto y 100 % en `conversations.ts`. |
| `node herramientas/saber.mjs lint` | 0 | 17 páginas correctas. Avisos de topes vigentes en CLAUDE.md y DECISIONES.md. |
| `GITHUB_ACTIONS=true pnpm verificar --tempDirName tmp_codex/stryker-verificar --reporters clear-text,progress` con base aislada | 1 | 833 aprobados y 13 fallos en evaluación, gasto y reservas. Entre las causas figura la falta de `public.llm_spend`. |
| `pnpm duplicados` | 0 | 0 clones. |
| Stryker focal inicial con cuatro procesos | 0 | 85,45 % conjunto antes del último test de escrituras a conversaciones inexistentes. |
| Stryker focal final con diez procesos, selección por test y ambos archivos de producción | 0 | 87,27 % conjunto. `chat.ts` 81,43 % y `conversations.ts` 97,50 %. |
| Stryker focal con `--coverageAnalysis off` | 0 | Repitió el 87,27 % conjunto y las dos puntuaciones por archivo en 50 s. |
| `dropdb -h /tmp <base desechable>` | 0 | Retirada la base temporal propia tras las pruebas. |
| `git diff --check` | 0 | Diff dentro de los cuatro archivos versionados permitidos. |

Siguiente paso: repetir la puerta completa en un entorno Postgres de verificación compatible con los fixtures de gasto, evaluación y reservas.
