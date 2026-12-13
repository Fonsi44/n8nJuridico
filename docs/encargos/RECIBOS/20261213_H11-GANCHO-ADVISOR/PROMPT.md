# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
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

# H11-GANCHO-ADVISOR · D32 sin bloqueos falsos ni consultas repetidas, y sin el hueco de ctx_execute

Complejidad: alta (cambia el control D32 sobre el coordinador; parsea la transcripción de Claude Code)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Propietario (13/12/2026): «revisa también el gancho que te obliga a consultar a tu advisor para que no se repitan
  consultas o sobre consultas, y quede debidamente optimizado cuando más se necesita».
- Control actual: `estadoAdvisor` (`herramientas/lib/advisor.mjs:10-44`), `requiereAdvisor`
  (`herramientas/lib/normas.mjs:281-292`) y su uso en `herramientas/gancho.mjs:86-87,140-170`. Página:
  `docs/conocimiento/paginas/gancho-advisor.md`.
- Medido por el coordinador en la transcripción de la sesión del 13/12/2026 (14.600 registros):
  1. **Bloqueos falsos por lectura temprana.** Dos lanzamientos se bloquearon con la consulta justo antes en la misma
     respuesta (registros `server_tool_use` → `advisor_tool_result` → `tool_use` Bash → «D32: consulta antes»); minutos
     después, `estadoAdvisor` sobre el mismo archivo da `vigente: true`. El gancho lee el JSONL antes de que esté escrito
     el resultado del advisor. Costó dos consultas repetidas.
  2. **Caducidad de más.** Cualquier registro `user` con contenido cadena anula la consulta: en la sesión hay 19
     `<task-notification>` y el resumen de compactación («This session is being continued…»), que no son del
     propietario.
  3. **Hueco.** Las órdenes por `mcp__plugin_context-mode_context-mode__ctx_execute` (código `shell`, `python`…) no pasan
     por `requiereAdvisor`: hoy se comitearon por ahí cambios de `docs/DECISIONES.md` sin consulta vigente. El
     PreToolUse `herramienta` ya recibe esa herramienta (matcher `*` en `.claude/settings.json`).

## Lo que hay que hacer

1. **Lectura sin carrera (hipótesis: el gancho lee el JSONL antes de que se escriba el resultado del advisor).** Solo
   si la orden exige advisor y la primera lectura da «no vigente»: si la entrada del gancho trae `tool_use_id`, relee
   cada 100 ms hasta que la transcripción contenga ese id o pasen 2.000 ms; sin `tool_use_id`, relee hasta 3 veces cada
   300 ms. Sale en cuanto la consulta conste. Nunca espera en una orden que no exige advisor. Espera inyectable.
2. **Caducidad solo por el propietario o por datos nuevos.** En `estadoAdvisor`, un registro `user` de cadena anula la
   consulta salvo: el resumen de compactación (empieza por «This session is being continued from a previous
   conversation»), `isMeta: true`, o un `<task-notification>` cuyo `<tool-use-id>` es de un `tool_use` que **no** es un
   Bash con `bashProduceResultado` (un subagente, un `ctx_execute`, un `lanzar` o `integrar`). El aviso de un Bash con
   resultado (eval, verificar, tests) o con id que no se resuelve en la transcripción sigue anulando: trae datos nuevos.
   Se mantienen la caducidad por resultados Bash de `bashProduceResultado` y el tercer fallo.
3. **Vigencia por encargo para `lanzar`.** `node herramientas/codex.mjs lanzar <TARJETA>` pasa también si la última
   consulta válida (marca `timestamp` del registro del resultado del advisor) es posterior al último commit del
   `ENCARGO.md` de esa tarjeta (`git log -1 --format=%cI -- docs/encargos/RECIBOS/*_<TARJETA>/ENCARGO.md`), aunque
   después hayan llegado avisos o mensajes. Si el ENCARGO tiene cambios sin comitear, no vale esta vía.
4. **Sin hueco por ctx_execute.** `requiereAdvisor` trata `ctx_execute` así: con `language: "shell"`, aplica al `code`
   la misma comprobación que a Bash (lanzar, eval, escrituras y commits de rutas protegidas: un `git commit` cuenta
   solo si el índice o los `git add` de la orden traen una ruta protegida); con otro lenguaje, exige consulta si el
   código nombra una ruta protegida (`docs/DECISIONES.md`, `eval/PRERREGISTRO.md`, `docs/evidencia/`) **y** escribe
   (`open(…, 'w'|'a')`, `writeFileSync`, `write_text`…), o contiene `codex.mjs lanzar` o `pnpm eval`. Es una guarda contra
   descuidos, no contra evasión: dilo así en la página.
5. Página `gancho-advisor.md` al día (máximo 60 líneas), con qué se relaja y qué se endurece.

## Comprobación previa

- Datos reales: `tmp_codex/extracto-transcripcion.jsonl` en tu worktree (estructura de cuatro lanzamientos: tipos, ids
  y `timestamp`, sin texto; los casos 13885 y 14553 se bloquearon con la consulta justo antes; 13927 y 14596
  pasaron). Copia a los tests los registros que necesites. Forma de los registros: `{"type":"assistant","message":{"content":[
  {"type":"server_tool_use","name":"advisor","id":"srvtoolu_x"}]}}`, luego
  `{"type":"assistant","message":{"content":[{"type":"advisor_tool_result","tool_use_id":"srvtoolu_x",
  "content":{"type":"advisor_redacted_result"}}]},"timestamp":"…"}` y `{"type":"user","message":{"content":
  "<task-notification>…"}}`. Hoy el tercero anula la consulta.

## Archivos que puedes tocar

`herramientas/lib/advisor.mjs`, `herramientas/lib/advisor.test.mjs`, `herramientas/lib/normas.mjs`,
`herramientas/lib/normas.test.mjs`, `herramientas/gancho.mjs`, `docs/conocimiento/paginas/gancho-advisor.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- `advisor.test.mjs`: aviso de un subagente o de `lanzar` y resumen de compactación no anulan; aviso de `pnpm verificar` sí; mensaje del propietario sí; resultado de
  `pnpm verificar` sí; espera hasta ver el `tool_use_id` (con el resultado del advisor escrito «tarde» por un doble de
  lectura) y decide al agotar el tope.
- `normas.test.mjs`: una orden que no exige advisor no espera; `lanzar X` pasa con consulta posterior al commit del ENCARGO aunque haya avisos después y no pasa
  con consulta anterior o ENCARGO sin comitear; `ctx_execute` shell con `git commit` de `docs/DECISIONES.md` exige
  consulta; `ctx_execute` python que escribe `docs/evidencia/x.md` exige consulta; `ctx_execute` con `rg` no.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- No se toca `advisor-off` ni su protección. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
