# F0-REFERENCIASB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (41 pruebas focales, 2211 de producto y una omitida, 392/413 mutantes muertos, 94,92 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

Coordinación repitió las pruebas y cotejó los dos tramos completos con el catálogo de 590 mutantes. Los 177 errores de compilación quedan fuera del denominador. Ninguna ausencia o repetición.
Se corrigieron la atestación, los soportes y la sangría de A. D32 reprodujo dos fallos con datos sintéticos.
P2 en eval/referencias.ts 238–243 y 275–280. Para el mismo dato y multiconjunto de identidades de soporte se admiten conclusiones opuestas permutando las posiciones. Dos fechas sucesivas del mismo tramo eligen respuestas diferentes.
P3 en línea 159. La segunda etiqueta de cabecera casa con el prefijo de valorada en «  Fecha valorada por el tribunal.».
Segunda devolución. Antes de pedir C se escribió la regla general de función por dato y multiconjunto y de etiquetas completas con oráculo de 516 combinaciones. Mantener el cotejo ordenado posterior y la semántica decimal de las conclusiones.

Aprendido: nada nuevo

## Commit

fix(eval): revisar la unicidad de la conclusión por soportes

Entrega devuelta sin integración.
