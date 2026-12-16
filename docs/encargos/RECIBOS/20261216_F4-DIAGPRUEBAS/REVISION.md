# F4-DIAGPRUEBAS · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (prueba pública y cotejo de las mutaciones de proyección)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 SÍ. P3 menor en tests/eval/run.test.ts:1688. La expectativa del código usa fallo.code. Se evalúa al crear la aserción, antes de la proyección asíncrona, y el código de producción no lo modifica. Preferible un literal EIO independiente en la siguiente revisión de la prueba. No impide el contraste solicitado.

Se mantiene el caso permanente y se prueban los dos destinos del primer intento. Se comprueba el rechazo, la causa original, la ruta con UUID, la única clave observada, una llamada al doble de pregunta y el listado del directorio. Sin cambios en producción. La prueba cubre 215751-1. #0009 continúa abierto.

## Verificación

META salida 0. Solo tests/eval/run.test.ts. SHA-256 de git diff HEAD y codex.diff f2d3603092c804eb8b7cabf5e77982238259a5e1b52d26192fdee69e9bbbe2df. Ejecutor 3359 generales y cuatro omitidas. Repetición local sin red en tmp_codex/salidas/mesa16/dp.focal y dp.general con salida 0, 155 focales y 3362 generales más una omitida. Mismas guardas macOS que en la aclaración de DIAGNOSTICOD, sin desglose nominal del resumen.

Cotejé la fuente incrustada de los seis informes de dp16.reportes frente a eval/run.ts. El vaciado del catch en 695:21 vive en base y muere en despues por la prueba 119, que esperaba rechazo y recibió resolución. La 120 también lo cubre. Las repeticiones p675, p680 y p682 acreditan muertes por comparación estricta en la prueba 64, sin contar tiempos agotados. Sigue vivo el vaciado de 686, donde omitir una propiedad indefinida al serializar produce el mismo JSON. Los tramos se solapan y no se suman. No procede un porcentaje por fuente modificada.

Aprendido: D34

## Commit

test(eval): F4-DIAGPRUEBAS, detectar un segundo intento tras fallar la proyección

Exigir una sola lectura y ningún informe ante el primer error. Pasan 155 pruebas focales y la verificación general.
