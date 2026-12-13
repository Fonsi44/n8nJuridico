# D3-CONFLICTOS-REGLAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-conflictos-reglas`, RESULTADO, diff y prueba; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: `web/lib/clientes/conflictos.ts` y `web/pruebas/clientes-conflictos.test.ts`.
- La batería no se aprueba de forma vacía. Cada negativo exige `{estado: 'revision_necesaria', revision_necesaria:
  true, motivos: []}` y cada positivo exige `posible_coincidencia` con sus motivos exactos.
- Mutación del RESULTADO: `conflictos.ts` 96,51 %.

## Hallazgos

- P3, #0050: el worktree no trae `web/node_modules` y pnpm instaló 599 paquetes desde la red (almacén
  `.pnpm-store` del worktree, mismo lockfile). Va a una tarjeta de herramientas.

Aprendido: nada nuevo

## Commit

feat(clientes): D3-CONFLICTOS-REGLAS, reglas de coincidencia del cotejo de conflictos con su batería

Por qué: Plan 6 y EGAE art. 51; el cotejo nunca debe dar un falso «sin conflicto».
Qué: normalización de nombre, documento y grupo; coincidencia por conjunto de términos o inclusión de dos o más, por
documento y por grupo declarado; motivos en orden fijo y representante; la revisión interna es siempre obligatoria.
Prueba: batería con positivos y negativos exactos y un caso mixto; mutación 96,51 % en conflictos.ts.
