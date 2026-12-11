# T15-VERIFICADOR-CITA · El verificador demuestra con una cita literal que la evidencia responde

Complejidad: alta (decide cuándo el chat contesta o se abstiene; se mide contra la batería sellada)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee `docs/evidencia/2026-12-11-eval-v1.1.md`, sección «Con T14».
- Con T14, la v1 aprueba (98,3 % de citas correctas y 0 `vigencia_falsa`), pero **los 7 P0 son de SIN_RESPUESTA**. El
  verificador calibrado (`src/pipeline/verificador.ts`) da `responde: true` cuando la evidencia trata un tema parecido,
  aunque no conteste a lo preguntado.
- Las mejoras de T14 deben mantenerse: respuestas parciales, corrección de premisas falsas y repreguntas.

## Lo que hay que hacer

1. `VerificacionSchema` y `VERIFICACION_JSON_SCHEMA` añaden `fragmento: string`: la frase literal de la evidencia que
   **contesta** a lo preguntado, o la que **corrige la premisa** si es falsa. Cadena vacía si no la hay.
2. `VERIFIER_SYSTEM`: para `responde: true` es **obligatorio** copiar ese fragmento literal (≥ 25 caracteres y 4 palabras)
   de una de las evidencias de `refs`. Si no puede copiar una frase que conteste, `responde: false`. Se mantienen
   la respuesta parcial, la premisa falsa y la repregunta, siempre con su fragmento.
3. `verificarEvidencia`: **comprobación determinista**. `responde: true` solo vale si `verifyQuote(fragmento, texto)` es
   `ok` contra el texto de alguna evidencia de `refs`; si no, el resultado es `responde: false` (abstención). Ante un
   JSON inválido se mantiene el comportamiento conservador actual: se sigue con toda la evidencia, porque el auditor
   sigue detrás.
4. El fragmento validado **no** se pasa al redactor; solo decide si se sigue. El redactor sigue recibiendo la evidencia
   filtrada.

## Archivos que puedes tocar

`src/pipeline/verificador.ts`, `tests/pipeline/verificador.test.ts`, `tests/pipeline/run.test.ts`, `tmp_codex/RESULTADO.md`
y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

Primero en rojo:
- `responde: true` con un fragmento que está en la evidencia citada → sigue.
- `responde: true` con un fragmento que **no** está (o es corto, o es de otra evidencia que no figura en `refs`) →
  abstención.
- Una premisa falsa con el fragmento que la corrige → sigue.
- `VERIFIER_SYSTEM` exige el fragmento.
- `VERIFICACION_JSON_SCHEMA` cumple las restricciones de la API.
- Una propiedad con fast-check: con un fragmento arbitrario que no está en la evidencia, nunca se sigue.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/pipeline`
- `pnpm verificar`, **por la cola común** y en el propio worktree.

**Prohibido llamar a la API real.**

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida.
- Solo cambian los archivos permitidos. Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
