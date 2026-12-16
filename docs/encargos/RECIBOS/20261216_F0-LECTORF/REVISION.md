# F0-LECTORF · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas y mutación, aceptación incompleta)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 y lectura de coordinación coinciden. El cambio de producción solo documenta la copia. Las cuatro fábricas cubren 72 casos negativos con datos propios. No observé regresión de producto.

1. P2. El punto 3 exige comprobar cada retorno válido con hechos. En tests/eval/referencias.test.ts:404,421,427 se compara el valor completo, pero devolver el mismo mapa de la entrada para aclarar o rectificar superaría toEqual. La matriz nueva comprueba responder. Pedida G con comprobación de independencia y prototipo en los restantes positivos de ambas API.
2. P3. En las líneas 137–142 esperarErrorSeguro acepta Promise.resolve(new Error('referencia')) porque catch deja pasar el valor resuelto. Las pruebas nuevas dependen de este control previo. Se pide exigir rechazo efectivo.

## Evidencia

Salida 0. Dos rutas de código y pruebas, git diff HEAD coincide con el parche y los controles de espacios pasan. Los dos archivos de la base de código 5a4957fe coinciden con 9fbfed34. Instalación previa sin red con el almacén del principal. El autor declaró 3177 generales y 4 omitidas. Repetí oráculo, 118 focales y verificación completa con 3180 aprobadas y una omitida de 3181, rc 0 (tmp_codex/salidas/mesa16/repf.log). No identificadas las tres omisiones adicionales del autor.

Cotejé los seis informes por fuente exacta y multiconjunto de ubicación inicial y final, operador y reemplazo. Coinciden los 702 con el inventario completo. 220 CompileError excluidos, 450 eliminados y 32 vivos, sin descuentos por timeout. 450/482 netos (93,36 %). La cobertura insuficiente del oráculo de prueba no se mide mutando únicamente la fuente.

Aprendido: nada nuevo

## Commit

test(eval): devolver F0-LECTORF por comprobaciones incompletas de identidad y rechazo
