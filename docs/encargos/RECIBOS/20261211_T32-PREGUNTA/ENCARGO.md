# T32-PREGUNTA · La comprobación de implicación recibe la pregunta

Complejidad: baja (un parámetro más y su uso en el mensaje al modelo)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- `src/pipeline/implicacion.ts`, `comprobarImplicacion(llm, frases)`: hoy envía al modelo solo cada línea con sus citas
  (`JSON.stringify({ frases })`), sin la pregunta. `src/pipeline/run.ts:184` la llama.
- El prerregistro (`eval/PRERREGISTRO.md`, «Prueba de contradicciones») exige que reciba la **pregunta** antes de medir:
  una línea de PREMISA_FALSA como «La premisa es incorrecta: «…» [E1]» no se deduce de la cita sin conocer la pregunta,
  y la comprobación la quitaría por error.

## Lo que hay que hacer

1. `comprobarImplicacion(llm, pregunta, frases)`: el mensaje al modelo incluye la pregunta (`{ pregunta, frases }`), e
   `IMPLICACION_SYSTEM` explica que una línea que corrige una premisa falsa de la pregunta se deduce de la cita si la cita
   desmiente esa premisa.
2. `run.ts` le pasa la pregunta autónoma del plan (la misma que reciben el verificador y el redactor).
3. Nada más cambia: el esquema de salida, el parseo y el comportamiento ante salida inválida se mantienen.

## Archivos que puedes tocar

`src/pipeline/implicacion.ts`, `src/pipeline/run.ts` (solo la llamada), `tests/pipeline/*`, `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: el mensaje enviado al modelo contiene la pregunta; el prompt contempla la corrección de premisas;
  `run.ts` pasa la pregunta del plan.
- Los tests no pueden depender del `.git` del repositorio (ver `docs/conocimiento/paginas/trampas-encargos.md`).
- Órdenes (todas a 0), con la salida pegada en RESULTADO.md: `node herramientas/pesado.mjs ejecutar -- pnpm test
  tests/pipeline`, `pnpm typecheck`, `pnpm lint`, y `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm
  test tests/pipeline`.
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», resume el cambio. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
