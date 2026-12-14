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
