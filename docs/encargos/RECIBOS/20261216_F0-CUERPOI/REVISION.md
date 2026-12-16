# F0-CUERPOI · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (resultado técnico con salvedad de procedencia en #0061, dos oráculos, 920 focales, 3043 generales más una omitida, mutación por archivo 107/120)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

**Rectificación de coordinación por auditoría 160125.** El ejecutor instaló offline con una copia del almacén de LECTORE. Ese almacén pudo contener descargas automáticas declaradas en E. No se conoce qué paquetes se descargaron. Repetí la verificación conjunta de E, GB e I en git archive ccac2620. Pasaron 1139 focales y 3176 generales, con una omitida. En la nueva copia comprobé la igualdad del lockfile y del storeDir con los del repositorio principal y usé pnpm install --offline --frozen-lockfile. Tanto la focal como pnpm verificar --sin-mutantes dieron rc 0. Esta repetición no acredita la procedencia de las instalaciones anteriores. Sigue abierta #0061.

El ejecutor terminó con 143 y dejó RESULTADO parcial. Índice idéntico al parche, espacios limpios y SHA-256 de fuente y prueba coincidentes con el recibo. La repetición de coordinación sin red en cola común pasó ambos oráculos, las focales y, al repetir tras agotar el tiempo, la verificación general. Los cuatro fallos de tiempo de los ganchos de base de datos del autor no se reprodujeron en la pasada completa.

#0267. Se validan los contadores antes de calcular el coste, incluidas las cachés. Ante -15 se conserva la reserva de 714 µ€, quedan 6 µ€ y se bloquea el segundo envío. La prueba distingue el getter de status que devuelve undefined del que lanza. Un fallo de cabeceras durante un 429 conserva el diagnóstico acotado.

D32 favorable con P3 reproducido. Si iterations lanza, se lee antes de validar el consumo principal beta y escapa el error original. En la sonda, tanto con -1 como con 1, dos llamadas hacen dos envíos y retienen ambas reservas. No se pierde el cargo reservado. Revisar el orden y el contrato de errores en el seguimiento del proveedor.

Mutación de coordinación sobre la misma fuente. Tras vencer dos órdenes repetí los tramos pendientes. Líneas 1–89 rc 1 (72,73 % bruto), 90–179, 180–242 y 243–284 rc 0. Coinciden los 255 mutantes del inventario y los informes por ruta, posición completa, operador, reemplazo y multiplicidad. Excluyo 135 CompileError. Descuento cinco de los 112 Killed por tiempo de Vitest. Los tres Timeout de Stryker y los cinco vivos siguen en el denominador. Total neto del archivo 107/120 (89,17 %).

Faltan pruebas que discriminen la lista vacía de estados reintentables al instrumentar el módulo (36), el cálculo del límite del temporizador (37), el acceso sin guarda cuando falta usage (87), la igualdad en el límite del temporizador (171) y max_tokens cero (248). Al partir 1–89 en 1–60 y 61–89 sobreviven los mismos tres cambios. Ambos subtramos dieron rc 1 y se excluyen del cómputo para evitar duplicados.

Auditoría local en tmp_codex/mesa/respuestas/20261216-160125-bloque-lector-palancas-proveedor.md. Repetición con el almacén del principal en tmp_codex/salidas/mesa16/limpioI.log. El cierre de la rectificación consta en tmp_codex/mesa/respuestas/20261216-172341-bloque-huella.md. Sigue pendiente el control general de #0061.

Aprendido: nada nuevo

## Commit

fix(llm): F0-CUERPOI, validar el consumo antes de liquidar la reserva

Impide que un contador de caché negativo descuente el consumo real.
Lee cada contador una vez y conserva el diagnóstico ante cabeceras inaccesibles.

Oráculos de estado y delegado, pruebas de proveedor y saldo, verificación general y mutación.
