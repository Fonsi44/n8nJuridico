# F4-RETIRADASE

integrar la rama: NO
verificado: SÍ (260 focales, 3730 generales y una omitida, 72/72 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

Cotejado el diff de retiradas.ts y su prueba. Repetición sin red en tmp_codex/salidas/mesa16/re17.check líneas 8 y 806. Informe de la fuente exacta con 52 errores de compilación y 72 muertos sin agotados. Son correctas la cota, la invalidación por repetición y las pruebas de privacidad.

P2 #0301. La copia superficial de rechazo comparte motivos. Reproduje en el principal y en E con retE17.cjs que tras tres aprobadas, rechazo(final), implicacion(1) y cierre de final, el recuento tiene 0 retiradas y 1 motivo. D32 identificó la misma infracción de la suma requerida. No se observa ese orden en run.ts. P3 de cobertura en tests/pipeline/retiradas.test.ts:263–271 y 441–449, falta el rechazo previo a una primera implicación válida. Pedida RETIRADASF con aislamiento de la instantánea y regresión.
