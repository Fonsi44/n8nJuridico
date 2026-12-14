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

# F0-RESERVAS · Conciliar reservas abandonadas sin duplicar saldo
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0168. db/migrations/002_llm_spend_reservations.sql conserva id, micros y at. eval/cli.ts:90 y eval/medir-contradicciones.ts:207 suman todas las reservas. Coordinación confirmó la conciliación explícita de la reserva exacta con el cargo real acreditado, sin liberar saldo por antigüedad. Una caída tras una llamada facturable no demuestra saldo libre.

## Lo que hay que hacer

1. En createPgSpendStore hacer que settle compruebe en la misma sentencia la reserva eliminada, incluso con cero cargos. Si no existe, rechazar con Error de mensaje constante «Reserva ausente», sin callback ni cargos. Una excepción SQL revierte la operación. Mantener el redondeo, el bloqueo de reserve y el bloqueo por fallo de liquidación de src/llm/anthropic.ts:189-194.
2. Extraer la liquidación transaccional reutilizable. Ofrecer conciliación explícita desde budget.ts para una reserva identificada por id, micros y at exacto de Postgres (sin truncar a milisegundos). Requerir confirmación externa de que la llamada terminó y de sus cargos reales, o de que no hubo cargo. Una conciliación confirmada sin cargo retira solo esa fila. Con cargos, asentarlos y retirar la fila de forma atómica. Rechazar cualquier discrepancia y segunda liquidación. No liberar por mera antigüedad ni modificar presupuestos. Documentar en RESULTADO la consulta de inventario por antigüedad y el uso de la recuperación sin ejecutarla en datos reales.
3. En tests/llm/reserva.test.ts usar dos conexiones y esquema efímero. Simular pérdida de la sesión tras reserve. Con un tope de 100 micros y una reserva huérfana de 60, conciliar un cargo confirmado de 45. Comprobar que hay 45 micros asentados y que una nueva reserva de 56 se rechaza mientras una de 55 se admite. Con un cargo confirmado de 110, comprobar que se asienta íntegro y se rechaza incluso una nueva reserva de 1. Solo si se confirma cargo cero se recuperan los 60 micros. Probar identidad discrepante, reserva ausente, settle vacío, carrera de liquidación y conciliación, error SQL intermedio, callback y reserva ajena intacta.

Confirmada conciliación explícita atómica por identidad exacta y cargo acreditado, sin liberar saldo por edad. Solo Postgres efímero.

## Comprobación previa

Confirmé con Node en src/llm/budget.ts:80-88 FROM held CROSS JOIN, sin distinguir cero filas de reserva ausente. El cálculo de reserve:61-64 carece de filtro. Comprobación estática. Base 257045e. Ejecuta primero las pruebas nuevas en rojo y registra el motivo antes de corregir.

## Archivos que puedes tocar

- `src/llm/budget.ts`
- `tests/llm/reserva.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos incluida la cola. Pruebas focales en rojo y verde. Solo Postgres efímero del envoltorio cuando corresponda. Sin mediciones, red externa, API real ni datos privados. Da tiempo propio a las pruebas pesadas.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

Conciliación verificable sin doble cargo ni liberación especulativa. Indicar como pendiente cualquier política de caducidad automática, sin inventar un plazo. Mutación ≥ 85 % por fuente sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con rc, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
