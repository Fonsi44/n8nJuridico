# F0-LECTORE · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (resultado técnico con salvedad de procedencia en #0061, oráculo, 114 focales, 2405 generales con una omitida y los seis tramos de mutación)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

**Rectificación de coordinación por auditoría 160125.** La revisión inicial omitió las descargas declaradas y describió erróneamente la clave propia __proto__. La clave se rechaza. Repetí la verificación conjunta de E, GB e I en git archive ccac2620. Pasaron 1139 focales y 3176 generales, con una omitida. En la nueva copia comprobé la igualdad del lockfile y del storeDir con los del repositorio principal y usé pnpm install --offline --frozen-lockfile. Tanto la focal como pnpm verificar --sin-mutantes dieron rc 0. Esta repetición no acredita la procedencia de las instalaciones anteriores. Sigue abierta #0061.

**Rectificación de coordinación del 16/12, posterior a la integración.** El ejecutor declaró en RESULTADO que pnpm descartó la copia local e inició descargas automáticas de npm al detectar un almacén incompatible. Incumplió la condición de trabajo sin red. Pasó después a modo sin conexión. La aprobación técnica y las pruebas de coordinación no acreditan el cumplimiento de esa condición. Queda abierta #0061.

El ejecutor salió con 143 y dejó RESULTADO parcial tras el primer tramo. El índice coincide con el diff acumulado y las dos comprobaciones de espacios pasan. Repetí las pruebas en la cola compartida y ejecuté los seis tramos sobre la fuente entregada. Cotejé los 702 mutantes del inventario por fuente, ruta, posición inicial y final, operador, reemplazo y multiplicidad. Cero diferencias. Excluidos 220 CompileError. Resultado de 450/482 (93,36 %) sin descuentos por tiempo.

Los 32 supervivientes señalan pruebas pendientes sobre igualdad y extremos de vigencia (127–159), encabezados y límites de pasaje (166–186), identidad y diagnóstico de evidencias (206–316) y defensas del mapa (362–380). La prueba de D32 pendiente es P3. Conviene añadir a los tres nativos de las líneas 320–332 del test una propiedad propia enumerable con profesión. La guarda del clon sí se ejecuta con claves propias.

Se mantiene el descarte de Proxy previo al acceso. Los tres nativos sin prototipo se distinguen de un objeto ordinario en el entorno de clonación. La copia de descriptores rechaza cualquier clave propia __proto__ antes de que Zod pueda omitirla. Solo copia datos propios enumerables de texto. Los controles de otros entornos siguen válidos. La ampliación subsana el contraejemplo de D.

Auditoría local en tmp_codex/mesa/respuestas/20261216-160125-bloque-lector-palancas-proveedor.md. Repetición con el almacén del principal en tmp_codex/salidas/mesa16/limpioI.log. El cierre de la rectificación consta en tmp_codex/mesa/respuestas/20261216-172341-bloque-huella.md. Sigue pendiente el control general de #0061.

Aprendido: nada nuevo

## Commit

feat(eval): F0-LECTORE, validar referencias y rechazar hechos con estado nativo

El lector podía dar por vacío un mapa que conservaba estado interno tras quitarle
el prototipo. Coteja el tipo del clon y conserva la copia de descriptores, la
validación temporal y los diagnósticos acotados del lector.

Oráculo del lector, pruebas individuales y de lote, verificación general y mutación.
