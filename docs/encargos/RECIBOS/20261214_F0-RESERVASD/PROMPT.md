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

# F0-RESERVASD · Validar la misma lista de cargos que se va a asentar
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0168. Cierre de la regla de coordinación ampliada en tmp_codex/mesa/coordinador/regla-reservas.md, sección «Frontera común de validación», con oráculo en frontera-reservas.cjs del mismo directorio. Parte del diff acumulado de F0-RESERVASC que coordinación dejó en el índice del worktree.

## Lo que hay que hacer

1. En createPgSpendStore, reconcile comprueba primero completed === true. Si falla, mantiene «Falta confirmar la llamada y sus cargos» sin leer confirmedCharges. Si vale true, lee confirmedCharges una vez y pasa esa referencia exacta a settle. En settle, antes de leer length o proyectar, exige Array.isArray de la referencia recibida para ambas vías. Una no lista se rechaza antes de consultar Postgres. Mantén en reconcile el mensaje «Falta confirmar la llamada y sus cargos» para ese caso. Conserva la proyección por índice, el redondeo, la sentencia atómica y el callback del acumulado.
2. En tests/llm/reserva.test.ts añade a la comprobación de frontera SQL un getter alternante que devuelve primero un cargo válido de 45 micros y luego []. Comprueba una única lectura, una fila de 45 y un aviso de 45n. Incluye la dirección inversa con valor inicial inválido y comprueba que se rechaza sin SQL ni aviso. Con completed distinto de true, el getter debe quedar sin leer. Para settle y reconcile prueba entradas de JavaScript {} y {length: 0}, y conserva [] como confirmación válida de coste cero.
3. En Postgres efímero, con la guarda pruebaPg del acumulado, comprueba que cada entrada no array rechazada deja la reserva exacta de 60 micros disponible para reintentar y mantiene el libro y el callback intactos. Reintenta con el cargo válido de 45 y verifica un asiento y una notificación de 45n, retirada de la reserva y saldo de 55 bajo tope de 100. Prueba también el getter alternante válido en reconcile y verifica el asiento íntegro. Conserva las regresiones de las otras familias y su aislamiento de Postgres.

## Comprobación previa

Coordinación reprodujo con frontera-reservas.cjs la doble lectura de confirmedCharges y la aceptación como vacías de entradas no array antes de proyectar. Ejecuta las regresiones primero sobre el acumulado y registra el rojo de ambos fallos.

## Archivos que puedes tocar

- `src/llm/budget.ts`
- `tests/llm/reserva.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Usa solo Postgres efímero del envoltorio. Registra el resultado focal en rojo y verde.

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

Ambas vías validan la misma lista que proyectan. Una entrada no array deja la reserva intacta para el reintento y el getter válido de lectura única conserva el cargo íntegro. Mutación ≥ 85 % sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
