# Revisión de T05-BOE

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra la Tarea 5, la spec §6.1 y el ENCARGO. Codex trabajó con `gpt-6.2-sol` en
`high` durante 375 s.

## Comprobado por el auditor (en el worktree, tras rebase sobre main con la cola H01)

- `pnpm verificar` → 0, por la cola: 152 tests y Stryker al 96,1 % (`client.ts` 95 %, `parse.ts` 92,5 %, `schemas.ts` 100 %).
- `pnpm test:live` una vez (2 peticiones al BOE) → verde.
- Las notas editoriales (`nota_pie`) quedan fuera del texto. El test de vigencia sobre la historia real del a38
  (5 fechas) pasa: las derogaciones de 2001 y del 2026-10-02 se detectan.
- Solo cambian los archivos permitidos.

## Cambios del auditor

- `tests/live/` sale de Vitest salvo con `N8N_LIVE=1` (`vitest.config.ts`; `pnpm test:live` lo activa). Codex lo
  había resuelto con una variable interna de Stryker: si cambiara, cada ejecución de Stryker llamaría cientos
  de veces al BOE real.
- 6 tests que señaló Stryker: el reintento de un 500 exacto, XML con estado distinto de 200, sin `<data>`, mal
  formado y un índice sin título. El error de estado incluye el código.

## Hallazgos

- P3: los supervivientes de `parse.ts` son textos de mensajes de error.
- Decisión de Codex, aceptada: las redacciones con `fecha_vigencia` vacía se descartan (anotado en boe-api.md).

Aprendido: [[boe-api]]
