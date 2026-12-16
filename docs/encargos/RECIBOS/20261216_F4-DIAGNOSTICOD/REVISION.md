# F4-DIAGNOSTICOD · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (pruebas locales, inventario de mutación y conciliación independiente de archivos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 SÍ. Sin hallazgos bloqueantes reproducibles en el alcance. El analizador clasifica durante la misma validación. Cada intento conserva su diagnóstico y el recuento observa solo las parejas propias de la causa publicada tras juzgar y resumir. La proyección se comparte entre pendiente y definitivo. No cambia el juez ni las solicitudes del modelo. #0009 continúa abierto. Los contadores no prueban truncamiento, causa histórica ni impacto en calidad. No se incluyen todavía motivo de parada ni tokens de salida.

## Verificación

META salida 0. Solo las cuatro rutas previstas sobre 73dbf40d. SHA-256 de git diff HEAD y codex.diff 4f991dde09f50812c777115688df0a728d35274d032bd560ee452f4431377293. Analizador y prueba idénticos a C por cmp. El ejecutor documenta el rojo de la matriz y 3357 pruebas generales verdes con cuatro omitidas.

Repetición local sin red en tmp_codex/salidas/mesa16. diagd.focal y diagd.general con salida 0, 333 focales y 3360 generales con una omitida. sondaDiag-D, diagNull-D, diagOrden-D y diagKind-D confirman lectura única de clase, publicación con causa nula en búsqueda, texto original y una contribución al cambiar el tipo. diagRegla.cjs reabrió 30 archivos sintéticos. C daba ocho discrepancias y D ninguna. Sin medición ni gasto real.

Aclaración de 215751-2. Son dos ejecuciones de 3361 casos en macOS. El resumen de Vitest solo conserva totales. La atribución se deduce de las guardas de los tests y del uso de Postgres temporal del verificador. En ambas se omite «la función pública rechaza fuera de Darwin» de tests/expediente/adaptadores/trabajador-aislado.test.ts:60 por plataforma. Las otras tres omisiones del ejecutor corresponden por descarte a los dos casos de Darwin real de ese archivo (223 y 233, transformación de bytes y denegación con EPERM, condicionados al éxito de sandbox-exec) y al ciclo real de llavero temporal de llavero.test.ts:84 (requiere poder consultar la ruta y crear un llavero temporal). No consta cuál de esas operaciones motivó el salto del ciclo. En la repetición de coordinación esos tres controles pasaron. No se modificaron pruebas entre las dos ejecuciones.

diagd.py cotejó fuente e inventario en diagd16.reportes. Coinciden los 1171 mutantes de eval/run.ts, 429 errores de compilación, 639 muertos con motivo, 48 vivos, 51 agotados y 4 sin cobertura. Descontados cinco muertos solo por tiempo, 634/742 (85,44 %). Los vivos indican huecos en límites y mensajes del proveedor (67, 125-154), sello y controles de batería (243-430), publicación y estimación (477-520), fuente, veredicto e intento (561-596), proyección y errores (669, 686, 695), búsqueda y condiciones de réplica (730-753, 801, 848). En verificador.ts sin cambios sobre A se cotejó mutVer3 con el inventario de D. diag16.reportes/tiempos.txt acredita rc 0 en 72 segundos. Coinciden 72 mutantes, 40 errores de compilación y 31/32 netos. El objeto de opciones vacío en 28 mantiene el esquema generado.

Aprendido: D34

## Commit

feat(eval): F4-DIAGNOSTICOD, contar por réplica las verificaciones inválidas

Distinguir JSON ilegible, esquema inválido y motivo indeterminado en los fallos publicados. Conservar el juicio y aislar intentos. Pasan 333 pruebas focales, la verificación general y las 30 combinaciones de conciliación.
