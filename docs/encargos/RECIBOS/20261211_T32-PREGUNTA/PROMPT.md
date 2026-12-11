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
