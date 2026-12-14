# F0-JUEZB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (128 focales, 2026 pasan y una omitida, judge 86,19 %, run 88,76 %, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto. Corregido el fallo al retirar el temporal tras enlazar. Guarda Postgres comprobada fuera del envoltorio. Cotejo exacto de 505 y 1096 mutantes por tramos. Repetición completa de judge 337/391. En run se agotaron 280 s, usé los cinco tramos cotejados con 624/703 sin sumar los cuatro tiempos agotados.
- D32 P2 confirmado en eval/run.ts, línea 736. Al retirar los pendientes tras publicar, el primer fallo corta la limpieza y el error no identifica que el lote ya está publicado. Quedan los tres definitivos y, si falla r2, ni siquiera se intenta r3.
- Segunda devolución. Regla general y ocho combinaciones en tmp_codex/mesa/coordinador/regla-juez.md y regla-juez.cjs. Fallan las siete con errores. Agotar las retiradas propias y exponer el estado publicado, las rutas y las causas.

Aprendido: nada nuevo

## Commit

fix(eval): F0-JUEZB, retirar los destinos propios ante fallos de publicación

Falta completar la limpieza posterior a la publicación.
