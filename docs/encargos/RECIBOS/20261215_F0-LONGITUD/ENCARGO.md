# F0-LONGITUD · Rechazar longitudes imposibles antes de liquidar
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0190 (P3). Rama nueva desde main por coordinación. Aplica la frontera común de F0-RESERVASD, con tmp_codex/mesa/coordinador/regla-reservas.md como antecedente. El defecto se reprodujo en SQL con una colección manipulada desde JS.

## Lo que hay que hacer

1. En el settle común de createPgSpendStore, tras Array.isArray, lee length una sola vez. Exige un número entero entre 0 y 2³²−1 inclusive, sin coerción. Rechaza longitudes negativas, fraccionarias, no numéricas, no finitas o superiores al límite antes de leer índices, proyectar cargos, enviar SQL o avisar. La misma validación cubre settle directo y reconcile tras confirmar completed. Conserva el mensaje de entrada inválida vigente, la proyección explícita y la atomicidad. Un array vacío válido conserva la liquidación de coste cero. El máximo válido es un límite del tipo array de JS, sin introducir límites de negocio.
2. En la prueba focal usa un Proxy de un array real con cargo de 45 micros. Reproduce el NaN por reconcile antes de editar. Parametriza ambas vías y las clases de entrada inválida, incluidos NaN, ambas infinidades, negativos, fracciones, número entero superior a 2³²−1, cadena numérica, undefined, bigint y objeto con conversión observable. Comprueba lectura única de length, ausencia de coerción y de lectura de índices. Incluye una lectura alternante cuyo primer valor válido se respeta y controles de array vacío y no vacío válidos. Para el límite superior válido, usa un centinela al leer el primer índice y comprueba que alcanza la proyección sin recorrer el resto.
3. En Postgres efímero usa createPgSpendStore y la guarda existente pruebaPg, que exige DATABASE_URL y N8N_VERIFICAR=1. Para ambas vías y cada clase de rechazo comprueba en SQL que persiste la reserva exacta y que ni la tabla de cargos ni los avisos cambian. Corrige la entrada y reintenta con la misma identidad. Comprueba en micros que se asienta una única vez el cargo de 45, se retira la reserva correcta y se avisa una sola vez. Mantén controles anteriores de concurrencia, confirmación y proyección. Sin medición ni API real.

## Comprobación previa

Registra el rojo de #0190 con el almacén real. El Proxy pasa Array.isArray y NaN hace que el bucle recorra cero cargos. La liquidación de la colección vaciada consume la reserva en vez de rechazarla.

## Archivos que puedes tocar

- `src/llm/budget.ts`
- `tests/llm/reserva.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Usa el nombre «longitud de cargos en Postgres» para las pruebas nuevas con guarda.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/reserva.test.ts -t 'longitud de cargos en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
git diff --check
git diff --cached --check
```

## Aceptación

Rojo inicial y verde posterior. Ningún rechazo modifica la reserva, gasto o avisos, y el reintento válido concilia exactamente. Pruebas nuevas omitidas con URL ficticia y sin la marca. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
