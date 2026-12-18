---
titulo: Gancho del advisor y contador de fallos (D32, T27, T35)
fuentes: [herramientas/lib/advisor.mjs, herramientas/gancho.mjs, herramientas/lib/normas.mjs, .claude/settings.json]
actualizado: 2026-12-18
---

## Consulta vigente

D32 exige advisor vigente para `pnpm eval`, `node herramientas/codex.mjs lanzar` y para editar o confirmar cambios en `docs/DECISIONES.md`, `docs/evidencia/**`, `eval/PRERREGISTRO.md`, `herramientas/**` y `.codex/**` (los dos últimos desde el 14/12: «amplía», tras pasar Claude varias decisiones de herramientas sin consultarlo). Desde el 14/12, `ctx_execute` y `ctx_batch` de context-mode cuentan como Bash para D18 y D32: eran una segunda shell sin control.
Edit, Write, MultiEdit y NotebookEdit resuelven rutas respecto al worktree. Para commits se revisa el índice y lo que añadirían `git add` en la misma orden o `git commit -a`.
En Bash detecta destinos de escritura con redirecciones, `tee`, `sed -i` y rutas literales en `open` de Python.
Emite la orden protegida en una llamada posterior a la consulta, tras recibir la respuesta del advisor.
Solo cuenta una respuesta válida enlazada a su invocación por id en la transcripción.
Si falta y la acción exige consulta, el gancho relee la transcripción cada 100 ms hasta ver
el `tool_use_id` de la acción o llegar a 2 s. Sin id hace hasta tres relecturas cada 300 ms.
Sale en cuanto acredita la consulta. Las demás acciones no esperan.

## Cuándo se conserva la consulta

El texto del propietario la hace caducar. Se excluyen los mensajes `isMeta`, el resumen de
compactación y los avisos de tarea con id conocido de subagente, Bash o `ctx_execute` sin
resultados para D32 (por ejemplo, `lanzar` e `integrar`). Un aviso sin id resoluble sí la anula.
En Bash y `ctx_execute` con `language: "shell"`, tanto el resultado como el aviso de `pnpm verificar`, `eval`, `test`, `mutar`
o `node herramientas/verificar.mjs` la hacen caducar.

Para `lanzar TARJETA` también sirve la última respuesta válida si su fecha es estrictamente
posterior al último commit del `ENCARGO.md` del recibo más reciente de esa tarjeta, aunque
haya mensajes o avisos posteriores. Si falta la fecha, falla Git o hay cambios pendientes
en el encargo, se exige vigencia ordinaria. La excepción solo cubre ese lanzamiento.

## Subagentes (propietario, 18/12)

Con `agent_id` solo vale la transcripción del subagente (`<sesión>/subagents/agent-<id>.jsonl`), no la del padre; si falta, no se lee o el id sale de `[A-Za-z0-9_-]`, cuenta como vacía y deniega lo protegido.
**Criterio:** un subagente nunca es más permisivo que la sesión sin consulta, salvo lo protegido fuera del checkout principal con consulta propia, que pasa. Además se le niegan `pnpm eval` y `codex.mjs lanzar` (el mismo detector del hilo principal) y lo protegido del principal, también por un enlace.
Antes escribí aquí «nunca lanza ni escribe en el principal»: estaba mal. Comparte los huecos del hilo principal (`git -C`, `cp`, envoltorios de `pnpm eval`, mayúsculas) y puede falsificar su transcripción.

## Control de ctx_execute

Con `language: "shell"` se aplican las reglas de Bash, incluida la comprobación del índice
y de lo que entraría en el commit. En otros lenguajes se exige consulta si el código contiene
`codex.mjs lanzar` o `pnpm eval`, o si el destino de una escritura es una ruta protegida.
Reconoce literales y asignaciones simples como `p=R+'docs/DECISIONES.md'; open(p,'w')`.
Mencionar la ruta en el contenido de otro archivo no exige consulta. Las rutas calculadas
pueden escapar al análisis. El gancho del commit sigue comprobando el índice.

## Fallos repetidos

- **fallo** (PostToolUseFailure Bash): cuenta por sesión y clave en `~/.cache/n8njuridico/ganchos/`. La clave incluye el ejecutable, el subcomando, los argumentos posicionales y los selectores de test con su valor (p. ej. `--test-name-pattern` y `-t`). Omite `cd`, redirecciones y filtros como `| tail` o `| grep`. Un `grep` final con salida 1 se ignora. Al tercer fallo deniega Bash, Edit, Write, MultiEdit, NotebookEdit y Agent hasta la próxima consulta.
Permite lectura, búsqueda, TaskStop y advisor. Si la transcripción es ilegible, avisa.

## Emergencia

Si existe `~/.config/n8njuridico/advisor-off` (solo lo crea el propietario), el gancho avisa sin denegar; Claude no puede
crear, cambiar ni borrar ese archivo.

Ver [[ganchos]].
