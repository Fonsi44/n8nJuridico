# F0-CONEXION · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (169 pruebas focalizadas, 2168 superadas y una omitida en la general, 84 de 93 mutantes puntuables muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

Sin hallazgos de coordinación ni de la revisión independiente. Las desconexiones y los tiempos de espera del SDK mantienen el máximo por intento hasta confirmación. HTTP 500 ejercita la liberación y la concurrencia. El saldo deniega otro intento si no cabe. Comprobados los dos escenarios de conciliación, la identidad exacta y el rechazo del duplicado. Sin marca de verificación la prueba de Postgres se omite. La repetición de mutación coincide con los 179 mutantes de la fuente, 86 errores de compilación, 84 muertos, 6 supervivientes, uno sin cobertura y dos tiempos agotados. Resultado conservador del 90,32 %.

Aprendido: nada nuevo

## Commit

fix(llm): F0-CONEXION, retener la reserva de cada intento al perder la conexión

Evita liberar presupuesto sin confirmación del proveedor. Conserva los reintentos con reservas distintas y la liberación ante rechazos HTTP explícitos. Cubre #0187.
