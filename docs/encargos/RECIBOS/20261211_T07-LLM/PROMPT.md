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

# T07-LLM · Proveedor Anthropic (Haiku 5.5) con tope de gasto

Complejidad: alta (dinero real: el tope de gasto debe cumplirse siempre; integración con una API externa con varios modos)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 7 (interfaces y tests exactos). Lee D3, D9 y D12 en docs/DECISIONES.md y `docs/conocimiento/paginas/plataforma-claude.md`.

## Antecedentes

- Modelo del chat: **solo `claude-haiku-5-5`** por la API (D9, D12). Sonnet 5.5 como advisor está **apagado por defecto**
  (`ANTHROPIC_ADVISOR_MAX_USES=0`). Tope total de gasto: 5 € (D3), aplicado en código **antes** de cada llamada.
- La tabla `llm_spend` ya existe (`db/migrations/001_init.sql`, T06). Para el test de integración de `createPgSpendStore`:
  se salta sin `DATABASE_URL`, y el coordinador lo ejecuta con Postgres real.
- **API comprobada por el coordinador** (skill `claude-api` y los `.d.ts` de `@anthropic-ai/sdk` **1.19.0**, que es la
  versión instalada). Codex no tiene Context7 (D22):
  - Cliente: `import Anthropic from '@anthropic-ai/sdk'; new Anthropic({ apiKey })`. En tests, inyecta un cliente falso
    con la misma forma que `client.messages.create` y `client.beta.messages.create`.
  - Petición:
    ```ts
    client.messages.create({
      model,
      max_tokens,
      system: [{ type: 'text', text, cache_control: { type: 'ephemeral' } }],
      messages,
      output_config: { effort },
    })
    ```
    - `effort` siempre explícito (por defecto `'medium'`, que es también el de Haiku 5.5).
    - Sin `thinking: { type: 'disabled' }`, sin `budget_tokens` y sin prefill: los tres dan 400 en Haiku 5.5.
  - Salida estructurada: `output_config: { effort, format: { type: 'json_schema', schema } }`. La API no admite
    `minItems`/`maxItems`, `minLength`/`maxLength` ni números con mínimos o máximos, y exige `additionalProperties: false`;
    eso lo prepara quien llama (T08). El proveedor pasa el `jsonSchema` tal cual.
  - Respuesta:
    - `content` es una unión discriminada. El texto es la concatenación de los bloques `type === 'text'`; nunca por
      posición, porque antes llegan bloques `thinking`.
    - `stop_reason === 'refusal'` → `LlmRefusalError`, con `stop_details?.category` en el mensaje si existe.
    - Gasto con `usage.input_tokens`, `usage.output_tokens`, `usage.cache_creation_input_tokens` y
      `usage.cache_read_input_tokens`. Las dos últimas pueden ser `null` o faltar.
  - Advisor:
    - Solo si `advisor: true`, `ANTHROPIC_ADVISOR_MODEL` está definido **y** `ANTHROPIC_ADVISOR_MAX_USES > 0`.
    - Va por `client.beta.messages.create({ ..., betas: ['advisor-tool-2026-03-01'], tools: [{ type: 'advisor_20260301', name: 'advisor', model: ANTHROPIC_ADVISOR_MODEL, max_uses }] })`.
    - Con Haiku 5.5 como ejecutor se admite `claude-sonnet-5-5` como advisor.
    - Un `advisor_tool_result` con error (`advisor_tool_result_error`) no rompe nada: se ignora y se usa el texto.
  - Errores del SDK, por clase (nunca por el texto del mensaje):
    - `Anthropic.APIConnectionError` (incluye los timeouts) → `LlmUnavailableError('El modelo no responde')`;
    - `Anthropic.APIError` con otro estado → se propaga.
- **Precio** (euros por millón de tokens), de `.env.example`:
  - Haiku 5.5: 0,10 $ de entrada y 0,50 $ de salida hasta 100K de prompt. El propietario rellena los equivalentes en € en
    `ANTHROPIC_PRICE_IN_EUR_PER_MTOK` y `ANTHROPIC_PRICE_OUT_EUR_PER_MTOK`.
  - La caché se cobra aparte: la lectura a 0,1× del precio de entrada y la escritura a 1,25×. Añade las variables
    opcionales `ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK` y `ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK`, que por defecto
    valen 0,1× y 1,25× del precio de entrada.
  - Sin los precios obligatorios, `createProvider` lanza un error de configuración.

## Lo que hay que hacer

1. Las interfaces **exactas** de la Tarea 7: `src/llm/provider.ts` (tipos, errores, `createProvider` y la lista cerrada
   `ANTHROPIC_MODELOS_PERMITIDOS`), `src/llm/anthropic.ts`, `src/llm/budget.ts` (`eurCost`, `createPgSpendStore` y una
   `createMemorySpendStore` para los tests) y `src/llm/fake.ts`. **No hay `stripThinking`**: el plan lo quitó.
2. `eurCost(inTok, outTok, priceIn, priceOut)`, tal como dice el plan. El proveedor suma además el coste de la caché con
   sus precios.
3. **Antes** de cada llamada: si `await spend.totalEur() >= ANTHROPIC_BUDGET_EUR` → `BudgetExceededError('Presupuesto de
   evaluación agotado')`, **sin** llamar al cliente. Después de cada respuesta, incluida una con `refusal` (también se
   cobra), `spend.add(...)` con los tokens reales.
4. `createProvider(env, deps)` valida al arrancar:
   - `LLM_PROVIDER === 'anthropic'`;
   - `LLM_MODEL` y `ANTHROPIC_ADVISOR_MODEL` (si existe) en la lista cerrada;
   - precios y presupuesto numéricos y > 0;
   - `ANTHROPIC_ADVISOR_MAX_USES`, entero ≥ 0.

   Cualquier fallo → un error de configuración con un mensaje claro, sin llamar al cliente. El cliente real se crea dentro
   (`deps.client` opcional para los tests).
5. Cabecera `// NUEVO-PORQUE: ...` en cada archivo. Complejidad ≤ 10 por función.

## Archivos que puedes tocar

`src/llm/provider.ts`, `src/llm/anthropic.ts`, `src/llm/budget.ts`, `src/llm/fake.ts`, `tests/llm/provider.test.ts`,
`tests/llm/budget.test.ts`, `tests/integration/spend.db.test.ts`, `.env.example` (solo las dos variables opcionales de
caché), `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

Los del Step 1 del plan, primero en rojo, y además:
- Una respuesta `[thinking, text, text]` → los textos concatenados.
- Un `refusal` también registra el gasto.
- El gasto de la caché se suma con sus precios, por defecto 0,1× y 1,25×.
- Con `advisor: true` pero `ANTHROPIC_ADVISOR_MAX_USES=0` → se usa `client.messages.create`, **no** el beta.
- La herramienta del advisor lleva `name: 'advisor'`.
- Un `APIConnectionError` → `LlmUnavailableError`.
- Con `jsonSchema`, la petición lleva `output_config.format = { type: 'json_schema', schema }` y el `effort`.
- `tests/integration/spend.db.test.ts` (se salta sin `DATABASE_URL`): `add` dos veces y `totalEur` suma.

**Prohibido llamar a la API real**: ningún test usa una clave ni la red.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/llm` (primero en rojo)
- `pnpm verificar` (por la cola; incluye Stryker)

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida y la puntuación de Stryker de `src/llm/`.
- Solo cambian los archivos permitidos.
- Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`. Los tipos del SDK se usan tal cual, sin redefinirlos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
