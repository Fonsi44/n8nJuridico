# F4-RETIRADASD

integrar la rama: SÍ
verificado: SÍ (237 focales, 3702 generales y una omitida, 254/270 y 64/64 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

Sin P1 ni P2. El canal vincula una sola toma al emisor y la entrega al objeto final. La toma del canal real queda privada. Las lecturas que pueden revocar la captura se comprueban antes de seguir y la longitud se valida sin coerción. La repetición de las sondas B y C no produjo accesos posteriores, conversiones ni retención del objeto. La conexión al informe queda en UNION.

Dos P3 registrados. En la factoría aislada reproduje con retD17.cjs que dos llamadas a implicacion(1) arrojan total 2 y motivo 1 (#0295). La ruta real llama una sola vez en run.ts:324. La sonda tampoco lee texto ni referencias de la frase aprobada. Conviene fijarlo mediante getters en la prueba (#0296).

Diff cotejado con HEAD y repetición sin red en tmp_codex/salidas/mesa16/retd17.check, líneas 8 y 806, rc 0. Según el inventario del autor en RESULTADO, run.ts deja 254 muertes sobre 270 computables incluidos dos agotamientos, 94,07 %. retiradas.ts deja 64 de 64, 100 %.

## Commit

feat(pipeline): F4-RETIRADASD, contar retiradas por intento de auditoría

Vincular el diagnóstico a la respuesta final sin exponer texto ni citas.
Cerrar la captura ante datos inválidos. Pasan 237 pruebas focales y la
suite general. Mutación neta del 94,07 % y del 100 %.
