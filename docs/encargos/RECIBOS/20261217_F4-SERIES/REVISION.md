# F4-SERIES

integrar la rama: SÍ
verificado: SÍ (55 focales, 3759 generales y una omitida, 26/26 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Comprobaciones y hallazgos

Cotejé el parche y el rojo de posición (1 de 21). Repetí prompts y juez, y la verificación sin mutantes en cola y sin red. Informe del autor con fuente idéntica, 31 mutantes, cinco errores de compilación y 26 muertos sin agotamientos. Solo cambia una línea de WRITER_SYSTEM, sin tocar al planificador, verificador, auditor ni juez. Los dos literales pasan con cita válida. Las cinco expansiones y 999 años se retiran. La instrucción no garantiza obediencia ni mejora de cobertura.

D32 SÍ. Persiste #0312 P1 fuera del cambio en src/core/audit.ts y eval/judge.ts. Anteponer siete por cinco a la serie auténtica puede pasar inadvertido. P3 tests/pipeline/prompts.test.ts:115 comprueba el formato por igualdad exacta y también rechazaría una paráfrasis verdadera. En la variante hay que cotejar valores, orden, unidades y condiciones con la versión completa incluso fuera de comillas. Umbral de SERIES de nueve retiradas por cifra entre las abstenciones atribuidas, sin adjudicarle aprobaciones.

## Conciliación de pruebas del bloque 13

El autor ejecutó `pnpm test tests/pipeline/prompts.test.ts` por la cola de producto con 21/21 en verde.txt y `pnpm verificar --sin-mutantes` con 3756 aprobadas y 4 omitidas en verificar.txt. Las órdenes completas y resultados constan en RESULTADO.md, líneas 23, 26 y 47–49. Esas salidas locales se retiraron con el worktree.

Coordinación añadió tests/eval/judge.test.ts a la ejecución focal y obtuvo 55/55. La general dio 3759 aprobadas y una omitida de las mismas 3760. La integración reprodujo 3759 y una omitida. Registros locales en tmp_codex/salidas/mesa16/series17.check y tmp_codex/salidas/mesa16/serint17b.integrar. El recuento por sí solo no identifica el motivo de las tres omisiones adicionales del autor.

## Commit

fix(pipeline): F4-SERIES, pedir la cita completa de series e intervalos
