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

# F0-CUERPO · Retener la reserva si el SDK no puede leer un éxito HTTP
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
## Antecedentes
#0188, P3 del dictamen tmp_codex/mesa/respuestas/20261215-012103-bloque-condiciones.md. Rama nueva desde main por coordinación, conservando F0-CONEXION. La reserva de una llamada con respuesta exitosa ilegible queda ocupada hasta conciliación acreditada.
## Lo que hay que hacer
1. Clasifica el fallo en la frontera de lectura del SDK, común a las llamadas normal y beta. Una opción es distinguir la `APIPromise` real, comprobar la respuesta cruda exitosa con `asResponse()` y acotar la captura al parseo de ese mismo intento. Conserva los dobles que devuelven promesas ordinarias. Exige evidencia de éxito HTTP y fallo de interpretación del cuerpo para la causa nueva. Evita capturar por clase de excepción en toda la petición, duplicar la llamada o alterar el parseo normal.
2. El JSON ilegible de un éxito retiene su reserva sin liquidarla ni crear cargos. Devuelve una causa segura con sitio `conexion`, clase constante y estado HTTP comprobado. No conserves cuerpo, mensaje original, cabeceras, identificadores de petición ni error crudo en el error expuesto o el registro. Conserva la política existente de reintentos. Un fallo de decodificación no es un reintento de conexión. `APIConnectionError` al leer el cuerpo sigue reteniendo su reserva y cada reintento exige otra con saldo suficiente. Los rechazos HTTP explícitos conservan liberación, causas y reintentos. Los fallos internos ajenos a la lectura siguen propagándose según su tratamiento previo. El alcance es el cuerpo ilegible observado y el control de desconexión existente, sin exigir un nuevo validador general del payload.
3. En ambos clientes comprueba un 200 con JSON inválido y un cuerpo que se corta con el SDK real y `fetch` local inyectado. Usa control de éxito válido, rechazo HTTP explícito reintentable y `SyntaxError` de un doble ordinario ajeno a la lectura. Comprueba llamadas y reservas por intento, resultado, diagnóstico seguro y ausencia de centinelas privados. Cubre también un fallo interno posterior a la obtención de datos para acotar la captura.
4. En «cuerpo ilegible con reserva en Postgres», parametriza normal y beta con SDK real, Postgres efímero, esquema aislado y guarda `DATABASE_URL` y `N8N_VERIFICAR === '1'`. Con un tope que admite una única reserva, verifica identidad exacta y micros retenidos, libro vacío, denegación de otra llamada y recuperación tras `reconcile` con cargo acreditado simulado. Coteja el asiento y saldo exactos. Conserva las regresiones de #0187.
## Comprobación previa
Con SDK instalado 1.19.0 y fetch simulado, las rutas normal y beta dieron `SyntaxError` con JSON inválido tras 200, `APIConnectionError` al cortar el cuerpo, `InternalServerError` con HTTP 500 y resolución con JSON válido, cada uno con una sola petición. `src/internal/parse.ts` relanza el error de parseo y clasifica el corte de transporte. `src/core/api-promise.ts` entrega las cabeceras de éxito antes de leer el cuerpo con `asResponse()`. El cliente de producto se configura con `maxRetries: 0`. Reproduce el rojo con el SDK y un cuerpo inválido. Sin red, claves reales, gasto ni medición.
## Archivos que puedes tocar
- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`
## Tests
Una orden cada vez, hasta cinco minutos. Usa el Postgres efímero del envoltorio.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/llm/anthropic-cuerpo.test.ts", "tests/llm/provider.test.ts", "tests/llm/reserva.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```
Si la mutación íntegra excede el límite, divide por tramos de funciones completas con el mismo envoltorio y la misma configuración focal. Cubre todas las declaraciones y coteja el multiconjunto de claves con la instrumentación íntegra, incluidos mutantes multilínea. Excluye ejecuciones parciales.
## Aceptación
Se retiene y concilia la reserva de ambas rutas sin filtrar datos privados. Se conservan el tratamiento HTTP, los reintentos y los fallos internos. Las pruebas nuevas de Postgres se omiten sin la marca. Exige al menos 85 % de mutantes muertos sobre los puntuables, con los tiempos agotados fuera de los muertos. Registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas en tmp_codex/RESULTADO.md con tiempos, códigos y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
