# F0-VIGILANCIAC · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (110 pruebas focales, 2183 de producto con una omitida, 637/722 mutantes muertos, 88,23 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

P3 de medición confirmado en D32. La ventana temporal del informe incluye llamadas de terceros al compartir la vigilancia. En la prueba del 403 externo, los dos casos en vuelo no consultan el BOE. El corte debe persistir y consultasBoe debe quedar vacío. Separar mediante contexto propio la validación y las réplicas y mantener el historial global. Se amplió la regla con 280 intercalados.

Pasaron las 27 ventanas secuenciales. Cotejo de 1124 mutantes en cinco informes sin diferencias, 402 errores de compilación. De 641 clasificados como muertos se descuentan cuatro por agotar el tiempo de Vitest. Cuatro Timeout adicionales permanecen en el denominador.

Aprendido: nada nuevo

## Commit

fix(eval): atribuir a cada ejecución sus consultas BOE

Devolver para separar consultas externas durante una réplica.
