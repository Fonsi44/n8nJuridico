# Revisión de T42-BOE-COPIA

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Copia propia y sincronización de la legislación consolidada; 403/429 detienen; reanudable; la copia se sirve solo si su versión coincide con la de la ficha y es más reciente que el TTL (24 h); una lectura en vivo de una versión más nueva invalida la copia. Migración 003 igual a la aplicada. Stryker: copia.ts 86,52 %, copia-cli.ts 100 %, repo.ts 89,91 %, cached-connector.ts 93,75 %.

Aprendido: [[boe-api]]

## Commit
feat(boe): copia propia de la legislación consolidada y sincronización (T42-BOE-COPIA)

Por qué: decisión del propietario: consultar una copia propia sincronizada a diario; el chat lee el texto de la copia.
Qué: pnpm boe:copiar (lista completa, reanudable; 403 o 429 detienen; 5xx con reintentos) y pnpm boe:sincronizar;
la caché sirve la copia si coincide con la versión de la ficha y es más reciente que normaCheckTtlMs.
Prueba: tests con Postgres real, incluida una norma derogada después de copiarla; Stryker de sus cuatro archivos
entre el 86,52 % y el 100 % (medido por el coordinador).
