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
