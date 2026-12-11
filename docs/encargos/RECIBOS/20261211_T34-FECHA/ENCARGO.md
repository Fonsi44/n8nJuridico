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
