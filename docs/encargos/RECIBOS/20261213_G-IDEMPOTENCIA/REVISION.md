# G-IDEMPOTENCIA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-idempotencia`, RESULTADO y diff; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: `src/expediente/dominio/idempotencia.ts` y su prueba. Es dominio puro y no usa base de datos.
- Coincide con la spec §6 (líneas 87-97): clave por documento con la huella de su entrada efectiva y clave de conjunto
  con pasajes, hechos, aprobaciones, fechas, manifiesto de la copia y versiones recuperadas. Las listas se ordenan
  lexicográficamente, así que el mismo conjunto en otro orden da la misma clave (la prueba lo comprueba).
- Del RESULTADO: `verificar --sin-mutantes` a 0 (1.331 pasadas) y mutación 100 % (24 mutantes computables).

## Hallazgos

- Ninguno.

Aprendido: nada nuevo

## Commit

feat(expediente): G-IDEMPOTENCIA, claves de idempotencia por etapa sobre la huella de su entrada efectiva

Por qué: plan 3 y spec §6; corregir un pasaje o renovar una aprobación debe cambiar la clave y obligar a regenerar.
Qué: tipos de entrada por documento y por conjunto validados con zod; claveEtapa y huellaExtraccion con listas
ordenadas y límites de tamaño; sin base de datos.
Prueba: mutación 100 %; verificar sin mutantes a 0.
