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

# T39-FECHAS · Con varias fechas mencionadas, la de hoy no vale si hay otra

Complejidad: media (regla de fechas del plan; afecta a qué ley se sirve)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Auditoría A02, hallazgo P1 (`docs/encargos/RECIBOS/20261211_A02-AUDITORIA/RESULTADO.md`): `src/pipeline/plan.ts:69-74` acepta la fecha del plan si coincide con
  **cualquier** fecha mencionada (`.some`). Con «Hoy es 2026-12-11. ¿Cuál es el mínimo del alquiler de vivienda el 1 de
  enero de 2014 según el artículo 9 de la LAU?», un plan con 2026-12-11 se acepta y se sirve la ley de 2026. Reproducción
  en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a02/tmp_codex` (salida `a02-pipeline.txt`).
- Solo 3 de las 105 preguntas de la v1.1 mencionan más de un año: la regla prudente cuesta poco.

## Lo que hay que hacer

1. Si la pregunta y el historial mencionan **varias fechas distintas**, la fecha del plan solo se acepta si es una de ellas
   **y no es la de hoy** cuando hay otra mencionada (la de hoy suele ser contexto: «hoy es…»). Si no se puede decidir,
   abstención `fecha_por_precisar`. Con una sola fecha mencionada, la regla de T34 no cambia.
2. Pruébalo con el **reloj real** (today ≠ fecha del caso).

## Archivos que puedes tocar

`src/pipeline/plan.ts`, `src/pipeline/run.ts` (solo si hace falta), `tests/pipeline/*`, `tests/eval/bateria.test.ts`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: la reproducción de A02 como test con reloj real. Las 105 preguntas selladas de la v1.1 siguen aceptadas
  con su `fecha_referencia` (`tests/eval/bateria.test.ts`); informa de cuáles de las 3 con varios años cambian.
- Los tests no dependen del `.git` del repositorio.
- Órdenes (todas a 0), con la salida pegada: `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline tests/eval`,
  `pnpm typecheck`, `pnpm lint`, `pnpm verificar` en el propio worktree.
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (sondas del coordinador: la regla depende del reloj y es parcial)

1. **Depende del reloj**: «la de hoy no vale si hay otra mencionada» rechaza la fecha correcta en la evaluación (D30 pone
   como hoy la fecha del caso): `temp-lsc-capital-original` pasa a abstenerse. Y el test de la batería se cambió para
   aceptar ese rechazo; **se restaura** la exigencia original: las preguntas selladas de la v1.1 siguen aceptadas con su
   `fecha_referencia`, salvo las que mencionen varias fechas distintas, que se listan por id en RESULTADO.md.
2. **Es parcial**: con el reloj real, «Tras la reforma de 2013, ¿cuál era el plazo mínimo del alquiler el 1 de enero de
   2014?» acepta un plan con 2013-01-01 (la fecha incidental).

**Regla nueva (la misma con cualquier reloj)**: si la pregunta y el historial mencionan **más de una fecha distinta**
(con el detector de T34, que no cuenta «Ley 30/1992» ni «Reglamento (UE) 2016/679»), abstención `fecha_por_precisar`; con
una sola, la regla de T34. Cuenta con ese detector cuántas de las 105 preguntas de la v1.1 se ven afectadas y lístalas.
Tests: las dos sondas de arriba (con el reloj real y con el de la evaluación), en rojo primero.
