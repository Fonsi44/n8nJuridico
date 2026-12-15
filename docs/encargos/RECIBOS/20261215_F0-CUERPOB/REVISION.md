# F0-CUERPOB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (196 pruebas focales, 2197 de producto con una omitida, 27 omitidas sin guarda y 100/109 mutantes muertos, 91,74 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

El SDK transforma un SyntaxError con ECONNRESET en APIConnectionError. Al sustituirlo dentro de json se pierden los reintentos. Definir json en una respuesta nativa no extensible también impide cobrar un éxito válido. Se exige preservar el resultado final del SDK y retener cargos inciertos. Regla general previa a la siguiente entrega en mesa/coordinador/regla-cuerpo.md con oráculo ejecutado en 48 combinaciones. Catálogo completo cotejado, 207 mutantes.

Aprendido: nada nuevo

## Commit

fix(llm): preservar la clasificación de conexiones al leer JSON

Segunda devolución por interferencia con el SDK.
