# T49-INTEGRARC

integrar la rama: NO
verificado: SÍ (18 casos de integración, 106 de codex, 419 de herramientas, saber lint y verificar --sin-mutantes con 2338 aprobadas y una omitida. Contraejemplo adicional rojo en repositorio temporal)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P2 confirmado. Tras commit válido, preparé en src/f1.ts un blob nuevo y repuse solo la copia local desde HEAD. git diff HEAD oculta la diferencia y add -A sustituye lo preparado. El CLI aceptó el reintento con código 0 y retiró el worktree temporal. Debe cotejar también el índice original antes de escribir en él.

P3 de D32 confirmado por lectura. Si falla la restauración del índice, writeFileSync o rmSync oculta el diagnóstico del rechazo. Conservar ambas causas. El fallo previo de Seatbelt no se reprodujo al ejecutar fuera del entorno aislado.

Aprendido: nada nuevo

## Commit

fix(herramientas): T49-INTEGRARC, devolver por pérdida del índice en reintentos

Por qué: un reintento puede destruir trabajo preparado.
Qué: se exige comprobar el índice original y conservar los diagnósticos.
Prueba: repositorio temporal con HEAD y árbol iguales e índice distinto.
