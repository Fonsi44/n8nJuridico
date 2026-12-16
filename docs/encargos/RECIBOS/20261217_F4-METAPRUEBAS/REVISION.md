# F4-METAPRUEBAS

integrar la rama: SÍ
verificado: SÍ (157 focales, 3602 generales y una omitida, tres controles negativos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

Sin P1 ni P2. El parche coincide con el diff contra HEAD y afecta solo a tests/eval/run.test.ts. No hay fuente que mutar. Comprobé los tres fallos previos en rojo-terminal.txt del ejecutor. El clon pierde las dos parejas, la inversión falla por orden con totales iguales y el vaciado del pendiente da cero filas en vez de dos. Repetí focal y verificación sin mutantes con rc 0 (autor 3599 y cuatro omitidas, mismo total de 3603).

Cubre #0281–0283. Recorre el limitador y el proveedor real con cliente simulado, conserva la causa del rechazo y cambia el cargo tras comprobarlo. Compara ambos archivos con dos filas literales en orden, comprueba los contadores, las dos causas, los casos, réplica y lote, y descarta la marca privada. El doble de borrado delega y se restaura en finally. Sin medición real ni inferencia sobre #0009.

P3 de la revisión independiente. El cliente responde por posición. Si recibiera dos veces Pregunta 0 sin alterar la identidad de la observación, las filas podrían seguir siendo correctas. Añadir comprobación del contenido de ambas peticiones en la próxima intervención.

## Commit

test(eval): F4-METAPRUEBAS, comprobar la atribución en ambos informes de la réplica

Recorrer proveedor y limitador con dos fallos idénticos y pares distintos.
Exigir orden, liquidaciones y coincidencia en pendiente y definitivo.
Pasan 157 pruebas focales y la verificación general.
