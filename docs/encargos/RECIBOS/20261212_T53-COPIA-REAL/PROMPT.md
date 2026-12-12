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
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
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

# T53-COPIA-REAL · La copia del BOE funciona contra la API real: ficha, paginación y progreso

Complejidad: alta (sin esto la descarga masiva no guarda nada)
Skills: superpowers:systematic-debugging, superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Prueba de humo del coordinador contra el BOE real (2026-12-12), tras integrar T42:

1. **Ficha**: `descargar` pide `GET /id/<norma>` con `Accept: application/json` y el BOE responde **400** (187 bytes);
   la ruta válida es `/id/<norma>/metadatos` (200), la que ya usa el cliente del chat (`src/sources/boe/client.ts:80`).
   `/id/<norma>/texto` sí responde 200. Con 3 normas reales (LAU, ET, LPAC): `fallidas: 3`, `errores: {"400": 3}`.
2. **Paginación**: `?limit=-1` devuelve **exactamente 10.000** normas (13 MB en 18 s), pero hay unas **12.530**
   (bisección con `limit=1&offset=N`: hay datos en 12.504 y no en 12.550). `offset` funciona (`limit=5&offset=12000`
   devuelve 5).
3. **Sin progreso**: la copia solo imprime el informe al terminar y guarda los errores en memoria; una ejecución de 5
   minutos no escribió nada en Postgres ni dio ninguna pista. Un SIGTERM la mata sin informe.
4. **Pool de Postgres**: `copia-cli.ts` crea `pg.Pool` con el tamaño por defecto (10); con más concurrencia que
   conexiones, Postgres limita la velocidad.

## Lo que hay que hacer

1. La ficha se pide en `/id/<norma>/metadatos` y se lee con `parseMetadata`, y el texto con `parseFullText`, los parsers
   del cliente del chat (`src/sources/boe/client.ts` y su `parse`): `leerFicha` se escribió para una respuesta que no existe.
2. El listado se pagina con `limit` y `offset` hasta que una página venga vacía (tamaño de página configurable, por
   defecto 1.000), sin duplicados; la sincronización incremental, igual con `from`.
3. **Progreso**: una línea por cada 100 normas (copiadas, omitidas, fallidas, normas por minuto, bytes) y cada fallo en
   cuanto ocurre (norma, fase, código); con SIGINT o SIGTERM, para limpio e imprime el informe.
4. `pg.Pool` con `max` ≥ la concurrencia + 2.
5. Lo demás de T42 no cambia (403/429 detienen; 5xx con reintentos; reanudable).

## Comprobación previa

El coordinador reprodujo los fallos con `curl` y con `tmp_codex/sonda-copia3.ts` (en el repo principal) contra el BOE
real; las rutas y la paginación se comprobaron una a una (ver Antecedentes).

## Archivos que puedes tocar

`src/sources/boe/copia.ts`, `src/sources/boe/copia-cli.ts`, `tests/sources/boe/copia.test.ts`,
`tests/sources/boe/copia-cli.test.ts`, `tests/fixtures/boe-real/*` (solo lectura), `docs/conocimiento/paginas/boe-api.md`
(que diga que `limit=-1` corta en 10.000), `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`.

## Tests

- **Respuestas reales grabadas** por el coordinador en `tests/fixtures/boe-real/` (ya en tu worktree): la ficha
  `metadatos-BOE-A-1994-26003.json`, el cuerpo del 400 `ficha-400-BOE-A-1994-26003.json`, una página del listado
  `listado-limit5-offset12000.json` y el texto `texto-BOE-A-2015-10565.xml`. Úsalas tal cual; no inventes respuestas.
- Primero en rojo, con esas respuestas reales: `/id/<norma>` responde 400 y `/metadatos` 200; un listado que
  corta en 10.000 con `limit=-1` y exige `offset`; una línea de progreso cada 100 normas; SIGTERM imprime el informe.
- Órdenes (todas a 0), con la salida pegada: los tests del área, `pnpm typecheck`, `pnpm lint`, Stryker de los dos
  archivos (≥ 85 %) y `pnpm verificar --sin-mutantes`. **Sin red** en los tests.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.
- La aceptación final es una **ejecución real** del coordinador desde tu worktree antes de integrar (3 normas copiadas y
  0 fallidas; la copia coincide con la lectura en vivo; SIGTERM imprime el informe).

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (un test de T42 usa la ficha antigua)

`integrar` falló en la verificación: `tests/cache/boe-copia.test.ts > Postgres sustituye la copia completa y la caché
reconoce la derogación` espera `estado: 'completa'` y obtiene `incompleta`, porque su fetch falso sirve la ficha en
`/id/<norma>` (la ruta que ya no se usa). No estaba en tu lista de archivos: omisión del coordinador. Pásalo a las rutas
reales (`/metadatos` y el listado paginado) con las respuestas grabadas de `tests/fixtures/boe-real/` donde sirvan, sin
debilitar lo que comprueba (sustitución completa y derogación posterior). Tu rama ya tiene un commit de `integrar`; deja
tus cambios sin comitear encima. Archivo adicional permitido: `tests/cache/boe-copia.test.ts`. Comprueba con ese test y
con `pnpm test` del área contra el Postgres del proyecto. **No toques nada más**: el coordinador está descargando el BOE
desde este worktree.
Además: en `tests/cache/boe-copia.test.ts` el fetch falso responde **por URL**, no por orden de llamada (la paginación
añade peticiones y los trabajadores se intercalan); conserva su esquema propio y `search_path` (la base del proyecto ya
tiene la copia real). Los otros dos usuarios de la copia, `tests/sources/boe/copia.test.ts` y `copia-cli.test.ts`, ya
usan las rutas nuevas: no los toques salvo que fallen. Pega la línea de resumen del test con cuántos **se ejecutaron y
cuántos se omitieron**: es `skipIf(!DATABASE_URL)`, así que un verde sin base de datos no prueba nada.
