---
titulo: Ganchos de git y de Claude Code
fuentes: [herramientas/lib/normas.mjs, lefthook.yml, commitlint.config.mjs, herramientas/verificar.mjs, herramientas/lib/verificar.mjs, web/package.json, package.json, stryker.config.json, herramientas/gancho.mjs, herramientas/lib/ganchos.mjs, herramientas/lib/auditoria.mjs, herramientas/codex.mjs, herramientas/tarjetas.json, herramientas/lib/lecciones.mjs, herramientas/lib/advisor.mjs, .claude/settings.json, .github/workflows/verificar.yml, herramientas/pesado.mjs, .github/workflows/mutaciones.yml]
actualizado: 2026-12-18
---

## git (lefthook, `lefthook.yml`; nunca `--no-verify` ni `LEFTHOOK=0`)
- En cada clon: `pnpm exec lefthook install`. `allowBuilds` en `pnpm-workspace.yaml` impide la instalación automática.
- Los ganchos de verificación ejecutan `node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs <modo>` (ver [[cola-pesados]]).
- **pre-commit** → `verificar.mjs commit`:
  - tests de herramientas, `saber lint`, gitleaks y tope de 1 MiB sobre una copia del índice;
  - documentación acoplada (D21): si el commit toca `herramientas/`, `lefthook.yml`, `commitlint.config.mjs`,
    `.claude/`, `.codex/`, `.github/` o `.agents/` (salvo tests), tiene que tocar `docs/` o CLAUDE.md;
  - actionlint para workflows, lychee `--offline` para Markdown y osv-scanner para cada `pnpm-lock.yaml` preparado en la raíz o en `web/`.
- **commit-msg** → commitlint (`config-conventional` con nuestros tipos; un asunto de tarjeta `T01-…: …` se acepta).
- **pre-push** e `integrar` usan `verificar.mjs push` sobre copias de cada commit, con gitleaks hasta ese OID y osv-scanner en ambos lockfiles. Admiten cambios locales.
  Sin huella o marca válida se verifica esa parte. `--forzar-producto` fuerza ambas.
  - **Núcleo**. Todo salvo `docs/` y `web/`. Arranca Docker (`colima start`) para `pnpm verificar` con Postgres temporal, cobertura y Stryker al 85 %.
    Incremental en `~/.local/state/n8njuridico/stryker/incremental.json` (`N8N_STRYKER_INCREMENTAL`). `pnpm mutar` sigue sin incremental por defecto.
    Sin sello válido de las últimas 24 h se repite el núcleo con `--incremental --force`. Solo el éxito renueva `sello-completa.json` (fecha y commit).
    Para forzarla, ejecuta `node herramientas/verificar.mjs mutaciones-completas`.
  - **Web**. Cuentan `web/`, `db/migrations/`, `herramientas/verificar.mjs` y `herramientas/lib/verificar.mjs`. Instalación congelada, tipos, lint, test y build (estos dos por la cola). Sin Playwright.
    De `N8N_WEB_ENV` (por defecto `web/.env.local` del repo principal) solo se copian `WEB_DATABASE_URL` y `WEB_BOE_DATABASE_URL`. Se añade un `WEB_ALMACEN_DIR` temporal propio.
    La copia se borra al salir. Si se mata el proceso puede quedar en `tmp_codex/salidas/`. Al arrancar se borran las de más de un día.
- **CI** (en cada push y PR, sin Stryker; Stryker semanal) → [[ci]].
- **pre-commit**, además: `pjm precheck --level warn` (solo avisa de fallos ya vistos en esos archivos).
- **post-commit / post-merge** → captura de eventos de projectmem y grafo de graphify, en segundo plano.
  `core.hooksPath` deja inactivos los ganchos de `pjm init`.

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
- **inicio** (SessionStart): context-mode al día ([[herramientas-contexto]]), `pjm brief` y planes resumidos con su prioridad (D22).
  Tras compactar, reconstruye del repo los encargos `codex/*` activos, terminados sin revisión, commits y planes de `.projectmem/plan.md`.
- **herramienta** (PreToolUse) deriva Bash a **bash** y aplica la tabla incluso en bypass. Ver [[gancho-advisor]] para D32 y fallos.
  Al editar o usar `codex.mjs` o `git commit`, muestra hasta 5 notas e incidencias abiertas de las rutas, sin bloquear.
  Cada id sale una vez por sesión; vuelve tras compactar.
- **Emergencia D32**. `~/.config/n8njuridico/advisor-off` deja D32 en modo aviso.
  Protege el archivo y su carpeta ante escrituras detectables de Bash, Edit, Write, MultiEdit y NotebookEdit, aun sin transcripción. Rutas dinámicas y scripts externos requieren permisos del sistema.
- **edicion** (PostToolUse Edit|Write): si cambia una página de `docs/conocimiento/paginas/`, regenera el índice.
- **cierre** (Stop): bloquea una vez si falta documentación acoplada o falla `saber lint`.
  Pide `node herramientas/codex.mjs auditar` si D33 supera 50 pendientes o quedan tandas cerradas sin cubrir.
  `auditar` enumera en `Tandas:` del ENCARGO las tandas sin cubrir con todas las tarjetas `hecha` o `retirada`.
  Las cubre la línea exacta `verificado: SÍ` en REVISION.md ([[encargos-codex]]).
  Con PID vivo en `.git/n8n-integrando`, Stop omite D33 y `auditar` se niega.
  `integrar` avisa al retirar huérfanos. Las señales liberan ambos cerrojos.
- **hora** (UserPromptSubmit, SubagentStart): inyecta `TZ=Europe/Madrid date`
Prueba: `echo '<json>' | node herramientas/gancho.mjs <evento>`. Codex: [[ganchos-codex]].
