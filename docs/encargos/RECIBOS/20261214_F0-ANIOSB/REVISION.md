# F0-ANIOSB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (99 focales, 2059 pasan y una omitida, 247/258 mutantes muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto. Las dos órdenes de prueba y verificación terminaron en cero. El control local de número de órdenes devolvió 9 al no haber mutación completa en una sola orden. Cotejé los seis tramos sin ausencias ni duplicados, 95,74 % incluyendo un error de ejecución en el denominador.
- D32 P2 confirmado. La longitud del segundo importe altera la interpretación del primero. El sufijo de también oculta marcadores temporales compuestos. SMI 2018 o 900 euros admite 2018 y SMI del ejercicio de 2018 o 2019 euros devuelve hoy.
- Segunda devolución. Regla por grupo y precedencia en tmp_codex/mesa/coordinador/regla-anios.md. Fallan 736 de 2016 comprobaciones de regla-anios.cjs.

Aprendido: nada nuevo

## Commit

fix(pipeline): F0-ANIOSB, distinguir tarifas y alternativas de fechas

Pendiente de aplicar la regla de grupos con cantidades de longitud variable.
