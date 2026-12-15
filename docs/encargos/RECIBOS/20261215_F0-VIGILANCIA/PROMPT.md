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

# F0-VIGILANCIA · Invalidar el lote si la vigilancia del BOE ya está bloqueada
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0192 (P3). Rama nueva desde main por coordinación. Lee docs/encargos/RECIBOS/20261214_F0-JUEZC/RESULTADO.md y docs/encargos/RECIBOS/20261215_F0-CORTE/RESULTADO.md.

## Lo que hay que hacer

1. Si la vigilancia ya está bloqueada cuando la cola va a despachar casos, conserva el estado HTTP como corte de BOE y deja que el resumen invalide la réplica con código 2. Un corte previo sin caso responsable se informa a nivel de réplica, sin atribuirlo a un caso que no se ejecutó. Si el primer corte ocurre dentro de un caso, conserva sus datos y tiempos de acuerdo con la atribución vigente, incluso si termina más tarde que otros trabajadores. Si el bloqueo proviene de fuera de un caso con la cola en marcha, detén nuevos trabajos y conserva los ya completados. Mantén el corte de validación, los reintentos transitorios, el código, la publicación diagnóstica y las reglas de lote de la ruta habitual.
2. En la API real ejecutarReplicas, prepara vigilancia mediante vigilarBoe y un transporte HTTP de prueba. Reproduce el 429 antes de entrar con etapa busqueda. Parametriza 403 y 429 y más de un nivel de concurrencia. Exige cero ejecuciones, cero nuevas peticiones HTTP, cero esperas de reintento, un solo informe diagnóstico con código 2 y motivo HTTP, ningún caso imputado sin ejecución y ninguna réplica posterior. Comprueba el JSON persistido. Conserva como controles el corte atribuido concurrente, un corte de validación, un 5xx transitorio y una vigilancia sana que completa la búsqueda. Datos y transporte inventados. Mantén los casos Postgres existentes con su guarda y compruébalos en el envoltorio.

## Comprobación previa

Reproduce #0192 primero con la llamada pública y una vigilancia bloqueada en memoria. El resumen de busqueda informa código 0 y no incluye corte aunque haya ejecutado cero casos. No llames al BOE ni al modelo.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Postgres efímero solo a través del envoltorio.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```
Empieza por los tramos completos de eval/run.ts del recibo de F0-JUEZC, ajustados a la fuente final, con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:INICIO-FIN` y la configuración temporal y el límite por mutante del recibo. Guarda cada informe y coteja el multiconjunto de ruta, posiciones inicial y final, operador y reemplazo contra el inventario íntegro del instrumentador con la misma configuración. Incluye mutantes multilínea y excluye informes incompletos.

## Aceptación

Rojo inicial y verde posterior. El corte ya presente produce una réplica inválida con diagnóstico y sin trabajo ni réplicas posteriores. Se conservan atribución concurrente y controles previos. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
