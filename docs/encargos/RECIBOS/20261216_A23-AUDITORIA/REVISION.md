# A23-AUDITORIA · Revisión de coordinación

integrar la rama: NO
verificado: NO (P1 A23-01 pendiente de verificar por el auditor sobre 34a2c65; la marca D33 no avanza)

Rango 5797053..4ecf93e, 85 commits listados. Revisado por Claude coordinador (D33).

## Evidencia y límites

- Auditoría de solo lectura, sin cambios que integrar: exit 0, 469 s, RESULTADO presente, `lineas_diff` 0.
  Veredicto: P1=1, P2=2, P3=6.
- A23 partió de 4ecf93e. Los commits 34a2c65, 01f9d2f, fa69af9, 7ffc450 y ac3584f del 16/12 quedan fuera de su rango.
- **A23-01 (P1, #0255).** Según el RESULTADO de A23 (sobre 4ecf93e), su reproducción `cierre.mjs` llama solo a
  `motivoParaNoCerrarDevuelto`, que devuelve `null` en el caso CRLF; 34a2c65 no cambia ese predicado. Desde 34a2c65,
  `cerrarDevuelto` (`herramientas/codex.mjs:387`) ya no retira nunca un devuelto y falla pidiendo revisión
  manual. Cubre el caso CRLF y la variante de textconv. El test «cerrar conserva incluso el devuelto idéntico…
  (A22-01)» pasa (suite 397/397). Es una reparación probable, no verificada: la verificación corresponde al
  auditor (D33).
- **A23-02 (P2, #0257).** Sigue abierto: la igualdad de las rutas ausentes de un resumen recortado no queda
  demostrada.
- **A23-03 (P2, #0256 y #0162).** El recibo de D22E ya está versionado con `integrar la rama: NO`. El perfil
  `ctx-aislado.sb` deniega toda salida salvo loopback desde 01f9d2f. Falta que el auditor concilie la
  acreditación de A19 con esa verificación.
- **A23-04 a A23-09 (P3).** A #0258 y #0211. A23-09 queda como sospecha, sin consumo observado.

Aprendido: [[auditoria-cruzada]]

## Commit

docs(encargos): A23-AUDITORIA, revisión de coordinación

Por qué: D33 hasta 4ecf93e. El P1 A23-01 impide avanzar la marca hasta que el auditor verifique 34a2c65.
Qué: revisión con los hallazgos asignados a #0255-#0258 y #0211, y la reparación probable del P1 identificada.
Prueba: según el RESULTADO de A23, cierre.mjs da motivo null en CRLF sobre 4ecf93e. En HEAD, cerrarDevuelto
falla siempre y el test A22-01 pasa con la suite 397/397.
