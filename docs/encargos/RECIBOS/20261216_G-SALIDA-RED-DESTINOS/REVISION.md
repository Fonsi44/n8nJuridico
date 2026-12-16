# G-SALIDA-RED-DESTINOS

integrar la rama: NO
verificado: SÍ (124 de salida, verificar sin mutantes con 2347 aprobadas y una omitida, dos tandas de mutación verdes)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. P2. El proxy consume por ID antes de cotejar el destino. Una petición contador-ue con el mismo identificador y cuerpo que una autorización openai agota la marca legítima aunque la petición cruzada se rechace. Hay que limitar el ámbito del consumo sin perder el uso único.
P3. La ampliación de Destino exige aceptar valores nuevos a callbacks históricos incluso al crear la puerta sin selección explícita.

Mutación real de proxy 78/82, puerta 42/42, registro 22/22, autorizaciones 20/20 y conciliación 59/59. Los dos mensajes vacíos de proxy.ts líneas 37 y 41 son equivalentes porque el catch exterior sustituye el error. En las líneas 56 y 66 devolver undefined en vez de false también es equivalente para los consumidores internos, que comparan con true o evalúan la condición booleana.

Se pidió G-SALIDA-RED-DESTINOSB.

Aprendido: nada nuevo

## Commit

fix(salida): G-SALIDA-RED-DESTINOS, distinguir familias de destinos

Propuesta devuelta por consumo cruzado de autorizaciones.
