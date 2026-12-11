---
titulo: Ahorro de contexto: context-mode y graphify
fuentes: [herramientas/linea.mjs, https://code.claude.com/docs/en/statusline, .graphifyrc, .graphifyignore, .githooks/post-commit, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/CLI.md]
actualizado: 2026-12-11
---

## context-mode (plugin `context-mode@context-mode`, 2.2.12)
- Instalado a nivel de usuario para Claude. En los encargos, Codex va sin él (D22): su CLI solo trae
  `setup`, `doctor`, `upgrade`, `server` y `hook`, y `ctx_execute` existe solo como MCP. `ctx_doctor` en verde el 2026-12-11.
- Regla: toda salida de más de ~20 líneas (tests, logs, JSON, páginas web) por `ctx_execute`/`ctx_batch`,
  imprimiendo solo la conclusión. Lo que se consulta varias veces: `ctx_index` + `ctx_search`.
- Bash directo solo para git de escritura, lanzadores, tests y órdenes sin salida.
- **Al día solo (D21)**: `.claude/settings.json` declara su marketplace con `autoUpdate: true`. Al empezar cada
  sesión, `node herramientas/gancho.mjs inicio` ejecuta `context-mode doctor --agents claude-code --json` y compara
  el plugin y la CLI con npm. Si algo falla o está atrasado, lo avisa con la orden que lo arregla; si todo
  está bien, no dice nada. El check «copy» del doctor se ignora porque mira instalaciones del plugin de otros
  proyectos (hay 60 fijadas en la 2.2.1).
- La CLI global vive en el Node de fnm (`npm install -g context-mode@<versión>`). El 2026-12-11 estaba en la 2.2.1
  y se subió a la 2.2.12.

## Línea de estado (`herramientas/linea.mjs`, `statusLine` en `.claude/settings.json`)
- Primera línea: modelo · rama · commits sin subir · contexto (tokens y % hasta la compactación automática,
  con aviso desde el 80 %) · caché del último mensaje (% leído; tokens leídos, escritos y nuevos).
  Verde, amarillo o rojo según el estado.
- Segunda línea: `ccusage statusline` (coste de la sesión, del día y del bloque), si está instalado.
- Los datos salen del campo `context_window` que Claude Code pasa a la línea (`total_input_tokens`,
  `used_percentage` respecto a la ventana de compactación y `current_usage`); no se lee la transcripción.
  Equivale a la de corpushonduras (`contexto_sesion.py --linea-estado` + `statusline_cache.py` + ccusage).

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
