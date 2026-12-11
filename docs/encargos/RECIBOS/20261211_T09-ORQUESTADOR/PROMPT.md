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

# T09-ORQUESTADOR · runQuestion: pipeline de 2 llamadas con abstención

Complejidad: muy alta (une todas las piezas; decide qué evidencia llega al LLM y cuándo abstenerse; cubre 6 de los 7 Review Focus)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 9 (flujo exacto, errores y tests). Spec §5.1 y §5.2.

## Antecedentes

- Todo lo que consume ya está integrado:
  - `resolveVigencia` (T2), `auditDraft` (T4) y `normalizeArticleNumber` (T3);
  - `SourceConnector` y `SourceUnavailableError` (`src/sources/types.ts`), el conector del BOE (T5) y `withCache` (T6);
  - `LlmProvider` y `ChatMsg` (`src/llm/provider.ts`), con `LlmUnavailableError`, `BudgetExceededError` y `LlmRefusalError`,
    y `createFakeProvider` (`src/llm/fake.ts`) (T7);
  - `SearchPlan`, `parsePlan`, `defaultPlan`, `PLAN_JSON_SCHEMA`, `PLANNER_SYSTEM`, `WRITER_SYSTEM` y `writerUserMessage`
    (T8, `src/pipeline/`).
- **Contrato** `src/pipeline/contrato.ts`: `ProgressEvent`, `FinalAnswer`, `Turno`, `Intento`, `MotivoAbstencion` y
  `RunQuestion`. `run.ts` los **importa y reexporta**; no los redefine. La API (T10), la interfaz (T11) y el evaluador
  (T12) se construyen contra él en paralelo.
- Fixtures reales: `tests/fixtures/boe/` (búsqueda, texto completo, metadatos e índice de la LAU; metadatos y a1 de la
  Ley 30/1992). Construye en el test un conector falso que los sirva, sin red.
- Avisos fijos: copia **literalmente** los 3 de la spec §5.2 en una constante.

## Lo que hay que hacer

1. `src/pipeline/run.ts`:
   - `RunDeps`, como en el plan.
   - `runQuestion(q, deps, emit): Promise<FinalAnswer>`, con el flujo del plan, paso a paso:
     1. **Plan (LLM #1)**: `llm.complete({ system: PLANNER_SYSTEM, messages: [...últimos 6 del historial, recortados a
        2.000 caracteres, + la pregunta con «Hoy es <today>»], maxTokens: 2000, effort: 'low', jsonSchema: PLAN_JSON_SCHEMA })`.
        `parsePlan`; si da `null`, se reintenta una vez; si vuelve a dar `null`, se usa `defaultPlan`. Emite `planning`.
     2. **Búsquedas**: como mucho 3 normas por búsqueda y 5 en total, sin repetir. Emite `searching` con
        `terms = tituloWords + textoPhrases`, unidos por espacio.
     3. **Selección**: `getMetadata` (derogación y anulación) y `getFullText` de cada norma; después `selectBlocks`.
        Emite `fetching` por cada bloque elegido.
     4. **Vigencia**: `resolveVigencia` con `plan.refDate`. Solo las versiones `vigente` pasan a `Evidence`, numeradas E1…En.
     5. **Sin evidencia** → `abstention: 'sin_evidencia'`, sin llamar al LLM #2.
     6. **Redacción (LLM #2)**: `llm.complete({ system: WRITER_SYSTEM, messages: [{ role: 'user', content: writerUserMessage(...) }], maxTokens: 4000, effort: 'medium' })`.
        Emite `drafting`.
     7. **Auditoría**: `auditDraft` con `failedRatioThreshold`. Emite `auditing` con el número de líneas. Si hay
        abstención → `abstention: 'auditoria'` con las normas candidatas y lo intentado.
     8. **Avisos**: `notices` = los 3 avisos + «Texto consolidado del BOE actualizado a <fechaActualizacion>» por cada
        norma citada.
   - Errores:
     - `SourceUnavailableError` en **todas** las búsquedas → `fuente_no_disponible` con «No he podido consultar el BOE» y lo
       intentado. Si falla solo una de varias, se sigue con las demás.
     - `LlmUnavailableError` → `llm_no_disponible`.
     - `BudgetExceededError` → `presupuesto`.
     - `LlmRefusalError` → `auditoria`, con un mensaje claro.
     - Cualquier otra excepción → `llm_no_disponible`, con un mensaje genérico.
     - **Nunca lanza**.
   - `createRunQuestion(deps): RunQuestion`, la versión ya construida para la API y el evaluador.
2. `src/pipeline/select.ts`: `selectBlocks`, como en el plan.
   - Si la pregunta menciona un número de artículo, se toman esos bloques.
   - Si no, se puntúa el texto de la versión aplicable en `refDate` por los `keyTerms` **distintos** que contiene (sin
     distinguir mayúsculas solo para puntuar) y se toman los de puntuación > 0, de mayor a menor. El empate se resuelve por
     el orden en la norma.
   - Se excluyen el preámbulo y la firma.
   - Tope: `max`.
   - Es una función pura.
3. Cabecera `// NUEVO-PORQUE: ...` en cada archivo. Complejidad ≤ 10: divide el flujo en funciones por paso.

## Archivos que puedes tocar

`src/pipeline/run.ts`, `src/pipeline/select.ts`, `tests/pipeline/run.test.ts`, `tests/pipeline/select.test.ts`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. **No toques `contrato.ts`**:
si necesitas cambiarlo, dilo en RESULTADO.md. Todo lo demás es solo lectura.

## Tests

Los 6 del Step 1 del plan, primero en rojo (LLM falso con `createFakeProvider` y conector falso con los fixtures). Además:
- **Review Focus 6**: «¿Cuál es el plazo mínimo de un alquiler de vivienda?», **sin número de artículo**, lleva al a9 de la
  LAU entre las evidencias, gracias a los `keyTerms`.
- Review Focus 7: «art. 9 de la LAU» selecciona el a9 por número.
- El LLM #1 recibe `jsonSchema` (`PLAN_JSON_SCHEMA`) y `effort: 'low'`; el #2, `effort: 'medium'`.
- Historial: solo los últimos 6, recortados a 2.000 caracteres.
- Falla una búsqueda de dos → se sigue con la otra.
- `LlmRefusalError` en el #2 → abstención `auditoria`.
- `notices` contiene los 3 avisos y la fecha de actualización.
- `selectBlocks`: excluye el preámbulo, respeta `max` y desempata por orden.
- Una propiedad con fast-check: `runQuestion` nunca lanza, aunque el LLM falso devuelva texto arbitrario
  (`fc.string()`) en las dos llamadas.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/pipeline` (primero en rojo)
- `pnpm verificar`, **por la cola común**: no pongas `N8N_PESADO_DIR` propio ni copies el repo, porque el margen del 15 %
  tiene que ver todos los trabajos de la máquina.

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida y la puntuación de Stryker de
  `run.ts` y `select.ts`.
- Solo cambian los archivos permitidos.
- Sin `any`, `as unknown as`, `as IsoDate`, `@ts-ignore` ni `eslint-disable`. Prohibido llamar a la API real o al BOE.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
