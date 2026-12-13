# H12-TANDAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-tandas` sobre `main` en `8ccaeb1`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs`: 276/276; con `GIT_DIR=/nonexistent`: 276/276. `saber lint`: ok.
- Prueba real en el worktree: con una fila de la tabla de `docs/PLANES.md` alterada a mano, `saber lint` falla con
  «docs/PLANES.md: tabla desactualizada (node herramientas/tarjetas.mjs tabla)»; restaurada, vuelve a ok.

## Hallazgos

Ninguno.

Aprendido: [[encargos-codex]]

## Commit

H12-TANDAS: saber lint comprueba la tabla de tarjetas

Por qué: tarjetas.mjs comprobar no lo ejecutaba ninguna puerta; una tabla desordenada o un plan sin su tarjeta pasaban.
Qué: la librería comparte carga, validación, bloque generado y cotejo; saber lint suma sus diagnósticos; la CLI reutiliza
la misma comprobación; encargos-codex.md explica tanda, depende y lint.
Prueba: node --test herramientas/lib/*.test.mjs 276/276 (también sin .git); lint real con la tabla alterada → falla.
