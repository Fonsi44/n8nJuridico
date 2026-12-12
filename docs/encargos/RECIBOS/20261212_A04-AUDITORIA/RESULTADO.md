Diagnóstico del guarda: CONFIRMADO

**Dictamen A04 · requiere correcciones antes de cerrar D33.** Confirmado para las **33 abstenciones técnicas del brazo base** en `cdd8a4a`. La causa de las 12 del piloto en `1d5d6b9` queda sin determinar. HEAD verificado en `6df996b00611cac75ccd7a6b0aedc93195afc543`. La revisión nueva empieza después de `a43f5f28e679d2a7432499807facd40c8f324de9`. Se conserva el CONFORME de A03 para `40f4b22`.

### Evidencia del diagnóstico

| Informe | Técnicas / casos ejecutados | Mínimo de cargos por etapa (plan, verificador, redactor) | Gasto del informe |
|---|---:|---:|---:|
| Piloto `1d5d6b9` | 12 / 105 | 105 + 87 + 42 = 234 | 0,156970 € |
| Base r1 `cdd8a4a` | 12 / 105 | 105 + 82 + 38 = 225 | 0,148480 € |
| Base r2 `cdd8a4a` | 6 / 105 | 105 + 88 + 38 = 231 | 0,159213 € |
| Base r3 `cdd8a4a` | 15 / 105 | 105 + 81 + 34 = 220 | 0,137381 € |

Las cuatro réplicas tienen verificador activo, implicación desactivada, cero reintentos registrados, cero errores de pipeline y salida 2. Las 45 abstenciones técnicas muestran `llm_no_disponible`, «El modelo no responde.», al menos una búsqueda y ningún `causaTecnica`. La puerta del 2 % usa los 105 casos, incluidos los canarios (`eval/judge.ts:249-254`).

El recuento asigna un planificador a cada respuesta registrada, un verificador adicional cuando devuelve que la evidencia no responde, y verificador más redactor a las respuestas y abstenciones de auditoría ordinaria. Es un mínimo, pues el planificador puede repetir. En `llm_spend`, el piloto tiene 234 cargos por 0,156970 € y el brazo base tiene **676 por 0,445074 €**, exactamente lo que suman sus informes y sus mínimos. En el SHA de la base el proveedor liquida cada respuesta antes de devolverla (`src/llm/anthropic.ts:173-179`). Un JSON inválido en el verificador o un corte posterior en el redactor habría añadido al menos un cargo por caso. Un fallo de conexión del proveedor habría llegado con causa técnica (`src/llm/anthropic.ts:63-90`, `src/pipeline/run.ts:217`, `eval/run.ts:358`). El verificador llama con 1.000 tokens de salida y sin advisor (`src/pipeline/verificador.ts:40-45`). La condición que queda es **entrada estimada superior a 65.536 bytes al entrar al verificador**, antes de invocar el proveedor (`eval/run.ts:83-96`).

La consulta se hizo en una transacción de solo lectura al contenedor del proyecto `n8njuridico-db-1`, publicado en el puerto 5433. Por UTC: 21 h, 234 cargos (máximo 21.817 tokens de entrada); 22 h, 26 (máximo 70.156); 23 h, 139 (máximo 22.677); 00 h, 537 (máximo 23.387). En la franja atribuida a la sonda hubo cuatro cargos de al menos 30.000 tokens, entre 31.495 y 70.156. La tabla carece de identificador de caso o réplica. La coincidencia de cargos de la base permite la exclusión anterior; la franja de la sonda por sí sola no acredita qué ocurrió en cada uno de los doce casos. Las cero reservas observadas corresponden al momento de la consulta.

La sonda local ejecutó el pipeline y el guarda con fixture del BOE y proveedor simulado. Una petición de 90.390 bytes se cortó antes del verificador, y otra de 6.390 bytes con JSON inválido sí llamó al verificador. Ambos casos generaron **la misma firma que contienen los informes históricos**. La variante con fallo de conexión etiquetado conservó la causa. Otra sonda verificó el límite exacto: 65.536 bytes pasan y 65.537 se cortan antes del proveedor. El recuento de cargos y los SHAs de ejecución son los que permiten distinguir las dos primeras ramas en la medición histórica.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las skills aplicables a una auditoría de solo lectura.
- `superpowers:requesting-code-review` y `superpowers:dispatching-parallel-agents` para revisión independiente del diagnóstico, el procedimiento y las dos skills del coordinador.
- `superpowers:verification-before-completion` para cotejar códigos de salida, reproducir los hallazgos y verificar estado y alcance.
- `cierre-de-sesion` para la comprobación documental y este recibo. Se aplicaron los límites del encargo de Codex.

## Bloqueado

- La causa del piloto no queda identificada caso por caso. Su SHA permitía una caída de conexión con la misma firma y sin cargo. Los informes no conservan el tamaño de las peticiones ni la causa interna de cada corte.
- En el SHA auditado siguen pendientes una cota nueva respaldada por el camino real del chat, la regla de la etapa barata, la enmienda 3 y la implementación completa de la parada y el registro de causas. La comprobación de pago y los cambios de implementación corresponden al coordinador y al autor según el encargo.
- La suite global, el pre-push real y la ejecución de integración quedan fuera de estas pruebas. La evidencia de integración de T47/T49 es histórica. Las sondas de la skill usan dobles de Git y de procesos para evitar commits y operaciones reales.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, hallazgos, decisiones y órdenes.
- `tmp_codex/salidas/gasto.sql` — transacción de solo lectura con agregados por hora y ventana.
- `tmp_codex/salidas/diagnostico-gasto.sql` — contraste de las ventanas exactas y de los cargos de entrada alta.
- `tmp_codex/salidas/diagnostico-cargos.py` — reconstrucción independiente del mínimo de cargos por etapa.
- `tmp_codex/salidas/causas.ts` — reproducción por el camino del pipeline y comparación de las firmas.
- `tmp_codex/salidas/diagnostico-guarda.ts` — prueba del límite exacto y del orden de llamada.
- `tmp_codex/salidas/metodo-deps.mjs` — resolución de dependencias instaladas desde el repositorio principal.
- `tmp_codex/salidas/metodo-parada.ts` — fixture de un lote de réplicas inválidas.
- `tmp_codex/salidas/metodo-presupuesto.ts` — fixture de presupuesto y ausencia de causa en el pipeline real.
- `tmp_codex/salidas/metodo-incremental.mjs` — reproducción del reuso tras el cambio de un auxiliar de test.
- `tmp_codex/salidas/skills-integracion-repro.mjs` — reproducción de las dos puertas de integración.
- `tmp_codex/salidas/skills-lanzar-repro.mjs` — fixture de proceso huérfano y chequeo estructural previo.
- Los demás archivos de `tmp_codex/salidas/` son diffs, instantáneas de lectura, fixtures y salidas de las órdenes reproducibles.

## Encontrado

### Hallazgos reproducidos

1. **P2 · atribución del piloto y recuento mezclado.** `docs/evidencia/2026-12-12-informe-nocturno.md:15-16,56-62`, `docs/evidencia/2026-12-12-auditoria-procedimiento.md:22-23`, `docs/encargos/RECIBOS/20261212_T48-COTA/ENCARGO.md:10-16`. La ausencia de causa solo excluye el fallo de conexión del proveedor en la base. En el piloto `git show 1d5d6b9:src/llm/anthropic.ts` muestra en la línea 60 un `APIConnectionError` convertido en `LlmUnavailableError` sin causa, con liberación de la reserva en 122-124. `git merge-base --is-ancestor 08879fd 1d5d6b9` da 1 y el mismo chequeo para `cdd8a4a` da 0. `jq` sobre `salidas/replicas.jsonl` dio 22 IDs distintos en la base, 8 repetidos, máximo 3 apariciones; los 12 repetidos hasta 4 veces corresponden a las cuatro réplicas juntas (27 IDs). La hipótesis de que el guarda explicó también el piloto es plausible. La atribución categórica y el alcance del recuento requieren corrección.
2. **P2 · el encargo conservado de T48 todavía prescribe el umbral retirado.** `docs/encargos/RECIBOS/20261212_T48-COTA/ENCARGO.md:25,36-37` y `RESULTADO.md:18` del mismo recibo fijan o implementan 192 KiB. El informe nocturno, líneas 63-65, lo retira. `rg -n '192 KiB|100.000|enmienda 3' docs/evidencia/2026-12-12-informe-nocturno.md docs/encargos/RECIBOS/20261212_T48-COTA/ENCARGO.md` muestra ambas instrucciones, y `git log -1 -- <ENCARGO de T48>` lo sitúa aún en `e9a71ed`. El recibo es evidencia de la propuesta inicial y no hay encargo sustituto en el rango. El pipeline limita el número de bloques, pero el prompt concatena el texto íntegro de cada versión (`src/pipeline/run.ts:157-166`, `src/pipeline/prompts.ts:34-38`). `llm_spend.input_tokens` registra `usage.input_tokens` y excluye contadores de caché (`src/llm/anthropic.ts:98-105`), mientras la cota usa bytes serializados más margen. Elevar el umbral o dar por resuelto el escalón de precio con esos máximos históricos carece de calibración.
3. **P2 · la política aprobada de causas y parada sigue sin una prueba de aceptación en T48.** `docs/conocimiento/paginas/metodo-evaluacion.md:43-46` exige ambas, pero T48 líneas 22-27 se limita al envoltorio y la cota. `src/pipeline/run.ts:216` crea la abstención de presupuesto sin causa, y el bucle de `eval/run.ts:540-545` solo se detiene por corte BOE. La sonda `metodo-presupuesto.ts` ejecuta el pipeline y el evaluador con proveedor y BOE de fixture. Sale 0 con `codigoSalida:2`, tres llamadas y tres informes inválidos por `presupuesto` sin `causaTecnica`. `metodo-parada.ts` confirma por separado tres réplicas con una técnica y código 2 en cada una. El requisito documental se sostiene y falta hacerlo operativo antes de repetir un brazo de pago.
4. **P2 · la skill deja cambios versionados antes de una puerta que exige main limpio.** `.agents/skills/integrar-encargo/SKILL.md:17,22,28-29` manda registrar el aprendizaje antes de integrar y comitear documentos después. `herramientas/codex.mjs:426-427` rechaza el estado resultante al editar una página existente. `node tmp_codex/salidas/skills-integracion-repro.mjs`, rc 0, reproduce con ` M docs/DECISIONES.md` el mensaje «integrar requiere main activo y limpio de cambios versionados». El orden documentado necesita una vía que satisfaga ambas puertas.
5. **P2 · la ruta de integración de la skill puede bloquear un lote documental.** `.agents/skills/integrar-encargo/SKILL.md:22-27`. Cuando T47 reconoce una huella de producto ya verificada y omite la mutación, T49 exige igualmente un JSON de Stryker recién producido, aun sin archivos puntuables. La misma sonda con huella verificada de fixture muestra «producto ya verificado» y «verificar push no produjo el informe JSON de Stryker». Los commits documentales reales `68f35ea` y `cc27cdd` comparten huella. La skill omite esa excepción al procedimiento que describe.
6. **P3 · la garantía de limpieza de nietos tiene un caso omitido.** `.agents/skills/encargo-codex/SKILL.md:27` y `herramientas/lib/codex.mjs:156-170`. Si falta el PID del bróker y un nieto ya es huérfano con cwd en un subdirectorio del worktree, la búsqueda por cwd exacto no lo incorpora. `node tmp_codex/salidas/skills-lanzar-repro.mjs`, rc 0, devuelve `[900001]` y deja fuera el huérfano simulado `900002`. La reproducción usa un doble de `lsof`; no ejecuta ni mata esos procesos.
7. **P3 · la frecuencia de Stryker global está expresada como universal.** `docs/evidencia/2026-12-12-auditoria-procedimiento.md:13-14` dice «Cada encargo de Codex». `git show 68f35ea^:docs/encargos/RECIBOS/20261212_T47-COLA/ENCARGO.md` (línea 42) muestra un encargo que prohíbe ejecutar Stryker, y el equivalente de T48 (líneas 39-41) prescribe solo `eval/run.ts`. Esos casos refutan el universal. Los 21 Stryker y los recuentos de consultas, denegaciones y reaperturas del informe sirven como observaciones del autor. Falta la consulta de origen para acreditarlos independientemente en este rango.

### Decisiones delegadas

- **Stryker incremental, aplazamiento fundado.** `pjm search 'Stryker incremental'` devolvió `evt_ed61611e467245e79ba7`. `stryker.config.json:22` fija `incremental: false`. Con el comparador instalado de Stryker 10.1.1, `metodo-incremental.mjs` conserva `Killed` tras debilitar únicamente el auxiliar de un test que sigue cubriendo el mutante. Con `--force` queda por ejecutar. La sonda respalda mantener la puerta completa. La duración acumulada actual y el ahorro real de un modo incremental quedan por medir.
- **Etapa barata, conforme como filtro condicionado.** `pjm search 'Etapa barata'` devolvió `evt_a150b397181d4c2ba617`. Planificación y recuperación son etapas distinguibles en `src/pipeline/run.ts:237-248`; separarlas permite medir recuperación directa sin gastar en redacción. Para aplicar el filtro falta una regla prerregistrada y auditada que fije población, definición de recuperación, umbral y tratamiento de fallos. El criterio de adopción sigue exigiendo el brazo completo. En el rango no consta esa regla ni un modo de ejecución para el filtro, así que el P2 de alcance de A03 sigue pendiente de implementación.
- **Tope de DECISIONES, subirlo es defendible.** `pjm search 'DECISIONES.md lleno'` devolvió `evt_523d5fe8048b4483bcc8`. `node herramientas/saber.mjs lint` confirma 30/30 con las decisiones vigentes. Se preservan IDs y enlaces existentes actualizando a la vez el lint (`herramientas/saber.mjs:22-25`), D19 (`docs/DECISIONES.md:23`), el mapa (`docs/README.md:26-27`) y la skill de cierre (`.agents/skills/cierre-de-sesion/SKILL.md:12`). El nuevo valor aún no figura en el rango. La cifra de 12 referencias de D23 no trae corpus de recuento definido en el evento y no se usa para sostener el dictamen.

### Revisión por commit

| Commit | Motivación y comprobación |
|---|---|
| `40f4b22` | Enmienda del sesgo entre brazos y alcance de 403/429. Se cotejó el diff y el recibo `d816cfd`; A03 ya dio CONFORME. |
| `f5f049d` | Congela los tres informes de base. Se comprobaron los 315 registros, el estado inválido y la conciliación de gasto. |
| `f00d7e5` | Corrige el diagnóstico. Confirmado para la base mediante los informes, el registro y las ramas ejecutadas; la extensión al piloto queda abierta. |
| `e9a71ed` | Conserva entregas T44–T48. Las cinco huellas SHA256 del encargo y los recuentos de líneas de diffs coinciden con META. T44 salió 143 y vencido; T45 salió 0 con `broker_cerrado=false`. T46–T48 registran salida 0. Los recibos describen entregas y sus límites, y T48 conserva la cota histórica retirada. |
| `68f35ea` | Diagnostica repetición de trabajo y propone diez medidas. Se corroboran el tope de decisiones, el riesgo del incremental y la invalidez de las cuatro réplicas. Las cifras de frecuencia y atribución requieren las precisiones anteriores. |
| `cc27cdd` | Formaliza la propuesta 6 y prepara los encargos de las propuestas 1–5. Projectmem confirma la aprobación. La reproducción confirma la brecha operativa en parada y causas. |
| `055053c` | Revisión limitada a `.agents/skills/encargo-codex/SKILL.md` y `.agents/skills/integrar-encargo/SKILL.md`. El chequeo previo rechaza secciones vacías y admite un `TODO`; la verificación sustantiva que exige la skill sigue en el coordinador. Se reprodujeron los tres problemas de contrato descritos arriba. |

`d816cfd` es un recibo de auditoría y `6df996b` contiene recibos de trabajo de Codex. La clasificación D33 excluye ambos. `2f7a794` es implementación de Codex con trailer de autoría. Sus metadatos se cotejaron como contexto del lote. La revisión de T47/T49 registra 184/185 tests y el mensaje de cierre registra una verificación en modo push de 853,67 s. Son datos de esos recibos.

## Órdenes ejecutadas

Las rutas de los artefactos de prueba se refieren a `tmp_codex/salidas/`. Se usó `TMPDIR="$PWD/tmp_codex"` en las sondas. Se consultó el repositorio principal en modo lectura para projectmem y para resolver las dependencias ya instaladas.

| Orden | Código y resultado |
|---|---|
| `cat AGENTS.md docs/README.md docs/conocimiento/paginas/encargos-codex.md`, `rg -n 'D33' docs/DECISIONES.md`, lectura de `auditoria-cruzada.md` y de las skills listadas | 0. Reglas y D33 cotejados. |
| `git rev-parse HEAD`, `git rev-list --reverse a43f5f2..6df996b`, `git status --short` | 0. HEAD fijado, diez commits posteriores en el historial, árbol versionado limpio. |
| `git show <hash>` para `40f4b22 d816cfd f5f049d f00d7e5 e9a71ed 68f35ea cc27cdd 6df996b`; `git show --stat 2f7a794`; `git show 055053c -- .agents/skills/encargo-codex/SKILL.md .agents/skills/integrar-encargo/SKILL.md` | 0 en cada orden. Diffs y resúmenes bajo `salidas/diff-*` y `salidas/git-*`. |
| `node --input-type=module` con `pendientesDeAuditar` y metadatos de `git show`; `git interpret-trailers --parse` sobre T47/T49 | 0. Clasificación en `alcance.txt`; coincide con el alcance del encargo. |
| `git show <SHA>:<ruta>` para `1d5d6b9` y `cdd8a4a`, archivos del proveedor, pipeline y evaluador; `git diff --exit-code cdd8a4a..6df996b -- eval/run.ts eval/cli.ts src/llm/anthropic.ts src/pipeline/run.ts src/pipeline/verificador.ts` | 0. Se registraron las versiones históricas; las rutas usadas por la sonda de la base coinciden con HEAD. Una primera interpolación zsh sin llaves dio argumento ambiguo; se repitió como `"${rev}:${ruta}"`. |
| `git merge-base --is-ancestor 08879fd <SHA>` | 1 para el piloto y 0 para la base. |
| `jq` de `eval/resultados/*T*.json` a `replicas.jsonl` y agrupación por ID; `python3 tmp_codex/salidas/diagnostico-cargos.py`, también con `GIT_DIR=/nonexistent` | 0. Cuatro informes, 45 técnicas, cargos mínimos 234/225/231/220. Una consulta inicial del esquema con `keys` sobre arrays vacíos dio 5; se repitió con `keys?`. |
| `docker ps --filter publish=5433 --format '{{.Names}} {{.Ports}}'`, `docker inspect --format … n8njuridico-db-1`, `pg_isready -h 127.0.0.1 -p 5433 -t 3` | 0. Servicio db del proyecto identificado. El intento `docker compose ps --format …` falló por opción no reconocida y `psql -w` directo al puerto devolvió 2 por falta de contraseña. |
| `docker exec -i n8njuridico-db-1 psql -w -X -U chat -d chat -At -v ON_ERROR_STOP=1 < tmp_codex/salidas/gasto.sql`; igual con `diagnostico-gasto.sql` | 0. `transaction_read_only=on`, consultas por hora y conciliación en `gasto.txt` y `diagnostico-gasto.txt`. |
| `TSX_DISABLE_CACHE=1 NODE_OPTIONS="--import=$PWD/tmp_codex/salidas/metodo-deps.mjs" /Users/fonsi/Documents/n8nJuridico/node_modules/.bin/tsx tmp_codex/salidas/<sonda>.ts` | `causas` 0 con y sin `GIT_DIR=/nonexistent` y salida idéntica. `diagnostico-guarda`, `metodo-parada` y `metodo-presupuesto` 0 con `GIT_DIR=/nonexistent`. Salidas homónimas. |
| `node tmp_codex/salidas/<sonda>.mjs` para `skills-integracion-repro`, `skills-lanzar-repro` y `metodo-incremental`, también con `GIT_DIR=/nonexistent` | 0 en cada modo. Las sondas afirman la presencia de los fallos descritos. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "<tema>"` | 0 para «Stryker incremental», «Etapa barata» y «DECISIONES.md lleno». |
| `git show e9a71ed:docs/encargos/RECIBOS/<tarjeta>/<archivo>` y comprobación de SHA256 y `lineasDiff` de las cinco entregas; `git show --check` | 0 para los cinco cotejos de META; 0 para el chequeo de `68f35ea` y `cc27cdd`; 2 para `e9a71ed`, por espacios de contexto incorporados en parches y logs archivados. |
| `node herramientas/codex.mjs --help`; `node herramientas/saber.mjs lint`; `git diff --exit-code 6df996b` | 0 en las tres. Ayuda local, 17 páginas válidas (avisos CLAUDE 40/40 y DECISIONES 30/30), sin diff versionado. |

Siguiente paso: el autor corrige la atribución del piloto y las brechas de T48 y de las skills, y Codex verifica los arreglos y la enmienda 3 antes de avanzar D33 o repetir el brazo de pago.
