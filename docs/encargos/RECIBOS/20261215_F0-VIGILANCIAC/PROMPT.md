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

# F0-VIGILANCIAC · Acotar las consultas BOE de cada informe
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-VIGILANCIAB.resultado.md y F0-VIGILANCIAB.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-VIGILANCIAB. D32 confirma la corrección de #0192 y devuelve un P3 de medición. Aplica la regla general de vigilancia, su oráculo, el dictamen F0-VIGILANCIAB.d32.md y el RESULTADO de B facilitados por coordinación.

## Lo que hay que hacer

1. Cada informe refleja exclusivamente la actividad de su ejecución. Al reutilizar el conector conserva su estado terminal y el historial de origen. Si ya está bloqueado, corta antes de validar en búsqueda y en la ruta habitual, sin nuevas llamadas, tiempos, intentos ni id de caso. Con vigilancia, el informe de ese corte lleva consultasBoe vacío. Sin vigilancia conserva la representación anterior.
2. Captura el inicio antes de validar. En cada réplica informa las consultas de la validación común de la ejecución actual seguidas de las de esa réplica, en orden y con multiplicidad. Excluye las consultas previas y las de otras réplicas. Guarda una copia de la ventana para que altas posteriores no cambien lo informado. Conserva el bloqueo sobrevenido durante la validación, sus consultas e intentos actuales y su atribución al caso causante.
3. En TDD añade al caso de reutilización citado en D32 la aserción de consultasBoe vacío, con historial previo no vacío y cero llamadas nuevas. Cruza 403 y 429 con ambas etapas. Añade reutilización sin bloqueo, validación común con consultas, tres réplicas con consultas propias distintas, una vacía, repetidos y alta posterior. Comprueba igualdad exacta del orden y multiplicidad, historial intacto y que el bloqueo durante la validación informa solo la ventana actual. Mantén controles de cortes intencionales y concurrencia. Datos inventados, sin red, coste ni medición.

## Comprobación previa

D32 reprodujo la consulta heredada en la reutilización del acumulado. En mesa, `node tmp_codex/mesa/coordinador/regla-vigilancia.cjs` pasó 27 ventanas sintéticas. Ejecuta el oráculo facilitado y aplica esas propiedades sobre la ruta real de informes.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Postgres efímero a través del envoltorio. Usa el gestor de turnos normal. No definas N8N_PESADO_TITULAR ni N8N_PESADO_PROCESOS en ninguna prueba u orden.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Parte de los cinco tramos del recibo de B, con configuración acumulada y límites ajustados a la fuente final y al tiempo. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Obtén el inventario íntegro del instrumentador con la misma configuración focal. Coteja todos los informes completos por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos los mutantes multilínea.

## Aceptación

Rojo inicial y verde posterior. Cada informe contiene solo sus consultas, con validación común y réplica propia cuando proceda. Los bloqueos previos y sobrevenidos conservan sus efectos y atribución vigentes. El historial compartido, los controles de concurrencia y las pruebas previas quedan comprobados. Mutación ≥ 85 % de muertos sobre puntuables. Los tiempos agotados no acreditan muertes. Registra órdenes, tiempos, recuentos y skills usadas en RESULTADO.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
