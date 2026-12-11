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

# T12-JUEZ · Abogado determinista: esquema, juez, validación de casos y resumen

Complejidad: alta (es la vara de medir de la v1: un error aquí da por bueno lo que no lo es; P0, canarios, prerregistro)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 12 (léela entera: interfaces, reglas de `judge`, criterios de la v1). Spec §9.

## Antecedentes

- **En paralelo con T07, T08, T10 y T11.** Esta tarea construye la maquinaria del evaluador **sin** la batería de 100
  casos. La batería (Step 5) y la ejecución con Haiku (Step 6) son encargos posteriores, porque necesitan descargar
  textos reales de muchas normas.
- `runQuestion` (T09) todavía no existe. Construye contra el contrato ya integrado `src/pipeline/contrato.ts`
  (`FinalAnswer`, `RunQuestion`) y recíbelo inyectado.
- Integrados y reutilizables: `auditDraft` (`src/core/audit.ts`), `verifyQuote` y `normalizeText` (`src/core/quotes.ts`
  y `normalize.ts`), `normalizeArticleNumber`, `resolveVigencia`, `parseFullText`, `parseMetadata` y `parseBlock`
  (`src/sources/boe/parse.ts`). Fixtures reales en `tests/fixtures/boe/` (LAU y Ley 30/1992).
- Criterios de la v1, prerregistrados (D20, spec §9): **≥ 95 % de citas correctas en ≥ 100 casos y 0 `vigencia_falsa`**.
  «Cita correcta» = la norma y el bloque existen en la evidencia, el fragmento pasa `verifyQuote` contra la versión
  citada, y esa versión es la vigente en `fecha_referencia`.
- Las abstenciones se cuentan aparte: ni acierto ni falso positivo.

## Lo que hay que hacer

1. `eval/schema.ts`: `CaseSchema` (zod) y `EvalCase`, exactos como en el plan. `fecha_referencia` se valida con
   `parseIsoDate` y `historial` es `Turno[]`.
2. `eval/judge.ts`:
   - `judge`, con las reglas del plan tal cual (P0 `cita_inventada`, `vigencia_falsa` y `afirmo_sin_fundamento`; los
     cinco ejes; «aprobado»). `Verdict` lleva además `citasEmitidas` y `citasCorrectas`, según la definición de arriba.
   - `answerFromDraft(draft, evidence, threshold)`: construye un `FinalAnswer` solo con `auditDraft` y los avisos, sin LLM.
   - `validateCase(c, gold, corrupt)`.
   - `summarize(veredictos, casos)` → `{ total, aprobados, p0, abstencionesCorrectas, tasaCitasCorrectas, vigenciaFalsa, canarioAprobado, v1Aprobada, codigoSalida }`:
     - `codigoSalida` 2 si un canario aprueba;
     - `v1Aprobada` = casos (sin canarios) ≥ 100, tasa ≥ 0,95 y `vigenciaFalsa === 0`.
3. `eval/fixtures.ts`: `createFixtureConnector(dir)`, un `SourceConnector` que lee `tests/fixtures/boe/*` y **nunca** va
   a la red.
4. `eval/run.ts`: `ejecutarEvaluacion({ casosPath, prerregistroPath, runQuestion, umbral, salidaDir, ahora })`, que:
   1. comprueba el sha256 de la batería contra `PRERREGISTRO.md` **antes** de nada; si no coincide, aborta sin llamar a
      `runQuestion`;
   2. valida cada caso con `validateCase` (los rechazados se excluyen e informan);
   3. ejecuta `runQuestion`;
   4. escribe `<salidaDir>/<fecha>-<modelo>.json` con veredictos y resumen.

   El cableado real (proveedor, conector y CLI de `pnpm eval`) lo hace el coordinador después de T09.
5. `eval/PRERREGISTRO.md`:
   - los umbrales (≥ 95 %, 0 `vigencia_falsa`, ≥ 100 casos, aprobado con suma ≥ 8 y todos los ejes ≥ 1);
   - el procedimiento de sellado;
   - el sha256 en una línea con el formato `sha256: <hex>`, con el valor `PENDIENTE` hasta que exista la batería.
6. Cabecera `// NUEVO-PORQUE: ...` en cada archivo de TypeScript. Complejidad ≤ 10.

## Archivos que puedes tocar

`eval/schema.ts`, `eval/judge.ts`, `eval/fixtures.ts`, `eval/run.ts`, `eval/PRERREGISTRO.md`, `eval/cases/ejemplo.jsonl`
(2 o 3 casos de muestra para los tests), `tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También
`node_modules/` y `.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

Los del Step 1 del plan (incluidos los de `summarize` y el anti-fuga), primero en rojo, y además:
- `citasEmitidas` y `citasCorrectas` en un caso con una cita correcta, una no literal y una de una versión no vigente.
- `ejecutarEvaluacion`:
  - con el sha256 cambiado → aborta y `runQuestion` no se llama;
  - con `PENDIENTE` → aborta;
  - con un caso que no supera `validateCase` → se excluye y se informa.
- `createFixtureConnector` con un `fetch` global que lanza → no se usa la red.
- Test anti-fuga (`tests/eval/fuga.test.ts`): ninguna `pregunta` de `eval/cases/*.jsonl` aparece en `src/` ni en `app/`.
  Se comprueba que falla copiando una pregunta en un comentario temporal; después se quita.
- Una propiedad con fast-check: `summarize` nunca da `v1Aprobada` con `vigenciaFalsa > 0`.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/eval` (primero en rojo)
- `pnpm verificar` (por la cola; incluye Stryker)

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida.
- Solo cambian los archivos permitidos.
- Sin `any`, `as unknown as`, `as IsoDate`, `@ts-ignore` ni `eslint-disable`. **Prohibido llamar a la API de Anthropic.**

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
