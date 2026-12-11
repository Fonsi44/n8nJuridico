# #0003 gancho bash: una asignación de entorno delante (VAR=x pnpm exec vitest) salta las reglas de la cola y de salidas grandes

- 2026-12-11T10:15:59Z `issue`: gancho bash: una asignación de entorno delante (VAR=x pnpm exec vitest) salta las reglas de la cola y de salidas grandes [herramientas/lib/normas.mjs]
- 2026-12-11T10:17:50Z `fix`: evaluarBash quita las asignaciones de entorno delante (VAR=x, env VAR=x) antes de aplicar las normas; test con vitest, stryker y git log
