# H18-RUTAS-DINAMICAS · Revisión del coordinador (D7)

integrar la rama: NO
verificado: SÍ (worktree `n8nJuridico-wt-rutas-dinamicas`, RESULTADO de Codex)

## Hallazgos

- **La premisa del encargo estaba mal (error del coordinador).** El ENCARGO decía que el escape `[[]id[]]` de
  `patronLiteral` no le servía a Stryker y que la puerta rechazaría casi todo el carril C. Codex comprobó con Stryker
  10.1.1 real que `[[]id[]]` selecciona exactamente el archivo («Found 1 of 396 file(s) to be mutated»). «Stryker no
  produjo informe» salía porque `web/app/api/expedientes/[id]/route.ts` no tiene ninguna prueba relacionada y Vitest
  (related activado) no ejecuta nada. D1-ASUNTOS vio la ruta omitida porque pasó `[id]` sin escapar, como clase de glob.
- El cambio propuesto (escapar solo la apertura) no arregla nada y no se integra.
- **P3, para H14 o la próxima tarjeta de herramientas:** cuando ninguna prueba cubre el archivo, la puerta debería decir
  «sin pruebas relacionadas, 0 %» en lugar de «Stryker no produjo informe», y no silenciar el diagnóstico del hijo
  (`herramientas/codex.mjs:520-529`). El resultado sigue siendo correcto: la puerta rechaza.

Aprendido: [[mutantes]]
