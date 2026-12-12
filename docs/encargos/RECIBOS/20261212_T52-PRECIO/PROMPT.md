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

# T52-PRECIO · La reserva y el registro de gasto cobran la tarifa larga de Haiku por encima de 100.000 tokens

Complejidad: alta (D3: el tope de gasto depende de cobrar bien cada llamada)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Haiku 5.5 tiene dos tarifas según la longitud del prompt (skill claude-api, `shared/model-migration.md`, «Migrating
  to Claude Haiku 5.5»): «$0.10 / $0.50 per MTok input / output when the prompt is 100K tokens or fewer, and $0.50 /
  $2.50 when it is longer; cache reads are 0.1x the input rate, 5-minute cache writes 1.25x». Se aplica a **toda** la
  petición.
- El chat usa una sola tarifa (`ANTHROPIC_PRICE_IN_EUR_PER_MTOK=0.10`, `…_OUT_…=0.50` en `.env.local`):
  `charge` y `estimate` de `src/llm/anthropic.ts:98-112`. El prompt del chat no tiene tope (8 evidencias sin límite por
  bloque) y el coordinador midió una petición real de **163.595 tokens**: hoy quedaría registrada a una quinta parte de
  su coste. Ninguna llamada registrada ha pasado aún de 70.156 tokens (`llm_spend`).
- El sistema lleva `cache_control` (`src/llm/anthropic.ts:40`), así que la longitud del prompt es
  `input_tokens + cache_read_input_tokens + cache_creation_input_tokens`.

## Lo que hay que hacer

1. Configuración nueva (en `provider.ts`, como las demás): `ANTHROPIC_PRICE_LONG_THRESHOLD_TOKENS` (100000),
   `ANTHROPIC_PRICE_LONG_IN_EUR_PER_MTOK` y `ANTHROPIC_PRICE_LONG_OUT_EUR_PER_MTOK`. Si se define una, se exigen las
   tres; documéntalas en `.env.example`.
2. **Cobro** (`charge`): si la longitud del prompt pasa del umbral, toda la petición se cobra con la tarifa larga
   (entrada, salida y caché con sus multiplicadores sobre la entrada larga).
3. **Reserva** (`estimate`): si la entrada estimada puede pasar del umbral, reserva a la tarifa larga.
4. El evaluador y el resto del producto no cambian.

## Comprobación previa

El coordinador comprobó: `charge` ya cobra la caché aparte (`src/llm/anthropic.ts:98-104`); `estimate` presupone un
token por byte (`:110-112`); la frase de precios está en la skill citada; la petición de 163.595 tokens se contó con
`messages.countTokens`.

## Archivos que puedes tocar

`src/llm/anthropic.ts`, `src/llm/provider.ts`, `src/llm/budget.ts`, `tests/llm/*`, `.env.example`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: una respuesta con 99.000 tokens de entrada se cobra a la tarifa corta, y con 100.000 exactos también; una con 60.000 de entrada y
  50.000 leídos de caché, a la larga (en todo: entrada, salida y caché); una petición estimada por encima del umbral
  reserva a la larga; definir solo una de las tres variables es un error de configuración. Contra **Postgres real**
  (esquema propio) lo que toque el registro.
- Órdenes (todas a 0), con la salida pegada: los tests del área, `pnpm typecheck`, `pnpm lint`, Stryker de
  `src/llm/anthropic.ts` y `src/llm/provider.ts` (≥ 85 %) y `pnpm verificar --sin-mutantes`.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
