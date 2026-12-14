# F0-RESERVASC · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (156 focales, 2037 pasan y una omitida, 88/93 mutantes muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto. La proyección por índice satisface las seis familias del oráculo. Se conserva la reserva tras un error de lectura y se contabiliza el reintento. La guarda ya protege las once pruebas nuevas de Postgres. Mutación 94,62 %, sin tiempos agotados.
- D32 P2 confirmado en ambas vías. Una confirmación con getter alternante se lee dos veces, la primera para validar y la segunda para asentar. Una lista con 45 micros puede pasar a vacía. En settle, {} y {length: 0} se proyectan como vacías en lugar de rechazarse.
- Amplié la regla general con la frontera compartida y pruebas ejecutables en tmp_codex/mesa/coordinador/frontera-reservas.cjs. Validar la misma referencia una sola vez en la función compartida antes de proyectarla.

Aprendido: nada nuevo

## Commit

fix(llm): F0-RESERVASC, proyectar por índice los cargos confirmados

Pendiente de unificar la validación previa a la proyección.
