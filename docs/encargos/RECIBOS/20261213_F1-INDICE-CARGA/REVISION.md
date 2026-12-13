# F1-INDICE-CARGA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-indice-carga` sobre `main` en `e85906f`)

## Pruebas repetidas por el coordinador

- Diff: migración `006_a_indice_versiones.sql` (tabla `boe_trozos_versiones` con `tsv` y GIN), `cargar-versiones.ts` y
  su test; `boe_trozos`, `cargar.ts` y `local.ts` sin cambios.
- Del RESULTADO: mutación focal de `cargar-versiones.ts` 100 % (15 muertos, 0 supervivientes); `pnpm verificar
  --sin-mutantes` 1061/1062, con un único fallo en `tests/indice/cargar.db.test.ts:22-26`, fuera de la lista.

## Hallazgos

- **P2, corregido por el coordinador:** `tests/indice/cargar.db.test.ts:22-26` exigía exactamente los dos índices GIN del
  esquema y la 006 añade el tercero, `boe_trozos_versiones_tsv_gin`. El arreglo añade ese nombre a la lista esperada; el
  test sigue siendo exacto. Va con `--autor-claude 'tests/indice/cargar.db.test.ts'` (D33).
- Pendiente de la tarjeta F1-PROVEEDOR o de la sincronización: nadie recarga aún `boe_trozos_versiones` cada día; tras
  integrar, el coordinador aplica la 006 a la base `chat`.

Aprendido: nada nuevo

## Commit

feat(indice): F1-INDICE-CARGA, todas las versiones en una tabla propia con índice léxico

Por qué: Plan 5, F1-INDICE-CARGA; spec del motor §6.8 (índice léxico sobre todas las versiones con su intervalo).
Qué: migración 006 con boe_trozos_versiones (tsv con boe_vector y GIN, intervalo, versión y derogada); cargador
transaccional con la frescura por norma; boe_trozos y la búsqueda del chat no cambian; el test de índices GIN de la
carga incluye el nuevo.
Prueba: mutación de cargar-versiones.ts 100 %; verificación con base temporal propia.
