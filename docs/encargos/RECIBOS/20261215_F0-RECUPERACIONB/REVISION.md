# F0-RECUPERACIONB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (22 focales, 2317 generales y una omitida, 203/221 mutantes muertos, 91,86 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 identifica #0226. La primera fila que encuentra el cálculo para la misma identidad determina el resultado. Con dos particiones contradictorias puede pasar de uno a no observado al invertirlas. Aplicar regla-particiones.md y comprobar permutaciones con el cálculo real. Los dos P2 de A con identidad única están corregidos. Revisada también la prueba de #0218 con una única referencia validada e inmutable, en la que solo cambia la primera visita.

Coordinación resolvió el bloqueo EPERM del implementador ejecutando las tres órdenes con el gestor normal. El inventario del instrumentador coincide con los 357 mutantes del informe íntegro. 136 errores de compilación, 15 supervivientes, dos sin cobertura y un tiempo agotado. Ninguna muerte por agotamiento de Vitest.

Aprendido: nada nuevo

## Commit

fix(eval): exigir una partición por redacción observada

Pendiente de eliminar la dependencia del orden de las particiones en la métrica de trozos.
