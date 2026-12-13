# Revisión de T68-PLANTILLA-SIN-USO

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-plantilla-sin-uso`)

Auditado por Claude el 2026-12-13. Primera tarjeta real del modo web por carriles (prueba de H04).

- Diff de una línea: retira `export type Plantilla` de `web/lib/redaccion/escrito.ts`; `rg` confirma que no tenía
  consumidores (las otras coincidencias son etiquetas de texto).
- Codex recibió las reglas de la web (8f y 8g del modo web), el lanzador escribió el `web/.env.local` mínimo y lo borró
  al terminar; en el worktree pasaron `pnpm -C web typecheck`, `lint` y `test` (206/206), también con
  `GIT_DIR=/nonexistent`. Ningún archivo del recibo contiene `postgres://`.
- Memoria de la sesión, medida por los procesos cuyo directorio es el worktree: pico de 1.135 MB con 11 procesos.
- Sin Stryker en la web todavía (H05-STRYKER-WEB, pendiente): esta integración entra sin el corte del 85 %.
- Cierra uno de los cuatro tipos sin consumidor de P3-DEUDA-WEB.

Aprendido: [[encargos-codex]]

## Commit

T68-PLANTILLA-SIN-USO: retira el tipo exportado Plantilla, sin consumidores en la web

Por qué: P3 2 del barrido A10-AUDITORIA-WEB; primera tarjeta real del carril C para probar el modo web de H04.
Qué: web/lib/redaccion/escrito.ts deja de exportar un tipo que nadie importa.
Prueba: pnpm -C web typecheck, lint y test (206/206) en el worktree de la tarjeta.
