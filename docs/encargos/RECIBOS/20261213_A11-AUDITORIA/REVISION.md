# Revisión de A11-AUDITORIA (D33)

integrar la rama: NO (auditoría de solo lectura)
verificado: NO (dictamen final NO CONFORME; la marca no avanza)

Revisado por Claude el 2026-12-13.

- Rango de la marca: `cb034e5..01c249d` (315 commits pendientes; los 47 de la web, remitidos a A10-AUDITORIA-WEB).
- Primera ronda (`9073e12`): NO CONFORME, 5 P2 y 3 P3, sin P1. Correcciones de documentación en `9073e12`; de
  herramienta, H08 (`e8a3db3`); causa común, tabla única de tarjetas (H09 `fe95440`, datos hasta `2277f5c`, prosa en
  `5a8115c`).
- Única reapertura (regla de parada fijada antes): NO CONFORME. De A11: siete corregidos y A11-2 abierto. De A10: H1
  declarado, H6 abierto y el resto corregido. Hallazgos nuevos, todos de orden entre tarjetas y sin P1:
  - **R1 (P2):** P6-ENSAYO (local) y la apertura de la fase 6 (en destino, tras P4-INTRUSION) siguen en la misma tarjeta;
    E5-BETA no depende de E4, E5-LEGAL, E5-SEGURIDAD ni P6-ENSAYO.
  - **R2 (P2):** I1-NUBE e I1-CALENDARIO dependen de las ocho G iniciales, pero la aceptación de G exige además
    E0-LEGAL; I3-NATIVA no depende de los contratos ni de G.
  - **R3 (P2):** P1-CONTRATOS depende de F1-PROVEEDOR y no de F1-INDICE, que el Plan 5 nombra como consumido.
  - **R4 (P3):** el plan de ejecución reserva la tanda 0 al carril 0 y la 1 a Claude, y la tabla pone ahí E,
    coordinador y propietario.
  - **Observación:** `.gitleaks.toml` (`2277f5c`) no tiene dueño en `herramientas/carriles.json`
    (`node herramientas/codex.mjs carriles` → 1 sin asignación única).
- La regla de parada impide otra reapertura de A11. Los hallazgos se corrigen y pasan a la siguiente auditoría, que
  vuelve a cubrir desde `cb034e5`. Tres dictámenes seguidos (A09, A10, A11) sin ningún P1 y con P2 de prosa y orden de
  planes: se lleva al propietario si un P2 de ese tipo debe retener la marca de todo el rango.

Aprendido: [[metodo-evaluacion]]
