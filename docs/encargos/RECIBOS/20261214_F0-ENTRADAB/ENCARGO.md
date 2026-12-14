# F0-ENTRADAB · Acotar las pruebas POST al Postgres del envoltorio
Complejidad: alta
Carril: A
Skills: superpowers:verification-before-completion

## Antecedentes

Contador de Fase 0, decisión de projectmem evt_c403aeb0c83341c69add, sin incidencia propia. Primera devolución de coordinación. Parte del diff acumulado de docs/encargos/RECIBOS/20261214_F0-ENTRADA/codex.diff en el índice del mismo worktree. Conserva la implementación y la verificación del acumulado.

## Lo que hay que hacer

En tests/server/chat-route.test.ts, en el bucle de los dos casos «POST cuenta antes de reservar y liquida solo lo completado con», exigir en test.skipIf tanto DATABASE_URL como N8N_VERIFICAR === '1'. La condición debe impedir también que se inicialice la fixture pool. Conserva ambos modelos y todas las aserciones de límites y gasto.

## Comprobación previa

Coordinación observó ECONNREFUSED en ambos POST con URL ficticia y N8N_VERIFICAR ausente. Repite con el filtro focal y comprueba que tras la reparación ambos casos aparecen omitidos.

## Archivos que puedes tocar

- `tests/server/chat-route.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Registra el rojo sobre el acumulado y el verde tras la reparación. Usa solo Postgres efímero del envoltorio.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat-route.test.ts tests/llm/provider.test.ts tests/server/deps.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate app/api/chat/route.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/provider.ts
git diff --check
git diff --cached --check
```

## Aceptación

Los dos POST se ejecutan con Postgres efímero y quedan omitidos sin la marca del envoltorio incluso con DATABASE_URL definida. Mutación ≥ 85 % por fuente del acumulado sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
