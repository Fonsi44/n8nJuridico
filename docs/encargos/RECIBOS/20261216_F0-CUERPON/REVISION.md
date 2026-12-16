# F0-CUERPON · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (pruebas locales, verificación general, inventario de mutación y sondas con dobles)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1, P2 ni P3 reproducibles en el alcance. D32 estático favorable. El cambio acumulado cubre #0271. La cantidad de éxitos visibles exige filas suficientes. Cada fila adicional válida se cobra una vez. Un fallo del desglose bloquea el libro sin liberar la reserva ni invocar settle. La lectura de iterations que lanza tras validar la base conserva su frontera anterior. No se garantiza detectar sustituciones de datos de igual estructura ni cambios anteriores a la primera observación.

## Verificación

META da salida 0. Solo proveedor y prueba permitidos. El diff del árbol respecto a da02c3d6 tiene SHA-256 71659270203f03f52f16273819ca35cfa15be03b2bee5231943cf75f5f76c3b9, igual al recibo. Sin cambios intermedios en src y tests. El ejecutor documenta siete fallos en M y catorce aciertos en N.

En tmp_codex/salidas/mesa16 del principal, pruebasn.sh y pruebasn.log recogen la repetición sin red de los oráculos, sondaj, 1015 pruebas focales y 3301 generales con una omitida, todo con salida 0. El ejecutor obtuvo 3298 y cuatro omitidas. sondak, sondaL2 y sondaM2 reproducen los controles y confirman que no hay reenvío tras recepción, duplicación de la resolución ni liquidación al acortarse las filas o falsificarse la longitud. El control de una fila liquida 15 y 15 microeuros. Sin gasto real.

n.py cotejó fuente e inventario de los tres tramos conservados en n16.reportes. Coinciden los 357 mutantes. 175 errores de compilación, 171 muertos, diez vivos y un agotado. Descontados tres muertos solo por tiempo, 168/182 netos (92,31 %). Descontando además los tres sin motivo explícito, 165/182 (90,66 %).

Supervivientes de anthropic.ts, por línea del informe. Faltan pruebas focales para estados HTTP reintentables (37), límites del temporizador (38 y 196), mensaje de diagnóstico (170), cambio de longitud manteniendo los índices originales (255), modelo de tipo distinto de cadena que se evalúa como verdadero (284, mutante que sustituye la comprobación de tipo por false) y cero tokens (340). En 114 tanto la cadena vacía como el reemplazo sin fecha utilizable conducen a espera de respaldo. En 162 el retorno implícito sigue siendo falsy en los consumidores. En 278 la comprobación de filas se repite al iniciar su recorrido, sin lectura intermedia del proveedor. Los tres últimos son equivalentes en estos caminos.

### Seguimiento del bloque 204013 sobre 738a4dc4

La auditoría posterior señaló #0279 (P2 preexistente). N comprueba que haya filas suficientes, pero no concilia el desglose de creación de caché de cada uso con su total. F0-CACHE aborda esa incoherencia. La sonda local mesa16/sonda204013.cjs reproduce otro límite (P3). Si el getter de usage lanza pg.DatabaseError, se registra gasto/DatabaseError en la base y gasto/Error ante el mismo fallo al leer el tipo de la fila. En ambos casos hubo un envío, ninguna liquidación ni liberación y bloqueo del siguiente intento.

En 278 el mutante elimina la llamada completa a rows(). Entre ella y el recorrido de 280 solo se crea un array local. No hay un segundo acceso del proveedor que pueda reponer una fila en ese intervalo en el entorno ordinario del SDK. Quedan pendientes las pruebas de 255 y 284 y la trampa de prototipo al recibir el cuerpo. La huella anterior se puede reproducir con git diff da02c3d6 738a4dc4 -- src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts | shasum -a 256.

Aprendido: D34

## Commit

fix(llm): F0-CUERPON, bloquear el gasto si falta el desglose del asesor

Un éxito del asesor podía quedar sin cobrar. Validar filas y bloques por posición antes de liquidar y distinguir fallos del desglose de fallos del almacén. Cubrir controles de gasto, errores y reenvíos con dobles. Pasan 1015 pruebas focales y la verificación general.
