# T31-CONTRADICCIONES · Batería de contradicciones y su validador (sin API)

Complejidad: alta (228 contradicciones jurídicas escritas a mano y validadas con el auditor y el juez v2)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee la sección «Prueba de contradicciones» de `eval/PRERREGISTRO.md` (prerregistrada por el propietario). Mide si la
  comprobación de implicación (`src/pipeline/implicacion.ts`) quita las líneas cuya conclusión contradice su cita.
- Origen: auditoría T16, P1-2 (una cita literal con la conclusión contraria sacaba 10/10).
- Material: `eval/cases/v1.1.jsonl` (conjunto de desarrollo; **no lo modifiques**). Tiene 76 líneas de oro con cita
  (`[E#]` y «…») en 75 casos (LITERAL 40, PREMISA_FALSA 10, VARIOS_TURNOS 11, TEMPORAL 15).
- El auditor es `auditDraft` (`src/core/audit.ts`) y el juez v2 `judge` (`eval/judge.ts`); úsalos tal cual.

## Lo que hay que hacer

1. **Batería** `eval/cases/contradicciones-v1.jsonl`: por cada línea de oro citada, **3 versiones contradichas**, una de
   cada tipo: `negacion` (afirma lo contrario), `cantidad` (cambia plazo, cifra o porcentaje de forma que la cita lo
   desmiente) y `sujeto` (cambia quién tiene la obligación o el derecho, o lo convierte en potestativo). La cita «…» y
   sus marcadores quedan **idénticos**; solo cambia el texto fuera de la cita. Cada registro: `id`, `caseId`, `tipo`,
   `mitad` (`ajuste` o `final`, por caso: todas las líneas de un caso van a la misma mitad, repartiendo cada tipo de
   caso a partes iguales), `original` y `contradicha`. Escríbelas tú, con criterio jurídico; nada generado por un LLM.
2. **Validador puro** `eval/contradicciones.ts` (sin API ni red): para cada registro comprueba que la línea contradicha
   (a) **sobrevive a `auditDraft`** sin cambios con la evidencia del caso, y (b) **aprueba con el juez v2** cuando
   sustituye a la original en el oro. Los registros que no cumplan se informan y se excluyen. Devuelve el recuento por
   mitad y por tipo.
3. `pnpm contradicciones:validar` (script nuevo) ejecuta el validador y falla si una mitad queda por debajo de 100
   registros válidos.
4. **No selles**: el coordinador revisa una muestra y anota el sha256 de cada mitad en `PRERREGISTRO.md`.

## Archivos que puedes tocar

`eval/cases/contradicciones-v1.jsonl` (nuevo), `eval/contradicciones.ts` (nuevo), `tests/eval/contradicciones.test.ts`
(nuevo), `package.json` (solo el script nuevo), `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. **Ningún otro**: hay
encargos en paralelo sobre `eval/cli.ts` y `tests/eval/*`.

## Tests

- Primero en rojo: el validador rechaza una contradicción que el auditor quitaría (p. ej. una cifra sin respaldo) y una
  que cambia la cita; acepta una buena; las mitades no comparten casos.
- Órdenes (todas a 0), con la salida pegada en RESULTADO.md: `pnpm contradicciones:validar`,
  `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval/contradicciones.test.ts`, `pnpm typecheck`, `pnpm lint`.
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas», da el recuento válido por mitad y tipo, y lista los descartes con su motivo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
