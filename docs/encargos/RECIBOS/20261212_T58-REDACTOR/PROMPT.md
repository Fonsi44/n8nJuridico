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

# T58-REDACTOR · Modelo propio para el redactor (Sonnet 5.5), con su precio, sin tocar el resto del pipeline

Complejidad: media (dinero real y cableado en chat y evaluación; sin cambio de comportamiento por defecto)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Decisión del propietario (2026-12-12): «sigue con Haiku y mide también Sonnet como redactor». El planificador, el
  verificador y la implicación siguen en `LLM_MODEL` (Haiku 5.5); solo la llamada del redactor
  (`src/pipeline/run.ts`, `deps.llm.complete({ system: WRITER_SYSTEM, … })`) puede ir a otro modelo.
- `ANTHROPIC_MODELOS_PERMITIDOS` ya incluye `claude-sonnet-5-5` (`src/llm/provider.ts`).
- Comprobado por el coordinador en la referencia oficial de la API (skill claude-api, 2026-12-12): Sonnet 5.5 cuesta
  2 $/10 $ por M tokens **sin tramo largo**; omitir `thinking` funciona (adaptativo); `thinking: {type:"disabled"}` y el
  `tool_choice` forzado devuelven 400 (el código no usa ninguno de los dos: no los añadas); `output_config.effort` y
  `output_config.format` valen; puede responder `stop_reason: "refusal"` (ya se trata como `LlmRefusalError`). El
  advisor de Sonnet 5.5 no se configura en este encargo: el redactor Sonnet va **sin advisor**.

## Lo que hay que hacer

1. `src/llm/provider.ts`: `createProvider` acepta un **papel** (`'general' | 'redactor'`). Para `redactor`, si
   `LLM_REDACTOR_MODEL` falta o es igual a `LLM_MODEL`, devuelve el mismo proveedor general (comportamiento actual,
   sin cambios). Si es `claude-sonnet-5-5`, crea otro proveedor con sus precios obligatorios
   `ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK` y `…_OUT_…`, y opcionales `…_CACHE_READ_…` y `…_CACHE_WRITE_…` (por defecto
   los mismos factores que el general; Sonnet 5.5 cobra la caché leída a la **mitad** de `entrada × 0,1`), **sin tarifa larga y sin advisor**, y el mismo registro de gasto y el mismo tope `ANTHROPIC_BUDGET_EUR`.
   Cualquier otro valor: error de configuración.
2. `src/pipeline/run.ts`: `RunDeps` gana `llmRedactor?: LlmProvider`; **solo** la llamada del redactor usa
   `deps.llmRedactor ?? deps.llm`. Nada más cambia en ese archivo.
3. `src/server/deps.ts` y `eval/cli.ts`: crean el proveedor del redactor y lo pasan. En `eval/cli.ts`, el redactor
   pasa por `limitarModeloEval` con **su** modelo y su contador de tokens; el informe guarda `modeloRedactor`.
4. `eval/run.ts`: la estimación, la cota por caso y por réplica, `precios` y `huellaConfiguracion` usan los precios del
   redactor para la llamada del redactor (con un solo juego de precios, un redactor Sonnet quedaría infravalorado unas
   20 veces). Sin `LLM_REDACTOR_MODEL`, las cifras y la huella no cambian.

## Comprobación previa

Comprobado en `src/llm/anthropic.ts` (`buildRequest` no envía `thinking` ni `tool_choice`; `stop_reason === 'refusal'`
se trata) y en la referencia oficial de modelos citada arriba.

## Archivos que puedes tocar

`src/llm/provider.ts`, `src/pipeline/run.ts`, `src/server/deps.ts`, `eval/cli.ts`, `eval/run.ts`, sus tests en `tests/`, `tmp_codex/RESULTADO.md`. **No** toques `.env.example` ni
`package.json` (los toca otro encargo en paralelo): lista las variables nuevas en RESULTADO.md.

## Tests

- Primero en rojo: sin `LLM_REDACTOR_MODEL`, el redactor usa el proveedor general (mismo objeto); con Sonnet y sin sus
  precios, error de configuración; con Sonnet, el redactor llama a Sonnet y el planificador y el verificador a Haiku
  (con un cliente falso que anote el modelo de cada petición); el cargo del redactor se registra con su modelo y su
  precio; un valor no permitido falla; **el tope es uno solo**: con cargos de Haiku cerca del tope, la llamada del redactor
  Sonnet se niega; sin `LLM_REDACTOR_MODEL`, la estimación y la huella de la evaluación son idénticas a las de antes.
- **Nunca escribas en el `llm_spend` real**: los tests de gasto usan una tabla temporal o un esquema propio, como
  `tests/integration/spend.db.test.ts` y `tests/llm/reserva.test.ts`.
- Órdenes, a 0 y pegadas: `pnpm typecheck`, `pnpm lint`, los tests del área con Postgres real y Stryker de
  `src/llm/provider.ts`, `src/pipeline/run.ts`, `src/server/deps.ts` y `eval/run.ts` (≥ 85 % cada uno).

## Aceptación

- RESULTADO.md, con «## Skills usadas». Ninguna llamada real a la API: la prueba real la hace el coordinador.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (mutantes de `src/server/deps.ts` por debajo del 85 %)

Medido por el coordinador (Stryker de los cuatro archivos, 2026-12-12): `provider.ts` 93,58 %, `pipeline/run.ts`
90,45 %, `eval/run.ts` 88,37 %, **`server/deps.ts` 83,33 %** (la puerta es por archivo). Supervivientes de `deps.ts`:
L15-L17 (las constantes `HORA`, `NORMA_CHECK_TTL_MS` y `SEARCH_TTL_MS`: ningún test fija sus valores), L32 (el mensaje de
configuración inválida), L60 (las opciones de `Intl.DateTimeFormat` de `hoyEnMadrid`), L73 (las opciones de `pg.Pool`) y
L79 (`connectors: [boe]`).

**Solo tests** (`tests/server/deps.test.ts`; nada de `src/`): tests de comportamiento que maten esos mutantes (p. ej.
la fecha de Madrid cerca de medianoche UTC, el TTL de la ficha y de la búsqueda observado en el conector, el texto del
error de configuración). Vuelve a pasar Stryker de `src/server/deps.ts` (≥ 85 %) y pega la tabla en RESULTADO.md.
