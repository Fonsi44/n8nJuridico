# T54-INSTRUMENTO · Reapertura del flujo SSE

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills del encargo.
- `superpowers:brainstorming` para validar el alcance y el contrato ya decidido en la reapertura.
- `superpowers:systematic-debugging` para seguir el evento desde la emisión del pipeline hasta el SSE y reproducir la fuga.
- `superpowers:test-driven-development` para comprobar primero que ambas variantes exponían eventos internos al cliente y después que el flujo público conserva su progreso y su resultado final.
- `superpowers:verification-before-completion` para comprobar cada orden solicitada y registrar su código de salida.
- `cierre-de-sesion` para ejecutar el lint del conocimiento y dejar este recibo según las reglas de Codex.

## Bloqueado

Ninguno. Las tres tandas de Stryker terminaron con código 0 tras reintentar la tanda central.

## Cambiado

- `src/pipeline/contrato.ts` recupera el `ProgressEvent` público original y tipa por separado los eventos de instrumentación que acepta el emisor del pipeline.
- `src/pipeline/run.ts` propaga el tipo del emisor por sus firmas. Las emisiones y la selección de normas y bloques siguen en sus puntos originales.
- `src/server/chat.ts` descarta los dos eventos de instrumentación al producir el SSE.
- `tests/pipeline/run.test.ts` tipa el emisor capturado con el contrato completo del pipeline.
- `tests/server/chat.test.ts` fija el SSE esperado para respuesta y abstención cuando el pipeline emite ambos eventos internos entre eventos públicos.
- `tmp_codex/RESULTADO.md` registra el alcance, el ciclo TDD y la verificación.
- `tmp_codex/salidas/` conserva las salidas resumidas en este recibo y la cobertura HTML de `pnpm verificar --sin-mutantes`.

## Encontrado

- El SSE incluía `candidata` y `evidencia` en ambos desenlaces. El test compara el contenido completo del flujo y comprueba que `planning`, `fetching`, `drafting` y `final` mantienen su orden.
- El contrato `ProgressEvent` coincide literalmente con el anterior a `7f23d0a`. El evaluador y sus pruebas siguen siendo los de ese commit. Las pruebas cubren la selección ordenada, los bloques rechazados por el verificador y la etapa de búsqueda.
- La huella sellada de `docs/evidencia/2026-12-12-alcance.py` es `99d427dd3f0fc64b173c74d4d7dca257c826c62e4b73babeae3167cc68d71c86` antes y después del cambio. `git diff --exit-code` confirmó la ausencia de cambios en `app/`, los archivos del evaluador y el sello.
- `pjm search 'T54 INSTRUMENTO SSE'` devolvió `No matches.`
- Node `v24.22.2` y pnpm `12.8.1`. La cobertura generada por el comando oficial se trasladó de su ruta predeterminada a `tmp_codex/salidas/reapertura-cobertura/`.

- Stryker cubrió `eval/run.ts` completo en tres tandas contiguas. Puntuación global ponderada de **88,21 %** (542 eliminados y 4 por tiempo de espera entre 619 evaluables), con 69 supervivientes y 4 sin cobertura. Stryker excluyó 348 mutantes por error. Se instrumentaron 967 en total. La proporción de eliminados por tests fue 87,56 %.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief` y `pjm search 'T54 INSTRUMENTO SSE'` desde el repo principal | 0 cada una | El resumen quedó en `reapertura-pjm-brief.txt`. La búsqueda devolvió `No matches.` |
| `GIT_DIR=/nonexistent pnpm exec vitest run tests/server/chat.test.ts -t 'transmite progreso'` | 1 esperado | `2 failed, 19 skipped`. El diff del SSE mostró `+ data: {"type":"candidata","normaId":"BOE-A-1994-26003"}` y `+ data: {"type":"evidencia","normaId":"BOE-A-1994-26003","blockId":"a1"}`. |
| Primer intento de tests del área | 127 | El lanzador pasó `GIT_DIR=/nonexistent` a `timeout` como ejecutable. Se corrigió exportando la variable antes de llamar a `timeout`. |
| `GIT_DIR=/nonexistent pnpm test tests/server tests/pipeline tests/eval` | 0 | `21 passed (21)` archivos y `475 passed, 1 skipped`. |
| Mismos tests con `GIT_DIR=/nonexistent`, `N8N_VERIFICAR=1`, `N8N_LIVE=0` y `DATABASE_URL` de `.env.example`, validado en `127.0.0.1:5433` | 0 | `21 passed (21)` archivos y `476 passed (476)` pruebas. |
| `pnpm typecheck` | 0 | `$ tsc --noEmit` |
| `pnpm lint` | 0 | `$ eslint --max-warnings 0` |
| `pnpm verificar --sin-mutantes` | 0 | `45 passed (45)` archivos y `927 passed (927)` pruebas. Cobertura de sentencias 99,65 %, ramas 98,19 %, funciones 99,66 % y líneas 99,94 %. `Found 0 clones.` |
| `node herramientas/saber.mjs lint` | 0 | `ok: 18 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). |
| Comparación de `ProgressEvent` con `HEAD^`, `git diff --exit-code -- app eval/run.ts tests/eval/run.test.ts docs/evidencia/2026-12-12-alcance.py`, `shasum -a 256` del sello y `git diff --check` | 0 cada una | Tipo público idéntico, archivos sin diff, huella intacta y diff sin errores de espacios. |
| `pnpm mutar --mutate eval/run.ts:1-246 --reporters clear-text,progress --tempDirName tmp_codex/salidas/stryker-reapertura-1 --cleanTempDir always` | 0 | `All files \|  91.39 \|   92.72 \|      191 \|         0 \|         15 \|        3 \|       98 \|` |
| Primer intento de `pnpm mutar --mutate eval/run.ts:247-482` | 124 | Con un ejecutor, el límite de 280 s interrumpió la tanda en `204/320 tested (20 survived, 0 timed out)`. El reintento con cinco ejecutores la completó. |
| `pnpm mutar --mutate eval/run.ts:247-482 --reporters clear-text,progress --tempDirName tmp_codex/salidas/stryker-reapertura-2-reintento --cleanTempDir always` | 0 | `All files \|  87.38 \|   87.80 \|      180 \|         0 \|         25 \|        1 \|      114 \|` |
| `pnpm mutar --mutate eval/run.ts:483-683 --reporters clear-text,progress --tempDirName tmp_codex/salidas/stryker-reapertura-3 --cleanTempDir always` | 0 | `All files \|  85.78 \|   85.78 \|      171 \|         4 \|         29 \|        0 \|      136 \|` |
| Limpieza del directorio de trabajo de la tanda interrumpida | Rechazo previo a ejecutar | El entorno rechazó `rm -rf`. El directorio quedó en `tmp_codex/salidas/stryker-reapertura-2/`. |

Siguiente paso: el coordinador puede auditar e integrar el diff de la reapertura, que queda sin commit sobre `7f23d0a`.
