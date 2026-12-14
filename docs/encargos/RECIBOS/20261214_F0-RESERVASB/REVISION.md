# F0-RESERVASB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (140 focales, 2021 superadas y una omitida, 86/91 mutantes muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto. Los campos adicionales de un cargo ya no modifican la proyección. Repetí con Postgres. Mutación 94,51 %, cero tiempos agotados. Persisten los cinco supervivientes ajenos a la proyección.
- Segunda devolución. D32 P2 confirmado en la frontera SQL del código real. Una subclase del array con toJSON que devuelve [] pierde el cargo de 45. El mismo fallo aparece si la colección redefine map o Symbol.species. La transacción consumiría la reserva sin asentar los cargos.
- Regla general y pruebas de propiedades escritas en tmp_codex/mesa/coordinador/regla-reservas.md y regla-reservas.cjs antes de la siguiente ronda. Conservar todos los cargos por índice, sin invocar los métodos de la colección. Se probaron duplicados, vacíos y métodos de filas y colecciones.
- Las dos pruebas de B están aisladas. Aún falta la marca N8N_VERIFICAR en pruebaPg, línea 126. Con URL ficticia se intentó conectar en los tres casos de pérdida de sesión.

Aprendido: nada nuevo

## Commit

fix(llm): F0-RESERVASB, proyectar los campos contables de cada cargo

Pendiente de proteger la colección completa.
