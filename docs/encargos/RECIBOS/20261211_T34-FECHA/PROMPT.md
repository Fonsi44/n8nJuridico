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

# T34-FECHA · La fecha de la pregunta manda sobre la del planificador, y la implicación distingue rechazo de error

Complejidad: alta (con el reloj real se servía la ley de otra fecha)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría A01, hallazgo P1-2 (`docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`): T19 solo acepta la fecha del planificador si el usuario la escribió o no es
  posterior a hoy; con el **reloj real** del chat, un plan que propone la fecha de hoy se acepta aunque la pregunta hable
  de 2014, y se sirve la versión de 2026. En la evaluación no se veía porque allí «hoy» es la fecha del caso.
- Hallazgo P2 (D31): `comprobarImplicacion` devuelve lo mismo (`[]`) ante un rechazo válido y ante una salida inválida.

## Lo que hay que hacer

1. **Fecha**: si la pregunta o el historial mencionan una fecha o un año explícitos, la fecha de referencia debe
   corresponder a lo mencionado; si el plan propone otra (también la de hoy), **abstención conservadora** con un motivo
   claro que pida precisar la fecha (añádelo a `MotivoAbstencion` en `contrato.ts`). Sin fecha mencionada, `today()`.
   Pruébalo con el **reloj real** (today ≠ fecha del caso), no solo con el de la evaluación.
   **Detección estricta de fechas**: «Ley 39/2015», «Real Decreto 1/2010» o «Reglamento (UE) 2016/679» no son una
   fecha mencionada; un test con nombre para cada uno.
   **Aceptación sin API**: para cada una de las 100 preguntas selladas de `eval/cases/v1.1.jsonl`, un plan con fecha igual
   a su `fecha_referencia` no se abstiene; y con el reloj real, una pregunta sin fecha no se abstiene. Pega el recuento.
   Si prefieres no añadir un motivo nuevo, reutiliza uno existente con su propio mensaje (como hace el verificador).
2. **Implicación**: `comprobarImplicacion` devuelve un resultado que distingue `rechazadas` (veredicto válido) de
   `salida_invalida`; el chat sigue quitando todo ante salida inválida, pero la medición podrá invalidar la ejecución.

## Archivos que puedes tocar

`src/pipeline/plan.ts`, `src/pipeline/run.ts`, `src/pipeline/implicacion.ts`, `src/pipeline/contrato.ts`, `src/server/*`, `app/*`, `eval/judge.ts` (solo si el motivo nuevo obliga), `tests/pipeline/*`, `tests/server/*`, `tests/ui/*`, `tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, a partir de las reproducciones de A01 (guiones en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a01/tmp_codex/salidas/repro/tmp_codex/` y salidas junto a `docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`; léelos y
  conviértelos en tests). Después, el cambio mínimo.
- Los tests no dependen del `.git` del repositorio (`docs/conocimiento/paginas/trampas-encargos.md`).
- Órdenes (todas a 0), con su salida pegada en RESULTADO.md: los tests del área, `pnpm typecheck`, `pnpm lint`,
  `GIT_DIR=/nonexistent` delante de los tests del área, y `pnpm verificar` (la cola es escribible desde tu sandbox).
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
