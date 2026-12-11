# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# T27-ADVISOR · Gancho que exige consultar al advisor (D32, D28)

Complejidad: media (lectura de la transcripción y dos ganchos nuevos; sin cambios de producto)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- D32: Claude debe consultar al advisor **antes de interpretar resultados o decidir con datos** y **a la tercera
  repetición de un mismo error**. Hoy la regla no tiene gancho y Claude la olvida; el propietario pide un gancho.
- Los ganchos de Claude reciben por stdin un JSON con `transcript_path` (la transcripción JSONL de la sesión), además
  de `tool_name` y `tool_input`. Ganchos actuales: `.claude/settings.json` → `herramientas/gancho.mjs`
  (`bash`, `herramienta`, `cierre`…), lógica pura en `herramientas/lib/ganchos.mjs` y `normas.mjs`;
  documentación en `docs/conocimiento/paginas/ganchos.md`.
- **Formato real comprobado** en una transcripción de esta sesión: una consulta al advisor es una línea con
  `"type": "assistant"` cuyo `message.content` contiene un bloque
  `{"type": "server_tool_use", "name": "advisor", "id": "srvtoolu_…", "input": {}}`. Un turno del usuario empieza en una
  línea `"type": "user"` cuyo `message.content` es **texto** (no una lista de `tool_result`). Las notificaciones de
  tareas en segundo plano también llegan como texto de usuario y empiezan por `<task-notification>`: **no** abren turno.

## Lo que hay que hacer

1. **Función pura** `advisorEnTurno(lineasJsonl)` en `herramientas/lib/advisor.mjs`: `true` si hay una llamada al
   advisor después del último mensaje de texto del usuario que no sea una notificación de tarea. Tolerante a líneas
   corruptas (se ignoran).
2. **Bloqueo previo a decidir** (PreToolUse, en `gancho.mjs herramienta` y `bash`): si no hay advisor en el turno, se
   **deniega** con un motivo que diga «D32: consulta antes al advisor» cuando la orden es:
   - `pnpm eval` (con cualquier argumento) o `node herramientas/codex.mjs lanzar`;
   - un `git commit` cuyo índice incluya `docs/DECISIONES.md`, `docs/evidencia/**` o `eval/PRERREGISTRO.md`
     (mira `git diff --cached --name-only`);
   - Edit o Write sobre `docs/DECISIONES.md` o `eval/PRERREGISTRO.md`.
3. **Errores repetidos** (PostToolUseFailure para Bash, o PostToolUse con salida de error si el primero no existe en
   esta versión; compruébalo en la documentación de Claude Code instalada o en la transcripción): cuenta los fallos de
   la sesión por **clave de orden** (primer ejecutable + subcomando, p. ej. `pnpm verificar`, `git push`). A la tercera
   vez de la misma clave sin advisor posterior, el siguiente PreToolUse se deniega con «D32: tercer fallo de <clave>;
   consulta al advisor». El contador vive en un archivo de estado por sesión bajo `~/.cache/n8njuridico/ganchos/`
   (por `session_id`), y se reinicia para esa clave cuando hay una consulta al advisor.
4. Sin `transcript_path` legible, el gancho **no bloquea** (avisa): nunca debe dejar a Claude sin poder trabajar por un
   fallo del propio gancho.
5. Registra los ganchos nuevos en `.claude/settings.json` (fusiona, no reemplaces) y documéntalos en `ganchos.md`.

## Archivos que puedes tocar

`herramientas/lib/advisor.mjs` (nuevo), `herramientas/lib/advisor.test.mjs` (nuevo), `herramientas/gancho.mjs`,
`herramientas/lib/ganchos.mjs`, `herramientas/lib/ganchos.test.mjs`, `herramientas/lib/normas.mjs`,
`herramientas/lib/normas.test.mjs`, `.claude/settings.json`, `docs/conocimiento/paginas/ganchos.md`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo, con `node --test`: transcripciones JSONL de prueba **copiadas del formato real** de arriba (turno sin
  advisor → deniega `pnpm eval`; con advisor tras el último mensaje → permite; advisor solo antes del último mensaje →
  deniega; una notificación de tarea no abre turno; línea corrupta → se ignora; sin transcripción → aviso sin bloqueo);
  el contador de errores (tercer fallo → bloqueo; advisor → reinicio).
- Prueba de punta a punta: `echo '<json>' | node herramientas/gancho.mjs herramienta` con un `transcript_path` real
  de prueba, y salida JSON de denegación.
- Órdenes (todas a 0): `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`, y
  `pnpm verificar` (la cola ya es escribible desde tu sandbox).
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto con su test.
- Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (decisión del propietario: la consulta caduca tras cada resultado)

Hoy una consulta vale hasta el siguiente mensaje de texto del usuario; en modo automático eso pueden ser horas. El
propietario decide: **una consulta caduca en cuanto llega un resultado nuevo**. Cuenta como resultado, en la
transcripción:
- un mensaje de texto del usuario (como ahora);
- una notificación de tarea en segundo plano (`<task-notification>` en un mensaje de usuario);
- el `tool_result` de una orden Bash que ejecutó `pnpm verificar`, `pnpm eval`, `pnpm test`, `pnpm mutar` o
  `node herramientas/verificar.mjs` (busca el `tool_use_id` del `tool_use` correspondiente).

`advisorEnTurno` pasa a ser `advisorVigente`: `true` si hay una consulta al advisor posterior al último resultado. Antes
de cambiarlo, **comprueba en la transcripción real** (`transcript_path` de esta misma sesión, en solo lectura) cómo se
guardan las notificaciones de tareas y el feedback del gancho Stop, y ajusta los tests a ese formato real. Tu entrega
anterior está en el worktree sin comitear; parte de ella. Ejecuta tú `node --test herramientas/lib/*.test.mjs`, `pnpm
typecheck`, `pnpm lint` y `node herramientas/saber.mjs lint`, y pega su salida en RESULTADO.md.

## Reapertura 2 (sondas del coordinador que fallan)

Con una transcripción sin consulta al advisor (una línea `{"type":"user","message":{"role":"user","content":"hola"}}`),
estas órdenes se **permiten** y deben **denegarse**. En el momento del gancho `git add` aún no ha corrido, así que
`git diff --cached` está vacío:

- `git add docs/DECISIONES.md && git commit -m x`
- `git add docs && git commit -m x`, `git add -A && git commit -m x` y `git commit -a -m x`, cuando el árbol de trabajo
  tiene cambios (`git status --porcelain`) en `docs/DECISIONES.md`, `docs/evidencia/**` o `eval/PRERREGISTRO.md`
- `cd /ruta && git add docs/evidencia/a.md && git commit -q -m y`
- Un `python3 - <<EOF … open('docs/DECISIONES.md','w') … EOF` o un `sed -i` sobre esas rutas, porque el coordinador
  edita con Python dentro de Bash y el gancho de Edit/Write no lo ve.

Regla: una orden Bash que contiene `git commit` se deniega si las rutas protegidas aparecen en sus `git add` (explícitas o
por directorio que las contenga, `-A`, `.`, `-a`) **y** tienen cambios en el árbol de trabajo o en el índice. Una orden
Bash que escribe en una ruta protegida (redirección, `sed -i`, `tee` o un script que la nombra junto a `open(..., 'w')`)
también. Todo, sin advisor vigente.

**Contador de fallos**, con órdenes reales: casi todas empiezan por `cd /Users/… &&` y muchas acaban en un `grep` que
sale 1 si no encuentra nada. La clave se toma de la orden principal, no de `cd`; un `grep` final sin coincidencias no
cuenta como fallo; tres fallos de órdenes distintas no comparten clave. Un test por caso.

Ejecuta tú `node --test herramientas/lib/*.test.mjs`, `pnpm typecheck`, `pnpm lint` y `node herramientas/saber.mjs lint`
y pega la salida en RESULTADO.md.

**Desactivación de emergencia (decisión del propietario: «solo tú, con un archivo»)**: si existe
`~/.config/n8njuridico/advisor-off`, el gancho del advisor solo **avisa** (no deniega). Lo crea el propietario a mano.
El gancho debe **denegar** cualquier orden Bash o escritura que cree, modifique o borre ese archivo o su carpeta, para
que Claude no pueda desactivarlo. Test de ambos casos. Documéntalo en `ganchos.md`.

## Reapertura 3 (sondas del coordinador con herramientas que no son Bash)

Con `gancho.mjs herramienta`, la transcripción sin advisor y rutas **absolutas** (como las usa Claude):
1. **Fallo**: `Edit` sobre `/Users/fonsi/Documents/n8nJuridico/docs/DECISIONES.md` se **permite**; debe denegarse
   (también `Write`, `MultiEdit` y `NotebookEdit`, y las rutas de `docs/evidencia/**` y `eval/PRERREGISTRO.md`). Normaliza
   la ruta respecto a la raíz del repo.
2. **Exceso**: tras el tercer fallo se deniegan **todas** las herramientas, también `Read`, `TaskStop` y las de búsqueda,
   así que no se puede diagnosticar ni parar una tarea desbocada. Criterio del coordinador: en ese estado se deniegan
   solo las acciones (`Bash`, `Edit`, `Write`, `MultiEdit`, `NotebookEdit`, `Agent`); se permiten la lectura y la
   búsqueda (`Read`, `Grep`, `Glob`, `ctx_search` y similares de solo lectura), `TaskStop` y la consulta al advisor.
   Lista cerrada y explícita, con un test por herramienta.
Pega en RESULTADO.md la salida de `node --test herramientas/lib/*.test.mjs`, `pnpm typecheck` y `pnpm lint`.

## Reapertura 4 (el pre-commit falla: un test depende del .git del repositorio)

El pre-commit verifica una **copia del commit sin `.git`**. Ahí falla `herramientas/lib/advisor.test.mjs:126` («D32
normaliza rutas protegidas absolutas para NotebookEdit»): `fatal: no es un repositorio git`. Los tests no pueden depender
del `.git` del repositorio: si necesitan git, crean su propio repositorio temporal (`git init` en un directorio de
`os.tmpdir()`) o reciben la salida de git inyectada. Reprodúcelo y compruébalo con
`GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` (todo a 0) y con
`echo "refs/heads/main $(git rev-parse HEAD) refs/heads/main 0000000000000000000000000000000000000000" | node herramientas/verificar.mjs push`
tras comitear en tu rama. Pega ambas salidas en RESULTADO.md.
