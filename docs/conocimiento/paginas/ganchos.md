---
titulo: Ganchos de git y de Claude Code
fuentes: [herramientas/lib/normas.mjs, lefthook.yml, commitlint.config.mjs, herramientas/verificar.mjs, herramientas/gancho.mjs, herramientas/lib/ganchos.mjs, .claude/settings.json, .github/workflows/verificar.yml, .github/workflows/mutaciones.yml, herramientas/pesado.mjs]
actualizado: 2026-12-11
---

Lo que debe cumplirse siempre se comprueba aquí. Cada regla es una función pura con su test en
`herramientas/lib/` (`ganchos.mjs`, `salud.mjs`, `limites.mjs`).

## git (lefthook, `lefthook.yml`; nunca `--no-verify` ni `LEFTHOOK=0`)
- Instalar en cada clon: `pnpm exec lefthook install`. El postinstall de lefthook está denegado en
  `pnpm-workspace.yaml` (`allowBuilds`) para que no toque los ganchos sin avisar.
- Los ganchos de verificación ejecutan `node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs <modo>` (ver [[cola-pesados]]).
- **pre-commit** → `verificar.mjs commit`:
  - tests de herramientas, `saber lint`, gitleaks y tope de 1 MiB sobre una copia del índice;
  - documentación acoplada (D21): si el commit toca `herramientas/`, `lefthook.yml`, `commitlint.config.mjs`,
    `.claude/`, `.codex/`, `.github/` o `.agents/` (salvo tests), tiene que tocar `docs/` o CLAUDE.md;
  - sobre lo preparado que les toca: actionlint (workflows), lychee `--offline` (enlaces de los `.md`) y
    osv-scanner (si cambia `pnpm-lock.yaml`).
- **commit-msg** → commitlint (`config-conventional` con nuestros tipos; un asunto de tarjeta `T01-…: …` se acepta).
- **pre-push** → `verificar.mjs push`: admite cambios locales. Para cada OID de commit enviado, materializa y comprueba su árbol con las dependencias del lockfile, gitleaks hasta ese commit y `pnpm verificar`.
  `pnpm verificar` incluye cobertura y Stryker. Para hacer push, arranca Docker (`colima start`). La verificación espera a Postgres con `docker-compose`.
- **CI de push a `main` y de PR** → `verificar.mjs ci`: checkout, historia y cobertura con Postgres 17.
  Cada push a `main` conserva su ejecución. Los PR cancelan ejecuciones anteriores de la misma rama de origen.
- **CI semanal y manual** → `verificar.mjs mutaciones`: Stryker con Postgres 17 (ver [[calidad]]). Los binarios que descarga la CI van en `$RUNNER_TEMP` por D26.
- **pre-commit**, además: `pjm precheck --level warn` (solo avisa de fallos ya vistos en esos archivos).
- **post-commit / post-merge** → captura de eventos de projectmem y grafo de graphify, en segundo plano.
  Los ganchos que instaló `pjm init` en `.git/hooks` nunca llegaron a ejecutarse (había `core.hooksPath`);
  ahora van en `lefthook.yml` y los `.old` se pueden borrar.

## Normas con su gancho (D28, `herramientas/lib/normas.mjs`)
| Norma | Dónde | Efecto |
|---|---|---|
| context-mode obligatorio: nada de salidas grandes en el chat | Bash: `cat`, `curl` sin `-o`, `find` sin `-maxdepth`, `git log` sin `-n`, `git diff` sin `--stat` o rutas, tests y `pnpm verificar` sin redirigir ni filtrar | deniega |
| `rg` antes que `grep -r` | Bash | deniega |
| Git destructivo o sin ganchos (D18) | Bash | deniega |
| Encargos a Codex en segundo plano | Bash: `codex.mjs lanzar` sin `run_in_background` | deniega |
| Subagentes con Sonnet y sus skills en el briefing (D29, D23) | Agent | deniega |
| Secretos solo en `.env.local` | Write/Edit | deniega |
| `pjm precheck` antes de tocar un archivo | Write/Edit | lo ejecuta y pasa el aviso |
| Buscar en `docs/` y en `pjm search` antes de la web | WebSearch, WebFetch y Firecrawl | recuerda |
| Lo pesado va por la cola del 15 % (H01; ver [[cola-pesados]]) | Bash: `stryker`, `vitest` y `pnpm test` directos | deniega. Usa `node herramientas/pesado.mjs ejecutar -- pnpm test` en Bash. Los scripts `test`, `test:cobertura`, `mutar` y `verificar` también encolan por sí mismos |

## Claude Code (`.claude/settings.json` → `node herramientas/gancho.mjs <evento>`)
- **inicio** (SessionStart): salud y versión de context-mode (solo habla si algo falla; ver [[herramientas-contexto]])
  y `pjm brief` al contexto, en lugar de `start_session` del MCP (D22).
  También tras una **compactación**: inyecta el estado del trabajo **calculado del repo**: encargos en curso
  (worktrees `codex/*`), terminados sin `REVISION.md`, últimos commits y planes activos de `.projectmem/plan.md`.
- **bash** y **herramienta** (PreToolUse): aplican la tabla de arriba, también en modo bypass. Las reglas `deny` de
  `settings.json` solo casan por prefijo; estos ganchos cubren el resto. Ignoran el cuerpo de los heredocs y
  las asignaciones de entorno delante de la orden (`VAR=x vitest` sigue siendo `vitest`).
- **edicion** (PostToolUse Edit|Write): si cambia una página de `docs/conocimiento/paginas/`, regenera el índice.
- **cierre** (Stop): bloquea por falta de documentación acoplada o si falla `saber lint`. Para D33 cuenta
  los commits pendientes desde la marca (o el commit raíz) y pide `node herramientas/codex.mjs auditar`.
  Con encargos activos solo informa de ambas cuentas para D33. Cuenta los worktrees `codex/*`, incluida una
  auditoría `A<nn>-AUDITORIA`, y excluye las ramas cuyo último recibo tiene `REVISION.md`, como T16.
  Bloquea una sola vez (`stop_hook_active`). Ver [[encargos-codex]].

Probar un gancho: `echo '<json>' | node herramientas/gancho.mjs <evento>`; después, un intento real.
