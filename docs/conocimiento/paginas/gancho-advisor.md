---
titulo: Gancho del advisor y contador de fallos (D32, T27, T35)
fuentes: [herramientas/lib/advisor.mjs, herramientas/gancho.mjs, herramientas/lib/normas.mjs, .claude/settings.json]
actualizado: 2026-12-11
---

## Consulta vigente

D32 exige advisor vigente para `pnpm eval`, `node herramientas/codex.mjs lanzar` y para editar o confirmar cambios en `docs/DECISIONES.md`, `docs/evidencia/**` y `eval/PRERREGISTRO.md`.
Edit, Write, MultiEdit y NotebookEdit resuelven rutas respecto al worktree. Para commits se revisa el índice y lo que añadirían `git add` en la misma orden o `git commit -a`.
En Bash detecta escrituras a esas rutas con redirecciones, `tee`, `sed -i` y `open` de Python.
Solo cuenta una consulta con respuesta del advisor sin error. Caduca con texto del usuario, notificaciones de tareas o resultados Bash de `pnpm verificar`, `eval`, `test`, `mutar` y `node herramientas/verificar.mjs`, vinculados por `tool_use_id`. El feedback interno de Stop conserva la vigencia.

## Fallos repetidos

- **fallo** (PostToolUseFailure Bash): cuenta por sesión y clave en `~/.cache/n8njuridico/ganchos/`. La clave es ejecutable + subcomando + argumentos que no son opciones, sin `cd`, redirecciones ni filtros (`| tail`, `| grep`…); un `grep` final con salida 1 no es fallo. Al tercer fallo deniega Bash, Edit, Write, MultiEdit, NotebookEdit y Agent hasta la próxima consulta.
Permite lectura, búsqueda, TaskStop y advisor. Si la transcripción es ilegible, avisa.

## Emergencia

Si existe `~/.config/n8njuridico/advisor-off` (solo lo crea el propietario), el gancho avisa sin denegar; Claude no puede
crear, cambiar ni borrar ese archivo.

Ver [[ganchos]].
