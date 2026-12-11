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

# T14-MEJORAS · Cita literal obligatoria por línea y verificador calibrado (D31)

Complejidad: alta (cambia lo que llega al usuario y cómo se abstiene; se mide contra la batería sellada v1.1)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee `docs/evidencia/2026-12-11-eval-v1.1.md` y la fila D31 de `docs/DECISIONES.md`.
- Hallazgo 1: el redactor escribe líneas con `[E#]` y **sin cita literal**. El auditor (`src/core/audit.ts`) las acepta,
  porque hoy las citas son opcionales, y el juez las cuenta como citas sin fragmento verificable (definición prerregistrada
  D20). Así caen TEMPORAL (0/15) y la literalidad.
- Hallazgo 2: el verificador (`src/pipeline/verificador.ts`) se abstiene de más: en LITERAL baja de 31 a 27 aprobados, y
  en PREMISA_FALSA de 2 a 0, porque se calla en vez de corregir la premisa.
- D31: el verificador queda **activado por defecto**.
- **El juez no cambia**: la vara de medir está prerregistrada. Solo se añade el motivo nuevo del auditor a su tabla de P0.

## Lo que hay que hacer

1. **Cita obligatoria** (`src/core/audit.ts`): un motivo nuevo, `'sin_cita'`. Una línea con marcador y **sin** ninguna
   cita entre comillas se quita. Va con su prioridad en el orden de motivos: después de `no_vigente` y antes de los de
   cita. Los tests existentes de la auditoría se actualizan solo si dependían de líneas sin cita, explicándolo.
2. **Redactor** (`src/pipeline/prompts.ts`, `WRITER_SYSTEM`): cada línea lleva **al menos una cita literal** «…» de
   ≥ 25 caracteres y ≥ 4 palabras, copiada tal cual de la evidencia, y se prohíben las líneas de comentario sobre la
   propia evidencia (del tipo «la versión aportada figura como…»). Si no hay ningún fragmento que respalde una afirmación,
   la línea no se escribe.
3. **Verificador calibrado** (`VERIFIER_SYSTEM`): `responde: true` también cuando la evidencia:
   - responde a una parte de la pregunta (el redactor contestará solo esa parte);
   - **permite corregir una premisa falsa** de la pregunta (el redactor debe decir qué dice realmente la norma);
   - responde a la última pregunta de una conversación (repregunta).

   `responde: false` solo cuando ninguna evidencia trata lo preguntado.
4. **Activado por defecto**: `leerVerificador` devuelve `true` sin variable y `false` solo con `VERIFICADOR=off`.
   `.env.example` pasa a `VERIFICADOR=on`.
5. **Juez** (`eval/judge.ts`): en la tabla de P0 de la reauditoría, `sin_cita` → `afirmo_sin_fundamento`. Ningún otro cambio.

## Archivos que puedes tocar

`src/core/audit.ts`, `src/pipeline/prompts.ts`, `src/pipeline/verificador.ts`, `src/server/deps.ts`, `eval/judge.ts`
(solo la tabla de motivos), `.env.example` (solo `VERIFICADOR`), `tests/core/*`, `tests/pipeline/*`, `tests/server/*`,
`tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

Primero en rojo:
- `auditDraft`: una línea con `[E1]` sin cita → `removed` con `sin_cita`; con cita, como hasta ahora.
- `WRITER_SYSTEM` exige una cita por línea y prohíbe los comentarios sobre la evidencia; `VERIFIER_SYSTEM` contempla la
  respuesta parcial, la premisa falsa y la repregunta.
- `leerVerificador`: sin variable → `true`.
- El juez: un borrador con una línea sin cita → P0 `afirmo_sin_fundamento`.
- La batería v1.1 sigue validando: cada oro aprueba y cada corrupta suspende. Si algún oro tiene líneas sin cita, dilo en
  RESULTADO.md **sin tocar la batería** (está sellada); el coordinador decide.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test`
- `pnpm verificar`, **por la cola común** y en el propio worktree.

**Prohibido llamar a la API real**: la medición la hace el coordinador.

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida y lo que hayas tenido que decidir.
- Solo cambian los archivos permitidos. Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
