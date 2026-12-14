---
titulo: Ahorro de contexto: context-mode y graphify
fuentes: [herramientas/linea.mjs, https://code.claude.com/docs/en/statusline, .graphifyrc, .graphifyignore, lefthook.yml, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/CLI.md]
actualizado: 2026-12-14
---

## context-mode (plugin `context-mode@context-mode` y CLI global, 2.2.20 el 14/12)
- **Obligatorio para todos** (D22, propietario, 14/12): Claude y subagentes como plugin; Codex como único MCP, aislado
  por `herramientas/ctx-aislado.mjs` ([[ganchos-codex]]).
- Regla: toda salida de más de ~20 líneas (tests, logs, JSON, páginas web) por `ctx_execute`/`ctx_batch`,
  imprimiendo solo la conclusión. Lo que se consulta varias veces: `ctx_index` + `ctx_search`.
- **Al día solo (D21)**: al empezar cada sesión, `gancho.mjs inicio` pasa el doctor y compara plugin y CLI con npm.
  Si van por detrás, avisa y lanza en segundo plano `npm install -g context-mode@<npm>` y la actualización del
  plugin, como mucho cada 30 min (registro en `~/.cache/n8njuridico/ctx-actualizar.log`). Antes solo avisaba, y
  el 14/12 ambos seguían en la 2.2.14 con la 2.2.20 publicada. El check «copy» del doctor se ignora.
- **Code mode de Codex**: astra 6.3 y sol 6.2 trabajan en `code_mode_only` (el modelo escribe JavaScript que llama a
  las herramientas, cargadas bajo demanda), el patrón de «code execution with MCP» de Anthropic. La regla 8f de los
  encargos y la mesa piden agrupar órdenes en un bloque y filtrar dentro de él.
- **Consumo de Codex**: `node herramientas/consumo.mjs [--dia AAAA-MM-DD] [--desde HH:MM]`, por tipo de sesión. El
  14/12: 1.300 M de entrada, el 71 % del repo principal, con 121 k de contexto reenviado por llamada.

## Línea de estado (`herramientas/linea.mjs`, `statusLine` en `.claude/settings.json`)
- Primera línea: modelo · rama · commits sin subir · contexto (tokens y % hasta la compactación automática,
  con aviso desde el 80 %) · caché del último mensaje (% leído; tokens leídos, escritos y nuevos).
  Verde, amarillo o rojo según el estado.
- Segunda línea: `ccusage statusline` (coste de la sesión, del día y del bloque), si está instalado.
- Los datos salen del campo `context_window` que Claude Code pasa a la línea (`total_input_tokens`,
  `used_percentage` respecto a la ventana de compactación y `current_usage`); no se lee la transcripción.
  Equivale a la de corpushonduras (`contexto_sesion.py --linea-estado` + `statusline_cache.py` + ccusage).

## graphify (`graphifyy` 0.9.130 fijada el 14/12, Apache-2.0, en `~/.local/bin/graphify`)
- Grafo sin LLM del código (AST) y de las secciones de los `.md`. Salida en `graphify-out/` (no se versiona).
- Configuración versionada: `.graphifyrc` (presupuesto corto: `query_budget=800`, `query_depth=2`) y
  `.graphifyignore` (fuera datos, dependencias, salidas y `.projectmem/`).
- Se regenera solo tras cada commit y merge (`post-commit` y `post-merge` de `lefthook.yml`).
  A mano: `graphify update .` (0,4 s con el repo actual).
- **Uso**: `graphify explain "<símbolo>"` para ver quién llama a qué cuando el nombre es único; confirmar
  con `rg -n -w`. Para todo lo demás, `rg` directo.
- Por qué tan acotado: en corpushonduras se midió (F0.317) que frente a `rg` perdía 1 de 10 respuestas y
  gastaba un 56 % más de bytes; quedó como recomendado, no obligatorio (D70 allí).
