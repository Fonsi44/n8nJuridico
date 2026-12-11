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

# T37-REDACTOR · La cita de cada línea contiene todas las cifras que la línea afirma

Complejidad: media (prompt del redactor; cambia lo que llega al usuario)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- T33 hace que el auditor coteje cada cifra (número + unidad) con **la cita de su marcador**. Sobre 197 respuestas reales
  de Haiku guardadas, quita 18 líneas más y 10 respuestas pasan a abstenerse. El coordinador las leyó: casi todas son
  **afirmaciones verdaderas con una cita mal elegida**: «prescribe a los cuatro años» citando solo «a) El derecho de la
  Administración para determinar la deuda…», cuando «cuatro años» está en el encabezado del artículo («Prescribirán a los
  cuatro años los siguientes derechos»); «plazo de tres meses» citando solo «a partir del cierre del ejercicio social».
- El auditor tiene razón (la promesa es que la cita respalda la afirmación); el remedio está en el redactor.
- `WRITER_SYSTEM` en `src/pipeline/prompts.ts`.

## Lo que hay que hacer

1. `WRITER_SYSTEM` exige que **la cita literal de cada línea contenga todas las cifras** (plazos, importes, porcentajes,
   días, meses o años) que la línea afirma. Formas permitidas, **comprobadas por el coordinador contra el auditor de T33
   con el texto real del BOE**:
   - una cita más larga que abarque la frase con la cifra y la que nombra el derecho («…encabezado con la cifra: a) …»);
   - dos citas seguidas delante del mismo marcador («…» y «…» [E1]).
   **No** vale una cita corta que solo contenga la cifra: el auditor exige al menos 25 caracteres y 4 palabras
   (`cita_corta`). Dilo en el prompt.
2. **El ejemplo del prompt no puede salir de ninguna batería** (`eval/cases/*.jsonl`): los casos reales de Antecedentes
   son solo para ti. Usa un ejemplo inventado con marcadores genéricos (p. ej. «Prescriben a los N años los siguientes
   derechos: a) …»), sin el texto de una norma real usada en las baterías.
3. Nada más cambia en el redactor.

## Archivos que puedes tocar

`src/pipeline/prompts.ts`, `tests/pipeline/prompts.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También
`node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: el prompt contiene la regla y su ejemplo.
- Los tests no dependen del `.git` del repositorio.
- Órdenes (todas a 0), con la salida pegada: `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline`,
  `pnpm typecheck`, `pnpm lint`, `pnpm verificar` en el propio worktree.
- Prohibido llamar a la API de Anthropic o a la red: el efecto lo mide el coordinador con Haiku real y el BOE en vivo.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
