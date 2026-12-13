# F2-COMPARADOR · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-comparador`, RESULTADO y pruebas; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: `src/comprobador/comparador.ts`, su prueba pura y su prueba de base. Usa `marcarCambios` y `Marca` de
  `./marcas` (F2-MARCAS, en main).
- `vigenteHasta` exportada (`comparador.ts:50`), con la siguiente fecha estrictamente posterior; F2-DIMENSIONES la
  importará de aquí en lugar de duplicarla.
- Mutación del RESULTADO: 95,10 %. Las pruebas puras tardan menos de un segundo con cobertura (no hace falta timeout
  propio).

## Hallazgos

- P3, #0050: pnpm volvió a instalar desde la red en el worktree.

Aprendido: nada nuevo

## Commit

feat(comprobador): F2-COMPARADOR, redacción a una fecha y comparación de versiones con enlace oficial

Por qué: Plan 5; el comprobador enseña la redacción vigente a una fecha y qué cambió frente a otra versión.
Qué: resolución de la versión con resolveVigencia sobre la copia local; marcas de cambios (F2-MARCAS); un vacío nunca se
lee como coincidencia (marcas null); enlace de publicación validado y enlace de redacción con URLSearchParams.
Prueba: mutación 95,10 %; pruebas puras y de base.
