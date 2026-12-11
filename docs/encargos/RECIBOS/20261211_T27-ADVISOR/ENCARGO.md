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
