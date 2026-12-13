# D2-CALCULO · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-calculo`, RESULTADO, diff y pruebas; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: los cuatro archivos permitidos (`src/plazos/calendario.ts`, `src/plazos/calculo.ts` y sus pruebas).
- Las pruebas contienen las fechas comprobadas en la revisión del borrador: 2026-12-23 más un día da 2027-01-07, o el
  12 con festivos; 2026-07-31 da 2026-09-01, o el 3 de agosto si es urgente; 2024-01-31 más un mes da 2024-02-29, y más
  un año da 2025-02-28. También están los estados `regla_no_verificada` (jurisdicciones no civiles) y
  `calendario_incompleto` (sin cobertura).
- Mutación del RESULTADO: `calendario.ts` 100 % y `calculo.ts` 98,06 % (cuatro supervivientes de desigualdad).

## Hallazgos

- P3: el uso real queda pendiente del propietario (validación jurídica, D35) y de #0036 y #0037 (verificaciones de D0 y
  entradas administrativas); el cómputo solo es civil y propone, no decide.

Aprendido: nada nuevo

## Commit

feat(plazos): D2-CALCULO, cómputo civil de plazos con calendario versionado y estados de no calculable

Por qué: Plan 6, la agenda propone el vencimiento de los plazos procesales a partir de D0-INHABILES.
Qué: calendario por jurisdicción y sede con fuentes y cobertura anual; cómputo civil por días, meses y años (agosto,
24 de diciembre a 6 de enero, urgentes, prórroga y presentación); las demás jurisdicciones devuelven
regla_no_verificada y la falta de cobertura calendario_incompleto.
Prueba: mutación 100 % en calendario.ts y 98,06 % en calculo.ts; batería de fechas límite comprobada.
