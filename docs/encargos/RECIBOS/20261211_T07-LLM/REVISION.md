# Revisión de T07-LLM

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 701 s.

## Comprobado

- `pnpm verificar` → 0 tras el rebase, con `DATABASE_URL` (Postgres 17 real; `spend.db.test.ts` incluido).
  Stryker 94,1 % en total; `anthropic.ts` y `budget.ts`, 100 %.
- La API, tal como la comprobó el coordinador con la skill `claude-api` y el SDK 1.19.0: `output_config.effort` y
  `format`, `cache_control` en `system`, solo bloques `text`, `refusal` con su gasto registrado, errores por clase y el
  advisor solo con `ANTHROPIC_ADVISOR_MAX_USES > 0` y `name: 'advisor'`.
- Ningún test usa la red ni una clave real.

## Decisiones de Codex aceptadas

- Reintentos automáticos del SDK desactivados: un reintento tras una respuesta cobrada y perdida contaría el gasto dos veces.
- Si `spend.add` falla, el proveedor deja de llamar (cierra en falso). El euro se redondea hacia arriba a 6 decimales.

## Cambio del auditor

- `jsonSchema` se tipa como `Record<string, unknown>` (lo que produce `PLAN_JSON_SCHEMA`), y desaparece el cast al tipo del SDK.

## Hallazgos

- P3: Codex verificó con una cola aislada (`N8N_PESADO_DIR` propio), que no ve los demás trabajos. Los próximos encargos
  usarán la cola común.

Aprendido: [[plataforma-claude]]
