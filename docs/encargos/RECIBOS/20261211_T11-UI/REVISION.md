# Revisión de T11-UI

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `medium` durante 608 s, en paralelo, contra el
contrato SSE de T10.

## Comprobado

- `pnpm build` (Next 16) → 0 en el propio worktree. `pnpm verificar` → 0 tras el rebase (93,4 % de Stryker en total;
  Stryker solo muta `src/`).
- Sin `dangerouslySetInnerHTML`: los `[En]` pasan a enlaces y el resto se muestra como texto escapado. Los avisos se ven
  en la respuesta y en la abstención. El progreso va en `aria-live`.
- Solo cambian los archivos permitidos, más los dos ajustes del auditor.

## Cambios del auditor

- `tsconfig.json`: el que fija Next 16 al compilar (`jsx: react-jsx`, `lib`, `isolatedModules`, tipos de `.next`).
  Aceptado, porque Next lo reescribe si no.
- `vitest.config.ts`: tests `.test.{ts,tsx}`. Con `jsx: react-jsx`, Vitest compila JSX sin más configuración (comprobado).

## Hallazgos

- P3: los componentes que cargan los tests usan `createElement` y los tests van en `.ts`, por la configuración que había.
  Se pasan a JSX y `.tsx` en un encargo pequeño aparte.

Aprendido: [[dependencias-js]]
