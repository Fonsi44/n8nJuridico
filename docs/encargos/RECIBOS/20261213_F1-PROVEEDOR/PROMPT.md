# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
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

# F1-PROVEEDOR · Proveedor del índice con versión y su contrato zod versionado

Complejidad: media (consulta nueva sobre la tabla de versiones y un contrato; el chat no cambia)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta F1-PROVEEDOR del Plan 5 (`docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md`): «el proveedor de índice
  devuelve norma, bloque, pasaje, intervalo y marca de copia (plan de empresa §27); contrato zod versionado para la web».
  Lo consumen P1-CONTRATOS (Plan 8, carril 0, que lo reexporta a la web) y E4-INDICE (Plan 3).
- Spec del motor §6.8: índice léxico sobre todas las versiones con su intervalo; el texto que se cita sale **siempre de la
  copia** en la versión vigente a la fecha jurídica (`src/core/vigencia.ts`), nunca del índice: el proveedor sirve para
  encontrar el artículo y su versión, no para citarlo.
- Ya en `main`: tabla `boe_trozos_versiones` (migración 006: `id`, `norma_id`, `block_id`, `version`, `parte`,
  `vigente_desde`, `vigente_hasta`, `texto`, `sha256`, `derogada`, `norma_copy_updated_at`, `tsv` con `boe_vector` y GIN),
  cargada en la base `chat` (673.221 filas); cargador `src/indice/cargar-versiones.ts`. `zod` 4.6.7 en el núcleo.
- Decisión del coordinador: el contrato vive en `src/indice/contrato.ts` (carril A), con `version: 1` literal; la web lo
  recibirá por P1-CONTRATOS.

## Lo que hay que hacer

1. `src/indice/contrato.ts`: esquemas zod de la consulta (`texto`, `fecha` ISO, `limite` 1-50) y de la respuesta
   (`version: 1`, lista de `{ normaId, blockId, version, parte, pasaje, vigenteDesde, vigenteHasta, copiaDerogada,
   marcaCopia }`), con sus tipos. `copiaDerogada` es el estado de la norma en la copia, no a la fecha consultada (dilo en
   el comentario del tipo); `marcaCopia` es `norma_copy_updated_at` (plan de empresa §27: «norma, bloque, pasaje,
   intervalo y marca de copia»).
2. `src/indice/proveedor.ts`: `buscarEnIndice(pool, consulta)` valida la consulta con el contrato, busca por `tsv`
   (`websearch_to_tsquery` o `plainto_tsquery` con `es_unaccent`, explica la elección) las filas cuyo intervalo contiene
   la fecha (`vigente_desde <= fecha` y `vigente_hasta` nula o mayor), con la misma frescura que la búsqueda del chat
   (`src/sources/boe/local.ts:40-57`: `source_docs.copy_updated_at = norma_copy_updated_at`); **agrupa por artículo**
   (norma y bloque, spec §6.8: la unidad que se recupera es el artículo), con la parte de mejor rango como pasaje; el
   límite cuenta artículos; ordena por relevancia y desempata de forma estable; distingue «índice nunca cargado» (error
   de fuente no disponible) de «cero resultados»; y valida la respuesta con el contrato antes de devolverla.
3. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: no existe proveedor ni contrato del índice con versión.

## Archivos que puedes tocar

`src/indice/contrato.ts`, `src/indice/proveedor.ts`, `tests/indice/contrato.test.ts`, `tests/indice/proveedor.db.test.ts`,
`tmp_codex/RESULTADO.md`.

## Tests

- `contrato.test.ts`: consulta y respuesta válidas pasan; fecha no ISO, límite fuera de rango, campos de más o versión
  distinta de 1 se rechazan.
- `proveedor.db.test.ts` (base temporal propia, esquema aleatorio como `tests/indice/copia.ts`): un bloque con tres
  versiones devuelve solo la vigente en cada fecha probada; un artículo con varias partes sale una vez; una norma con la
  copia desfasada no sale; con la tabla vacía, error de fuente no disponible; y (antes de la primera, en cada intervalo, en un empate de fecha,
  futura); una norma derogada sale con `derogada: true`; la consulta no toca `boe_trozos`; el orden es estable.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts`,
  `pnpm verificar --sin-mutantes` (base temporal propia) y `pnpm mutar --mutate src/indice/contrato.ts,src/indice/proveedor.ts`
  con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `boe_trozos`, `local.ts` y el chat sin cambios. No apuntes nada a la base del proyecto. Solo cambian los archivos
  permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
