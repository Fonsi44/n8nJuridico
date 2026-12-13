# F1-PROVEEDOR · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-proveedor` sobre `main` en `27a2211`)

## Pruebas repetidas por el coordinador

- Sobre la tabla real `boe_trozos_versiones` de `chat` (673.221 filas), con `buscarEnIndice`:
  «desistimiento del arrendatario» a hoy → art. 11 de la LAU (`BOE-A-1994-26003#a11`) en su versión vigente desde el
  08/10/2026, 38 ms; la misma consulta a 01/01/2010 → art. 11 en la versión de 1995, vigente hasta el 06/06/2013, 2 ms;
  «acuerdo de liquidación de la sociedad de gananciales» → resultados pertinentes en 16 ms, sin el Código Civil entre
  los tres primeros.
- Del RESULTADO: 1165 pruebas; mutación focal de `contrato.ts` y `proveedor.ts` por encima del 85 %.

## Hallazgos

- **P3:** el orden por relevancia léxica es mejorable (el Código Civil no sale arriba en gananciales); es materia de la
  búsqueda híbrida (F4-PALANCAS), no de este contrato.

Aprendido: nada nuevo

## Commit

feat(indice): F1-PROVEEDOR, proveedor del índice con versión y contrato zod versionado

Por qué: Plan 5, F1-PROVEEDOR (plan de empresa §27: norma, bloque, pasaje, intervalo y marca de copia); lo consumen
P1-CONTRATOS y E4-INDICE.
Qué: contrato zod versión 1 en src/indice/contrato.ts; buscarEnIndice por texto y fecha jurídica sobre
boe_trozos_versiones, con la frescura de la búsqueda del chat, agrupación por artículo, copiaDerogada y marcaCopia, y
distinción entre índice nunca cargado y cero resultados.
Prueba: tests de contrato y proveedor con base temporal; consultas reales sobre la tabla con latencias de 2 a 38 ms.
