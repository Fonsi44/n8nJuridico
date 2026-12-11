# T41-ARNES · Arnés de la prueba de contradicciones (sin ejecutarlo contra la API)

Complejidad: alta (mide si la comprobación de implicación protege; decide su activación)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- `eval/PRERREGISTRO.md`, secciones «Prueba de contradicciones» y «Sellado de la batería de contradicciones»: unidad por
  línea; listas selladas `eval/cases/contradicciones-v1.validas-{ajuste,final}.txt`; ≥ 90 % de detección (máximo 6
  fallos de 66) y ≤ 5 % de falsas retiradas; una salida inválida o un error técnico invalidan la ejecución.
- `comprobarImplicacion(llm, pregunta, frases)` en `src/pipeline/implicacion.ts` (devuelve `rechazadas` o `salida_invalida`).
- La evaluación (T36) ya tiene reserva de gasto, coste liquidado, revisión inyectada y negativa con árbol sucio.

## Lo que hay que hacer

1. `pnpm contradicciones:medir --mitad ajuste|final --replicas N`: llama a `comprobarImplicacion` **por línea**, con la
   `pregunta` de cada registro, sobre la línea contradicha y sobre la original de oro; mide detección (contradichas
   quitadas) y falsas retiradas (oros quitados), por mitad y tipo. El campo `motivo` **nunca** se envía al modelo.
2. **Se niega a medir** si el conjunto válido que da hoy el validador difiere de la lista sellada de esa mitad.
3. Salida inválida o error técnico en cualquier línea → ejecución inválida (código 2), informada aparte.
4. Reutiliza la reserva de gasto, el coste liquidado, la revisión inyectada y la negativa con árbol sucio de
   `eval/run.ts`; estima la cota de coste antes de la primera llamada. Informe con nombre único en `eval/resultados/`.

## Archivos que puedes tocar

`eval/contradicciones.ts`, `eval/medir-contradicciones.ts` (nuevo), `package.json` (solo el script nuevo),
`tests/eval/contradicciones*.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y
`.pnpm-store/`.

## Tests

- Primero en rojo, con un proveedor de prueba (sin API): detección y falsas retiradas contadas bien, negativa con listas
  distintas, invalidación por salida inválida, `motivo` ausente del mensaje enviado.
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada:
  `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval`, `pnpm typecheck`, `pnpm lint`, Stryker del archivo
  nuevo (≥ 85 %) y `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
