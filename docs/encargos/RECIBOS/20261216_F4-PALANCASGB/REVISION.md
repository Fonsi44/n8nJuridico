# F4-PALANCASGB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (resultado técnico con salvedad de procedencia en #0061, 105 focales, 2404 generales con una omitida y mutación completa del archivo en la cola compartida)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

**Rectificación de coordinación por auditoría 160125.** La revisión inicial omitió los intentos fallidos por DNS declarados por el ejecutor. Repetí la verificación conjunta de E, GB e I en git archive ccac2620. Pasaron 1139 focales y 3176 generales, con una omitida. En la nueva copia comprobé la igualdad del lockfile y del storeDir con los del repositorio principal y usé pnpm install --offline --frozen-lockfile. Tanto la focal como pnpm verificar --sin-mutantes dieron rc 0. Esta repetición no acredita la procedencia de las instalaciones anteriores. Sigue abierta #0061.

**Rectificación de coordinación del 16/12, posterior a la integración.** El ejecutor declaró en RESULTADO un intento de reinstalación automática fallido por DNS. Restauró las dependencias locales e impuso el modo sin conexión. No hay constancia de descargas completadas en ese intento. Las pruebas posteriores no acreditan el aislamiento de la ejecución original. Queda abierta #0061.

El índice coincide con el diff, sin errores de espacios. Los cinco casos de regresión cubren los dos P2 de G. Cada transporte acredita el rechazo del limitador real y la réplica invalida antes de invocar el guardado. Se conserva la abstención por contador y se rechaza el segundo intento incluso en reentrada síncrona.

P3 de D32. Las respuestas con sustitutos UTF-16 aislados distintos pueden tener la misma huella de resumen por la sustitución al codificar en UTF-8. Reproducido con D800 y D801. El cotejo directo en ejecución sigue distinguiendo las respuestas. Solicitado seguimiento.

El autor usó una cola local tras agotar la compartida. En coordinación las tres órdenes agotaron inicialmente el tiempo. Repetí en la cola compartida y las tres salieron con 0. Cotejé los dos informes contra la fuente y el inventario por posición completa, operador, reemplazo y multiplicidad. Coinciden los 369 mutantes, con 153 CompileError y 25 RuntimeError excluidos. 168/191 eliminados (87,96 %), sin tiempos agotados en los informes.

De los 23 vivos, clase del corte (136) y sitio del contador (213) son redundantes con el contrato del limitador y el pipeline reales. Los demás señalan cobertura pendiente de descriptores del esquema (40–44), vigencia y ordinales (110–126, 146–157, 194–201), liberación interna (167, 172 y 244) y reserva de brazo (180–182).

Auditoría local en tmp_codex/mesa/respuestas/20261216-160125-bloque-lector-palancas-proveedor.md. Repetición con el almacén del principal en tmp_codex/salidas/mesa16/limpioI.log. El cierre de la rectificación consta en tmp_codex/mesa/respuestas/20261216-172341-bloque-huella.md. Sigue pendiente el control general de #0061.

Aprendido: nada nuevo

## Commit

feat(eval): F4-PALANCASGB, compartir el plan y acreditar el corte de cada brazo

La comparación podía admitir una señal ajena al limitador o iniciar otro control
durante el guardado de un fallo. Congela el plan por posición, verifica el origen
del corte y cierra la réplica antes de ceder el control al guardado.

Pruebas del plan y del par de artículo, verificación general y mutación completa.
