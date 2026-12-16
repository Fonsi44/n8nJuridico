# F0-CUERPOH · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (resultado técnico con salvedad de procedencia en #0061, 716 focales, 2717 generales con una omitida, regla de estado, sonda del delegado y cotejo de los cuatro informes)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Verificación posterior a la integración

El 16/12, por la condición 4 de la auditoría de bloque 144636, repetí la verificación en una copia de git archive f568c14, sin red, con pnpm install --offline --frozen-lockfile y Postgres temporal. La focal de anthropic-cuerpo, provider y reserva pasó 762/762. pnpm verificar --sin-mutantes pasó 2885 con una omitida en 91 archivos. Ambas órdenes salieron con código 0. La integración original registró 106 Killed, 2 Survived y 4 Timeout, un 96,43 % bruto sobre 112 puntuables y un 94,64 % si solo se cuentan los muertos.

Los resultados previos corresponden al árbol del encargo basado en 825a3b3. El ejecutor contó 2714 pasadas y cuatro omitidas. Coordinación contó 2717 y una omitida. No se identificó qué cambió en las tres omisiones entre ejecuciones. Ambos sumaban 2718. Entre esa base y el padre del commit integrado se incorporaron otras pruebas, incluidas 121 líneas nuevas en tests/llm/reserva.test.ts. La repetición sobre f568c14 es la referencia para el código integrado.

## Hallazgos

**Rectificación de coordinación por auditoría 160125.** La repetición de 144636-4 usó la caché de CUERPOI, copiada de LECTORE, cuyo ejecutor declaró descargas automáticas. Repetí desde cero en git archive f568c14 con 762 focales y 2885 generales superadas, una omitida. En la nueva copia comprobé la igualdad del lockfile y del storeDir con los del repositorio principal y usé pnpm install --offline --frozen-lockfile. Tanto la focal como pnpm verificar --sin-mutantes dieron rc 0. Esta repetición no acredita la procedencia de las instalaciones anteriores. Sigue abierta #0061.

El índice coincide con el diff, incluidos los dos ajustes heredados de G. Sin errores en git diff --check ni en el índice. La promesa simple resuelta conserva la reserva ante un fallo posterior. Los rechazos comparten una lectura validada de status. La conexión conserva su política y su nombre personalizado queda fuera del diagnóstico. Cubiertos #0193, #0241 y #0242.

P3 de D32. Falta distinguir en una prueba el getter que devuelve undefined del que lanza. En la línea 107, si headers lanza tras un 429, se pierde el diagnóstico fijo tras liberar. Este último caso queda fuera del contrato de H.

Cotejo por fuente, ubicación completa, operador, reemplazo y multiplicidad de 239 mutantes, incluidos 48 multilínea. Sin huecos ni duplicados añadidos. Excluidos 128 CompileError. De 104 eliminados descuento tres por tiempo de Vitest. Mantengo en el denominador los dos Timeout de Stryker y los cinco vivos. Resultado por archivo de 101/111 (90,99 %). Faltan pruebas que discriminen la lista vacía al instrumentar el primer tramo (36), el cálculo del límite y la igualdad en el temporizador (37 y 162), el valor alternativo de cabeceras (107) y el cero de max_tokens (232).

Repetición de coordinación por tramos. El primero eliminó 8 de 10 y devolvió 1 por el umbral aislado. Los tres restantes agotaron 280 segundos por orden. La cifra global procede de los informes originales cotejados, sin sumar copias de las repeticiones incompletas. La integración debe superar su propia verificación.

Auditoría local en tmp_codex/mesa/respuestas/20261216-160125-bloque-lector-palancas-proveedor.md. Repetición con el almacén del principal en tmp_codex/salidas/mesa16/limpioH.log. El cierre de la rectificación consta en tmp_codex/mesa/respuestas/20261216-172341-bloque-huella.md. Sigue pendiente el control general de #0061.

Aprendido: nada nuevo

## Commit

fix(llm): F0-CUERPOH, conservar la reserva al recibir el cuerpo y validar una vez el estado

Un fallo posterior a la recepción podía devolver saldo y un estado cambiante podía
alterar el reintento. Separa la recepción del rechazo y comparte el estado validado
entre el saldo, la política de reintentos y el diagnóstico.

Pruebas del proveedor, cuerpo y reserva, verificación general, oráculos y mutación.
