# Revisión de T08-PLAN

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `medium` durante 371 s, en paralelo con T07, T10,
T11 y T12.

## Comprobado

- `pnpm verificar` → 0 tras el rebase sobre `main` (contrato incluido). Stryker 93,4 % en total.
- `PLAN_JSON_SCHEMA` sale de zod sin las restricciones que la API no admite; `parsePlan` aplica de 1 a 5 búsquedas y la
  fecha con zod, y nunca lanza.
- Los prompts son fijos, con la fecha en el mensaje de usuario (caché del prompt). `WRITER_SYSTEM` pide lo que exige la
  auditoría. La evidencia queda neutralizada dentro de `<evidencia id>`, también en los metadatos.
- Solo cambian los archivos permitidos.

## Hallazgos

- P3: la limitación de 1 a 5 búsquedas solo la aplica zod en local, porque la API no admite `maxItems`. Es lo diseñado.

Aprendido: nada nuevo
