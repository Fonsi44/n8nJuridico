# F0-LECTORD · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (111 focales, 2359 generales y una omitida, oráculo y contraejemplo sintético)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P2. En eval/referencias.ts, líneas 344–391, un WebAssembly.Module válido sin prototipo supera structuredClone y se acepta como hechos vacíos. Reproducido con cotejarMapas y el módulo mínimo de ocho bytes. La prueba esperaba un Error y obtuvo una referencia validada. El fallo afecta al contrato de hechos de #0239. Las guardas de Proxy de #0240 y el cambio de #0246 se mantienen.

Regla para E. Comprobar que el clon tenga el mismo prototipo que el clon de un registro ordinario del mismo entorno. Cotejar con los descriptores originales y mantener el rechazo previo de Proxy y accesorios. Cubrir también memoria compartida WebAssembly y clave sintética.

Índice idéntico al diff del recibo. Cotejé los seis informes del autor con la fuente y el inventario completo por posición, operador, reemplazo y multiplicidad. 699 mutantes, 210 errores de compilación, 461/489 eliminados (94,27 %), cero descuentos por tiempo. Los 28 supervivientes dejan sin acreditar condiciones de diagnóstico, encabezado, cronología y descriptores. El porcentaje no cubre el contraejemplo. La repetición de mutación de coordinación no se utiliza para aprobar la entrega.

Aprendido: nada nuevo

## Commit

F0-LECTORD: devolver el lector por aceptar un módulo como hechos vacíos

El clon conserva estado nativo. El contraejemplo falla después de pasar las pruebas focales y generales.
