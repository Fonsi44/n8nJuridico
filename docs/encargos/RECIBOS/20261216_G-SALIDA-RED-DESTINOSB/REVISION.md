# G-SALIDA-RED-DESTINOSB

integrar la rama: SÍ
verificado: SÍ (typecheck, 135/135 en salida, verificar con 2905 aprobadas y una omitida, mutación en dos tandas. Fuentes cotejadas contra los JSON)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1, P2 ni P3. La selección se captura por operación, se comprueba antes de consumir el permiso en memoria y se vacía al terminar. El mapa se restringe a los destinos seleccionados. Se conservan las firmas históricas sin selección. Pruebas sintéticas sin salida real.

Eliminados sobre puntuables, sin tiempos agotados. registro.ts 22/22, puerta.ts 42/42, proxy.ts 78/82, autorizaciones.ts 25/25 y conciliacion.ts 59/59. En proxy sobreviven dos mensajes que acaban en el mismo error y dos capturas vacías cuyo resultado tampoco permite confirmar vigencia o transporte.

Aprendido: nada nuevo

## Commit

fix(salida): G-SALIDA-RED-DESTINOSB, comprobar la selección antes de consumir permisos

Por qué: un rechazo podía gastar un permiso de otra familia de destinos.
Qué: acota el consumo a la selección de la operación y conserva las firmas históricas.
Prueba: tipos, salida, verificación general y mutación de las cinco fuentes.
