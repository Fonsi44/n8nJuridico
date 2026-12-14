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
