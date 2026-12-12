# Revisión de T53-COPIA-REAL

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Ficha por `/metadatos` con `parseMetadata`; listado paginado con `offset` (el BOE corta `limit=-1` en 10.000);
  progreso cada 100 normas y fallos al momento; SIGTERM imprime el informe; pool de Postgres según la concurrencia.
- Aceptación real del coordinador contra el BOE: 3 normas copiadas y 0 fallidas; la copia de la LPAC coincide con la
  lectura en vivo (195 bloques, versiones y textos); con 8 conexiones, 366 normas en 40 s (2 fallos de red) y SIGTERM
  imprime el informe. Stryker: copia.ts 85,32 %, copia-cli.ts 100 %.
- T42 pasó todas sus puertas y no guardaba nada contra el BOE real: sus fixtures imitaban una respuesta inexistente.

Aprendido: [[boe-api]]

## Commit
fix(boe): la copia funciona contra la API real: ficha, paginación y progreso (T53-COPIA-REAL)

Por qué: la prueba de humo de T42 contra el BOE real dio 400 en todas las normas (ficha en /id/<norma>) y el listado
corta en 10.000 de unas 12.530; la copia no mostraba nada mientras corría.
Qué: ficha en /metadatos con los parsers del chat; listado paginado con offset; progreso y fallos al momento; SIGTERM
imprime el informe; pool de Postgres según la concurrencia; fixtures con respuestas reales grabadas.
Prueba: aceptación real del coordinador (3 normas, 0 fallidas, copia igual a la lectura en vivo; 366 normas en 40 s);
Stryker copia.ts 85,32 % y copia-cli.ts 100 %.
