# F0-CUERPOH · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (716 focales, 2717 generales con una omitida, regla de estado, sonda del delegado y cotejo de los cuatro informes)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

El índice coincide con el diff, incluidos los dos ajustes heredados de G. Sin errores en git diff --check ni en el índice. La promesa simple resuelta conserva la reserva ante un fallo posterior. Los rechazos comparten una lectura validada de status. La conexión conserva su política y su nombre personalizado queda fuera del diagnóstico. Cubiertos #0193, #0241 y #0242.

P3 de D32. Falta distinguir en una prueba el getter que devuelve undefined del que lanza. En la línea 107, si headers lanza tras un 429, se pierde el diagnóstico fijo tras liberar. Este último caso queda fuera del contrato de H.

Cotejo por fuente, ubicación completa, operador, reemplazo y multiplicidad de 239 mutantes, incluidos 48 multilínea. Sin huecos ni duplicados añadidos. Excluidos 128 CompileError. De 104 eliminados descuento tres por tiempo de Vitest. Mantengo en el denominador los dos Timeout de Stryker y los cinco vivos. Resultado por archivo de 101/111 (90,99 %). Faltan pruebas que discriminen la lista vacía al instrumentar el primer tramo (36), el cálculo del límite y la igualdad en el temporizador (37 y 162), el valor alternativo de cabeceras (107) y el cero de max_tokens (232).

Repetición de coordinación por tramos. El primero eliminó 8 de 10 y devolvió 1 por el umbral aislado. Los tres restantes agotaron 280 segundos por orden. La cifra global procede de los informes originales cotejados, sin sumar copias de las repeticiones incompletas. La integración debe superar su propia verificación.

Aprendido: nada nuevo

## Commit

fix(llm): F0-CUERPOH, conservar la reserva al recibir el cuerpo y validar una vez el estado

Un fallo posterior a la recepción podía devolver saldo y un estado cambiante podía
alterar el reintento. Separa la recepción del rechazo y comparte el estado validado
entre el saldo, la política de reintentos y el diagnóstico.

Pruebas del proveedor, cuerpo y reserva, verificación general, oráculos y mutación.
