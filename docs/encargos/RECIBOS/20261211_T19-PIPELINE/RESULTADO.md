# T19-PIPELINE · Fecha, derogación, caché, selección y recuperación

## Skills usadas

- `superpowers:using-superpowers`, selección de las skills y lectura de los procedimientos aplicables.
- `superpowers:systematic-debugging`, seguimiento de las reproducciones T16 desde los dobles y fixtures hasta la respuesta, el log y la caché.
- `superpowers:brainstorming` y `superpowers:writing-plans`, revisión del diseño aprobado y orden de las tandas según el alcance del encargo.
- `superpowers:dispatching-parallel-agents`, selección/XML y caché en paralelo, con integración del pipeline y revisión del diff en el worktree.
- `superpowers:test-driven-development`, pruebas de regresión en rojo antes de cada corrección y repetición en verde. Se añadieron propiedades para años de identificadores legales y orden de llegada de fichas.
- `superpowers:verification-before-completion`, pruebas locales, códigos de salida, alcance Git y contraste con PostgreSQL 17.12 local.
- `cierre-de-sesion`, comprobación documental y registro de lo pendiente en este recibo.

## Bloqueado

- `pnpm verificar` terminó con código 1 antes de ejecutar sus etapas. La cola común necesita crear un ticket en `~/.cache/n8njuridico/pesado/` y el sandbox devolvió `EPERM` al abrirlo. Se ejecutaron comprobaciones complementarias con la cola aislada del worktree, detalladas abajo.
- Stryker superó el tiempo disponible por comando en la cola aislada. El supervisor cerró el grupo a los cuatro minutos con código 124. Se alcanzaron 526 de 2.770 mutantes y queda pendiente la puntuación completa.

## Cambiado

- `src/pipeline/plan.ts` — comprueba que la fecha propuesta esté respaldada por una fecha o un año escrito por el usuario.
- `src/pipeline/run.ts` — aplica la fecha comprobada, lee ficha y texto juntos, relaja tras candidatos inútiles, tolera fallos por ficha y proyecta el diagnóstico al log.
- `src/pipeline/select.ts` — reconoce títulos en letras y listas de artículos a partir de una mención plural.
- `src/sources/boe/schemas.ts` — admite el indicador de derogación en la ficha JSON.
- `src/sources/boe/parse.ts` — conserva la derogación expresa y el texto tabular de las versiones.
- `src/core/vigencia.ts` — resuelve explícitamente la derogación sin fecha.
- `src/cache/cached-connector.ts` — expone una lectura conjunta de ficha y texto y guarda las parejas ficha/bloque en una sola operación.
- `src/cache/repo.ts` — conserva el indicador jurídico y rechaza escrituras de revisiones anteriores en memoria y PostgreSQL.
- `tests/pipeline/run.test.ts` — reproduce P1-5, P1-6, P1-7, P2-8 y P2-11 en `runQuestion` con dobles.
- `tests/pipeline/select.test.ts` — reproduce la selección de la LPH y la LAU y cubre los sufijos en las listas.
- `tests/sources/boe/parse.test.ts` — reproduce la pérdida de la tabla de la DT 2.ª y prueba la exclusión de notas editoriales.
- `tests/cache/cached-connector.test.ts` — reproduce la ficha obsoleta y las escrituras desordenadas, incluido el UPSERT de PostgreSQL.
- `tmp_codex/RESULTADO.md` — recibo del encargo.
- `tmp_codex/salidas/` — salidas acotadas de TDD, verificaciones y temporales de diagnóstico.
- `node_modules/` — instalación de las dependencias fijadas por el lockfile.
- `.pnpm-store/` — almacén local para la instalación.

## Encontrado

| T16 | Prueba de regresión | Arreglo |
|---|---|---|
| P1-5 | `tests/pipeline/run.test.ts:160` fecha inventada por el planificador, fecha futura, discordancia en el mismo año, origen del historial y propiedad sobre el año de `Ley número/año`. | `src/pipeline/plan.ts:68`, aplicada por `src/pipeline/run.ts:55`. |
| P1-6 | `tests/pipeline/run.test.ts:370` y `:378`, fixture de Ley 30/1992 con `estatus_derogacion: S` y fecha ausente. | `src/sources/boe/schemas.ts:26`, `src/sources/boe/parse.ts:38`, `src/core/vigencia.ts:27` y `src/pipeline/run.ts:143`. El indicador sobrevive a la lectura de caché en `src/cache/repo.ts:26`. |
| P1-7 | `tests/pipeline/run.test.ts:392` y `tests/cache/cached-connector.test.ts:168`, ficha anterior todavía dentro del TTL y texto solicitado de nuevo. | `src/cache/cached-connector.ts:10` y `:72`, integrado en `src/pipeline/run.ts:133`. |
| P2-7 | `tests/pipeline/select.test.ts:71` y `:77`, artículo dieciocho de la LPH y artículos 9 y 10 de la LAU. `tests/sources/boe/parse.test.ts:78` y `:91`, tabla de la DT 2.ª y exclusión de notas. | `src/pipeline/select.ts:28` y `:33`, `src/sources/boe/parse.ts:122` y `:133`. |
| P2-8 | `tests/pipeline/run.test.ts:410`, candidato estricto sin artículo. `:420` y `:430`, 503 de ficha o texto y recuperación de la siguiente norma. | `src/pipeline/run.ts:99`, `:133` y `:211`. |
| P2-9 | `tests/cache/cached-connector.test.ts:184`, ficha tardía, `:207`, bloque tardío, `:230`, propiedad de orden, `:261`, UPSERT local y `:357`, transacción. | `src/cache/repo.ts:77`, `:160` y `:188`, `src/cache/cached-connector.ts:47`. |
| P2-11 | `tests/pipeline/run.test.ts:452`, excepción con un campo arbitrario, y `:472`, valores lanzados sin objeto Error estándar. | `src/pipeline/run.ts:185` y `:192`. |

- En repreguntas se usa la última mención temporal de los mensajes del usuario disponibles para el planificador. Una fecha completa exige coincidencia de día, mes y año. Un año escrito por separado permite una fecha de ese año hasta hoy. El año de un identificador como `Ley 29/1994` queda fuera.
- La lectura conjunta pide ficha y texto al conector en la misma operación. Para texto completo el BOE ofrece dos endpoints independientes. La caché PostgreSQL serializa las escrituras de pares por norma y conserva la columna y el esquema existentes.
- La normalización de títulos admite cardinales simples del 1 al 29 y ordinales del 1 al 10, que cubren los títulos en letra de los fixtures. Las tablas conservan orden, encabezados, pies y celdas mediante saltos de línea y tabuladores.
- La relajación usa el mismo tope global de cinco normas y tres resultados por intento. Un fallo de lectura de la fuente se comunica cuando se agota la recogida sin evidencia.
- Se probó con fixtures locales y dobles, y con el PostgreSQL de desarrollo para el UPSERT. El test de integración de PostgreSQL usa identificadores aleatorios y los borra al salir. No se usaron las API de Anthropic ni la red del BOE.

## Órdenes ejecutadas

Las órdenes de producto se ejecutaron desde este worktree con `TMPDIR="$PWD/tmp_codex"`. Las pruebas de red quedaron desactivadas.

| Orden | Código y resultado |
|---|---|
| `pjm brief`, `pjm search 'pipeline caché BOE T19'` desde el repo principal | 0 y 0. La búsqueda no devolvió coincidencias. `salidas/pjm-brief.txt`, `salidas/pjm-search.txt`. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0. `salidas/install.txt`. |
| `pnpm test tests/pipeline/run.test.ts` | Rojo 1, 14 fallos esperados y 37 pases. `salidas/pipeline-red.txt`. |
| `pnpm test tests/pipeline/select.test.ts tests/sources/boe/parse.test.ts` | Rojo 1, cinco fallos y 22 pases. Verde 0, 27 pases. `salidas/p2-7-red-completo.log`, `salidas/p2-7-green.log`. |
| `pnpm test tests/cache/cached-connector.test.ts` | Rojo 1, tres fallos sin BD y cuatro con PostgreSQL local. `salidas/cache-rojo.log`, `salidas/cache-postgres-rojo.log`. |
| `pnpm test tests/cache/cached-connector.test.ts -t 'una descarga anterior'` | Rojo 1, el bloque tardío se restauró. `salidas/cache-bloque-rojo.log`. |
| `pnpm test tests/cache` con `DATABASE_URL` del PostgreSQL local | Verde 0, 29 pases. `salidas/cache-postgres-verde.log`. |
| `pnpm test tests/pipeline tests/sources tests/cache tests/core` | Verde 0, 308 aprobadas y una omitida por perfil PostgreSQL. `salidas/area-final.txt`. |
| `pnpm test` | 0, 567 aprobadas y cuatro omitidas. `salidas/suite-preliminar.txt`. |
| `pnpm verificar` por la cola común, repetido con el parche final | 1 en ambos intentos, `EPERM` al publicar el ticket. `salidas/verificar-comun.txt` y `salidas/verificar-comun-final.txt`. |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/tsconfig.tsbuildinfo` | 0. `salidas/typecheck-final.txt`. |
| `pnpm lint` | 0. `salidas/lint-final.txt`. |
| `pnpm test:cobertura --coverage.reportsDirectory=tmp_codex/salidas/cobertura` con cola aislada | 1. La prueba de los canarios de v1.1 alcanzó su tiempo límite de 5 s bajo instrumentación. `salidas/cobertura-previa.txt`. |
| `pnpm test:cobertura` pasando `--maxWorkers=2` al script | 1. Vitest rechazó el argumento doble porque la cola ya inyecta el suyo. `salidas/cobertura-final.txt`. |
| `pnpm test:cobertura --testTimeout=15000 --coverage.reportsDirectory=tmp_codex/salidas/cobertura` con cola aislada y cupo reducido a dos procesos | 0, 567 aprobadas y cuatro omitidas. Se mantuvieron los umbrales de cobertura por archivo. `salidas/cobertura-reintento.txt`. |
| `pnpm duplicados` | 0, 0 clones. `salidas/duplicados.txt`. |
| `pnpm mutar --tempDirName tmp_codex/salidas/stryker-tmp --concurrency 2` con cola aislada y tope de 4 min | 124. La ejecución inicial de Stryker pasó y la fase de mutaciones quedó incompleta. `salidas/mutaciones.txt`. |
| `node herramientas/saber.mjs lint` | 0, 11 páginas con avisos de topes existentes. `salidas/saber-lint.txt`. |
| `git diff --check`, `git diff --cached --exit-code`, `git status --short --untracked-files=normal --ignored=matching` | 0 las tres. Índice vacío, 12 archivos modificados dentro de la lista permitida y temporales del encargo. `salidas/estado-git.txt`. |

Siguiente paso: auditar e integrar el parche y repetir `pnpm verificar` en la cola común con permiso de escritura.
