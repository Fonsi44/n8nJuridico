# F0-CACHEC · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales, inventario completo y reproducción del cortocircuito)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 NO. P3 en src/llm/anthropic.ts:233-249. El cálculo histórico del cargo puede fallar después de haber observado el desglose nuevo. Con input_tokens igual a Number.MAX_SAFE_INTEGER y un token más de lectura o creación, se ejecuta el getter de cache_creation antes de detectar la suma insegura. En ambos caminos se bloquea el gasto sin liquidación ni liberación. La diferencia es la lectura observable, prohibida por la regla del encargo.

En tmp_codex/mesa/coordinador/cache-calculo.cjs reproduje seis fallos y tres controles, consumo normal, beta y asesor. Un envío y una reserva por caso en dos intentos. Regla ampliada antes de D. Validar el desglose solo tras completar el cálculo anterior de cada cargo y siempre antes de devolverlo. #0279 abierto.

## Verificación

META salida 0. Solo proveedor y prueba de cuerpo sobre 1b5836f8. SHA-256 de git diff HEAD y codex.diff 1f7fbea2a6303391bb9054595340afb425a6bfd3fa196b2d06af41c4943c0ed2. Ejecutor con diez rojos en B de 59 pruebas nuevas. En C pasaron 3547 generales con cuatro omitidas.

Repetición local sin red en tmp_codex/salidas/mesa16/pruebascc.log. 1205 focales y 3550 generales más una omitida. Mismas guardas de entorno macOS que en la aclaración de DIAGNOSTICOD, sin detalle nominal de omisiones del ejecutor. cache-regla vuelve a distinguir DatabaseError en input_tokens de Error en el desglose. Los saldos contradictorios y una hora positiva quedan bloqueados. El asesor válido liquida 15 y 1415 microeuros. Sin gasto real.

cc.py cotejó fuente e inventario de los seis tramos de cc16.reportes. Coinciden los 404 mutantes, 197 errores de compilación, 196 muertos, diez vivos y un agotado. Descontados tres muertos solo por tiempo, 193/207 (93,24 %). Quedan vivos en estados HTTP y tiempos (37, 38, 114, 196), diagnóstico (162, 170), invocación del getter (217), suma con hora cero (230), lista de cargos (308) y cero tokens (369).

Aprendido: D34

## Commit

docs(encargos): devolver F0-CACHEC por anticipar la lectura del desglose
