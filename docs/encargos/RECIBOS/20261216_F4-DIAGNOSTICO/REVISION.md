# F4-DIAGNOSTICO · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales, inspección de la entrega parcial, cotejo de mutantes y reproducción con una respuesta sintética)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

1. P2. eval/run.ts 450, 656-658 y 484. La proyección publicada conserva la referencia a causaTecnica. Un getter enumerable de clase puede devolver salida_invalida en el recuento y otra al serializar. Con el sitio verificador_invalido y sin observación del modelo, el archivo registra indeterminado 1 y contiene cero causas coincidentes. Reproducido con un doble que registra dos lecturas. Una segunda lectura que lance también puede impedir publicar. B debe contar exactamente sobre la proyección publicada sin volver a observar el original.
2. P3. tests/eval/run.test.ts 1423-1430. La comparación entre tres salidas nuevas no detecta una pérdida compartida de campos históricos. Se necesita una expectativa independiente.

## Verificación

D32 NO confirmado. El ejecutor agotó 1800 segundos, salida 143 y resultado_md false. No entregó RESULTADO.md. No se suple ese documento. Los cuatro archivos coinciden con los permitidos. SHA-256 del diff contra 2d068d44 y del parche entregado aca10fe305690ac20bd444dfc40db6f85b433e9a4f53bf490542c7097290780a.

En tmp_codex/salidas/mesa16 del principal constan F4-DIAGNOSTICO.d32.md, sondaDiag.cjs y su registro, diag.focal y diag.general. El ejecutor dejó catorce pruebas rojas y luego 283 verdes. Repetición sin red de coordinación con 283 focales y 3215 generales, una omitida, ambas órdenes con salida 0.

diag.py cotejó el inventario con la fuente y los informes guardados en diag16.reportes. En eval/run.ts coinciden 1136 mutantes en cuatro tramos. 414 errores de compilación, 643 muertos, 44 vivos, 31 agotados y 4 sin cubrir. Se descuentan además cinco muertes solo por tiempo. Neto 638/722 (88,37 %). Faltan pruebas focales de límites y mensajes del proveedor (67, 125-154), sello y controles de batería (243-288, 352-430), publicación y estimación (473, 516), proyección de causa y veredicto (551, 559) y condiciones de lote, búsqueda y réplicas (700-723, 771, 816). En verificador.ts el tercer informe coincide en los 72, 40 errores de compilación y 31/32 netos. El vivo de línea 28 mantiene el mismo esquema generado sin las opciones explícitas.

Aprendido: D34

## Commit

fix(eval): F4-DIAGNOSTICO, devolver por discrepancia entre contador y archivo

La causa se lee dos veces. Una respuesta sintética cambia la clase publicada después del recuento. Exigir una proyección estable y una referencia histórica independiente.
