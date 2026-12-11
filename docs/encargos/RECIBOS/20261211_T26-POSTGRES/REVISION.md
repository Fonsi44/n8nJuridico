# Revisión de T26-POSTGRES

integrar la rama: SÍ

Auditado por Claude el 2026-12-11.

- Postgres real en la verificación y la CI (D27): verificar levanta db, N8N_VERIFICAR=1 impide saltar tests de BD, servicio postgres:17 en la CI.
- Solo cambian archivos permitidos. Codex no pudo completar `pnpm verificar` (EPERM de la cola en su sandbox,
  ya corregido en `.codex/config.toml`); lo ejecutó Claude tras el rebase: 0, Stryker 90.42 %.

Aprendido: nada nuevo
