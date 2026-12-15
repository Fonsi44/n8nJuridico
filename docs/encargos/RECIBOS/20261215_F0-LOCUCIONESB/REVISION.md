# F0-LOCUCIONESB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (167 focales, 2220 generales y una omitida, 2408 controles, 292/302 mutantes muertos, 96,69 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

El tratamiento de las locuciones reconocidas mantiene la ambigüedad con de y del. El período tras la barra solo desambigua una tarifa en euros si es completo, con o sin espacios. Se mantiene la duda para los porcentajes con barra. #0186 y #0206 quedan cubiertos.

D32 sin hallazgos de producto. Por el P3 de cola local del implementador, coordinación repitió las suites y los seis tramos con el gestor compartido. En los seis arranques se ejecutaron 167 pruebas. El cotejo independiente cubre exactamente los 344 mutantes del archivo. Se incluye el tramo 1-50 con salida 1, se excluyen 42 errores de compilación y se cuentan en contra nueve supervivientes y un error de ejecución. La incidencia operativa se comunicó a Claude.

Aprendido: nada nuevo

## Commit

fix(chat): preservar la ambigüedad de locuciones y tarifas incompletas

Tratar de y del de forma uniforme y distinguir los períodos completos en euros de los porcentajes y fragmentos con barra.
