# P2-CUOTASC

integrar la rama: SÍ
verificado: SÍ (repetí 25/25 y 908/908, sin fallo de SSO, tipos lint build y mutación. Fuentes iguales en los dos informes. Segunda pasada 53/57 en route.ts y 64/75 en historial.ts sin expiraciones)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. D32 devolvió por P2 de medición ausente y P3 de informe desactualizado. El ejecutor venció con exit 143 tras dejar el parche completo. Resolví ambas carencias sobre esos mismos bytes y dejé adenda identificada en RESULTADO. La primera pasada tuvo 27 expiraciones. Con dos procesos y 20 s la ruta deja cuatro supervivientes y el historial diez y uno sin cobertura. Superan 85 % sin contar expiraciones. No se toca SSO ni H06.

La restitución usa la fecha de la reserva y bloqueo de la fila. El test usa el turno y fecha reales incluso en concurrencia. No cierra el conjunto de #0157.

Aprendido: nada nuevo

## Commit

fix(web): P2-CUOTASC, restituir la cuota ante un 502 previo al flujo

Por qué: un fallo previo a la transmisión consumía una consulta.
Qué: devolver un uso de la cuenta en el día reservado y conservar el cobro del flujo iniciado.
Prueba: 25 focales y 908 generales, tipos, lint, build y mutación por fuente.
