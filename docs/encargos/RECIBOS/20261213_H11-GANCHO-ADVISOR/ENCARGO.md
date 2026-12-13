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

1. **Lectura sin carrera.** En `gancho.mjs`, antes de decidir D32: si la entrada trae `tool_use_id`, espera (sondeo
   cada 100 ms, tope 2.000 ms) a que la transcripción contenga ese id; sin `tool_use_id`, una sola relectura tras
   300 ms si la primera da no vigente. Al agotar el tope decide con lo leído. Lógica de espera inyectable para los tests.
2. **Caducidad solo por el propietario o por datos nuevos.** En `estadoAdvisor`, un registro `user` de cadena anula la
   consulta salvo que empiece por `<task-notification>` o por «This session is being continued from a previous
   conversation», o tenga `isMeta: true`. Se mantiene la caducidad por resultados Bash de `bashProduceResultado` y el
   tercer fallo.
3. **Vigencia por encargo para `lanzar`.** `node herramientas/codex.mjs lanzar <TARJETA>` pasa también si la última
   consulta válida (marca `timestamp` del registro del resultado del advisor) es posterior al último commit del
   `ENCARGO.md` de esa tarjeta (`git log -1 --format=%cI -- docs/encargos/RECIBOS/*_<TARJETA>/ENCARGO.md`), aunque
   después hayan llegado avisos o mensajes. Si el ENCARGO tiene cambios sin comitear, no vale esta vía.
4. **Sin hueco por ctx_execute.** `requiereAdvisor` trata `ctx_execute` así: con `language: "shell"`, aplica al `code`
   la misma comprobación que a Bash (lanzar, eval, escrituras y commits de rutas protegidas); con otro lenguaje, exige
   consulta si el código nombra una ruta protegida (`docs/DECISIONES.md`, `eval/PRERREGISTRO.md`, `docs/evidencia/`)
   o contiene `git commit`, `codex.mjs lanzar` o `pnpm eval`.
5. Página `gancho-advisor.md` al día (máximo 60 líneas), con qué se relaja y qué se endurece.

## Comprobación previa

- Rojo actual con datos reales: copia a `tmp_codex/` los registros de la transcripción que te dé el coordinador si los
  hay; si no, construye en los tests registros con la forma real: `{"type":"assistant","message":{"content":[
  {"type":"server_tool_use","name":"advisor","id":"srvtoolu_x"}]}}`, luego
  `{"type":"assistant","message":{"content":[{"type":"advisor_tool_result","tool_use_id":"srvtoolu_x",
  "content":{"type":"advisor_redacted_result"}}]},"timestamp":"…"}` y `{"type":"user","message":{"content":
  "<task-notification>…"}}`. Hoy el tercero anula la consulta.

## Archivos que puedes tocar

`herramientas/lib/advisor.mjs`, `herramientas/lib/advisor.test.mjs`, `herramientas/lib/normas.mjs`,
`herramientas/lib/normas.test.mjs`, `herramientas/gancho.mjs`, `docs/conocimiento/paginas/gancho-advisor.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- `advisor.test.mjs`: aviso de tarea y resumen de compactación no anulan; mensaje del propietario sí; resultado de
  `pnpm verificar` sí; espera hasta ver el `tool_use_id` (con el resultado del advisor escrito «tarde» por un doble de
  lectura) y decide al agotar el tope.
- `normas.test.mjs`: `lanzar X` pasa con consulta posterior al commit del ENCARGO aunque haya avisos después y no pasa
  con consulta anterior o ENCARGO sin comitear; `ctx_execute` shell con `git commit` de `docs/DECISIONES.md` exige
  consulta; `ctx_execute` python que escribe `docs/evidencia/x.md` exige consulta; `ctx_execute` con `rg` no.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- No se toca `advisor-off` ni su protección. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
