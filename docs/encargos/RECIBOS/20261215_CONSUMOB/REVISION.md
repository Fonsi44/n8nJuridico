# CONSUMOB · #0176

integrar la rama: NO
verificado: SÍ (seis pruebas focales, 361 de 362 con GIT_DIR=/nonexistent, 2170 aprobadas y una omitida en verificar --sin-mutantes, saber lint y sondas con sesiones sintéticas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P2. El día se selecciona por carpeta. Una sesión del 14 con 9 M a las 23:55 y 10 M a las 00:05 del 15 aporta cero sesiones al consultar el 15 desde las 00:00. Debería aportar 1 M. La consulta del 14 puede incorporar actividad del 15.
- P3. Date.parse acepta el 30 de febrero de 2026 como 2 de marzo y cuenta actividad inválida.
- P3. Con muestras de 9 M a las 11:50, 8 M a las 11:40 y 10 M a las 12:10, en ese orden, la consulta desde las 12:00 devuelve 2 M. La última muestra cronológica anterior al corte exige 1 M.

Solo se modificaron los cuatro archivos autorizados. El informe focal de consumo.mjs acredita 92 de 99 eliminados (92,93 %). Sobreviven siete en líneas 13–15, 26, 28 y 39. La prueba heredada de codex.test.mjs:815 falla al inicializar Git con GIT_DIR impuesto. El mismo fallo interrumpe la pasada inicial de la mutación general.

Aprendido: [[herramientas-contexto]]

## Commit

fix(herramientas): CONSUMOB, descontar el consumo previo al corte

Propuesta devuelta por errores en los límites del día local.
