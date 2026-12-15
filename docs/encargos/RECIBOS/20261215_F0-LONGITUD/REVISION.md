# F0-LONGITUD · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (103 pruebas focales, 2216 de producto y una omitida, 103/106 mutantes muertos, 97,17 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 y coordinación sin hallazgos. En src/llm/budget.ts se lee una sola vez la longitud y se valida como entero en el dominio de Array antes de iterar. No se coerciona el valor. Tanto settle como reconcile rechazan la longitud inválida antes de SQL o de avisar.
Con Postgres efímero se mantienen ambas reservas en el rechazo y el reintento asienta exactamente 45 micros una vez. Sin marca se omiten las pruebas de Postgres. La repetición de coordinación pasó las tres órdenes, incluidas las dos pruebas adicionales de producto respecto a la ejecución del agente. Mutación íntegra sin tiempos agotados, con tres supervivientes y 29 errores de compilación.

Aprendido: nada nuevo

## Commit

fix(llm): validar la longitud de los cargos antes de liquidar

Evita que una longitud inválida se trate como una lista vacía al confirmar una reserva. Cubre #0190 por ambas vías y con reintento en Postgres.
