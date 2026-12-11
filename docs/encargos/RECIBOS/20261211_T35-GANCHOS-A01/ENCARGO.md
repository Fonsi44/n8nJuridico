# T35-GANCHOS-A01 · Ganchos de D32 y D33 que A01 encontró laxos

Complejidad: media (herramientas; sin producto)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría A01, hallazgos P2 y P3 sobre D32 y D33 (`docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`).

## Lo que hay que hacer

1. **D32**: lee antes, en solo lectura, cómo aparece un resultado real del advisor en la transcripción de esta sesión
   (`/Users/fonsi/.claude/projects/-Users-fonsi-Documents-n8nJuridico/51010a98-0ce1-4d34-8e0d-988a59d33d10.jsonl`) y
   escribe los tests con ese formato. Una consulta solo cuenta si el advisor **respondió sin error** (hay un resultado del advisor que no es
   `advisor_tool_result_error`); una invocación sin respuesta no vale.
2. **D33**: `.projectmem/plan.md` **no** se excluye de la auditoría cruzada (lo edita Claude: son decisiones); sí se siguen
   excluyendo los archivos regenerados.
3. **D33**: `auditado` solo acredita los commits **listados** en el encargo del recibo verificado, no todo el rango.
4. **D33**: un encargo terminado (`META.json` de fin) sin `REVISION.md` **no** cuenta como «en curso» en el gancho de
   cierre.
5. **P3**: la clave del contador de fallos distingue órdenes con el mismo script y argumentos distintos
   (`node uno.mjs a` frente a `node uno.mjs b`).

## Archivos que puedes tocar

`herramientas/lib/advisor.mjs`, `herramientas/lib/auditoria.mjs`, `herramientas/lib/ganchos.mjs`, `herramientas/lib/normas.mjs`, sus `.test.mjs`, `herramientas/gancho.mjs`, `herramientas/codex.mjs`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, a partir de las reproducciones de A01 (guiones en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a01/tmp_codex/salidas/repro/tmp_codex/` y salidas junto a `docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`; léelos y
  conviértelos en tests). Después, el cambio mínimo.
- Los tests no dependen del `.git` del repositorio (`docs/conocimiento/paginas/trampas-encargos.md`).
- Órdenes (todas a 0), con su salida pegada en RESULTADO.md: los tests del área, `pnpm typecheck`, `pnpm lint`,
  `GIT_DIR=/nonexistent` delante de los tests del área, y `pnpm verificar` (la cola es escribible desde tu sandbox).
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (sonda del coordinador: la clave separa demasiado)

Con el punto 5, la clave incluye un hash de la orden entera, así que tres fallos reales de `git push` escritos como
`cd /x && git push > /tmp/a.txt 2>&1`, `cd /x && git push 2>&1 | tail -3` y `git push -q` **no se suman** y el bloqueo de
D32 no salta nunca en la práctica. Regla: la clave = ejecutable + subcomando + **argumentos que no son opciones**,
ignorando el `cd … &&` previo, las redirecciones (`>`, `2>&1`, `< …`), las opciones (`-q`, `--quiet`, `-n 5`…) y los filtros
de salida encadenados (`| tail`, `| head`, `| grep`, `| sed`, `| cut`). Así esas tres formas comparten clave y
`node uno.mjs a` frente a `node uno.mjs b` siguen separadas. La clave se guarda legible, sin hash. Un test por forma.
Lo demás de tu entrega está bien (sondas del coordinador con instantáneas de la transcripción real: permite tras una
consulta respondida, deniega con la invocación sin respuesta, y la consulta desbloquea el estado de tres fallos).
Pega la salida de `node --test herramientas/lib/*.test.mjs`.
