# D1-PLANTILLASD

integrar la rama: NO
verificado: SÍ (META exit 143 con RESULTADO parcial, parche idéntico al índice de seis rutas. Repetí 19/19, 897/897, tipos, lint y build a cero. Mutación conjunta 124 con 272/348 probados, 30 expiraciones y 14 supervivientes hasta el corte)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. P2 de D32 confirmado por lectura en redactor-citas-incompletas.test.tsx, líneas 263–272 y 523–534. La prueba envía a la vez versión antigua y huella de ceros. En salidas/escrito.ts las dos causas producen el mismo 409. El filtro posterior de UPDATE también podría enmascarar una regresión del SELECT. E debe variar un único dato y observar cuándo se calcula la huella real.

P3 de D32 confirmado. El informe no documenta el final de la mutación ni la limpieza completa. El ejecutor informó de un intento de instalación fallido por DNS. Reforzar modo sin red desde la primera orden. No se acredita el mínimo por fuente ni el recorrido final. Mantener abierto #0171.

Aprendido: nada nuevo

## Commit

fix(web): D1-PLANTILLASD, recuperar borradores con citas ausentes

Por qué: el editor debe permitir retirar referencias ausentes sin exportar el escrito incompleto.
Qué: recuperar el contenido y bloquear la salida. Devuelto por cobertura insuficiente.
Prueba: 19 focales, 897 generales y mutación incompleta.
