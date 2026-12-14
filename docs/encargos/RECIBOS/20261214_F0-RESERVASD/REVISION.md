# F0-RESERVASD · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (168 focales, 2049 pasan y una omitida, 89/93 mutantes muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto y D32 sin hallazgos. Ambas vías leen y validan la misma lista antes del asiento. Pruebas de pérdida de sesión, confirmación explícita, identidad, saldo, concurrencia, reversión y reintento con Postgres. Verifiqué después las seis familias de proyección y los cinco contraejemplos de frontera. Sin la marca del envoltorio se omiten los casos de Postgres seleccionados.
- Mutación 95,70 %, sin tiempos agotados. Cuatro supervivientes en memoria fuera del cambio de conciliación.

Aprendido: nada nuevo

## Commit

fix(llm): F0-RESERVASD, conciliar reservas con los cargos confirmados una sola vez

Conserva las reservas hasta confirmar los cargos y contabiliza también los que superan el límite. Valida la lista antes de liquidar y garantiza el reintento sin asientos parciales.
