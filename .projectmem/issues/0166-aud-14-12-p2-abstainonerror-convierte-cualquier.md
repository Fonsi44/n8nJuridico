# #0166 AUD-14/12 P2. abstainOnError convierte cualquier error inesperado (Postgres, zod, bug) en llm_no_disponible sin causa: cuenta como técnica indistinguible de una caída del modelo y cabe en el 2 % de #0155.

- 2026-12-14T19:40:07Z `issue`: AUD-14/12 P2. abstainOnError convierte cualquier error inesperado (Postgres, zod, bug) en llm_no_disponible sin causa: cuenta como técnica indistinguible de una caída del modelo y cabe en el 2 % de #0155. [src/pipeline/run.ts:342]
- 2026-12-14T22:33:07Z `fix`: 6f672b1 integra F0-ERRORES. Distingue las excepciones internas de la indisponibilidad del modelo. Verificación conjunta superada. El Proxy local se sigue en #0183.
