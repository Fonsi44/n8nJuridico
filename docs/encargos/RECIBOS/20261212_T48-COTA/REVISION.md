# Revisión de T48-COTA

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Límite en tokens contados (95.000, bajo el escalón de 100.000), contador probado contra el endpoint real por el coordinador (614 tokens con la forma del verificador), causa de presupuesto, parada tras réplica inválida y etapa de búsqueda. Stryker eval/run.ts 88,94 %.

Aprendido: [[metodo-evaluacion]]

## Commit
feat(eval): guarda en tokens, causas, parada y etapa de búsqueda (T48-COTA)

Por qué: el guarda de 64 KiB del evaluador invalidó el brazo base y no existe en el chat; A04 pidió causas y parada.
Qué: cada petición que no es del planificador se cuenta con messages.countTokens y se corta por encima de 95.000 con
causa cota_entrada; causa de presupuesto en el pipeline; el lote para tras una réplica inválida; --etapa busqueda
rechaza sin facturar todo lo posterior al planificador.
Prueba: Stryker de eval/run.ts 88,94 % (medido por el coordinador); contador probado contra el endpoint real.
