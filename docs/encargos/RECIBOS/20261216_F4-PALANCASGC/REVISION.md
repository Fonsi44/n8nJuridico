# F4-PALANCASGC · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (técnicamente, con la salvedad de procedencia de #0061 descrita abajo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

El ejecutor terminó con 143 y dejó RESULTADO parcial. Comprobé la identidad entre el índice y el parche de los dos archivos y la limpieza de espacios. D32 favorable. #0270 queda cubierto en la respuesta inicial y el reintento. La comprobación de tipo impide ejecutar el método de un objeto ajeno. Las cadenas con pares correctos y U+FFFD conservan sus bytes.

El autor registró 128 focales, 3038 generales y cuatro omitidas. Tras agotar la espera inicial en las tres órdenes repetí en la cola compartida. Las 128 focales y 3041 generales pasaron, con una omitida. No pude identificar las tres omisiones distintas. La sonda dio 1,1,1,2,2 y rc 0. La primera mutación de coordinación venció en 312/371. La segunda acabó con rc 0. Contrasté el informe completo con los tres tramos previos sobre la misma fuente, por posición inicial y final, operador, reemplazo y multiplicidad. Coinciden los 371 mutantes, incluidos 43 multilínea. Excluidos 155 CompileError y 25 RuntimeError. Sin tiempos agotados en el informe final. 168/191 eliminados (87,96 %).

Sobreviven los mismos 23 casos de GB. Las condiciones del corte (136) y del sitio del contador (213) son redundantes con el contrato real del limitador y del pipeline. Falta cobertura de descriptores del esquema (40–44), vigencia y ordinales (110–126, 146–157, 194–201), liberación interna (167, 172, 244) y reserva de brazo (180–182).

#0061. El ejecutor instaló sin conexión. Coordinación le proporcionó una copia del almacén de CUERPOI, que había copiado el de LECTORE. E había declarado descargas automáticas. La instalación offline por sí sola no acredita la procedencia original de esa caché.

Repetí en una copia limpia de 571f2789 con el parche del recibo, lockfile idéntico y el almacén acreditado del repositorio principal. Instalación offline congelada. Pasaron 128 focales y 3041 generales con una omitida. Registro local en tmp_codex/salidas/mesa16/limpioGC.log.

El 87,96 % corresponde a la entrega (tmp_codex/salidas/mesa16/mutgc.log). En la copia limpia se completaron las pruebas citadas arriba. La sonda y la mutación suplementarias agotaron el tiempo con rc 124, la última en 113/371 (tmp_codex/salidas/mesa16/limpiomutgc.log). Las tres omisiones adicionales del autor siguen sin identificar. El control de integración sobre facab112 dio 88,02 % bruto sin agotados (tmp_codex/salidas/mesa16/gc.integrar). Fuente y prueba idénticas a la copia limpia. Auditoría local en tmp_codex/mesa/respuestas/20261216-172341-bloque-huella.md.

Aprendido: nada nuevo

## Commit

fix(eval): F4-PALANCASGC, rechazar sustitutos aislados antes de calcular la huella

La conversión a UTF-8 igualaba respuestas mal formadas con el carácter de reemplazo.
Invalida la sesión antes de guardar esas respuestas y conserva los pares válidos.

Sonda del transporte, pruebas del plan y del par, verificación general y mutación.
