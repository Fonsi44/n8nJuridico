# Etapas de búsqueda base y T44 (enmienda 3), 2026-12-12

Regla: enmienda 3 de la regla de T44 en `eval/PRERREGISTRO.md`. La etapa de búsqueda **solo puede parar**: si el peor
alcance de T44 no supera al mejor de la base, T44 no pasa a brazos de pago. Nunca adopta.

## Condiciones

| | Base | T44 |
|---|---|---|
| Revisión | `83e1bc4` (`main`) | `412e61e` (`codex/busqueda`, solo sus 4 archivos sobre `83e1bc4`) |
| Copia del BOE | sincronizada, 0 normas actualizadas, marca 06:18:30 UTC | sincronizada, 0 normas actualizadas, marca 06:48:23 UTC |
| `search_cache` vaciada | 1.415 filas | 856 filas |
| Registro de gasto al empezar | 2,03491 € / 3.624 cargos | 2,09837 € / 3.939 cargos |
| Inicio | 06:22:06 UTC | 06:48:23 UTC |
| Informes | `eval/resultados/…179965c3…-busqueda-r{1,2,3}.json` (commit `f146758`) | `…0d6d6035…-busqueda-r{1,2,3}.json` (commit `06fd621`) |

- La configuración de los informes coincide salvo revisión, fecha, lote, archivo y la huella que los incluye.
  `rechazados` y `deriva` vacíos en las seis réplicas.
- `sha256CambiosGit` es una constante (`eval/run.ts:557`, hash de la cadena vacía): no prueba un árbol limpio. Lo
  prueban los `git status` del coordinador antes de cada lanzamiento (árbol limpio en `main`; worktree de T44 con solo su
  commit).
- `main` difiere de `83e1bc4` solo en `docs/` y `eval/resultados/` (`git diff --name-only 83e1bc4 HEAD`).

## Validez y gasto

- `docs/evidencia/2026-12-12-validez.py`: código de salida 0 en las seis réplicas; 0/105 abstenciones técnicas y 0
  respuestas en todas.
- Cortes previstos (tokens contados > 95.000): base 1, 1 y 0; T44 0, 0 y 0. Ninguna réplica pasa de 2: no se paran los
  brazos de pago por este motivo.
- D3: base 0,06346 € en 315 cargos; T44 0,06958 € en 316 cargos. En ambas, igual a la suma de `costeEur` de sus tres
  informes, con 0 reservas abiertas.

## Resultado

Alcance de `docs/evidencia/2026-12-12-alcance.py` (80 casos respondibles de la batería de desarrollo v1.1):

| Réplica | Base | T44 |
|---|---|---|
| r1 | 39 (48,8 %) | 64 (80,0 %) |
| r2 | 41 (51,2 %) | 66 (82,5 %) |
| r3 | 39 (48,8 %) | 61 (76,2 %) |

**Peor de T44 (61) > mejor de la base (41): T44 pasa a los brazos de pago.** No se adopta nada: lo decide el brazo
completo de respuesta. Ningún caso que la base alcance en sus tres réplicas lo pierde T44 en las tres; T44 alcanza en sus
tres réplicas 14 casos que la base no alcanza en ninguna.

Solo informativo (`docs/evidencia/2026-12-12-bloques.py`): artículo esperado entre los bloques previos al verificador,
base 33, 31 y 31; T44 53, 57 y 49.

Límites: alcance por norma, sobre el conjunto de desarrollo y por un camino parcial (sin verificador ni redactor). T44
se diseñó tras una réplica en vivo de esta misma batería: la cifra es optimista. Las réplicas de T44 se separan 5 casos.

## Desviaciones de procedimiento

1. `alcance.py` de la base se ejecutó **antes** de que entrara el commit de sus informes (commitlint rechazó el primer
   intento). Los informes no cambiaron: sus sha256 están en el mensaje de `f146758`.
2. `bloques.py` se probó una vez sobre la réplica r1 de la base antes de comitearlo (cifra vista: 33). No se cambió
   después y lo dice su docstring. No afecta a la regla, que lee solo `alcance.py`.

3. La comprobación previa a la base no se archivó (ver «Lectura de la copia»): el requisito queda sin acreditar con
   evidencia archivada. El punto 4 aporta un indicio retrospectivo, no lo sustituye: **la sonda previa queda sin
   acreditar**.

## Lo que corrió a la vez

- Durante la base: tests y mutantes de T44 sobre la misma base de datos. Solo tocan filas propias
  (`tests/integration/repo.db.test.ts`, `docId` de prueba borrado al final) y los tests de gasto usan tablas temporales o
  esquemas propios: sin efecto en la caché ni en el registro de la etapa.
- Durante T44: Codex con T57 (embeddings: sus tests no llaman al BOE ni escriben en `llm_spend`) y lotes de prueba de
  OpenAI (permitidos por la enmienda).
- Después de T44 (no durante): las grabaciones para la web añadieron **8 cargos (0,00606 €)**, ids 4256-4263, de 07:23:03
  a 07:23:41 UTC. *Corrección:* la primera versión de esta nota decía 5 cargos (0,00302 €) y estaba mal: no contaba la
  tercera grabación (ids 4261-4263). Con ella, el registro cuadraba a las 07:23:41: 4.263 cargos y 2,17401 €, sin ningún cargo de tests. Después, las dos
  ejecuciones de la sonda de §«Lectura de la copia» añadieron 6 cargos (ids 4264-4269, 08:01:37 a 08:02:06 UTC).

## Cómo repetir las cifras de gasto (D3)

Cada cifra sale de `llm_spend` con su ventana (el informe del ejecutor no guarda el registro; A08 lo pidió):

```sql
-- antes de cada etapa (total acumulado):       select round(sum(eur)::numeric,5), count(*) from llm_spend where at < '<inicio>';
-- gasto de una etapa:                           select round(sum(eur)::numeric,5), count(*) from llm_spend where at >= '<inicio>' and at < '<inicio siguiente>';
-- reservas abiertas:                            select count(*) from llm_spend_reservations;
```

Ventanas: base `[2026-12-12T06:22:06Z, 06:48:23Z)` → 0,06346 € / 315; T44 `[06:48:23Z, 07:23:00Z)` → 0,06958 € / 316.

## Lectura de la copia: lo que se comprobó y lo que no (corrección tras A08)

A08 (P2) señaló que la nota no enlazaba el comprobante que pide la enmienda («antes de la etapa base: una pregunta real
con un `fetch` que registra las rutas no debe pedir ningún `/texto`»). Está mal que faltara. Lo que hay:

1. **Antes de la etapa base** (05:58 UTC, `main` en `9154f20`): la sonda respondió con `BOE-A-1994-26003#a9` y su única
   petición al BOE fue la búsqueda (nota de projectmem `evt_bfa56cc6`, 05:58:04Z). **La traza de rutas no se guardó en
   un archivo**, y corrió con el pipeline anterior a T54: entre `9154f20` y `83e1bc4` no cambiaron `src/cache` ni
   `src/sources`, pero sí `src/pipeline/run.ts`, `src/pipeline/contrato.ts` y `src/server/chat.ts` (eventos de
   instrumentación de T54). **El requisito «antes de la etapa base» de la enmienda queda sin acreditar con evidencia
   archivada** (A08, reapertura).
2. **Repetición después de las dos etapas** (08:01:56 UTC, `main` en `c1b1b6e`, desde `tmp_codex/`): salida en
   `2026-12-12-sonda-lee-copia.salida.txt` (respuesta `BOE-A-1994-26003#a9`; dos rutas, ambas la búsqueda
   `/datosabiertos/api/legislacion-consolidada ?query,limit`; «PIDE /texto: false»). Una ejecución previa a las 08:01:35
   imprimió rutas vacías porque la sonda recortaba el prefijo; se cambió para registrar la ruta completa
   (`2026-12-12-sonda-lee-copia.ts`, copia de la que se ejecutó). Esto vale para los brazos de pago, no sustituye al
   comprobante de la base.
3. **Las etapas mismas:** los informes guardan solo los instantes de cada petición al BOE (`consultasBoe`), sin rutas. En
   las seis réplicas hay menos peticiones que búsquedas registradas (base 376/462, 245/430, 235/456; T44 207/258,
   172/261, 134/267). La diferencia **no identifica** cuántas búsquedas salieron de la caché ni excluye por sí sola una
   petición `/texto`.
4. **Indicio retrospectivo sobre la base de datos (2026-12-12, después de A08; no es prueba):** las 143 normas que
   aparecen en `candidatasPipeline` o `bloquesPrevios` de las seis réplicas tienen copia elegible
   (`source_updated_at = copy_updated_at`: 143 de 143, 0 sin copia, 0 desfasadas), y la última `fetched_at` de su ficha es
   de las 04:39:34 UTC, anterior a las dos etapas. Sin copia elegible, el conector pide `/texto` y llama a `putNorma`,
   cuyo UPSERT aceptado renueva `source_docs.fetched_at` (`src/cache/cached-connector.ts:72-79`, `src/cache/repo.ts:98-104`).
   Es **compatible** con que no se pidiera ningún `/texto`, pero no lo demuestra: esa rama no escribe bloques (sus
   marcas no dicen nada), una versión anterior puede rechazarse sin escribir, y el ejecutor solo guarda la traza del
   intento final de cada caso (`eval/run.ts:518`). Revisado con gpt-6.2-sol, sustituto del advisor.
