# Revisión de A11-AUDITORIA (D33)

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ
dictamen: NO CONFORME en la reapertura, con 0 P1 (3 P2 y 1 P3)
regla: D33 del 13/12/2026 («Sin P1, avanza», elegida por el propietario): la marca avanza hasta `01c249d`
incidencias: #0020, #0021, #0022, #0023 y #0024 (projectmem), que verificará la siguiente auditoría

Revisado por Claude el 2026-12-13.

- Rango de la marca: `cb034e5..01c249d` (315 commits pendientes; los 47 de la web, remitidos a A10-AUDITORIA-WEB).
- Primera ronda (`9073e12`): NO CONFORME, 5 P2 y 3 P3, sin P1. Correcciones de documentación en `9073e12`; de
  herramienta, H08 (`e8a3db3`); causa común, tabla única de tarjetas (H09 `fe95440`, datos hasta `2277f5c`, prosa en
  `5a8115c`).
- Única reapertura: NO CONFORME. De A11, siete corregidos y A11-2 abierto; de A10, H1 declarado, H6 abierto y el resto
  corregido. Hallazgos nuevos, todos de orden entre tarjetas y sin P1:
  - **R1 (P2, #0020):** P6-ENSAYO mezcla el ensayo local con la apertura de la fase 6 en destino; E5-BETA no depende de
    E4, E5-LEGAL, E5-SEGURIDAD ni P6-ENSAYO.
  - **R2 (P2, #0021):** I1-NUBE e I1-CALENDARIO dependen de las ocho G iniciales, pero la aceptación de G exige además
    E0-LEGAL; I3-NATIVA no depende de los contratos ni de G.
  - **R3 (P2, #0022):** P1-CONTRATOS no depende de F1-INDICE, que el Plan 5 nombra como consumido.
  - **R4 (P3, #0023):** el plan de ejecución reserva la tanda 0 al carril 0 y la 1 a Claude, y la tabla pone ahí E,
    coordinador y propietario.
  - **Observación (#0024):** `.gitleaks.toml` sin dueño en `herramientas/carriles.json`.
- *Corrección:* la primera versión de esta revisión decía que la marca no avanzaba y que se llevaría al propietario; el
  propietario cambió la regla D33 y la marca avanza.
- Fuera de D33 y abiertos: los P1 de la auditoría D7 de la web (#0017 pre-secuestro de cuenta y #0018 «incorporar» sin
  verificar), dentro del rango. No retienen esta marca, pero bloquean cualquier dato real y la exposición externa.

Aprendido: [[metodo-evaluacion]]
