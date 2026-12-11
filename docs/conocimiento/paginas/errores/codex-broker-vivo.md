---
titulo: Broker de Codex que queda vivo tras un encargo
patron: codex app-server
causa: El plugin arranca un broker (codex app-server y sus MCP) por cada --cwd y solo lo cierra al terminar la sesión de Claude; cada worktree dejaba uno vivo consumiendo cuota.
arreglo: Lanzar siempre con herramientas/codex.mjs, que llama a sendBrokerShutdown y clearBrokerSession al acabar. Para limpiar a mano, buscar procesos «codex app-server» huérfanos y cancelar con el companion.
actualizado: 2026-12-11
fuentes: [/Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/encargar_codex.py]
---

Visto en corpushonduras (`encargar_codex.py`, comentario de las líneas 298-300). Aquí se evita en
`apagarBroker()` de `herramientas/codex.mjs`; `META.json` registra `broker_cerrado`.
Ver [[encargos-codex]].
