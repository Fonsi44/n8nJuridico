Enmienda 3: NO CONFORME
`validez.py` falla con `KeyError: 'costeEur'` sobre el informe que escribe el test indicado. `alcance.py` también rechaza ese informe porque su caso de muestra es ajeno a la v1.1. Ambos scripts leen el control con la v1.1 y presupuesto simulado. Ese control delimita el fallo y la puerta del encargo sigue cerrada.

## Skills usadas

- `superpowers:using-superpowers`, para seleccionar las guías aplicables al encargo.
- `superpowers:requesting-code-review`, para encargar una revisión independiente del diff y repetir localmente el contraejemplo de la caché.
- `superpowers:verification-before-completion`, para ejecutar el test original, conservar los JSON del ejecutor, comprobar los sellos y pasar los scripts sin cambios sobre esos JSON.
- `cierre-de-sesion`, para verificar el árbol y el lint y dejar el recibo de Codex conforme a D33.

## Bloqueado

- La aceptación de la enmienda queda pendiente de corregir la comprobación que usa el informe del test de `tests/eval/run.test.ts:1101`. Tampoco quedaron acreditados para abrir una etapa real la sincronización efectiva, la pregunta real con registro de rutas BOE ni la cifra de gasto del sellado. Las pruebas usaron fixtures y presupuesto simulado, sin conexiones a Postgres, BOE o Anthropic y sin abrir `.env.local`.
- En `main` y `HEAD` comprobados en `89d06ce20c0ee0ad3c00498844e9f925bca88d34` aún no constan las integraciones T54 y T56. La identidad de la revisión T44 y el diff permitido se comprueban con los hashes de los informes futuros.
- El saldo de 2,03201 € y 3.621 cargos y el importe efectivo de 3,62 € por réplica quedan sin verificar. La aritmética de 10,86 € para tres réplicas es correcta. El código calcula la cota con los precios y etapas configurados, con seis planes presupuestados en vivo y 95.000 tokens para cada etapa posterior activa. [eval/run.ts:441](../eval/run.ts#L441) [eval/cli.ts:58](../eval/cli.ts#L58)

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, hallazgos, órdenes y salidas.
- `tmp_codex/salidas/` — diffs, logs, JSON emitidos por el ejecutor y sondas reproducibles en una copia temporal de `89d06ce`. El test original se ejecutó intacto. Para conservar su salida, una copia del test guarda los mismos bytes antes del `finally` que los borra. La copia temporal utiliza las dependencias instaladas en el repo principal.

## Encontrado

### P2 de A06 · cerrado

`b6d8a1e` corrige la atribución en [recuperacion.md:24](../docs/conocimiento/paginas/recuperacion.md#L24). En el HTML del artículo original guardado por A05, la tabla 2 da 72,3 % de Hit@1 para ASCR-H y 64,8 % para `no-analysis`. El texto describe cómo la misma llamada asigna el dominio jurídico al ranking y la sección de ablación define `no-analysis` como quitar la etapa equivalente completa. La resta dio 7,5 puntos porcentuales. La reescritura densa aislada dio 50,0 % frente al 52,3 % denso de referencia. Se cotejó el HTML local con esas tablas y pasajes. El resto de los recibos y encargos de ese commit queda fuera del alcance indicado. [Artículo original](https://arxiv.org/html/2608.30929v1) · [extracto](salidas/a06-polonia.txt)

### Revisión de los cambios de T44

| Revisión | Motivo y comprobación |
| --- | --- |
| `4f912e6` | Reemplaza el brazo inválido y fija la cota, la copia y la etapa. Los informes históricos de `cdd8a4a` dan 12, 6 y 15 técnicas, cada uno sobre 105, y el script final declara inválidos los tres. `git show cdd8a4a:eval/run.ts` confirma `64 * 1024` y el rechazo antes del proveedor. Los informes conservan el síntoma y el diagnóstico de los 33 casos consta en la evidencia histórica de A04. Esta auditoría confirmó los recuentos y la existencia del guarda, sin repetir aquellas consultas. |
| `8172e94` | Añade el script de validez, la afirmación de neutralidad de caché y el orden de T44. El orden permite medir T44 desde su rama después del brazo base. La neutralidad falla en el contraejemplo de abajo. La primera versión de validez usaba `resumen.tecnicas`. |
| `89d06ce` | Cambia a revisiones equivalentes por diff y traslada las marcas de copia y gasto a la nota de evidencia. El CLI exige limpio `eval/` junto con `src/` y `tests/fixtures/` y guarda la revisión. El informe carece de la marca de copia. Validez usa ahora `erroresTecnicos`, rechaza el corte BOE sin respuestas y separa una etapa válida de la parada por más de dos cortes. Persiste el fallo de lectura del test señalado. |

### Contraste de la regla vigente

| Regla | Evidencia actual |
| --- | --- |
| Límite y causas, [prerregistro:172](../eval/PRERREGISTRO.md#L172) | Válido hasta 95.000 tokens contados, `cota_entrada` a 95.001 y `contador_tokens` técnico. La estimación previa es bytes serializados más margen. Solo se llama al contador al rebasar esa estimación. El chat usa el proveedor sin ese wrapper. El umbral de tarifa larga es configurable en el proveedor. [eval/run.ts:85](../eval/run.ts#L85) · [eval/run.ts:105](../eval/run.ts#L105) · [eval/cli.ts:41](../eval/cli.ts#L41) · [src/server/deps.ts:74](../src/server/deps.ts#L74) · [src/llm/provider.ts:67](../src/llm/provider.ts#L67) |
| Copia y frescura, [prerregistro:178](../eval/PRERREGISTRO.md#L178) | `boe:sincronizar` selecciona modo incremental. La copia completa la marca con el instante de inicio si el trabajo concluye completo. SQL lee y actualiza `boe_copy_checkpoint.started_at` y exige marca vigente, no futura y revisión coincidente. Si falta una copia elegible, el conector vuelve a la fuente. Las 24 h para todo el brazo y anotar gasto y marca son controles del coordinador. [package.json:22](../package.json#L22) · [src/sources/boe/copia.ts:270](../src/sources/boe/copia.ts#L270) · [src/cache/repo.ts:131](../src/cache/repo.ts#L131) · [src/cache/repo.ts:183](../src/cache/repo.ts#L183) · [src/cache/cached-connector.ts:72](../src/cache/cached-connector.ts#L72) |
| Etapa, [prerregistro:181](../eval/PRERREGISTRO.md#L181) | Los JSON `-busqueda-r<n>.json` de la v1.1 tienen `veredictos: []`. El test observa tres llamadas al proveedor y todas son del planificador. La etapa nunca aprueba el lote. El alcance usa candidatas de abstenciones, evidencias de respuestas y 80 respondibles de la batería sellada. Los dos scripts juntos comprueban ausencia de respuestas y mitad de evidencias cero en la etapa de control. [eval/run.ts:512](../eval/run.ts#L512) · [eval/run.ts:613](../eval/run.ts#L613) · [alcance.py:11](../docs/evidencia/2026-12-12-alcance.py#L11) |
| Cortes, [prerregistro:187](../eval/PRERREGISTRO.md#L187) | El script cuenta `causaTecnica.tokensEntrada > 95000`. El ejecutor cuenta por estimación de bytes en `peticionesGrandesRechazadas`. Con 81 o 82 cortes simulados y 0 o 1 técnicas, validez da rc 0 e imprime la parada de los brazos. El corte BOE con cero respuestas da rc 1. [eval/run.ts:569](../eval/run.ts#L569) · [validez.py:22](../docs/evidencia/2026-12-12-validez.py#L22) |
| Exclusión de trabajos solapados y prueba de `/texto`, [prerregistro:190](../eval/PRERREGISTRO.md#L190) | Son condiciones operativas. La etapa y el brazo pueden fallar la caché y consultar al BOE. El evaluador vigila 403/429 y registra tiempos de consultas, y la prueba de rutas precisa un `fetch` que recoja las URL. Queda pendiente su evidencia real. [eval/run.ts:46](../eval/run.ts#L46) · [eval/run.ts:627](../eval/run.ts#L627) · [src/cache/cached-connector.ts:58](../src/cache/cached-connector.ts#L58) |
| Sellos, caché y orden, [prerregistro:194](../eval/PRERREGISTRO.md#L194) | Coinciden los SHA-256 de los dos scripts vigentes y la v1.1. El TTL de búsqueda es de siete días en el conector común del chat y el evaluador. El contrato de orden y el diff entre revisiones futuras se acreditan con los informes de esas ejecuciones. [src/server/deps.ts:16](../src/server/deps.ts#L16) · [eval/cli.ts:55](../eval/cli.ts#L55) |

### P1 · contrato de lectura de los informes que exige la aceptación

- [validez.py:24](../docs/evidencia/2026-12-12-validez.py#L24) exige `costeEur`. El test señalado entrega opciones sin presupuesto. El ejecutor produce `undefined` en [eval/run.ts:619](../eval/run.ts#L619) y el campo desaparece al serializarse. El script aborta con `KeyError: 'costeEur'` en el informe original y en un control con los 105 casos sin presupuesto. Con presupuesto inyectado el ejecutor añade `costeEur: 0` y el script termina con rc 0. El CLI ordinario sí configura presupuesto. La prueba y sus órdenes están debajo.
- [alcance.py:11](../docs/evidencia/2026-12-12-alcance.py#L11) liga el informe a la v1.1, y [run.test.ts:1081](../tests/eval/run.test.ts#L1081) usa `ejemplo-lau-9`. El script aborta con `casos repetidos o ajenos a la batería` sobre el JSON de ese test, como manda el sello. El control con el banco v1.1 completo pasa con rc 0. La referencia de [prerregistro:198](../eval/PRERREGISTRO.md#L198) especifica una prueba que no produce una entrada aceptable para ambos scripts.

### Hallazgos nuevos para la siguiente revisión de la regla

- **P2 · Conteo y causas.** [prerregistro:172](../eval/PRERREGISTRO.md#L172) promete contar cada petición posterior al planificador. [eval/run.ts:119](../eval/run.ts#L119) solo cuenta por encima de la estimación. Los tests `omite el contador hasta 95.000 bytes inclusive` y `la búsqueda corta una petición pequeña posterior al plan sin contador ni proveedor` pasan y exigen cero llamadas al contador. Además, [prerregistro:183](../eval/PRERREGISTRO.md#L183) enumera tres motivos permitidos. El control con la v1.1 devolvió `lit-lau-desistimiento / abstention / llm_no_disponible / contador_tokens`, y validez dio rc 0 con `técnicas 1/105`. `etapa_busqueda` es un sitio de la causa técnica, no el campo `reason`.
- **P2 · Denominador y canarios.** [validez.py:17](../docs/evidencia/2026-12-12-validez.py#L17) usa el número de registros en `respuestas`. [eval/judge.ts:249](../eval/judge.ts#L249) y [eval/run.ts:586](../eval/run.ts#L586) calculan el 2 % sobre el banco. Un control sintético con 99 respuestas y dos técnicas recibe rc 1 (`2/99`), aunque con 105 casos `2/105` pasa ese criterio. Otro con canario aprobado y `resumen.codigoSalida=2` recibe rc 0 (`válido`). El script no sustituye la puerta del juez para la validez integral de un brazo. Reproducciones `control-denominador.json` y `control-canario.json`.
- **P2 · Neutralidad de caché.** [prerregistro:199](../eval/PRERREGISTRO.md#L199) declara neutral una caché cuyo contenido puede depender de la edad y la clave. En `sonda-cache.cjs`, la consulta base guarda `[]`. Un día después, la fuente simulada encuentra una norma. La clave caliente sigue devolviendo `[]`, y una variante de la misma expresión BOE con clave fría devuelve `NORMA-SINTETICA`. Salió `misma expresión BOE true misma clave false`, rc 0. Es un contraejemplo sintético a la neutralidad general. Queda sin medir si ocurrió con datos reales de T44. [src/cache/cached-connector.ts:18](../src/cache/cached-connector.ts#L18) · [src/sources/boe/parse.ts:173](../src/sources/boe/parse.ts#L173)
- **P3 · Orden de ejecución incompleta.** [prerregistro:181](../eval/PRERREGISTRO.md#L181) pide tres réplicas y muestra `pnpm eval --etapa busqueda`. `opcionesEval(['--etapa','busqueda'])` da `replicas: 1`. El test de etapa ejecutó tres al pasar ese número explícitamente. La orden de medición requiere `--replicas 3`. [eval/run.ts:197](../eval/run.ts#L197)
- **Observación sobre el alcance del pronóstico.** El wrapper detiene la primera invocación posplan. Con el verificador activo, la etapa termina antes del redactor y de implicación. El contador de cortes describe los intentos observados por la etapa, y el control usó verificador apagado y una petición grande forzada. La magnitud del efecto en brazos reales queda como sospecha sin medición. [eval/run.ts:124](../eval/run.ts#L124) · [src/pipeline/run.ts:246](../src/pipeline/run.ts#L246)

### Salida de los scripts sellados sobre los informes del ejecutor


`alcance.py` sobre `muestra`, rc 1.

```text
tmp_codex/salidas/etapa-muestra/2024-06-07T08-09-10.000Z-3986b2c5-9ae6-496e-903f-e73fe341c6e3-busqueda-r1.json: casos repetidos o ajenos a la batería
```

`validez.py` sobre `muestra`, rc 1.

```text
Traceback (most recent call last):
  File "/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a07/docs/evidencia/2026-12-12-validez.py", line 24, in <module>
    coste += r['costeEur']
KeyError: 'costeEur'
```

`alcance.py` sobre `v11`, rc 0.

```text
tmp_codex/salidas/etapa-v11/2024-06-07T08-09-10.000Z-9b8a9a2e-0bdf-498b-9c42-96039ad23797-busqueda-r1.json: respondibles 80 (en el informe 80), alcance 13.8% (11), mitad candidatas 11, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
tmp_codex/salidas/etapa-v11/2024-06-07T08-09-10.000Z-9b8a9a2e-0bdf-498b-9c42-96039ad23797-busqueda-r2.json: respondibles 80 (en el informe 80), alcance 13.8% (11), mitad candidatas 11, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
tmp_codex/salidas/etapa-v11/2024-06-07T08-09-10.000Z-9b8a9a2e-0bdf-498b-9c42-96039ad23797-busqueda-r3.json: respondibles 80 (en el informe 80), alcance 13.8% (11), mitad candidatas 11, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
```

`validez.py` sobre `v11`, rc 1.

```text
Traceback (most recent call last):
  File "/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a07/docs/evidencia/2026-12-12-validez.py", line 24, in <module>
    coste += r['costeEur']
KeyError: 'costeEur'
```

`alcance.py` sobre `tecnica-tolerada`, rc 0.

```text
tmp_codex/salidas/etapa-tecnica-tolerada/2024-06-07T08-09-10.000Z-deb0b265-bae5-41bb-a53b-d3a8189d6289-busqueda-r1.json: respondibles 80 (en el informe 80), alcance 13.8% (11), mitad candidatas 11, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
tmp_codex/salidas/etapa-tecnica-tolerada/2024-06-07T08-09-10.000Z-deb0b265-bae5-41bb-a53b-d3a8189d6289-busqueda-r2.json: respondibles 80 (en el informe 80), alcance 13.8% (11), mitad candidatas 11, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
tmp_codex/salidas/etapa-tecnica-tolerada/2024-06-07T08-09-10.000Z-deb0b265-bae5-41bb-a53b-d3a8189d6289-busqueda-r3.json: respondibles 80 (en el informe 80), alcance 13.8% (11), mitad candidatas 11, mitad evidencias 0, respuestas sin la norma esperada en la evidencia 0
```

`validez.py` sobre `tecnica-tolerada`, rc 0.

```text
tmp_codex/salidas/etapa-tecnica-tolerada/2024-06-07T08-09-10.000Z-deb0b265-bae5-41bb-a53b-d3a8189d6289-busqueda-r1.json: etapa réplica 1/3 revisión 89d06ce: técnicas 1/105, respuestas 0, cortes previstos 81, coste 0.00000 € → válido · PARA LOS BRAZOS DE PAGO (más de 2 cortes previstos)
tmp_codex/salidas/etapa-tecnica-tolerada/2024-06-07T08-09-10.000Z-deb0b265-bae5-41bb-a53b-d3a8189d6289-busqueda-r2.json: etapa réplica 2/3 revisión 89d06ce: técnicas 0/105, respuestas 0, cortes previstos 82, coste 0.00000 € → válido · PARA LOS BRAZOS DE PAGO (más de 2 cortes previstos)
tmp_codex/salidas/etapa-tecnica-tolerada/2024-06-07T08-09-10.000Z-deb0b265-bae5-41bb-a53b-d3a8189d6289-busqueda-r3.json: etapa réplica 3/3 revisión 89d06ce: técnicas 0/105, respuestas 0, cortes previstos 82, coste 0.00000 € → válido · PARA LOS BRAZOS DE PAGO (más de 2 cortes previstos)
coste total de los informes: 0.00000 € (compárese con la diferencia del registro de gasto)
```

## Órdenes ejecutadas

- `git status --short`, `git rev-parse HEAD main 89d06ce`, `git log --format='%H %s' 4f912e6..89d06ce`, `git diff --name-only 4f912e6..89d06ce`, `git diff --check 4f912e6..89d06ce`, `git merge-base --is-ancestor b6d8a1e 89d06ce` — rc 0. Los `cmp` de `eval/run.ts`, `eval/PRERREGISTRO.md` y `src/cache/repo.ts` con `git show 89d06ce:<ruta>` dieron rc 0.
- `git show b6d8a1e -- docs/conocimiento/paginas/recuperacion.md docs/encargos/RECIBOS/20261212_A06-AUDITORIA/RESULTADO.md` y `git show <rev>` para `4f912e6`, `8172e94` y `89d06ce` — rc 0, diffs en `salidas/git-*.txt`. `git show cdd8a4a:eval/run.ts` — rc 0, guarda histórico en líneas 28 y 88–95.
- `rg -in '^\| (ascr-h|no-analysis) \| (72\.3|64\.8) \| (81\.1|72\.7)|domain the query-analysis call|dense-rephrased scores' /Users/fonsi/Documents/n8nJuridico-wt-auditoria-a05/tmp_codex/salidas/web-arxiv-html.txt` y resta con `Decimal` — rc 0, `7.5 puntos porcentuales`.
- `pjm brief` y `pjm search 'enmienda 3 T44'` desde el repo principal — rc 0 ambos, sin coincidencias en la búsqueda.
- `shasum -a 256 docs/evidencia/2026-12-12-{alcance,validez}.py eval/cases/v1.1.jsonl` — rc 0. Huellas `99d427dd3f0fc64b173c74d4d7dca257c826c62e4b73babeae3167cc68d71c86`, `2befd0cf5f38ccb7aa86b6cb21774a1cfa63845e76623ee11366239862d8c49c` y `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`.
- `git archive 89d06ce eval src tests db vitest.config.ts package.json tsconfig.json | tar -xf - -C tmp_codex/salidas/verificacion` — rc 0. En esa copia, con el enlace a las dependencias del repo principal y `TMPDIR` del worktree, prefijo de pruebas `env -u DATABASE_URL -u N8N_VERIFICAR -u N8N_LIVE GIT_DIR=/nonexistent NODE_ENV=test node node_modules/vitest/vitest.mjs run --cache=false --configLoader runner`:
  - `tests/eval/run.test.ts` — rc 0, 62 pasan y 1 omitida por Postgres. `salidas/vitest-sellado.txt`.
  - `tests/eval/auditoria-captura.test.ts` — rc 0, 2 pasan. Captura exacta del test y control con v1.1. `salidas/vitest-captura.txt`.
  - `--testTimeout=25000 tests/eval/auditoria-presupuesto.test.ts` — rc 0 en la versión final, 1 pasa. La primera sonda dio rc 1 por timeout de 5 s; el primer reintento dio rc 1 porque el mock 429 se consumía al preparar el test. Se movió la inyección después de esa preparación. El reintento ya había escrito tres informes con presupuesto y cero técnicas, que ambos scripts leyeron con rc 0. `salidas/vitest-presupuesto*.txt`, `salidas/vitest-tecnica-tolerada.txt`.
  - `tests/cache/cached-connector.test.ts tests/cache/boe-copia.test.ts tests/sources/boe/copia.test.ts` — rc 0, 51 pasan y 2 omitidas por Postgres. `salidas/vitest-copia.txt`.
- `python3 -I docs/evidencia/2026-12-12-<script>.py tmp_codex/salidas/etapa-<banco>/*-busqueda-r*.json` — rc y salidas literales arriba. `python3 -I docs/evidencia/2026-12-12-validez.py eval/resultados/2026-12-11T23-48-15*` — rc 1, técnicas `12/105`, `6/105`, `15/105`, tres réplicas inválidas.
- `python3 -I docs/evidencia/2026-12-12-validez.py tmp_codex/salidas/control-<tipo>.json` — rc 1 para `denominador` y `corte-vacio`, rc 0 para `canario`. Salidas en los `.txt` homónimos. Los tres archivos de esta orden son controles sintéticos.
- Desde `salidas/verificacion`, `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node_modules/.bin/tsx sonda-cache.cjs` — rc 0, cuatro observaciones en `salidas/sonda-cache.txt`.
- `TMPDIR="$PWD/tmp_codex" node herramientas/saber.mjs lint` — rc 0, 18 páginas, avisos por los topes de CLAUDE.md (40/40) y DECISIONES.md (30/30).

Siguiente paso: El autor alinea el test de aceptación con la v1.1 sellada y el presupuesto y el auditor vuelve a ejecutar ambos scripts sobre el JSON emitido antes de abrir la etapa.
