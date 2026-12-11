# Revisión de T15-VERIFICADOR-CITA

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 253 s.

- El verificador devuelve el fragmento que contesta o corrige la premisa, y `verifyQuote` lo valida contra las evidencias
  de `refs`: un `responde: true` sin un fragmento válido se convierte en abstención. Ante una salida mal formada,
  como antes, se sigue con toda la evidencia.
- `pnpm verificar` → 0 tras el rebase. Solo cambian `verificador.ts` y sus tests.
- Efecto en Haiku: lo mide el coordinador con la batería v1.1.

Aprendido: nada nuevo
