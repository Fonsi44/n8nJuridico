# T42-BOE-COPIA · Copia propia de la legislación consolidada del BOE y sincronización diaria

Complejidad: alta (descarga masiva de una fuente oficial; frescura de la ley servida)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Decisión del propietario: los usuarios consultarán una **copia propia** sincronizada con el BOE (hasta ~20 GB), no el
  BOE en cada pregunta. Comprobado por el coordinador: el `robots.txt` del BOE no fija `Crawl-delay` ni prohíbe
  `/datosabiertos`, y las 18 páginas de la documentación oficial de la API no mencionan límites. Sin límite autoimpuesto
  de 1 petición/s; pero **un 403 o 429 detiene la descarga** (nunca se insiste ni se esquiva).
- API: `GET /datosabiertos/api/legislacion-consolidada?limit=-1` da la lista completa de normas con su fecha de última
  actualización; `from`/`to` filtran por fecha de actualización; `/id/{id}` y `/id/{id}/texto` dan ficha y texto.
- La caché actual (`src/cache/*`, `withCache`) guarda fichas y bloques en Postgres. T16 P1-7: una copia vieja puede servir
  como vigente una norma ya derogada; a escala de copia completa es el mismo riesgo.

## Lo que hay que hacer

1. `pnpm boe:copiar [--concurrencia N]`: lista completa con `limit=-1` y descarga de ficha y texto de cada norma al
   repositorio de Postgres existente (mismo formato que la caché). Concurrencia configurable (por defecto 4; el
   coordinador la subirá por pasos). Reanudable (salta lo ya descargado con la misma fecha de actualización). Un 403 o
   429 **para todo** y lo informa; los tiempos agotados y 5xx se reintentan con espera creciente (máximo 3).
2. `pnpm boe:sincronizar`: pide con `from` las normas actualizadas desde la última sincronización y vuelve a descargar
   solo esas (fichas incluidas: derogaciones).
3. Informe al terminar: normas, bloques, tamaño en disco, duración, peticiones por segundo medias y errores por código.
4. El chat sigue igual: lee de la caché; esto solo la llena. **Importante**: la búsqueda del chat sigue llamando a la API
   de búsqueda del BOE, así que esta copia **no mejora todavía la búsqueda** (en la primera réplica en vivo, en 25 de 30
   casos respondibles sin evidencia la norma correcta no estaba entre las candidatas). Buscar sobre la copia será un
   encargo posterior.

## Archivos que puedes tocar

`src/sources/boe/copia.ts` (nuevo), `src/sources/boe/copia-cli.ts` (nuevo), `docs/README.md` (solo el mapa), `src/cache/*` (solo si hace falta un índice o una consulta nueva, con migración),
`db/migrations/*` (nueva, si hace falta), `herramientas/boe-copia.mjs` o un script en `src/` (elige uno y explícalo),
`package.json` (solo los scripts nuevos), `tests/sources/*`, `tests/cache/*`, `docs/conocimiento/paginas/boe-api.md`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, con fixtures (sin red): lista completa, reanudación, parada ante 403 y 429, reintento de 5xx,
  sincronización incremental, y **una norma derogada después de descargarla** que la sincronización deja como derogada
  (el chat ya no la sirve como vigente).
- Postgres real para lo que toque la base de datos (`DATABASE_URL` de `.env.example`, esquema propio en los tests).
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada: los tests del área,
  `pnpm typecheck`, `pnpm lint`, `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la red** (la descarga real la lanza el coordinador).

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (el pre-commit falla: una herramienta importa TypeScript del producto)

`herramientas/boe-copia.mjs` importa `src/domain/types` (TypeScript) y los tests de herramientas (`node --test
herramientas/lib/*.test.mjs`, sin `tsx`) fallan con `ERR_MODULE_NOT_FOUND`. Las herramientas son Node puro sin
dependencias (D13). Mueve el punto de entrada a un script TypeScript en `src/` (p. ej. `src/sources/boe/copia-cli.ts`) y
que `pnpm boe:copiar` y `pnpm boe:sincronizar` lo ejecuten con `tsx --env-file=.env.local`; borra `herramientas/boe-copia.mjs`.
`src/sources/boe/copia-cli.ts` entra en la cobertura (≥ 90 % por archivo) y en Stryker: hazlo una **entrada fina y
probada** (la lógica, en `copia.ts`), sin exclusiones nuevas. Comprueba con `node --test herramientas/lib/*.test.mjs` y,
**sin comitear**, prepara los cambios (`git add -A`) y ejecuta `node herramientas/verificar.mjs commit` (el mismo control
que falló).
Si `docs/README.md` exige mapear un archivo nuevo, actualízalo. Pega las salidas.
