# F0-LOCUCIONES · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (160 pruebas focales, 2213 de producto con una omitida, 291/303 mutantes muertos, 96,04 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 reproduce un P2 de fecha. Con propuesta 3000-01-01, «3000 %/mensual» acepta el año y «3000 % /mensual» acepta hoy. Ambas han de conservar la duda. Extender la regla a % sin reconocer períodos tarifarios para esta unidad.

Pasaron los 2408 controles. Cotejo independiente de 345 mutantes de seis tramos sin diferencias, con 42 errores de compilación, once supervivientes y un error de ejecución sin acreditar muerte.

Aprendido: nada nuevo

## Commit

fix(pipeline): conservar la duda ante porcentajes con barra

Devolver para cubrir la unidad porcentual en la regla de barras.
