# F0-JUEZB · Retirar todos los enlaces propios si falla la publicación
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0155 y #0156. Primera devolución de F0-JUEZ por coordinación, P1 D32. Parte del diff acumulado de docs/encargos/RECIBOS/20261214_F0-JUEZ/codex.diff en el índice del mismo worktree. El RESULTADO anterior solo recoge el rojo y se agotó el plazo de la sesión. Conserva la verificación del acumulado.

## Lo que hay que hacer

1. En eval/run.ts, comunica a publicarLote cada destino propio en cuanto link termina con éxito dentro de guardarInforme, antes de intentar rm del temporal. Una colisión EEXIST no registra el destino. Propaga el fallo de publicación o de limpieza temporal con la ruta afectada. Si fallan el enlace y su limpieza, conserva los dos errores.
2. Si guardarInforme falla al publicar un definitivo, intenta retirar todos los destinos propios registrados, incluido el recién enlazado aunque haya fallado su limpieza temporal. Si falla alguna retirada, continúa con las demás. Propaga el error original y todos los errores de retirada con sus rutas. Conserva los pendientes de recuperación y los destinos ajenos. El recorrido exitoso conserva nombres, etiquetas y limpieza de pendientes.
3. En tests/eval/run.test.ts usa un lote limpio de tres réplicas v1.2 que en el control sí publica tres definitivos aprobados. Inyecta EACCES solo al retirar el temporal del definitivo r2, tras su link real. Comprueba rechazo, retirada de ambos enlaces y conservación de los tres pendientes con aprobaciones falsas. En otro caso haz fallar también rm del definitivo r1 y comprueba que igualmente se intenta y consigue quitar r2, que se informa de los dos fallos con sus rutas, y que quedan recuperables los pendientes. Mantén la prueba de colisión, los archivos preexistentes y la comprobación de concurrencia del acumulado.
4. En los dos casos de «al fallar r%i conserva las anteriores con sus cargos en Postgres», exige DATABASE_URL y N8N_VERIFICAR === '1' antes de conectar. Conserva la prueba de coste preexistente. Comprueba omisión selectiva con URL ficticia y ejecución con el envoltorio.

## Comprobación previa

Coordinación reprodujo con las funciones reales que link de r2 tiene éxito y rm del temporal falla EACCES. publicarLote había anotado solo r1 y dejaba r2 aprobado de forma aislada. Los dos casos de fallo en r2 y r3 dieron ECONNREFUSED con URL ficticia y sin la marca del envoltorio.

## Archivos que puedes tocar

- `eval/run.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Registra el rojo sobre el acumulado y el verde tras la reparación. Usa solo Postgres efímero del envoltorio.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/eval/run.test.ts -t 'conserva las anteriores con sus cargos en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

El fallo después de enlazar r2 conserva la recuperación completa, retira todos los definitivos propios que el sistema de archivos permita y deja constancia de cualquier retirada fallida. Los dos casos nuevos de Postgres se ejecutan con el envoltorio y se omiten con la URL ficticia. Mutación ≥ 85 % por fuente del acumulado sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
