# F0-CACHE · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales, inventario de mutación y sondas con dobles)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 NO, P3 confirmado en src/llm/anthropic.ts, líneas 218 a 224. Se comprueba que los campos son propios antes de leer el primero. Su getter elimina el contador propio de una hora de 1400 y deja un cero heredado. Con total cero, cachePropio.cjs consigue liquidar [15,15] y enviar de nuevo tanto en principal como en asesor. Solo se ha observado con un doble JavaScript. Solicitada B para fijar ambos campos propios antes de ejecutar accesores. Sigue abierto #0279.

## Verificación

META salida 0. Dos rutas permitidas sobre 258ec511. SHA-256 de git diff HEAD y codex.diff 2ca1fd517404659527aa7bec94678af98f161ab64e2679181440e21322c2ceb4. Sin cambios intermedios en src y tests. El ejecutor documenta 80 fallos del rojo ajustado y 1107 pruebas focales y 3390 generales verdes con cuatro omitidas.

Repetición local sin red en tmp_codex/salidas/mesa16/pruebascache.log. Oráculos I, sondaj, sondaCache y las dos sondas del redactor, 1107 focales y 3393 generales con una omitida, todo con salida 0. Los JSON contradictorios y una hora positiva retienen la reserva sin liquidación ni segundo envío. El control de creación de cinco minutos da 1430 microeuros. sonda204013.cjs confirma que un DatabaseError lanzado por el getter de uso se registra como Error. Ningún gasto real.

cache.py cotejó fuente e inventario de los cuatro tramos conservados en cache16.reportes. Coinciden 383 mutantes, 183 errores de compilación, 187 muertos, 12 vivos y un agotado. Descontados tres muertos solo por tiempo, 184/200 (92 %). Faltan pruebas focales de estados HTTP y temporizador (37, 38 y 196), diagnóstico (170), función con campos propios (218), longitud (269), modelo de tipo no textual (298) y cero tokens (354). En 114 se mantiene la espera de respaldo y en 162 el retorno implícito sigue siendo falsy. En 224 la resta equivale a la suma para hora cero y cualquier hora positiva se rechaza. En 292 se repite la comprobación al recorrer las filas sin acceso intermedio al proveedor.

Aprendido: D34

## Commit

fix(llm): F0-CACHE, devolver por lectura de un contador heredado

La validación de propiedad pierde efecto si el primer getter borra el campo de una hora. Fijar ambos campos antes de leerlos.
