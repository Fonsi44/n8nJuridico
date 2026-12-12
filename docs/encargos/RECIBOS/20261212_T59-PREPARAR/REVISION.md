# Revisión de T59-PREPARAR

integrar la rama: SÍ
verificado: SÍ (rama `codex/preparar-dueno`, base `1573234`)

Auditado por Claude el 2026-12-12.

- Solo cambian los tres archivos permitidos. El diff hace lo pedido: `motivoReutilizacion` es pura, decide por el
  recibo más reciente de la rama, compara el identificador (`T58` en `T58B-REDACTOR`) y acepta solo cambios en
  `tmp_codex/`, también en renombrados y rutas entrecomilladas. `preparar` se niega antes de crear el recibo.
- Repetido por el coordinador en el worktree, con `node_modules` de main enlazado de forma temporal:
  `node --test herramientas/lib/*.test.mjs` da 206/206, y con `GIT_DIR=/nonexistent` también 206/206.
- Primer encargo con gpt-6.3-astra y esfuerzo `low` (D24): terminó en 216 s, con exit 0.
- P3: el worktree de Codex no tiene `node_modules`, así que Codex resolvió `fast-check` con un gancho temporal. No
  afecta al código entregado.

Aprendido: [[encargos-codex]]

## Commit

T59-PREPARAR: preparar se niega a reutilizar la rama de otra tarjeta o un worktree sucio

Por qué: incidencia pjm #0006. T58 tomó en silencio codex/redactor de T37, sucia y con base vieja.
Qué: función pura motivoReutilizacion (recibo más reciente de la rama, identificador de tarjeta y cambios fuera de
tmp_codex/) y su llamada en preparar antes de crear el recibo; seis tests.
Prueba: los seis tests fallaron primero (ReferenceError); node --test herramientas/lib/*.test.mjs 206/206, también
con GIT_DIR=/nonexistent (repetido por el coordinador).
