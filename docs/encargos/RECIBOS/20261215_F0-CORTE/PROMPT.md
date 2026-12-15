# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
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
