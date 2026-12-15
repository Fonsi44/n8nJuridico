# F0-CUERPOD · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (512 pruebas focales, 2513 de producto con una omitida, 126/142 mutantes muertos, 88,73 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 reproduce tres P2 en normal y beta. Al ocultar un setter heredado de json, una lectura que memoriza su método pasa a fallo de conexión con reintentos. Un getter status que lanza tras fallar el cuerpo sustituye el diagnóstico y libera la reserva. Una lectura adicional de ok hace fallar una respuesta válida. Reducir la observación, respetar las escrituras y aislar el estado auxiliar.

Pasaron los 96 casos anteriores y la guarda aislada. Cotejados los 256 mutantes de cinco tramos sin diferencias. Se cuentan como pendientes los 14 supervivientes, un tiempo agotado y uno sin cobertura. Añadidos 12 controles del SDK en regla-frontera.cjs para la siguiente entrega.

Aprendido: nada nuevo

## Commit

fix(llm): limitar la observación de respuestas del SDK

Devolver para preservar la semántica del transporte y el saldo.
