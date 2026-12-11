# Revisión de T12-BATERIA

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `xhigh` durante 992 s.

## Comprobado

- `eval/cases/v1.0.jsonl`: 105 líneas (100 casos y 5 canarios), con el reparto exacto de la Tarea 12. Su sha256
  (`1fb5eec2…58d8`) coincide con el sellado en `eval/PRERREGISTRO.md`.
- Hay 9 normas estatales reales y 92 preguntas sin número de artículo. Los casos DEROGADO y TEMPORAL usan
  artículos con varias versiones (LAU 38, LGT 27, LSC 4, 217 y 253, LOPDGDD 77).
- 62 fixtures nuevos, descargados con el conector del proyecto (1 petición por segundo, sin 403); el mayor tiene 290 KB.
- `tests/eval/bateria.test.ts`: cada oro aprueba y cada corrupta suspende; `pnpm verificar` → 0 tras el rebase.

## Hallazgos

- **P1 encontrado y ya corregido en `main`** (`c8d49c7`, issue 0005): el BOE marca un artículo como «(Suprimido)»
  (LSC art. 4 bis) y `resolveVigencia` lo daba por vigente.
- Los identificadores de bloque del BOE no siempre son el número de artículo (LOPDGDD `a1-4`), y en la LPH los títulos
  escriben los números con letras. Anotado en boe-api.md.

Aprendido: [[boe-api]]
