# Revisión de T60-ETIQUETAS

integrar la rama: SÍ
verificado: SÍ (rama `codex/citas-etiquetas`, base `1573234`)

Auditado por Claude el 2026-12-12.

- Solo cambian los cuatro archivos permitidos. `sinEtiquetas` (`src/core/normalize.ts`) quita solo etiquetas con nombre
  ASCII, atributos tras un espacio y cierre opcional, y mantiene el bucle hasta el punto fijo. `< 500`, `<5` y
  `a < b > c` se conservan.
- Repetido por el coordinador en el worktree: `vitest run tests/core` da 210/210, y con `GIT_DIR=/nonexistent` también
  210/210. La sonda de #0007 da `{"ok":false,"reason":"not_found"}` (antes `{"ok":true}`). `tsc --noEmit` y `eslint`
  de los archivos tocados salen a 0. Stryker focal de `src/core/normalize.ts` (Codex): 100 %, 0 supervivientes;
  `integrar` lo vuelve a medir.
- P2 (para el coordinador): el juez usa `auditDraft`, que pasa por `normalizeText`, así que esto cambia el juez. Hay que
  declararlo en el juez v3 de `eval/PRERREGISTRO.md` antes de cualquier medición nueva. Las mediciones anteriores no se
  recalculan.
- P3: un texto legal con `<letra…>` cerrado por `>` (p. ej. `<a 500>`) se seguiría tomando como etiqueta. No se ha
  visto en el BOE; queda anotado.

Aprendido: nada nuevo

## Commit

T60-ETIQUETAS: el auditor de citas solo quita etiquetas HTML y conserva < y >

Por qué: incidencia pjm #0007 (hallada por gpt-6.3-astra). sinEtiquetas borraba todo lo que había entre < y >, y
verifyQuote aceptaba una cita falsa si la fuente tenía comparaciones («es < 500 euros y > 100 euros»).
Qué: sinEtiquetas reconoce solo etiquetas con nombre ASCII; tests de normalización, de citas y una propiedad nueva
(signos sueltos se conservan). Cambia el juez: va al juez v3 del prerregistro.
Prueba: 7 fallos antes del cambio; tests/core 210/210 (también sin .git); sonda ok:false; tsc y eslint a 0; Stryker
focal de normalize.ts 100 % (repetidas por el coordinador las tres primeras).
