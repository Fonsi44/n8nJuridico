# Revisión de T13-VERIFICADOR

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 308 s.

- Desactivado por defecto (`VERIFICADOR=off`). Sin él, el pipeline es idéntico: los tests anteriores de `run.ts` pasan
  sin cambios.
- Con él: una 3.ª llamada a Haiku (`effort: 'low'`, salida estructurada). Si `responde` es false, se abstiene antes de
  redactar; si es true, el redactor recibe solo la evidencia que contesta, renumerada. Ante un JSON inválido, sigue con
  toda la evidencia.
- `pnpm verificar` → 0 tras el rebase; `verificador.ts` 93,8 % y total 92,4 % en Stryker.
- P3: un `LlmRefusalError` en el verificador se abstiene como `auditoria`, con el mensaje del redactor.

Pendiente: medir la batería v1.1 con y sin verificador, y adoptarlo solo si mejora.

Aprendido: nada nuevo
