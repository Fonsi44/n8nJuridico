# F0-CHATB · Conservar el terminal del chat cuando también falla el registro
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0167. Primera devolución en docs/encargos/RECIBOS/20261214_F0-CHAT/REVISION.md. Parte del diff acumulado de F0-CHAT que coordinación dejó en el índice del mismo worktree. Conserva sus cambios.

## Lo que hay que hacer

1. En src/server/chat.ts protege las dos llamadas a registrar('error_inesperado', ...) contra excepciones síncronas. Conserva los sitios y campos fijos actuales. Si registrar lanza, descarta esa excepción y continúa por el mismo camino terminal, sin reintentar ni registrar el fallo del registrador.
2. En tests/server/chat.test.ts fuerza que process.stderr.write lance al registrar y restaura el espía. Si appendExchange rechaza después de obtener la respuesta, verifica un intento de guardado y uno de registro, un único final con el mismo contenido e id, y fin de lectura. Si runQuestion rechaza, verifica un intento de registro, un único error con «No se pudo completar la consulta» y fin de lectura. Si el lector cancela antes del rechazo de appendExchange, espera a observar el intento de registro y comprueba que la tarea no produce un rechazo sin manejar ni intenta reabrir el stream.
3. En la prueba «Postgres revierte la pregunta si rechaza la respuesta y el chat entrega el final», exige DATABASE_URL y N8N_VERIFICAR === '1' en test.skipIf antes de crear cualquier Pool. Mantén el esquema efímero y las comprobaciones de reversión. Ejecuta las dos órdenes focales de abajo y constata que esa prueba se ejecuta con el envoltorio y aparece como omitida con la URL ficticia y N8N_VERIFICAR ausente.

## Comprobación previa

Coordinación reprodujo en tsx con el handler acumulado que appendExchange rechazado seguido de un fallo síncrono de stderr.write produce error en vez de final. El diff del recibo muestra que la prueba de Postgres se habilita con DATABASE_URL sola. Ejecuta las regresiones primero sobre ese diff y registra el rojo de ambos hallazgos.

## Archivos que puedes tocar

- `src/server/chat.ts`
- `tests/server/chat.test.ts`

## Tests

Ejecuta cada orden por separado, con un máximo de cinco minutos. Usa solo Postgres efímero y transporte local. Registra el resultado de las comprobaciones focales en rojo y verde.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat.test.ts -t 'Postgres revierte la pregunta'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/server/chat.ts
git diff --check
git diff --cached --check
```

## Aceptación

El fallo del registrador conserva el final o el error genérico que corresponde y respeta la cancelación. La prueba de Postgres se ejecuta exclusivamente con el envoltorio. Mutación ≥ 85 % en src/server/chat.ts sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
