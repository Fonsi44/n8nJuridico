# Revisión de T65-BUSQUEDA-RAPIDA

integrar la rama: SÍ
verificado: SÍ (rama `codex/busqueda-rapida`, base `bdcb4a7`)

Auditado por Claude el 2026-12-12.

- Solo cambian los dos archivos permitidos. El filtro por frase vuelve a `d.doc_id = ANY(ARRAY(SELECT DISTINCT …))`, y el
  `JOIN` con `source_docs` mantiene la comprobación de versión de T64. El test exige que el acceso a `boe_trozos` sea un
  `InitPlan` con una sola ejecución.
- **Misma semántica, comprobado por el coordinador sobre la copia completa** (`docs/evidencia/2026-12-12-compara-t65.ts`, base
  del proyecto, solo lectura): 138 consultas (las 20 del banco de T61 y 118 frases de los términos clave de la v1.1) dan los
  mismos identificadores en el mismo orden con la forma de T64 y con la de T65. Tiempo total: 9.497 ms frente a 5.038 ms.
- *Corrección (auditoría A09):* las 138 consultas no eran el juego exacto que pedía el encargo (faltaban las 80 de la
  batería con título y frase). Repetido el 2026-12-13 con el juego completo sobre la copia completa (mismo script,
  ampliado): **218 de 218** consultas (20 del banco, 80 de la batería con título y frase y 118 frases) dan los mismos
  identificadores en el mismo orden; tiempo total 208.661 ms con la forma de T64 frente a 33.663 ms con la de T65 (orientativo: pudo coincidir con
  otra carga en la máquina).
- Repetido por el coordinador: `vitest` de `tests/sources/local.db.test.ts` y `tests/indice` 38/38; `tsc` y `eslint` a 0.
  Codex: Stryker de `local.ts` 100 %, `verificar --sin-mutantes` 1.020/1.020 en una base temporal; `EXPLAIN ANALYZE` de
  «seguridad social» + «incapacidad temporal», 14,3 ms (antes 737,6 ms).
- Base del proyecto intacta: 5 migraciones, sin bases temporales.
- P3: Codex no pudo comparar sobre la copia completa sin tocar la base del proyecto; lo hizo el coordinador (arriba).

Aprendido: nada nuevo

## Commit

T65-BUSQUEDA-RAPIDA: el filtro por frase de la búsqueda local vuelve a calcularse una sola vez

Por qué: regresión de rendimiento de T64. El filtro por pares (norma, versión) recorría el GIN de trozos una vez por
título candidato (737,6 ms en «seguridad social» + «incapacidad temporal»; p95 del banco de T61 con 50 a la vez de
298-395 ms).
Qué: d.doc_id = ANY(ARRAY(SELECT DISTINCT … JOIN source_docs …)), con la misma comprobación de versión; test del plan
(InitPlan con una ejecución).
Prueba: 138 consultas con los mismos identificadores y orden sobre la copia completa; 38/38 tests; Stryker local.ts
100 %; verificar --sin-mutantes 1.020/1.020; EXPLAIN 14,3 ms.
