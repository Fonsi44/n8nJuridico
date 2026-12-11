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
