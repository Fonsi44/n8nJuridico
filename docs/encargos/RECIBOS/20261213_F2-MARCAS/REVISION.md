# F2-MARCAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-marcas`, RESULTADO y diff; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: `src/comprobador/marcas.ts` y su prueba. No añade dependencias: `package.json` y el lockfile no cambian.
- Mutación del RESULTADO: 91,67 % (83 eliminados, 5 tiempos agotados y 8 supervivientes). Sin contar los tiempos
  agotados sigue por encima del 85 %. Prueba focal 17 de 17.
- `pnpm verificar --sin-mutantes` no pasó dentro del sandbox de Codex por las dos pruebas reales de Darwin de
  G-PROXY-TRABAJADOR, que no pueden anidar un sandbox. No es de esta tarjeta: lo repara G-PROXY-TRABAJADORB, y
  `integrar` verifica fuera del sandbox.

## Hallazgos

- P2, ajeno: G-PROXY-TRABAJADORB.
- P3, #0050: pnpm volvió a instalar desde la red en el worktree.

Aprendido: nada nuevo

## Commit

feat(comprobador): F2-MARCAS, marcas de cambios entre dos redacciones por Myers sobre tokens

Por qué: Plan 5; el comprobador enseña qué texto se suprimió y cuál se añadió entre dos versiones de un artículo.
Qué: tokenización por espacios, Myers con desempate fijo (se prefiere suprimir) y tope de 1800 ediciones (si se supera,
el texto entero suprimido y el otro añadido); marcas con etiqueta; sin dependencias nuevas.
Prueba: mutación 91,67 %; 17 pruebas con fast-check.

## Nota del coordinador (13/12/2026, 23:55)

- Al integrar, el coordinador cambió `tests/comprobador/marcas.test.ts` con `--autor-claude`: `vi.setConfig({ testTimeout:
  60_000 })` para todo el archivo. Con la cobertura perTest del dry run de Stryker, dos pruebas de tope pasaban de los
  5 s por defecto y tumbaban la integración; sin Stryker el archivo tarda medio segundo. Puntuación en la integración:
  91,67 %.
