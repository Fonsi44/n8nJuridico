# T20-GASTO · Reapertura 3

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las skills del encargo.
- `superpowers:systematic-debugging` para reproducir el 78,57 % y leer los contadores de V8 por rama.
- `superpowers:test-driven-development` para registrar primero el fallo de cobertura y añadir las pruebas de comportamiento. El rojo de esta reapertura es la puerta de cobertura sobre la implementación entregada.
- `superpowers:verification-before-completion` para repetir los tests, la cobertura por archivo y las comprobaciones del alcance.
- `cierre-de-sesion` para documentar resultados y ejecutar el lint del conocimiento. El coordinador se encarga del historial Git y de los registros de projectmem.

## Bloqueado

- El sandbox devuelve `EPERM` al publicar el ticket en `~/.cache/n8njuridico/pesado`. La ejecución alternativa usa la misma herramienta de cola con `N8N_PESADO_DIR` dentro de `tmp_codex/salidas/`.
- `pnpm verificar` en la cola alternativa completó Postgres, TypeScript, ESLint, cobertura y duplicados. Stryker agotó el plazo de cuatro minutos de la tanda con 786 de 2.993 mutantes procesados en la última muestra. La verificación global queda pendiente.

## Cambiado

- `tests/llm/budget.test.ts` cubre la finalización repetida de una reserva en memoria y retira el doble de Postgres del gasto.
- `tests/llm/reserva.test.ts` verifica persistencia, tope, redondeo, errores y concurrencia con Postgres 17, en un esquema distinto por prueba.
- `tmp_codex/RESULTADO.md` registra los casos, el alcance y las comprobaciones.

## Encontrado

**P1-8 de T16**. La implementación previa ya aplica la reserva de forma atómica y conserva el tope configurable. El informe de V8 reproducía 11 de 14 ramas cubiertas. Quedaban el rechazo de importes inválidos en `src/llm/budget.ts:23`, la conversión de importes grandes en `:25` y la finalización repetida en memoria en `:107`. Con las nuevas pruebas se cubren las 14 ramas y el archivo alcanza el 100 % también en líneas, sentencias y funciones.

| Caso de P1-8 | Prueba | Código que verifica |
|---|---|---|
| `D3_CRUCE_5_EUROS` | `tests/llm/reserva.test.ts:167` importa 4,9989991 €, comprueba el cargo redondeado y verifica que con 4,999 € ya contabilizados el proveedor no se invoca. | `src/llm/budget.ts:40`, `:55–70` y `src/llm/anthropic.ts:116–121`. |
| `D3_DOS_INSTANCIAS` | `tests/llm/reserva.test.ts:123` hace coincidir las dos transacciones mediante un disparador del esquema de prueba y un bloqueo consultivo de Postgres. Con 4,989 € iniciales solo se admite una llamada y el saldo queda en 4,999001 €. | `src/llm/budget.ts:51–70`. |
| Liberación al fallar la llamada | `tests/llm/reserva.test.ts:163` conserva la prueba que deniega la segunda llamada mientras hay una reserva, liquida el coste real y después comprueba que un rechazo del proveedor permite una llamada posterior. | `src/llm/anthropic.ts:119–132` y `src/llm/budget.ts:72–85`. |
| Conexión y consulta fallidas | `tests/llm/reserva.test.ts:182` y `:195` provocan `3D000` contra el servidor local y `42P01` al renombrar temporalmente la tabla de cargos dentro del esquema de prueba. Con un pool de una conexión, restaurar la tabla y reservar de nuevo comprueba que la conexión se devolvió y salió de la transacción fallida. | `src/llm/budget.ts:48–68`. |
| Liquidación fallida | `tests/llm/reserva.test.ts:210` provoca `22003` con un contador de tokens fuera de `int4`. Ningún cargo se contabiliza, el segundo pool sigue viendo el saldo reservado y un nuevo intento válido liquida la reserva. | `src/llm/budget.ts:72–82`. |
| Ramas aritméticas y de memoria | `tests/llm/reserva.test.ts:229`, `:240` y `:250` comprueban importes inválidos, cero, un tope de `1e21` € y el redondeo direccional. `tests/llm/budget.test.ts:22` comprueba que reintentar la liquidación o la liberación en memoria conserva el saldo. | `src/llm/budget.ts:23–29` y `:106–110`. |

El rechazo por importe no finito ocurre antes de abrir la conexión. La liquidación fallida se provoca con el tipo real de la columna. El doble previo simulaba un `SUM` sin filas y esperaba `NaN`. Postgres devuelve una fila incluso con la tabla vacía y el `COALESCE` da cero, como ya comprueba la prueba de liquidación. El cliente de Anthropic es una función local de prueba y no genera peticiones. Se conserva la propiedad de fast-check del gasto concurrente en memoria. El código de producción y las migraciones siguen en el commit de partida `df276c1`.

La primera mutación de `budget.ts` dejó sobrevivir la eliminación del bloqueo de Postgres. Tras forzar el solapamiento de transacciones y añadir los límites de redondeo, Stryker detectó ese cambio y llegó al 95,18 %. Sobrevivieron cuatro variantes de redondeo del adaptador en memoria.

## Órdenes ejecutadas

Los logs y los dos informes JSON de V8 están en `tmp_codex/salidas/`. Las pruebas con BD usaron el `DATABASE_URL` de `.env.example` y el Postgres local en `127.0.0.1:5433`.

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm brief`, `pjm search 'T20 GASTO reserva Postgres cobertura D27'` y `pjm precheck` sobre ambos tests, desde el repo principal | 0 cada una | Sin incidencias de los archivos. La búsqueda no devolvió coincidencias. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Lockfile al día. |
| `docker compose ps db` | 1 | El binario `docker` de esta máquina carece del subcomando `compose`. |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db`, `pg_isready -h 127.0.0.1 -p 5433`, `psql … -XAtc 'SELECT version()'` | 0 cada una | Servicio sano, Postgres 17.12. |
| `pnpm test:cobertura` por la cola común antes de editar | 1 | `EPERM` al publicar el ticket. |
| `pnpm test:cobertura` por la cola local antes de editar, con informe `text` y `json` | 1 | 602 pruebas pasan. `budget.ts` queda en 78,57 % de ramas, por debajo del 90 %. |
| `pnpm test tests/llm` por la cola local | 0 | 72 pruebas en 3 archivos. |
| `pnpm test:cobertura` por la cola local después de la primera edición | 0 | 608 pruebas en 37 archivos. `budget.ts` cubre las 14 ramas. |
| `pnpm test` por la cola local tras el refuerzo de las pruebas | 0 | 609 pruebas en 37 archivos. |
| `pnpm test:cobertura` por la cola local tras el refuerzo de las pruebas | 1 | 608 pruebas pasan y el caso de canarios de `tests/eval/run.test.ts:229` agota 5 s. |
| `pnpm test:cobertura --maxWorkers=2` por la cola local | 1 | El script ya pasa `maxWorkers` y Vitest rechaza el argumento duplicado. |
| `pnpm test:cobertura --no-file-parallelism` por la cola local, con informe `text` y `json` | 0 | 609 pruebas en 37 archivos. `budget.ts` alcanza 51/51 sentencias, 14/14 ramas, 17/17 funciones y 44/44 líneas. |
| `pnpm verificar` por la cola común | 1 | `EPERM` al publicar el ticket. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm verificar --tempDirName tmp_codex/salidas/t20-r3-stryker --cleanTempDir always` por la cola local | 124 | 608 pruebas, umbrales de cobertura superados y 0 duplicados. El límite de tiempo terminó Stryker. |
| `pnpm mutar --mutate src/llm/budget.ts` por la cola local, antes del refuerzo | 1 | 81,93 %. Entre los supervivientes estaba el mutante que elimina el bloqueo. |
| `pnpm mutar --mutate src/llm/budget.ts` por la cola local, primer intento tras el refuerzo | 1 | El escaneo inicial coincidió con la limpieza de un temporal de Vitest y recibió `ENOENT`. |
| `pnpm mutar --mutate src/llm/budget.ts` por la cola local, reintento final | 0 | 95,18 %, por encima del corte de 85 %. Stryker informa de 79 mutantes detectados, 4 supervivientes y 15 con error. |
| `pnpm typecheck` y `pnpm lint` tras el refuerzo de las pruebas | 0 cada una | Sin errores ni avisos. |
| `node herramientas/saber.mjs lint` | 0 | 12 páginas válidas. Avisa de los topes de CLAUDE.md y DECISIONES.md. |
| `git diff --check` | 0 | Sin errores de espacios. |

Siguiente paso: completar la mutación global en la cola común durante la auditoría del coordinador.
