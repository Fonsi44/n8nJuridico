# F0-JUEZ · Invalidar con un error técnico y conservar cada réplica
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0155 y #0156. Rigen eval/PRERREGISTRO.md:369-370,412-414 y docs/conocimiento/paginas/metodo-evaluacion.md. Coordinación corrige por separado PRERREGISTRO.md:382,386, reservado por carriles.json. Sin sellar ni cambiar los demás criterios de la beta.

## Lo que hay que hacer

1. En summarize y resumirReplica, invalidar con código 2 desde un error técnico, también en vivo y en búsqueda. Conservar enVivo en la interfaz, el corte BOE, el tratamiento de deriva y canarios, las abstenciones ordinarias, el corte voluntario etapa_busqueda y la parada tras código 2. Ninguna repetición nueva.
2. En ejecutarReplicas, antes de iniciar la siguiente, persistir cada réplica completa en salidaDir con guardarInforme (enlace exclusivo). Para lotes múltiples usar un nombre de recuperación derivado de archivo, acabado en .pendiente, con ambas aprobaciones falsas. Conservarlo si falla la siguiente o falla la publicación. Publicar los JSON definitivos con sus nombres y etiquetas de lote actuales al terminar, retirar solo los pendientes propios una vez publicados todos. Un fallo de escritura se propaga y corta el trabajo. No sobrescribir ni borrar archivos preexistentes.
3. En judge probar 0, 1 y 2 técnicos entre 100 con y sin enVivo. En run sustituir el supuesto de tests/eval/run.test.ts:783-801, comprobar ambas etapas, éxito limpio y parada. En disco real leer r1 al empezar r2 y r2 al empezar r3. Provocar por separado una excepción exterior al manejo por caso en r2 y en r3. Abrir todos los informes completos anteriores, verificar identificador, veredictos, coste y ambos indicadores de aprobación a false, y comprobar que la réplica fallida carece de informe. Forzar una colisión al publicar el JSON definitivo de r2 y comprobar que el archivo previo queda intacto y que siguen legibles los informes de recuperación, incluido el de r2. Probar también el fallo inicial de escritura con una ruta que sea archivo, la limpieza tras publicación completa y dos lotes simultáneos en el mismo directorio.

En al menos un fallo en r3, reutilizar la migración efímera y createPgSpendStore de tests/eval/run.test.ts:577. Comparar el coste de r1 y r2 publicado en recuperación con los cargos asentados por cada réplica en Postgres.

#0155 y #0156 comparten eval/run.ts. Las líneas 382 y 386 ya se han corregido. La recuperación no autoriza repetir ni medir. No publicar como aprobado un lote incompleto.

## Comprobación previa

Observé con Node en eval/judge.ts:252 y eval/run.ts:685 el factor 0.02 y en eval/run.ts:737-751 la única publicación tras el bucle. Comprobación estática. Base 257045e. Ejecuta primero las pruebas nuevas en rojo y registra el motivo antes de corregir.

## Archivos que puedes tocar

- `eval/judge.ts`
- `eval/run.ts`
- `tests/eval/judge.test.ts`
- `tests/eval/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos incluida la cola. Pruebas focales en rojo y verde. Solo Postgres efímero del envoltorio cuando corresponda. Sin mediciones, red externa, API real ni datos privados. Da tiempo propio a las pruebas pesadas.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

Una técnica de 100 invalida. Ante fallo en la tercera siguen legibles las dos primeras. Un lote completo devuelve los mismos JSON que publica. Mutación ≥ 85 % por fuente sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con rc, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
