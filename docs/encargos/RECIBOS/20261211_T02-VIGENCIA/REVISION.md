# Revisión de T02-VIGENCIA

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra la Tarea 2 del plan, el Review Focus 2 y el ENCARGO.
Codex trabajó con `gpt-6.2-sol` en `medium` durante 132 s.

## Comprobado por el auditor (en el worktree)

- `pnpm verificar` → 0. `tests/core`: 15/15 (los 14 de Codex más 1 del auditor).
- Solo cambian `src/core/vigencia.ts` y `tests/core/vigencia.test.ts`.
- `resolveVigencia` aplica las reglas en el orden del plan, es pura (no ordena ni muta `versions`) y normaliza
  solo espacios. No hay `any`, `as IsoDate` en los tests ni `eslint-disable`.
- Mutaciones a mano (mutator no está instalado), 7 en total; mueren todas:
  - `>=` → `>` en la derogación;
  - el desempate por `fechaPublicacion` invertido;
  - `>` → `>=` en el filtro por fecha;
  - sin normalización de espacios;
  - sin la regla de anulación;
  - el margen `{0,200}` reducido a `{0,2}`;
  - `Derogad[oa]` → `Derogado`. Esta sobrevivía; el auditor añadió el caso «Disposición transitoria primera. (Derogada)».
- Verificado en este encargo (D22, D23): Codex arrancó sin MCP (`lanzar` lo comprueba), vio las 3 skills de
  `.agents/skills` y `pjm brief` funcionó desde su sandbox.

## Hallazgos

- P3: si dos versiones coinciden en `fechaVigencia` y en `fechaPublicacion`, gana la primera de la lista, así que el
  resultado depende del orden. El plan no define ese caso y en el BOE no se espera. Se acepta y queda anotado.
- P3: las fechas de las versiones de prueba son de ejemplo; la Tarea 5 traerá fixtures reales del BOE.

Aprendido: [[encargos-codex]]
