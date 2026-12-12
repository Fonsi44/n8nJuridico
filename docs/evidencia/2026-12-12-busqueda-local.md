# Búsqueda local y concurrencia: mediciones (regla de `eval/PRERREGISTRO.md`, 2026-12-12)

## Paso 0 — prueba de carga gratuita (solo informa)

- `main` en `3888a6b` (T61, T62 y T64), índice recargado tras T64 (528.303 trozos, 0 NULL), `n_dead_tup` 0, colima
  14 CPU y 8 GB, Firecrawl apagado, sin `verificar` en marcha. Script `docs/evidencia/2026-12-12-carga-busqueda.ts`
  (sha256 `c3f6742a…`; la primera versión no cargaba por una ruta de importación y no llegó a medir). Salida completa en
  `~/.local/state/n8njuridico/carga-busqueda-1741.txt`.
- **0 errores y 0 peticiones al BOE** en todos los escalones, con `PG_POOL_MAX` 20 y 80.

| Consultas | A la vez | Pool 20: mediana / p95 / máx. | Pool 80: mediana / p95 / máx. |
|---|---|---|---|
| Banco de T61 (20) | 1 | 3,5 / 7,4 / 7,4 ms | 3,3 / 4,8 / 4,8 ms |
| Banco de T61 (20) | 50 | 15,0 / 395 / 1.027 ms | 16,9 / 298 / 876 ms |
| Batería v1.1 (80) | 1 | 50 / 167 / 167 ms | 41 / 110 / 110 ms |
| Batería v1.1 (80) | 10 | 47 / 600 / 699 ms | 43 / 573 / 696 ms |
| Batería v1.1 (80) | 50 | 385 / 2.307 / 4.391 ms | 330 / 2.370 / 4.421 ms |
| Batería v1.1 (80) | 100 | 1.340 / 4.078 / 6.228 ms | 562 / 3.744 / 6.106 ms |
| Batería v1.1 (80) | 500 | 11.345 / 22.151 / 26.908 ms | 5.477 / 17.548 / 24.080 ms |

- Vacíos: 6 de 300 y 36 de 1.500 en los escalones de 100 y 500, por consultas concretas de la rotación (las de la
  batería llevan palabras como «noviembre» del título, como avisa el script), no por fallos.
- **Regresión de T64** (hallada al leer el p95 del banco frente a la línea de T61: 48 ms con 50 a la vez):
  `EXPLAIN ANALYZE` de «seguridad social» + «incapacidad temporal» con el filtro por pares de T64
  (`(doc_id, copy_updated_at) IN (SELECT …)`) da **737,6 ms**: un recorrido del GIN de trozos por cada uno de los 297
  títulos candidatos (Nested Loop Semi Join). La forma de T61 (`= ANY(ARRAY(SELECT DISTINCT …))`) da **6,8 ms**. En mi
  auditoría de T64 la dejé como «rendimiento sin medir» (P3) y debí medirla antes de integrar. Arreglo: T65.
