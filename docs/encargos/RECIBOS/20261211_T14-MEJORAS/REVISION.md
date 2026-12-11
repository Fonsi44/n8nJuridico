# Revisión de T14-MEJORAS

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 252 s.

- Motivo `sin_cita` en el auditor; `WRITER_SYSTEM` exige una cita «…» por línea; `VERIFIER_SYSTEM` calibrado para
  respuestas parciales, premisas falsas y repreguntas; el verificador va activado por defecto. El juez solo añade
  `sin_cita → afirmo_sin_fundamento`.
- La batería v1.1 sigue validando: ninguna línea de oro con marcador va sin cita, y su sha256 no cambia.
- `pnpm verificar` → 0 tras el rebase (Stryker 92,3 %).
- Efecto en Haiku: lo mide el coordinador con la batería v1.1.

Aprendido: nada nuevo
