# F4-PALANCASEC · Conciliación de cargos por réplica

integrar la rama: NO
verificado: SÍ (348 focales, cinco sondas previas, matriz adicional del revisor y conciliación por fuente)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P3 adicional. Tres P2 reproducidos con dobles sintéticos. No se observó pérdida económica ni se usaron llamadas facturadas.

- #0136, src/llm/anthropic.ts:267-280,344-347. El doble usa una fila de 1 entrada y 2 salidas al notificar el abono de 4 µ€, después restaura la de 2 entradas y 1 salida. El informe acredita la segunda sin incidencia. Contrastar la atribución en el momento del abono.
- #0137, eval/gasto.ts:207,233,384-391. Si settle devuelve una promesa ya resuelta con el cobro registrado mediante p.then(pay), el callback corre antes de la continuación del proveedor y obtiene positiva. Exigir evidencia del abono durante la liquidación real. No alterar los turnos para adivinar cuándo se resolvió la promesa. Ambos dobles prueban límites del instrumento, sin afirmar que el libro PostgreSQL actual haga esas operaciones.
- #0138, src/llm/anthropic.ts:95-103. Tras un APIConnectionError ordinario del SDK y un reintento satisfactorio queda incidencia observacion y lectura indeterminada. Distinguir el transporte sin estado del acceso inseguro, sin ejecutar accesores.

## Reproducción

En gasto-replicas-ec repetí la orden de siete archivos con verificar.mjs producto y N8N_LIVE=0. Pasaron 348/348. En coord-relevo/coste-replica los guiones control-lecturas, etapa, 429, sonda y previa-eb-reversion dieron rc 0. Repetí en memoria el bloque 78-145 de tmp_codex/salidas/palancasec-independiente.md. El control ok fue positivo. swap y late también fueron positivos y sdk quedó indeterminado en dos intentos.

Cotejé los JSON elegidos por tramo con cada fuente final y el multiconjunto de claves de su inventario. Coinciden los 2254 mutantes. Excluidos solo los errores de compilación, contando los agotados en el denominador, cli 70/79, gasto 285/327, run 606/690 con cinco agotados y anthropic 192/212 con tres agotados. Cada fuente supera 85 %. Tres tramos individuales fallaron el umbral local según el ejecutor. Estos resultados no despejan los hallazgos.

Aprendido: nada nuevo
