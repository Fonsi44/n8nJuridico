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
