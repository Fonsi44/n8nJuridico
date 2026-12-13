# H09-TARJETAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-tarjetas` sobre `main` en `0839c28`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs`: 264/264; con `GIT_DIR=/nonexistent`: 264/264. `saber lint`: ok.
- `node herramientas/tarjetas.mjs --help`: 0; `comprobar` sin `herramientas/tarjetas.json`: código 1 con el motivo.
- Con datos reales (119 tarjetas generadas desde el inventario y las resoluciones del coordinador, y los planes de
  `main`): `validarTarjetas` 0 problemas y `cotejarPlanes` 0 problemas; `tablaMarkdown` ordena por tanda e id.

## Hallazgos

Ninguno. Pendiente del coordinador, fuera de este encargo: versionar `herramientas/tarjetas.json`, generar el bloque de
`docs/PLANES.md` y enganchar `tarjetas.mjs comprobar` a una puerta (lint o verificación) para que no quede suelto.

Aprendido: [[encargos-codex]]

## Commit

H09-TARJETAS: una sola tabla de tarjetas con su validador, su cotejo con los planes y su tabla generada

Por qué: las auditorías D33 A09, A10 y A11 cayeron por el orden, el carril y el estado de las tarjetas repetidos en
prosa en seis documentos.
Qué: herramientas/lib/tarjetas.mjs (validarTarjetas, cotejarPlanes, siguientes, tablaMarkdown) y la CLI
herramientas/tarjetas.mjs con comprobar, tabla y siguientes; 18 tests; encargos-codex.md remite a la herramienta.
Prueba: node --test herramientas/lib/*.test.mjs 264/264 (también sin .git); con los datos reales, 0 problemas de
validación y de cotejo.
