# F1-INDICE · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-indice-versiones` sobre `main` en `2e326a8`)

## Pruebas repetidas por el coordinador

- Diff: cuatro archivos permitidos; `src/indice/cargar.ts` y `exportar-cli.ts` sin cambios.
- `version` = `fechaVigencia~sha12` del texto (`src/indice/trozos.ts:169`), id `norma#bloque#version#parte`, intervalo
  `[vigenteDesde, vigenteHasta)` con `null` en la última.
- Del RESULTADO: `pnpm verificar --sin-mutantes` 0 (1026 tests); mutación focal 89,08 % en `trozos.ts` y 87,88 % en
  `exportar.ts`; la integración repite la verificación y el corte del 85 % por archivo.

## Hallazgos

Ninguno.

Aprendido: nada nuevo

## Commit

feat(indice): F1-INDICE exporta todas las versiones con su intervalo y un id de versión estable

Por qué: Plan 5, F1-INDICE (lectura mínima); E4-INDICE y P1-CONTRATOS consumen el índice con versión.
Qué: modo de todas las versiones en el trozador y el exportador, con id norma#bloque#version#parte, version =
fechaVigencia~sha12, intervalo encadenado, empates explícitos y versiones idénticas fundidas; la salida por defecto no
cambia (mismos sha256).
Prueba: pnpm verificar --sin-mutantes 0; mutantes 89,08 % (trozos.ts) y 87,88 % (exportar.ts).
