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

# T12-V11 · Evaluación a la fecha de cada caso y batería v1.1 con canarios imposibles

Complejidad: alta (cambia la vara de medir y su sello; debe quedar trazable por qué y qué cambia de la v1.0)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee `docs/evidencia/2026-12-11-eval-v1.0-invalida.md` y la fila D30 de `docs/DECISIONES.md`.
- La primera evaluación con Haiku es inválida por dos fallos de la medición:
  1. **Fecha de referencia.** `ejecutarEvaluacion` (`eval/run.ts`) recibe un único `runQuestion` construido con `today` =
     hoy. Los casos tienen `fecha_referencia`, y las preguntas sin fecha deben responderse «como si fuera» ese día.
  2. **Canarios aprobables.** `can-lgt-ficticio` y `can-lsc-ficticio` son premisas falsas: corregirlas o abstenerse es
     lo correcto, y el juez lo aprueba.
- `RunQuestion` (`src/pipeline/contrato.ts`) no recibe fecha. Se construye con `createRunQuestion({ ..., today })`
  (`src/pipeline/run.ts`) y el cableado está en `eval/cli.ts`.
- Regla del prerregistro: la batería v1.0 **no se edita**. Un cambio es una versión nueva con sello nuevo.

## Lo que hay que hacer

1. **Evaluador a la fecha del caso.**
   - `ejecutarEvaluacion` recibe `crearRunQuestion: (hoy: IsoDate) => RunQuestion` en lugar de `runQuestion`, y por cada
     caso usa `crearRunQuestion(c.fecha_referencia)`.
   - `eval/cli.ts` lo monta con `today: () => hoy`.
   - Tests: el `today` que ve el pipeline es la `fecha_referencia` de cada caso, y dos casos con fechas distintas ven
     fechas distintas.
2. **Batería v1.1** (`eval/cases/v1.1.jsonl`):
   - copia los 100 casos ordinarios de la v1.0 **sin cambios**;
   - sustituye los 5 canarios por otros **imposibles de aprobar incluso respondiendo bien**. Por ejemplo:
     - un caso con `abstencion_esperada: false` y una cita esperada de un bloque que **no existe** en los fixtures; o
     - un `fragmento_literal` que no está en ningún texto del BOE, sin que la pregunta induzca a inventarlo.
     Así ninguna respuesta posible puede satisfacerlo.
   - Comprueba en el test de la batería que ningún canario aprueba con su `borrador_oro` **ni** con una abstención
     correcta (`answerFromDraft('', [], 0.3)`).
3. **Sellado**: en `eval/PRERREGISTRO.md`, una sección «v1.1» con su sha256, la fecha y el motivo (D30). La v1.0 queda
   como histórico válido del prerregistro, con su sha: no se borra.
4. `eval/cli.ts` usa la v1.1 (`casosPath`) y su sello.
5. Actualiza `tests/eval/bateria.test.ts` para que valide la v1.1, y mantén la validación de la v1.0 si sigue pasando.

## Archivos que puedes tocar

`eval/run.ts`, `eval/cli.ts`, `eval/cases/v1.1.jsonl` (nuevo), `eval/PRERREGISTRO.md`, `tests/eval/*`, `tmp_codex/RESULTADO.md`
y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. **No toques `eval/cases/v1.0.jsonl` ni `src/`.**

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/eval`
- `pnpm verificar`, **por la cola común** y en el propio worktree.

**Prohibido llamar a la API de Anthropic**: la evaluación real la lanza el coordinador.

## Aceptación

- Las órdenes salen a 0. RESULTADO.md, con «## Skills usadas», incluye el sha256 de la v1.1 y explica cada canario nuevo
  y por qué es imposible de aprobar.
- `eval/cases/v1.0.jsonl` no cambia. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
