# F0-VIGILANCIAD · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (115 focales, 2188 generales y una omitida, 639/732 mutantes muertos, 87,30 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

Corrige la mezcla de consultas entre ejecuciones de la misma vigilancia y el corte heredado. D32 encuentra dos P3 al comprobar la regla completa. El intento ligado al contexto asíncrono puede transmitir a otra vigilancia el identificador de caso o aceptar un fallo transitorio ajeno (#0224). La validación también entra ahora en ese contexto. En un corte propio la excepción envuelta puede publicar contenido privado del conector (#0225). Aplicar la regla ampliada de identidad y motivo antes de integrar.

El inventario independiente coincide en los 1168 mutantes, con 436 errores de compilación. De los 644 Killed se descuentan cinco por tiempo agotado de Vitest. También se penalizan los cuatro Timeout, 78 supervivientes y seis sin cobertura. Pasan 27 ventanas y 280 intercalados sintéticos.

Aprendido: nada nuevo

## Commit

fix(eval): aislar los intentos del BOE y publicar el motivo HTTP de corte

Pendiente de vincular el intento a su vigilancia y cerrar el diagnóstico de los bloqueos.
