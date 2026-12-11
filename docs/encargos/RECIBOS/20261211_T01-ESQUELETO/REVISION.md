# Revisión de T01-ESQUELETO

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra la Tarea 1 del plan, las Global Constraints y el ENCARGO.

## Comprobado por el auditor (en el worktree)

- `pnpm verificar` → 0: typecheck, lint con 0 avisos y 6/6 tests.
- Sonda: un `// eslint-disable-next-line` y un `any` añadidos a `src/domain/types.ts` hacen fallar `pnpm lint`
  (la directiva no tiene efecto por `noInlineConfig`, y salta `no-explicit-any`). Después se quitaron.
- En el diff no hay `any`, `eslint-disable`, `@ts-ignore` ni `as unknown as`.
- Solo cambian archivos permitidos. `next-env.d.ts` no se crea; está bien, lo genera Next.
- `src/domain/types.ts` tiene las interfaces exactas del plan; la marca de `IsoDate` solo se pone en `parseIsoDate`,
  que valida el formato y el calendario (2024-02-30 y 1900-02-29 lanzan).
- `.env.example` coincide con el Step 1. El glosario está en `docs/GLOSARIO.md`, ampliado sin duplicar términos.

## Hallazgos

- P3: `@anthropic-ai/sdk` 1.19.0 y `@types/node` 26.6.11 en vez de las versiones del plan, por la antigüedad mínima
  de pnpm. Aceptado; la Tarea 7 debe comprobar con Context7 la API de la 1.19.
- P3: los peers de tres plugins de eslint-config-next llegan solo hasta ESLint 9. Hoy funciona; queda anotado.
- P3: el comentario de `SourceId` dice «Evidencia» y debería decir «fuente». Se corrige al tocar el archivo.
- P3: META.json registra «(config de Codex)». Se lanzó antes de D24, con `gpt-6.2-sol` en `xhigh`.
- Nota: Codex no pudo usar projectmem (el servidor está fijado al worktree). D22 lo cambia a la CLI.

Aprendido: [[dependencias-js]]
