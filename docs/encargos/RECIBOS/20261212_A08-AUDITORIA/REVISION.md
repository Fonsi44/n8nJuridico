# Revisión de A08-AUDITORIA

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ

Auditado por Claude el 2026-12-12.

- Primera ronda NO CONFORME (P2: comprobante de la sonda previa, tope de T57, escucha local de la web, licencias de DGT y
  DGSJFP; P3: cargos de la web y Ley 37/2007). Reapertura NO CONFORME (sonda previa, licencias, veredicto de T57).
- Reapertura 2 CONFORME sobre `5a5c64b` y `4c05f39`: la sonda previa queda sin acreditar y declarada; el indicio sobre la
  base, acotado (revisado también con gpt-6.2-sol, sustituto del advisor); licencias precisadas; T57 sin integrar.
- Pendiente fuera del rango: `-H 127.0.0.1` en `web/package.json` de la rama de la web (auditoría de la web) y T57B.

Aprendido: [[reutilizacion-fuentes]]
