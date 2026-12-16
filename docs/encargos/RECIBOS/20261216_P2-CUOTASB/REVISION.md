# P2-CUOTASB

integrar la rama: NO
verificado: SÍ (META, diff, D32, focal 19/19, tipos, lint y build a cero. General 901/902 en ambas pasadas. Mutación repetida con 20 s, concurrencia 3, bytes cotejados y cero tiempos agotados)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P2 de aceptación. app/api/chat/route.ts elimina 47/57 (82,46 %). Sobreviven mutantes en 9, 10, 20, 25, 27, 29, 30 y 47. lib/chat/historial.ts elimina 64/75 (85,33 %). Los 20 tiempos agotados iniciales no cuentan como eliminados.
- P3 de D32. cuota-devolucion.test.ts consulta el día de Madrid en transacciones distintas, con posible cambio de día durante el caso.
- La suite falla en cuenta-sso.test.ts, primero línea 440 y después 349. Seguimiento independiente G-SSO. #0157 sigue abierto.

Aprendido: nada nuevo

## Commit

test(web): P2-CUOTASB, devolver por cobertura insuficiente en la ruta de chat

Por qué: la ruta no alcanza el umbral por fuente.
Qué: pedir pruebas de los supervivientes sin debilitar el contrato de cuota.
Prueba: 19 focales verdes y 47 de 57 mutantes eliminados en la ruta.
