# F4-PALANCASUB · Observación de una réplica sintética

## Skills usadas

- superpowers:test-driven-development para reproducir los tres defectos con U intacta y comprobar el arreglo.
- superpowers:verification-before-completion para el focal, la verificación completa sin mutantes, Stryker focal y la conciliación.
- Revisé el alcance de las skills locales. La de cierre remite al ejecutor a este RESULTADO.md. Preparación e integración corresponden al coordinador.

## Bloqueado

El primer intento desde context-mode no pudo acceder al socket Docker de Colima. Repetí desde la terminal autorizada con las mismas variables y cola. El verificador gestionó el Postgres efímero. Ninguna prueba nueva abre Pg.

## Cambiado

- `eval/observacion-articulo.ts` conserva la sesión de U, fija los métodos mediante descriptores y Reflect.apply y comparte entre vista e índice la comprobación de vigencia y la copia validada.
- `tests/eval/observacion-articulo.test.ts` conserva los 41 casos de U, adapta el pool sintético y añade 10 casos sobre el enlace de métodos y el índice.
- `tmp_codex/RESULTADO.md` documenta identificación, decisiones y verificaciones. Los registros de órdenes quedan en `tmp_codex/salidas/`.

## Encontrado

- Base `81931a8f`. La versión 4 coincide con HEAD y con el sello del recibo de U. Último cambio en `5fffefac`, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. #0180 confirma el segundo intento solo si parsePlan devuelve null.
- El recibo principal, la copia entregada y el diff del índice coinciden en SHA-256 `7cec5694d9dab9d19324c4762556bbdf10cf02e66ad7fa62a749be054ddde1b4`. Comprobé la reversibilidad en seco. Los dos añadidos del índice permanecen intactos. Los ajustes de UB quedan en el árbol de trabajo. No apliqué otros diffs.
- En rojo, el enlace interceptado permitió terminar un control que debía fallar. La sustitución desde search dejó a cero las llamadas al original. El barrido detectó consultas iniciadas tras cerrar en las posiciones 2 a 5 y el cierre en vuelo permitió una lectura de rows. El barrido de regresión exige cero inicios tardíos con independencia de la posición.
- En control el adaptador no inspecciona el pool. En variante exige query de datos desde el inicio incluso sin términos y delega solo cuando lo pide el brazo. El adaptador solo ofrece la llamada asíncrona que necesita buscarEnIndice. La conversión a Pool queda dentro de ese límite por la firma del brazo. Se conservan receptor, argumentos, SQL y una sola invocación.
- Las pruebas delegan al buscador real mediante vi.importActual sobre un doble en memoria y restablecen el mock entre casos. La sesión solo observa. No certifica copias, clasifica pérdidas ni estima saldo. Ninguna prueba acredita mejora jurídica ni autoriza medición. Sin ensayos, llamadas a proveedores reales, instalaciones, gasto ni operaciones de escritura de Git.

## Órdenes ejecutadas

Cada shell comenzó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex"`. Sin modificar las variables de la cola compartida. Cada orden pesada se lanzó por separado con límite de 280 s y 8 s de gracia. Los tiempos incluyen la espera en cola.

| Orden o consultas agrupadas | rc | Resultado |
| --- | --- | --- |
| ctx_resume, pwd, mkdir -p tmp_codex/salidas, ls, command -v, node -v, pnpm -v | 0 | Dependencias presentes. Node 24.22.2 y pnpm 12.8.1. |
| git status --short, git log, git rev-parse, git ls-files -s, git show, git diff --stat y --numstat con y sin --cached, shasum -a 256 | 0 | Índice y versión 4 conciliados. |
| git apply --cached --reverse --check sobre codex.diff del recibo principal | 0 | Solo comprobación. |
| find, wc, grep, head, tail, sed y awk sobre instrucciones, skills, guía Vitest de Next, mesa, recibo, documentación, fuentes, pruebas y configuración | 0 | Lectura acotada con context-mode. Guía localizada en el almacén local de Next. |
| Desde el principal, pjm search "#0180", pjm search "0180", pjm search "cribado" | 0 | Las dos primeras búsquedas no encontraron entradas. La tercera recuperó #0180 y su resolución. |
| Python y cat para los cambios y el recibo, análisis de salidas con context-mode, date y node herramientas/pesado.mjs estado | 0 | Solo archivos permitidos y temporales de verificación. |
| ps -p 30494 -o pid,etime,time,stat,comm | 127 | El entorno impidió la consulta de procesos. La cola se consultó con su gestor sin alterar titulares. |
| test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local | 0 | Antes de cada orden pesada. |
| git diff --check | 0 | Limpio. |
| git diff --cached --check | 0 | Limpio. |

### Focal

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/observacion-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`

| Registro | rc | Tiempo | Resultado |
| --- | --- | --- | --- |
| rojo.txt | 1 | <1 s | Permisos Docker en context-mode, sin pruebas. |
| rojo-cli.txt | 1 | 66 s | 9 fallos esperados y 170 verdes, incluidos los casos acumulados. |
| verde.txt | 0 | 3 s | 179 de 179 en tres archivos, 51 del observador. |

### Verificación

`timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`

`verificar.txt` terminó con rc 0 en 49 s. Tipos, lint, cobertura y control de duplicados superados. 95 archivos, 3755 pruebas verdes y 4 omitidas. Los dos duplicados detectados corresponden a otros archivos.

### Mutación

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/observacion-articulo.ts`

| Registro u orden | rc | Tiempo | Resultado |
| --- | --- | --- | --- |
| mutar.txt | 124 | 280 s | Espera en la cola compartida sin llegar a instrumentar. |
| mutar2.txt | 124 | 280 s | Mismo límite antes de instrumentar. No se usó para puntuar. |
| mutar3.txt | 0 | 148 s | Fuente entera de una vez. 51 pruebas focales, 300 mutantes. |
| node --input-type=module con Instrumenter 10.1.1 local | 0 | <1 s | Inventario independiente de la misma fuente en tmp_codex/salidas/inventario.json. |
| python3 con Counter sobre inventario y reports/mutation/mutation.json | 0 | <1 s | Texto de fuente idéntico. Mismas 300 entradas por inicio, fin, operador, reemplazo y multiplicidad tras normalizar posiciones a base cero. Sin faltantes ni sobrantes. |

Solo `eval/observacion-articulo.ts`. De 300 mutantes, 154 no compilaron. Entre los 146 puntuables hubo 133 muertos por pruebas, 12 supervivientes, 0 sin cobertura y 1 agotado. Stryker informa 91,78 %. El neto excluye el agotado del numerador y lo conserva en el denominador, 133/146 = **91,10 %**, superior al 85 %. No se combinaron tramos ni reintentos.

### Conciliación final

Los dos únicos archivos visibles en git status son los dos AM previstos. El índice contiene 268 y 459 líneas de U. El árbol de trabajo añade 29 y retira 16 en la fuente, añade 156 y retira 2 en la prueba. Frente a HEAD quedan 281 y 613 líneas, respectivamente. El recibo y los registros temporales no se incorporaron al índice.

Siguiente paso: auditar en D32 los dos archivos completos del árbol de trabajo, incluidos los ajustes aún sin preparar, antes de integrar.
