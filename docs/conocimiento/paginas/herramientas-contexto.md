---
titulo: Ahorro de contexto: context-mode y graphify
fuentes: [.graphifyrc, .graphifyignore, .githooks/post-commit, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/CLI.md]
actualizado: 2026-12-11
---

## context-mode (plugin `context-mode@context-mode`, 2.2.12)
- Instalado a nivel de usuario; también es MCP de Codex (`~/.codex/config.toml`). `ctx_doctor` en verde el 2026-12-11.
- Regla: toda salida de más de ~20 líneas (tests, logs, JSON, páginas web) por `ctx_execute`/`ctx_batch`,
  imprimiendo solo la conclusión. Lo que se consulta varias veces: `ctx_index` + `ctx_search`.
- Bash directo solo para git de escritura, lanzadores, tests y órdenes sin salida.
- Actualizar: `claude plugin marketplace update context-mode && claude plugin update context-mode@context-mode`
  y reiniciar la sesión.

## graphify (`graphifyy` 0.9.114, Apache-2.0, en `~/.local/bin/graphify`)
- Grafo sin LLM del código (AST) y de las secciones de los `.md`. Salida en `graphify-out/` (no se versiona).
- Configuración versionada: `.graphifyrc` (presupuesto corto: `query_budget=800`, `query_depth=2`) y
  `.graphifyignore` (fuera datos, dependencias, salidas y `.projectmem/`).
- Se regenera solo tras cada commit y merge (`.githooks/post-commit`, `post-merge`; `core.hooksPath=.githooks`).
  A mano: `graphify update .` (0,4 s con el repo actual).
- **Uso**: `graphify explain "<símbolo>"` para ver quién llama a qué cuando el nombre es único; confirmar
  con `rg -n -w`. Para todo lo demás, `rg` directo.
- Por qué tan acotado: en corpushonduras se midió (F0.317) que frente a `rg` perdía 1 de 10 respuestas y
  gastaba un 56 % más de bytes; quedó como recomendado, no obligatorio (D70 allí).
