# T06-CACHE · Caché en Postgres para las fuentes

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills y respetar los límites del encargo.
- `superpowers:test-driven-development` para escribir los casos antes del código, comprobar el rojo y el verde y reproducir la diferencia del plan al faltar el bloque.
- `superpowers:verification-before-completion` para ejecutar los controles finales, revisar códigos de salida y cotejar el alcance del diff.
- `cierre-de-sesion` para revisar el estado del worktree, ejecutar el lint de conocimiento y dejar este recibo. El coordinador conserva el registro y la integración.

## Bloqueado

- La integración con Postgres 17 queda pendiente de la auditoría. `docker compose` no está disponible, el puerto 5433 no respondió y `initdb` de Postgres 17.11 falló al crear memoria compartida (`shmget: Operation not permitted`). El test se saltó sin `DATABASE_URL`. Las pruebas con adaptadores simulados cubren el contrato TS, la validación y la secuencia de órdenes.

## Cambiado

- `docker-compose.yml` define Postgres 17, puerto 5433, volumen y comprobación con `pg_isready`.
- `db/migrations/001_init.sql` crea tablas de conversaciones, mensajes, caché y gasto de modelos.
- `src/cache/repo.ts` implementa `CacheRepo` en Postgres y memoria, con upserts, caducidad y validación de JSON y fechas.
- `src/cache/cached-connector.ts` añade el hash SHA-256, revalida fichas y bloques y sirve búsquedas por TTL.
- `src/cache/migrate.ts` ordena las migraciones, registra cada nombre en su transacción y usa un bloqueo de Postgres para coordinar ejecuciones concurrentes.
- `tests/cache/cached-connector.test.ts` comprueba TTL, errores, persistencia simulada, revalidación y hash.
- `tests/cache/migrate.test.ts` comprueba selección, orden, transacción, reversión y CLI.
- `tests/integration/repo.db.test.ts` comprueba dos migraciones, ida y vuelta del bloque real de LAU, upsert y caducidad.
- `package.json` añade exclusivamente `db:migrate`.

## Encontrado

- Si falta la ficha anterior, el conector pide la oficial y compara la fecha de captura del bloque con la marca de actualización del BOE. Reutiliza el bloque si su captura es igual o posterior a una marca válida. Si hay una ficha previa, compara literalmente ambas marcas.
- `putNorma` invalida los bloques de la norma al cambiar la marca. Esto cubre las actualizaciones obtenidas vía `getMetadata`. Si falla la descarga del bloque, el conector propaga el error antes de guardar la ficha.
- `source_updated_at` conserva la cadena del BOE. `source_blocks.titulo` permite reconstruir el bloque completo y `versions` mantiene el array JSON de redacciones.
- El lint de conocimiento dio un aviso preexistente por `docs/DECISIONES.md` (26 de 30 líneas). Projectmem no devolvió resultados para «caché Postgres» ni avisos para `src/cache/repo.ts`.

## Órdenes ejecutadas

| Orden | Salida | Resultado |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'caché Postgres'`, `pjm precheck src/cache/repo.ts` (desde el repo principal) | 0 cada una | Consulta D22 en solo lectura. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. |
| `pnpm test tests/cache` (rojo inicial) | 1 | `Error: Cannot find module '../../src/cache/cached-connector'`. |
| `pnpm test tests/cache` (rojo de comportamiento) | 1 | 13 fallos. `AssertionError: expected [] to deeply equal [ '002_segunda.sql', '010_final.sql' ]`. |
| `pnpm test tests/cache` (primer verde) | 0 | 13 pruebas aprobadas. |
| `pnpm verificar` (tres tandas previas) | 1 cada una | La primera detectó complejidad y un aviso de lint. Las dos siguientes detectaron cobertura insuficiente antes de completar las pruebas simuladas. |
| `pnpm test tests/cache` (verdes intermedios) | 0 cada una | 20 y 21 pruebas aprobadas. |
| `pnpm test tests/cache` (rojo al faltar el bloque) | 1 | `AssertionError: expected "vi.fn()" to be called 2 times, but got 1 times`. |
| `pnpm test tests/cache` (verde final) | 0 | 21 pruebas aprobadas. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas comprobadas. |
| `postgres --version`, `docker compose version`, `pg_isready -h 127.0.0.1 -p 5433 -t 2` | 0, 1, 2 | Binario Postgres 17.11, Compose ausente y puerto sin respuesta. |
| `initdb --pgdata=tmp_codex/salidas/pgdata --username=chat --auth=trust --no-locale --encoding=UTF8` | 1 | Falló la creación de memoria compartida. |
| `env -u DATABASE_URL pnpm db:migrate` | 1 | Rechazo esperado. `Error: Falta DATABASE_URL para ejecutar las migraciones`. |
| `env -u DATABASE_URL pnpm test tests/integration` | 0 | Un test saltado. |
| `git diff --check` y `git status --short --untracked-files=all` | 0 cada una | El diff y los archivos nuevos se ajustan a la lista permitida. |

| `pnpm verificar --tempDirName tmp_codex/salidas/stryker` (tanda anterior) | 0 | 93,79 % global y 87,10 % en caché antes del ajuste final de la ficha ausente. |
| `pnpm verificar --tempDirName tmp_codex/salidas/stryker-final` (final por la cola) | 0 | Typecheck, lint, cobertura, duplicados (0) y Stryker. 173 pruebas aprobadas y 1 omitida. Stryker 93,75 % global y 86,78 % en `src/cache/`. |
| Comprobación de las nueve rutas, cabeceras y espacios en archivos nuevos | 0 | Las rutas coinciden con la lista permitida. |

La cobertura final de `src/cache/` es 100 % en líneas, sentencias y funciones y 98,33 % en ramas. Cada archivo supera el 90 %. Stryker da 93,33 % para `cached-connector.ts`, 95,56 % para `migrate.ts` y 78,69 % para `repo.ts`. El corte del 85 % se aplica a la puntuación global. Los logs de las tandas están en `tmp_codex/salidas/`.

Siguiente paso: ejecutar `tests/integration/repo.db.test.ts` contra Postgres 17 con `DATABASE_URL` en la auditoría del coordinador.
