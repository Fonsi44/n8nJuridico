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

# F0-CONEXION · Retener la reserva cuando se desconoce el coste de la llamada
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
## Antecedentes
#0187. Aplica la regla de conciliación de #0168 a la condición 2 de tmp_codex/mesa/respuestas/20261215-004244-bloque-fase0.md. Rama nueva desde main por coordinación. La documentación oficial de errores no acredita coste cero al desconectar. eval/PRERREGISTRO.md:113 exige reservar por intento y src/llm/budget.ts exige confirmar que la llamada terminó y acreditar sus cargos antes de conciliar.
## Lo que hay que hacer
1. Si request falla con Anthropic.APIConnectionError, incluido APIConnectionTimeoutError, conserva la reserva exacta de ese intento. Deja el libro sin cargo para ese intento hasta confirmación externa. Conserva la política de reintentos, causas seguras y demoras vigentes. Antes de cada nueva llamada exige una reserva distinta, y si no cabe devuelve BudgetExceededError antes de invocar el cliente. Aplica al cliente normal y beta a través de la captura común.
2. Mantén el comportamiento actual para los rechazos HTTP explícitos, incluido HTTP 408 frente al timeout del SDK. En la prueba existente de fallo al liberar usa un rechazo HTTP y conserva las comprobaciones del bloqueo del almacén. Mantén los casos HTTP y sus controles de privacidad. Adapta los casos de conexión para comprobar intento posterior exitoso, agotamiento, denegación por saldo retenido y ausencia de mensaje bruto, cause, credenciales o datos de petición en el error expuesto y el registro.
3. En «conexión con reserva en Postgres», con un esquema aislado y guarda DATABASE_URL y N8N_VERIFICAR === '1', inyecta el cliente del SDK sin red y usa createPgSpendStore. Comprueba en filas y micros enteros que el éxito posterior liquida solo su reserva y que la retención del primer intento reduce el saldo. Comprueba un tope que admite una única reserva y que la siguiente llamada queda denegada mientras el libro sigue vacío. Para recuperar saldo, toma de SQL la identidad exacta (id, micros, at con seis decimales) y llama a reconcile con confirmación simulada externa. Cubre cargo acreditado distinto de cero y coste cero confirmado. Verifica los asientos, el saldo disponible y que una segunda conciliación de esa identidad no duplica el cargo.
4. En tests/llm/reserva.test.ts:653–707 cambia los rechazos ambiguos por un HTTP 500 explícito en los dos controles de liberación. Ajusta la causa esperada a InternalServerError, estado 500. Conserva los casos de uno y tres fallos, reservas distintas, cargo correcto y concurrencia desde otro pool tras liberar. Conserva las guardas existentes y no cambies otras pruebas de reserva.
## Comprobación previa
La captura libera antes de clasificar el error en src/llm/anthropic.ts. Las pruebas actuales esperan esa liberación también al desconectar. Obtén rojo con una regresión que exija la reserva pendiente tras la desconexión y documenta el resultado. Conserva la cobertura previa de HTTP, concurrencia de reservas y liquidación. Usa cargos y errores simulados. Sin llamadas externas, gasto ni medición.
## Archivos que puedes tocar
- `src/llm/anthropic.ts`
- `tests/llm/provider.test.ts`
- `tests/llm/reserva.test.ts`
## Tests
Una orden cada vez, hasta cinco minutos. Usa el Postgres efímero del envoltorio.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/provider.test.ts -t 'conexión con reserva en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/llm/provider.test.ts", "tests/llm/reserva.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```
Si la mutación íntegra excede el límite, divide por tramos de funciones completas con `--mutate src/llm/anthropic.ts:INICIO-FIN`, el mismo envoltorio y la misma configuración focal. Cubre la fuente completa, incluidas las declaraciones fuera de funciones. Coteja el multiconjunto de claves de los tramos contra la instrumentación íntegra, incluidos mutantes multilínea, y descarta recuentos de ejecuciones parciales.
## Aceptación
La reserva de cada desconexión sigue ocupando saldo, las llamadas quedan limitadas por sus propias reservas y la conciliación acredita el coste y recupera solo el saldo correspondiente. Queda omitida la prueba de Postgres sin marca. Exige al menos 85 % de mutantes muertos sobre los puntuables de la fuente, con los tiempos agotados en el denominador y fuera de los muertos. Registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas en tmp_codex/RESULTADO.md con tiempos, códigos de salida y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
