# T25-IMPLICACION · Comprobación de implicación con Haiku: cada frase se deduce de su cita (D31)

Complejidad: alta (nueva llamada al modelo que decide qué llega al usuario)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- D31: tras redactar y auditar, Haiku comprueba que **cada frase se deduce de su cita**; las que no, se quitan. Se mide
  antes de activarlo por defecto. Origen: T16 P1-2 (una cita literal con la conclusión contraria sacaba 10/10);
  reproducción en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria/tmp_codex/pipeline-repro.ts`
  (`AUDITOR_ACEPTA_CONTRADICCION_TRAS_T15`).
- Modelo de referencia: `src/pipeline/verificador.ts` (JSON schema, parseo con zod, comportamiento ante salida inválida).

## Lo que hay que hacer

1. `src/pipeline/implicacion.ts`: `IMPLICACION_SYSTEM`, esquema JSON (`{ frases: [{ indice, deduce, motivo }] }`) y
   `comprobarImplicacion(llm, frases)` sobre las frases que el auditor dejó, cada una con sus citas literales. Una frase
   con `deduce: false` (contradice o va más allá de la cita) se quita. Salida inválida → **conservador**: se quitan
   todas (abstención), al revés que el verificador, porque aquí ya hay un texto que mostrar.
2. `run.ts`: se llama tras `auditDraft` y antes de responder, solo si `deps.implicacion` es `true`. Si tras quitar
   frases el ratio de quitadas supera `failedRatioThreshold` o no queda ninguna → abstención `auditoria`. El texto final
   se recompone con las frases que quedan (reutiliza cómo `auditDraft` construye `finalText`).
3. `RunDeps.implicacion?: boolean` (por defecto `false`) y `leerImplicacion(env)` en `src/server/deps.ts`
   (`IMPLICACION=on|off`, por defecto `off`); el servidor la cablea. **No** toques `eval/` (lo cablea el coordinador).
4. Esfuerzo `low` para esta llamada; `maxTokens` acotado.

## Archivos que puedes tocar

`src/pipeline/implicacion.ts` (nuevo), `src/pipeline/run.ts`, `src/server/deps.ts` (solo `leerImplicacion` y su cableado), `.env.example` (solo `IMPLICACION`), `tests/pipeline/*`, `tests/server/deps.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, con el motivo esperado; después, el cambio mínimo. Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `pnpm test tests/pipeline tests/server`, `pnpm test`,
  `pnpm verificar` si tu sandbox puede (la cola necesita escribir en `~/.cache`; si da EPERM, dilo y el coordinador
  lo repite).
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea.
- Solo cambian los archivos permitidos, **incluidos los tests existentes que tu cambio obligue a actualizar** si están
  en la lista; si hace falta otro archivo, explícalo en RESULTADO.md en lugar de tocarlo. Sin `any`, `as unknown as`,
  `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
