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
