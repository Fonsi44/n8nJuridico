---
titulo: Ganchos del proyecto para las sesiones de Codex (D18)
fuentes: [.codex/hooks.json, herramientas/gancho.mjs, herramientas/lib/normas.mjs, .codex/config.toml]
actualizado: 2026-12-14
---

## Qué se conecta y por qué solo eso

Codex lee `.codex/hooks.json` de cada capa de configuración, y la del proyecto es una de ellas. Presenta `exec_command`
como `Bash` con `tool_input: {command}` y acepta `permissionDecision: "deny"` con motivo, como Claude. Fuente: Context7,
`/openai/codex`, consultado el 14/12/2026.

- **SessionStart** → `gancho.mjs codex-inicio`: inyecta solo lo útil (propietario, 14/12): del `pjm brief`, avisos
  activos, incidencias abiertas y decisiones recientes (`briefCodex`), y el estado del repo sin los planes, con 3
  commits. Pasó de 10.600 a 1.300 caracteres por sesión. La memoria propia de Codex (`~/.codex/memories`, 16.600
  caracteres de varios proyectos) va desactivada en `.codex/config.toml`: aquí la memoria es projectmem y `docs/`.
- **PreToolUse Bash, ctx_execute y ctx_batch** → `gancho.mjs codex`: saca la orden con `ordenDeHerramientaCodex`
  (en `ctx_execute` de otro lenguaje, también sus literales; en `ctx_batch`, los textos de `commands`, que el primer arreglo leía como objetos y dejaba pasar) y aplica `evaluarBashCodex` (`herramientas/lib/normas.mjs`). Deniega git
  destructivo o sin ganchos (`--no-verify`, `LEFTHOOK=0`, `reset --hard` y push forzado; D18) y deniega escribir en el
  interruptor de D32. Reconoce git aunque lo precedan asignaciones (`LANG=C`), `env` con sus opciones, envoltorios
  (`command`, `exec`, `nohup`, `time`, `nice`), una ruta (`/usr/bin/git`) o una subcapa. Antes las asignaciones se
  lo saltaban (A16-03, #0095). Es la misma regla que en Claude.
- **context-mode obligatorio para todos** (propietario, 14/12: «es obligatorio usar context-mode ya sea plugin o mcp»).
  En Codex, el único MCP es context-mode con seis herramientas, arrancado por `herramientas/ctx-aislado.mjs` con el perfil
  `ctx-aislado.sb` de `sandbox-exec`. Sin él, `ctx_execute` salía a internet: la sonda dio HTTP 200, cuando el aislamiento
  de Codex corta la red. Con él no hay red exterior y solo se escribe en el trabajo, en una carpeta de datos propia por
  directorio (`~/.cache/n8njuridico/ctx/`) y en temporales. Sí llega a Postgres local. `lanzar` exige ese único MCP aislado.
  En los worktrees de `lanzar` los ganchos del proyecto no se ejecutan (la aprobación es por ruta), así que allí a
  `ctx_execute` solo lo contiene el perfil; en el checkout principal se comprobó en vivo que D18 lo bloquea (14/12).
  `lanzar` copia la configuración de main al worktree con `skip-worktree` (`sincronizarConfigCodex`) e `integrar` la
  devuelve a la versión comiteada antes de rebasar (`restaurarConfigCodex`): sin eso, el rebase fallaba.
- **Lo que no se aplica a Codex.** La cola por gancho y `run_in_background` para `lanzar` no existen en Codex: con
  ellas el coordinador no podría lanzar. D32 tampoco, porque Codex no tiene advisor. Tampoco el Stop de D33.
  La cola, el 85 % y la verificación siguen en `codex.mjs` y en lefthook, que valen para cualquiera.

## Límites comprobados y pendientes

- **Confianza.** Codex lista los ganchos sin confianza pero no los ejecuta. El propietario los aprueba una vez en Codex.
  Cualquier cambio de `.codex/hooks.json` cambia su huella y los apaga hasta aprobarlos de nuevo.
- **Rutas absolutas al checkout principal.** El gancho no depende del cwd. Si resolviera la raíz desde el cwd, un
  worktree anterior a este cambio ejecutaría un `gancho.mjs` sin la acción `codex`, que sale con 2.
- **Ensayo.** Las 624 órdenes de 75 sesiones del 14/12 no producen ninguna denegación. Se extrajeron de las llamadas
  `exec` (JavaScript que invoca `tools.exec_command`) y no incluyen las órdenes compuestas en variables.
- **Comprobado en vivo (14/12).** Desde una sesión nueva en el checkout principal, con los ganchos aprobados, la llamada
  anidada en `exec` dispara el gancho y `git -C /no-existe commit --no-verify` queda bloqueada. La aprobación se guarda
  por ruta (`[hooks.state."<ruta>/.codex/hooks.json:…"]` en `~/.codex/config.toml`): vale para el checkout principal,
  no para los worktrees de `lanzar`, que no ejecutan estos ganchos.
- **Pendiente.** Comprobar si `apply_patch` llega al gancho y con qué forma.

Prueba manual: `echo '<json>' | node herramientas/gancho.mjs codex`. Ver [[ganchos]] y [[mesa-redactor]].
