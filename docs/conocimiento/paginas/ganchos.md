---
titulo: Ganchos de git y de Claude Code
fuentes: [herramientas/lib/normas.mjs, lefthook.yml, commitlint.config.mjs, herramientas/verificar.mjs, herramientas/gancho.mjs, herramientas/lib/ganchos.mjs, herramientas/lib/advisor.mjs, .claude/settings.json, .github/workflows/verificar.yml, herramientas/pesado.mjs, .github/workflows/mutaciones.yml]
actualizado: 2026-12-11
---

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
- **CI** (en cada push y PR, sin Stryker; Stryker semanal) → [[ci]].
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
- **herramienta** (PreToolUse, todas las herramientas) deriva Bash a **bash** y aplica la tabla también en modo bypass.
  D32 exige advisor vigente para `pnpm eval`, `node herramientas/codex.mjs lanzar` y para editar o confirmar cambios en `docs/DECISIONES.md`, `docs/evidencia/**` y `eval/PRERREGISTRO.md`.
  Edit, Write, MultiEdit y NotebookEdit resuelven rutas respecto al worktree. Para commits se revisa el índice y lo que añadirían `git add` en la misma orden o `git commit -a`.
  En Bash detecta escrituras a esas rutas con redirecciones, `tee`, `sed -i` y `open` de Python.
  Caduca con texto del usuario, notificaciones de tareas o resultados Bash de `pnpm verificar`, `eval`, `test`, `mutar` y `node herramientas/verificar.mjs`, vinculados por `tool_use_id`. El feedback interno de Stop conserva la vigencia.
- **fallo** (PostToolUseFailure Bash): cuenta por sesión y clave en `~/.cache/n8njuridico/ganchos/`. Omite el `cd` inicial y `grep` final con salida 1. Al tercer fallo deniega Bash, Edit, Write, MultiEdit, NotebookEdit y Agent hasta la próxima consulta.
  Permite lectura, búsqueda, TaskStop y advisor. Si la transcripción es ilegible, avisa.
- **Emergencia D32**. `~/.config/n8njuridico/advisor-off` deja D32 en modo aviso. Solo el propietario lo gestiona a mano.
  Protege el archivo y su carpeta ante escrituras detectables de Bash, Edit, Write, MultiEdit y NotebookEdit, aun sin transcripción. Rutas dinámicas y scripts externos requieren permisos del sistema.
- **edicion** (PostToolUse Edit|Write): si cambia una página de `docs/conocimiento/paginas/`, regenera el índice.
- **cierre** (Stop): bloquea por falta de documentación acoplada o si falla `saber lint`. Para D33 cuenta
  los commits pendientes desde la marca (o el commit raíz) y pide `node herramientas/codex.mjs auditar`.
  Con encargos activos solo informa de ambas cuentas para D33. Cuenta los worktrees `codex/*`, incluida una
  auditoría `A<nn>-AUDITORIA`, y excluye las ramas cuyo último recibo tiene `REVISION.md`, como T16.
  Bloquea una sola vez (`stop_hook_active`). Ver [[encargos-codex]].
Probar un gancho: `echo '<json>' | node herramientas/gancho.mjs <evento>`; después, un intento real.
