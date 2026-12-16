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

# F4-METACELDA · Aislar los datos y la identidad de cada llamada

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Pedido 000444 del 17/12. #0284, hallazgo 4 de 235315 sobre 869257b9. Fiabilidad de #0009. Lee docs/encargos/RECIBOS/20261216_F4-METADATOS/REVISION.md y docs/conocimiento/paginas/trampas-encargos.md.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

En src/llm/observacion.ts:23 crea la celda privada sin prototipo desde su construcción, por ejemplo con literal de prototipo nulo tipado localmente o Object.create(null) con tipado Celda y asignación propia de peticion. Ningún acceso heredado a peticion ni datos, incluso después de delete. Mantén el borrado, cierre síncrono, consumo de identidad al primer depósito incluso inválido, conflicto en el segundo y liberación de referencias. Conserva contratos, orden de promesas, proveedor, gasto y recorrido de evaluación. Sin red, mediciones ni dependencias nuevas.

## Comprobación previa

En proceso Node efímero con --import tsx cargué el módulo antes de definir en Object.prototype dos propiedades configurables, escribibles y no enumerables. peticion con la misma referencia p y datos con max_tokens y 77. Una celda nueva sin depósito devuelve esos datos al cerrar. Tras ese cierre, ejecutar un depósito de p con end_turn y 19 y volver a cerrar devuelve 19. En otra celda, depositar null y cero y luego max_tokens y 37 para p devuelve 37 al cerrar. Fallan los tres resultados esperados undefined. Restauré en finally antes de comprobar. Solo reproducido con prototipo alterado.

## Archivos que puedes tocar

- src/llm/observacion.ts
- tests/llm/observacion.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Prueba los tres casos anteriores mediante proceso hijo aislado con process.execPath, --import tsx y código fijo, sin shell, tiempo acotado y sin nuevos ficheros. Importa la fuente del árbol bajo prueba antes de instalar los descriptores. Restaura exactamente en finally y comprueba resultados y rc, distinguiendo fallo de arranque de aserción. Nunca contamines el prototipo del proceso Vitest. Añade control positivo de primer depósito legítimo con null y cero y control tras primer depósito inválido. Mantén pruebas ordinarias de conflicto, identidad, cierre y concurrencia. No presupongas que Stryker propaga instrumentación al hijo, comprueba los resultados reales.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/observacion.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/observacion.ts
git diff --check
git diff --cached --check
```


## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % de observacion.ts con inventario completo. Excluye CompileError, descuenta del numerador muertes solo por timeout incluso Vitest. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura, huella y mutantes vivos. No pares a preguntar.
