# F0-CORTE · Conciliar el gasto asentado antes de un corte de réplica
Complejidad: alta
Carril: A
Skills: superpowers:verification-before-completion

## Antecedentes

#0156, comprobación pendiente en tmp_codex/mesa/respuestas/20261215-004244-bloque-fase0.md. Rama nueva desde main por coordinación. Solo prueba. Conserva los casos actuales de tests/eval/run.test.ts:845 que cortan al comenzar r2 o r3.

## Lo que hay que hacer

1. Añade casos para r2 y r3 con la misma guarda DATABASE_URL y N8N_VERIFICAR === '1', conEsquemaEval, presupuestoPrueba y una batería sintética local. En cada réplica usa createPgSpendStore y su reserva de 60 micros. En una llamada de prueba por réplica liquida 10 micros en r1, 20 en r2 si se completa y 45 en la réplica elegida para el corte. Fuerza el rechazo fuera del manejo por caso en la lectura final de gasto de esa réplica, después de que settle haya terminado y antes de escribir su informe. Etiqueta los asientos por réplica para poder cotejarlos. Cuenta las liquidaciones y llamadas para comprobar que no se repite ninguna y que tras cortar r2 no empieza r3.
2. En disco real, verifica los pendientes de las completas con su coste por réplica y ambas aprobaciones falsas. Comprueba que la cortada no deja definitivo ni pendiente y que el lote incompleto no se publica. En Postgres verifica una fila de 45 micros para la cortada, el total exacto en micros y el saldo. Para r2 el total es 55 y para r3 es 75. Mantén una reserva ajena de 7 micros, comprueba que es la única que subsiste y que con un tope de 100 los máximos reservables son 38 y 18 respectivamente. Prueba que un micro más se rechaza antes de admitir el máximo.
3. Usa el mismo cotejo exacto para el control negativo: pasa los costes de los pendientes con el aporte parcial omitido y comprueba que la aserción de igualdad falla. Pasa después los costes completos más los 45 micros asentados para comprobar que el cotejo da el total del libro. Obtén importes desde Postgres en micros enteros. No cambies código de producto ni hagas llamadas externas.

## Comprobación previa

La auditoría agrupada observó que la prueba de corte interrumpe al abrir la réplica, antes de generar cargos en ella. La regresión añade el punto de corte posterior al asiento y el control negativo de omitirlo. Registra ambos resultados en el recibo.

## Archivos que puedes tocar

- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Usa solo el Postgres efímero del envoltorio.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'corte tras asentar cargos'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Usa «corte tras asentar cargos» en los títulos nuevos para que el filtro compruebe su omisión fuera del envoltorio.

## Aceptación

Se ejecutan ambos cortes con Postgres efímero y quedan omitidos sin la marca del envoltorio. El libro conserva el gasto parcial y los pendientes solo reflejan las réplicas completas. El control negativo detecta la diferencia y el cotejo positivo reconcilia el libro y el saldo exactos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
