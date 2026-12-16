# F0-CACHEB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales y contraste del diagnóstico con main)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 NO. P3 reproducido en src/llm/anthropic.ts:329-331. La captura del consumo principal descarta también las excepciones de los campos preexistentes y contradice ENCARGO.md:21. El cambio procede del acumulado de A. La lectura de input_tokens que lanza pg.DatabaseError pasa de gasto/DatabaseError en main a gasto/Error en B. Mismo efecto en el getter de usage. En ambos casos se retiene la reserva y se impide el segundo envío. Sin indicios de gasto adicional.

El nuevo desglose sí debe aislar sus fallos como gasto/Error. Se pide conservar la clasificación anterior fuera de ese desglose. Regla y contraejemplos antes de C en tmp_codex/mesa/coordinador/cache-regla.sh y cache-regla.cjs. El primer caso exige DatabaseError y el segundo Error para la misma excepción en el contador de cinco minutos. #0279 queda abierto.

## Verificación

META salida 0. Solo proveedor y prueba de cuerpo. SHA-256 de git diff HEAD y codex.diff cb181721c5694117d208f28aab08e58bcac1a424bca6ba30f6c528ccdd621f31. El ejecutor observó 12 rojos de 39 en A y 3429 pruebas generales verdes con cuatro omitidas en B.

Repetición local sin red en tmp_codex/salidas/mesa16/pruebascb.log. Siete sondas con salida 0, 1146 focales y 3432 generales con una omitida. Se bloquean los totales contradictorios y una hora positiva. El asesor válido liquida 15 y 1415 microeuros y el saldo impide el segundo envío. cacheB.regla documenta el rojo de compatibilidad. Sin tráfico ni gasto real.

cb.py cotejó fuente e inventario de los seis tramos en cb16.reportes. Coinciden los 399 mutantes, 197 errores de compilación, 190 muertos, 11 vivos y uno agotado. Descontado un muerto solo por tiempo, 189/202 (93,56 %). Persisten huecos en condiciones HTTP y tiempos (37, 38, 114, 116, 196), diagnóstico (162, 170), invocación del getter (217), suma con hora cero (232), comprobación de filas (300) y cero tokens (362).

Aprendido: D34

## Commit

docs(encargos): devolver F0-CACHEB por cambiar el diagnóstico del consumo principal
