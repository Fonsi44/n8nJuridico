# T44B-BUSQUEDA · El verificador no da por contestada una pregunta de caso concreto a la que le falta un hecho determinante

Complejidad: baja (una condición nueva en un prompt y sus tests; un archivo de src)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: regla de T44B en eval/PRERREGISTRO.md (aprobada por el propietario el 2026-12-12: «todo si»)

## Antecedentes

- Brazo T44 (`docs/evidencia/2026-12-12-brazos.md`, «Brazo T44 (cerrado)»): no se adopta porque el P0 da 4, 5 y 7
  (máximo 3). Los 16 P0 son respuestas en casos de abstención esperada (`SIN_RESPUESTA`), y en las 16 el verificador
  devolvió `responde: true`. En la base pasa lo mismo, con 7 de 7. La base se abstenía en esos casos sobre todo por
  `sin_evidencia`, es decir, por no encontrar la norma.
- Patrón: los 8 casos distintos con respuesta entre los dos brazos piden decidir un caso concreto al que le falta un
  hecho (lo dice su respuesta de oro). El verificador acepta la regla general como «respuesta parcial»
  (`src/pipeline/verificador.ts:10`). En los 45 registros de casos sin respuesta de cada brazo, el verificador ya dijo
  que no en 25 (T44) y 32 (base).
- Regla de adopción: `eval/PRERREGISTRO.md`, «Regla de adopción de T44B (verificador)». Incluye la línea literal.
- El juez puntúa cualquier abstención no técnica cuando se espera abstención (`eval/judge.ts`, `puntuarAbstencion`)
  y marca P0 en toda respuesta a un caso de abstención esperada (`eval/judge.ts:139-140`).

## Lo que hay que hacer

1. En `VERIFIER_SYSTEM` (`src/pipeline/verificador.ts:8-16`), añade **una** línea después de la de la premisa falsa,
   sin quitar ni cambiar las demás:
   «Marca responde como false si la pregunta pide decidir un caso concreto y la respuesta depende de un hecho del caso
   que ni la pregunta ni la evidencia aportan: exponer la regla general no contesta esa pregunta. Esta condición
   prevalece sobre la respuesta parcial.»
   Copia el texto tal cual. No uses palabras de los casos de la batería ni lo ajustes contra `eval/cases/`.
2. Nada más cambia en `src/`: ni `prompts.ts` (planificador y redactor), ni `relajaciones`, ni `searchForEvidence`.

## Comprobación previa

- Es un reencargo sobre `codex/busqueda` (`412e61e`, T44). El worktree tiene un cambio local del coordinador en
  `.codex/config.toml` (apaga el MCP `shadcn`), que **no** debes tocar ni incluir. No mezcles ni rebases `main` en esta
  rama: el brazo debe correr sobre `412e61e` más solo T44B.
- Rojo: `tests/pipeline/verificador.test.ts` da hoy 23/23 en `412e61e`, y ninguna aserción pide la línea nueva
  (`grep "caso concreto" src/pipeline/verificador.ts` no encuentra nada). El test nuevo debe fallar antes del cambio.
- Compatibilidad: la línea nueva no contiene «true», así que no rompe las aserciones de `verificador.test.ts:47-49`.

## Archivos que puedes tocar

`src/pipeline/verificador.ts`, `tests/pipeline/verificador.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: `VERIFIER_SYSTEM` contiene la línea nueva literal, colocada después de la de la premisa falsa.
- Siguen en verde las aserciones de `tests/pipeline/verificador.test.ts:47-49` (respuesta parcial, premisa falsa,
  repregunta).
- Órdenes, a 0 y pegadas: `pnpm exec vitest run tests/pipeline`, `pnpm typecheck`, `pnpm lint`,
  `pnpm verificar --sin-mutantes` y Stryker focal de `src/pipeline/verificador.ts` (≥ 85 %).

## Aceptación

- Solo cambian los archivos permitidos (`git diff --name-only 412e61e` da solo esos).
- Ninguna llamada real a la API: el brazo lo lanza el coordinador.
- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
