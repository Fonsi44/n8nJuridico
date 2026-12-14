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

# F0-JUEZC · Completar la limpieza aunque falle la retirada de un pendiente
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0155 y #0156. Tras la segunda devolución, coordinación fijó la regla y el oráculo en tmp_codex/mesa/coordinador/regla-juez.md y regla-juez.cjs. Este encargo aplica esa regla al acumulado de cuatro archivos de F0-JUEZB en el índice del worktree. Lee /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261214_F0-JUEZB/RESULTADO.md para repetir la verificación por tramos.

## Lo que hay que hacer

1. En publicarLote, una vez enlazados los definitivos y retirados sus temporales, intenta retirar cada pendiente propio aunque falle alguna retirada. Si hay fallos, propaga un error de limpieza cuyo mensaje indique «lote publicado» y enumere cada ruta y causa. Conserva los errores originales como causas inspeccionables. Reutiliza falloArchivo para asociar cada causa a su ruta. Si se retiran todos, conserva el resultado normal.
2. En esta fase conserva intactos los definitivos y sus veredictos de lote. El error sigue siendo observable por el llamador y no da pie a repetir ninguna réplica. Mantén el camino anterior a la publicación completa, que retira los definitivos propios, conserva los pendientes y expone las causas. Conserva también los controles de colisión, propiedad, concurrencia y coste del acumulado.
3. En tests/eval/run.test.ts ejecuta un lote limpio y aprobable de tres réplicas v1.2 con archivos reales. Inyecta fallos distintos de retirada para los ocho subconjuntos de sus tres pendientes, incluido el caso sin fallos. En cada caso verifica tres intentos de retirada y tres ejecuciones de réplica en total, con los tres JSON definitivos aprobados e intactos. Solo quedan los pendientes cuya retirada falló, y cualquier archivo preexistente queda intacto. Si hay fallos, comprueba el rechazo, «lote publicado» y cada pareja de ruta y causa original. Si no hay fallos, comprueba el resultado ordinario y la ausencia de pendientes. Inyecta solo la retirada de pendientes, sin llamadas externas ni nuevas pruebas de Postgres.

## Comprobación previa

Coordinación reprodujo siete casos rojos con regla-juez.cjs, uno por cada subconjunto no vacío de fallos. El primer EACCES impide intentar las retiradas restantes y el error no identifica que el lote ya está publicado. Ejecuta las regresiones primero sobre el acumulado y registra el rojo.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Las pruebas existentes de Postgres usan el entorno efímero y conservan sus guardas. Registra el rojo y el verde.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Para eval/judge.ts y eval/run.ts, empieza directamente por los tramos de funciones completas del RESULTADO anterior y ajusta sus límites a la fuente actual. Los dos intentos completos anteriores agotaron el plazo. Ejecuta cada tramo con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate RUTA:INICIO-FIN`, usando la configuración temporal y el límite por mutante del recibo. Coteja por fuente y multiplicidad contra instrumentación completa independiente, incluidos los mutantes multilínea. Informa del porcentaje por fuente, no del promedio de tramos.

## Aceptación

Los ocho subconjuntos cumplen la regla. El error de limpieza distingue un lote ya publicado y conserva todas las rutas y causas, con los definitivos y los veredictos íntegros. Mutación ≥ 85 % por fuente del acumulado sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
