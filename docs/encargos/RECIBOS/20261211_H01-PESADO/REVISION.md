# Revisión de H01-PESADO

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra el ENCARGO y `cola-pesados.md`. Codex trabajó con `gpt-6.2-sol` en `high`
durante 767 s. Su sandbox deniega `top` y `ps`, así que la medición y la supervisión reales las probó el auditor en
esta máquina.

## Comprobado por el auditor (fuera del sandbox)

- `node --test herramientas/lib/*.test.mjs` → 65/65.
- `pesado.mjs estado` real: CPU libre 91 %, memoria libre 74 % y 14 procesos óptimos (el límite lo pone la memoria).
- Cola real: dos `ejecutar --exclusivo -- sleep 3` lanzados a la vez. `estado` mostró uno en curso y otro en cola, y
  B arrancó después de que acabara A. No quedaron tickets.
- Tope real: `--max-min 0.05 -- sleep 30` → salida 124.
- `pnpm verificar` por la cola → 0 (125 tests; Stryker 99,0 %), con `--maxWorkers` y `--concurrency` sacados de
  `N8N_PESADO_PROCESOS`. lefthook envuelve el pre-commit y el pre-push; `codex.mjs lanzar` va por la cola.

## Hallazgos

- P3: `pnpm verificar` pasa de unos 18 s a unos 33 s. Lo explican la medición de `top` (unos 2-3 s) y la gracia de
  10 s entre arranques. Se investiga más adelante.
- P3: la detección real de estancamiento con `ps` solo se probó por tope, no por inactividad de 20 min.
- Pendiente del coordinador: el gancho de Claude que deniega lanzar Stryker o Vitest saltándose la cola (D28).

Aprendido: [[cola-pesados]]
