# F4-VERIFICADORC · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (sonda local con dobles, repetición focal y general, cotejo de mutación por fuente)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin bloqueo en la revisión independiente de lectura ni en la repetición. La enumeración de cinco motivos se aplica al generar. La recepción conserva los cuatro campos estrictos y admite motivos históricos libres. Se mantienen los requisitos del literal, la prioridad del hecho ausente y la respuesta parcial. Una salida inválida sigue siendo un error técnico según T38. El cambio evita alterar la recepción de promesas del proveedor que motivó las devoluciones anteriores.

El lote 4aaece4b no permite identificar la causa de la invalidez. La reducción del texto solicitado es preventiva. Sin medición real, sin atribución a truncamiento y sin cerrar #0009. Claude conserva la medición.

## Verificación

META con resultado, salida 0 y broker cerrado. Diff idéntico al de HEAD en el árbol de trabajo, limitado a src/pipeline/verificador.ts y tests/pipeline/verificador.test.ts. Comprobación de espacios limpia.

En tmp_codex/salidas/mesa16 del principal constan F4-VERIFICADORC.d32.md y su log, sondavc.cjs, vc.rojo, vc.verde, vc.focal y vc.general. Siete casos con una llamada cada uno, low y máximo de 1000 tokens. El par de instrucciones y esquema pasó de 1656 a 1570 bytes UTF-8. Se aceptó un motivo de 4096 caracteres y se renumeraron las referencias sin duplicados. JSON inválido, campo extra y tipo erróneo conservaron salida_invalida. Referencia desconocida, negativo explícito y cita inventada dieron negativo ordinario.

Repetición sin red del gestor de paquetes. 274 focales y 3206 generales pasan, una omitida, ambas órdenes con rc 0. El ejecutor informó de 3203 y cuatro omitidas. Cotejados tmp_codex/salidas/mutacion1.json y reports/mutation/mutation.json del worktree con la misma fuente e inventario de 49. Tras descontar 24 errores de compilación, el primer intento mató 15/25 con nueve agotados. El segundo mató 24/25 (96 %), un superviviente y cero agotados.

Aprendido: D34

## Commit

fix(pipeline): F4-VERIFICADORC, acotar el motivo solicitado y pedir el literal mínimo suficiente

Conserva la lectura histórica y la clasificación de errores del verificador.
Comprueba el esquema enviado, las instrucciones y el resultado en una llamada.
