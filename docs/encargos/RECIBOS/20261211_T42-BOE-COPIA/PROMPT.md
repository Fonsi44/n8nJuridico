# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
