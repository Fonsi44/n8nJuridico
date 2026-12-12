# Revisión de T61-BUSQUEDA-LOCAL

integrar la rama: SÍ
verificado: SÍ (rama `codex/busqueda-local`, base `8873db3`; reanudado tras el reinicio del Mac)

Auditado por Claude el 2026-12-12.

- Solo cambian los nueve archivos permitidos. La búsqueda reproduce el contrato del BOE
  (`src/sources/boe/local.ts`): todas las palabras del título (`plainto_tsquery` sobre `titulo_tsv`), cada frase en
  algún trozo (`phraseto_tsquery`), sin unión, solo normas con copia completa y ordenadas con `rankNormas`.
  `crearConectorBoe` mantiene su firma y ya no usa `withCache`, `search_cache` ni `fetch`. Si la marca del índice es
  anterior a la de la copia, se abstiene con 503.
- Repetido por el coordinador en el worktree: `vitest` de los tres archivos con Postgres da 37/37; `tsc` y `eslint` a 0.
  Stryker (Codex): `deps.ts` 98 % y `cargar.ts` 90,91 %; `integrar` lo vuelve a medir.
- Medido por Codex en una base temporal con la copia completa (14 CPU y 8 GB en colima, con otros trabajos en curso):
  528.303 trozos de 12.436 normas; carga de 3 min 45 s con los GIN; latencia de `search` de 3 ms de mediana y 23 ms de
  p95 en serie, y de 23 ms y 48 ms con 50 a la vez. Ninguna búsqueda devolvió vacío.
- La base del proyecto quedó sin la 004 (comprobado por el coordinador tras el reinicio: 3 migraciones, solo
  `plpgsql`, sin columnas nuevas ni `t61_tmp`). Los tests instalan `unaccent` en `public` de la base en la que corren.
- P2: cada sincronización mueve la marca de la copia aunque no cambie ninguna norma. Hasta que `indice:cargar`
  termina (unos 4 min), `search` se abstiene en todo. La tarea diaria encadena las dos órdenes, pero la ventana existe.
  Arreglo futuro: comparar por norma (`copy_updated_at`) en lugar de con la marca global.
- P3: con igual rango, el desempate es por identificador de norma, no por la relevancia del BOE. El título usa la
  raíz española (más amplio que la palabra exacta del BOE). Una frase no casa a caballo entre dos trozos. Todo esto lo
  medirá la etapa de búsqueda con criterio comiteado antes de afirmar nada.
- P3: Codex vio cuatro esquemas de test nuevos durante su ejecución, de otra verificación en curso (incidencia #0010).

- Corrección (2026-12-12, 16:40 UTC): el commit `2a9e301` dice que el coordinador aplicó la 004 a la base del
  proyecto, y **estaba mal**. La aplicó la propia verificación de `integrar` (fila de `schema_migrations` a las
  15:31:03 UTC, mientras corrían sus tests): en modo local, `pnpm verificar` usa la base del proyecto y los tests migran
  su `public` (incidencia pjm #0012). El `migrate.ts` del coordinador corrió después y no tenía nada que aplicar. Lo que
  sí hizo el coordinador fue `indice:cargar` (528.303 trozos).

Aprendido: [[recuperacion]]

## Commit

T61-BUSQUEDA-LOCAL: búsqueda de normas en nuestra copia de Postgres; el BOE solo para sincronizar

Por qué: decisión del propietario (2026-12-12): todo a nuestra base de datos, el BOE solo para actualizaciones y
sincronizar la copia, para atender muchas preguntas a la vez.
Qué: migración 004 (unaccent, es_unaccent, boe_trozos con tsv generada y GIN, titulo_tsv en source_docs,
boe_trozos_marca); indice:cargar (trozos de T56 en una transacción con su marca); conector local con el contrato del
BOE y abstención si la copia o el índice están atrasados; crearConectorBoe sin caché ni fetch; PG_POOL_MAX del chat.
Prueba: 37/37 en los tests con Postgres (también sin .git); tsc y eslint a 0; Stryker deps.ts 98 % y cargar.ts
90,91 %; búsqueda de 23 ms de mediana con 50 a la vez sobre 528.303 trozos (base temporal).
