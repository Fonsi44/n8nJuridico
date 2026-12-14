# F0-RESERVASB · Serializar solo los campos del cargo acreditado
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0168. Primera devolución en docs/encargos/RECIBOS/20261214_F0-RESERVAS/REVISION.md. Parte del diff acumulado de F0-RESERVAS que coordinación dejó en el índice del mismo worktree. Conserva sus cambios.

## Lo que hay que hacer

1. En settle, dentro de createPgSpendStore en src/llm/budget.ts, construir cada objeto que se pasa a JSON.stringify seleccionando explícitamente provider, model, inTok y outTok. Calcular micros con micros(eur, true).toString(). Eliminar el spread del cargo. Conservar la sentencia atómica y el callback tras el asiento. El cambio cubre settle ordinario y reconcile porque llaman al mismo settle.
2. En tests/llm/reserva.test.ts, con conPostgres y la guarda DATABASE_URL y N8N_VERIFICAR === '1', añadir dos casos independientes de conciliación. En cada caso reservar 60 micros con tope de 100 y acreditar 45. En uno adjuntar un toJSON enumerable que devuelve un cargo de importe cero y comprobar que el espía queda a cero llamadas. En el otro adjuntar un campo ajeno enumerable de valor 1n. Para ambos, comprobar que el libro contiene exactamente una fila con provider, model, input_tokens y output_tokens del cargo y 45 micros, que la reserva conciliada desaparece y que onCharge recibe exactamente una llamada con 45n. Verificar el saldo con una nueva reserva de 56 rechazada y una de 55 admitida. Mantener los ensayos existentes de concurrencia y reversión.

## Comprobación previa

Reproduje con Node la proyección por spread del diff acumulado. Un toJSON enumerable cambió 45 micros a cero y un metadato BigInt produjo TypeError al serializar. Ejecuta las dos regresiones con Postgres primero sobre el diff acumulado y registra el rojo de ambas.

## Archivos que puedes tocar

- `src/llm/budget.ts`
- `tests/llm/reserva.test.ts`

## Tests

Ejecuta cada orden por separado, con máximo de cinco minutos. Registra el resultado focal en rojo y verde. Usa solo Postgres efímero del envoltorio.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
git diff --check
git diff --cached --check
```

## Aceptación

Ambas conciliaciones asientan íntegros los 45 micros y conservan el saldo de 55 micros. Las regresiones se ejecutan con Postgres real en el envoltorio. Mutación ≥ 85 % en src/llm/budget.ts sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
