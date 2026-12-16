# F0-CUERPOK · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (ambos contraejemplos reproducidos con un cliente inyectado, oráculos y pruebas locales)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

1. P2. En src/llm/anthropic.ts, chargesFor recorre iterations antes de capturar la longitud de content. El getter de la primera fila reduce a uno los dos éxitos y deja pasar la liquidación con un solo cargo de asesor. Dos llamadas producen dos envíos y dos liquidaciones de [15,15] µ€, sin bloqueo. Se esperaba retener la primera reserva y bloquear el segundo envío.
2. P2. Con cargo principal válido, si el getter de iterations lanza APIConnectionError en el primer envío, classifyError y retryRequest tratan el dato ilegible como un fallo del transporte. Dos llamadas provocan tres envíos y tres reservas y se pierde la excepción original. Se esperaban dos envíos y que el primer error llegara intacto al llamante.

Las dos sondas de coordinación en tmp_codex/salidas/mesa16/sondak.cjs y sondak.log confirman la única revisión D32 de F0-CUERPOK.d32.log. En el control sin fila se retiene la reserva y el segundo envío se bloquea. K sí corrige el ocultamiento y la duplicación por iteradores de J.

## Verificación

Solo src/llm/anthropic.ts y tests/llm/anthropic-cuerpo.test.ts. Diff acumulado cotejado con el recibo. El ejecutor terminó con 143 y dejó dos informes de mutación. Coordinación repitió en local sin red regla-estado, sonda-delegado, sondaj, 981 focales y pnpm verificar --sin-mutantes con 3237 aprobadas y una omitida. El autor informó 3234 y cuatro omitidas. Registro de coordinación en tmp_codex/salidas/mesa16/mutk.log.

Mutación. Los cuatro informes coinciden con la fuente y el inventario de 342 mutantes, sin omisiones ni extras. 177 errores de compilación, 155 muertos, nueve supervivientes y un agotado. Descontados cinco muertos por tiempo agotado, quedan 150 de 165 (90,91 %). Los tramos 218–297 y 298–354 de coordinación terminaron con rc 0. El umbral técnico no resuelve los dos P2.

La regla para L exige separar la respuesta ya recibida de los fallos de transporte y fijar las dos longitudes antes de recorrer los índices. Regla general remitida para L por garantía de gasto.

Aprendido: D34

## Commit

fix(llm): devolver F0-CUERPOK por liquidación incompleta y reenvío tras recepción
