integrar la rama: NO
verificado: SÍ (META con resultado, dos archivos permitidos, 10/10 en dos pasadas, 76/76 relacionadas, 368/369 en herramientas, saber lint y verificar --sin-mutantes con 2170 pruebas y una omitida)

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P1. gancho.mjs 346–354 espera close tras solicitar SIGKILL. Si el evaluador tarda en terminar, el cliente agota los diez segundos antes de recibir el bloqueo.
- P2. Las importaciones estáticas del evaluador pueden fallar antes de activar la protección del supervisor.
- P2. Se marcan recordatorios como vistos antes del precheck. Un vencimiento puede descartar su salida o dejar un bloqueo huérfano.
- P3. La prueba con stdin abierto carece del PID del evaluador para limpiar una regresión.

La suite general falla en codex.test.mjs 821 por el entorno Git heredado, reproducido también en H13. El ejecutable y su prueba quedan fuera del patrón de mutación. Mantener #0153 abierto para GANCHOSE con pruebas de estos casos.

Aprendido: nada nuevo.

## Commit

docs(encargos): devolver H16-GANCHOSC por espera sin límite y pérdida de recordatorios
