# F4-PALANCASRD

## Skills usadas

- superpowers:test-driven-development para reproducir los defectos en RC antes de editar la fuente y repetir el focal tras la reparación.
- superpowers:verification-before-completion para comprobar la entrega con resultados nuevos, inventario y diferencias.
- Revisé la aplicabilidad de encargo-codex. Su cabecera la reserva al coordinador. Esta ejecución tampoco integra la entrega ni cierra la sesión del coordinador.

## Bloqueado

Ningún bloqueo pendiente. El acceso a Docker funcionó por terminal ordinaria. La mutación completa agotó el límite de tiempo y se completó por tramos en la misma cola.

## Cambiado

- eval/copia-articulo.ts conserva el cotejo RC y añade la validación del reparto de búsquedas, del último intento al agotar límites y de la inclusión de textos entre todas las bolsas visitadas.
- tests/eval/copia-articulo.test.ts conserva los 181 casos de RC y añade 60 sobre ambos brazos, selección vigente e histórica, omisiones, empates, ciclos y secuencias de consultas.
- tmp_codex/RESULTADO.md recoge la conciliación y las comprobaciones.

## Encontrado

La copia de RC ya estaba recuperada en el índice al empezar. El SHA-256 del diff facilitado es c8b1f7405a0969b58db42b79f4dbb54366eeb2d7a35882246ef5d2d8b3d9e048. La aplicación inversa en modo comprobación pasó y coincidieron los dos objetos a298afb4 y 3d7ba26c. Se trabajó sobre esos bytes sin reaplicar el parche ni cambiar el índice. Base 5a37b452. Sin cambios en run, plan, select, articulo, par-articulo ni plan-congelado respecto a 5fffefac en la comparación previa.

La versión 4 del cribado coincide en principal, worktree y 5fffefac con SHA-256 ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45. El apartado Comparación recoge #0180. Las dos búsquedas de projectmem no devolvieron coincidencias. Se mantienen los 105 casos, separados primero 5 canarios y después 25 negativos, con 75 ordinarios. No se ejecutó el ensayo. Ninguna comprobación sintética acredita mejora jurídica ni autoriza medición o gasto.

La traza pública contiene únicamente la huella del plan. El cotejo explora repartos posibles de hasta cinco consultas de uno a seis intentos y conserva las salidas admitidas sin búsqueda. Cada estado recuerda el prefijo, las candidatas ya visitadas y las consultas consumidas. Los movimientos obligan a cero resultados anteriores dentro de la consulta. También se respeta que la primera evidencia pone fin a esa consulta. Se reserva una candidata para el último intento útil al alcanzar cinco normas u ocho evidencias. Un desenlace corte por sí solo no agota el límite. Las huellas opacas no prueban resultados ni permiten reconstruir términos.

Solo cuando una inversión obliga a puntuar se comparan los textos a fecha en minúsculas. Cada supercadena aporta una desigualdad débil global. El desempate por ordinal sigue siendo local. Se revisan los bloques ausentes incluso de bolsas vacías, salvo firma y preambulo. Ante empate contradictorio de la versión aplicable de un omitido se invalida conservadoramente. El cálculo de inclusión es cuadrático en el número de textos distintos más la comparación de cada omitido con esos textos. No se certifican la procedencia ni la integridad global de la copia.

RC aceptaba trazas imposibles o les atribuía seleccion_no_vigente. Las pruebas exigen el error técnico neutro sin código y mantienen los controles positivos de la clase y el código exactos. El error tipado sigue fuera de validar, después de cotejar ambas observaciones y la copia completa de las visitas.

## Órdenes ejecutadas

En cada shell se exportaron COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR dentro de tmp_codex. El control de ausencia de .env.local y web/.env.local, incluidos enlaces, dio rc 0 antes de cada verificación. Se usaron dependencias ya instaladas. No se instaló nada. Se conservó la cola compartida sin alterar variables ni permisos. Solo el verificador gestionó Postgres temporal. Registros en tmp_codex/salidas/.

- rc 0 en preparación y consultas agrupadas mediante context-mode. pwd, mkdir -p tmp_codex/salidas, git status -sb, ls, which timeout pnpm, git log -1, git rev-parse --short HEAD, git hash-object, git apply --reverse --check del diff RC, git show, shasum -a 256, git diff --stat y git diff --name-only HEAD.
- rc 0 en tandas de lectura y síntesis con awk, grep, head, tail, sed, cut, sort, uniq, wc y python3. AGENTS, mapa, evidencias, D3/D32/D33, páginas, skills, recibo RC, dictamen D32, sondaRC17, regla-qs17, código, tests, configuración y registros. Los filtros exploratorios sin coincidencias se trataron como vacíos. pjm search "#0180" y pjm search "0180" desde el principal terminaron sin resultados.
- rc 0 en las ediciones con sed, mv, cat y python3. Se guardó la prueba RC en tmp_codex/salidas/test-RC.txt.
- rc 0 en git diff --check y git diff --cached --check.

Órdenes independientes con límite de 280 s y gracia de 8 s. F, V y M corresponden respectivamente a las tres líneas siguientes.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/copia-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-articulo.ts
```

| Orden y registro | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| F rojo | 1 | 0 s | context-mode sin acceso al socket Docker. Se repitió por terminal ordinaria con la misma cola. |
| F rojo2 | 1 | 6 s | 58 fallos esperados y 309 correctas sobre RC. Se aceptó la entrada o se lanzó la clase de selección no vigente. |
| F verde | 0 | 3 s | 367 correctas tras la reparación. |
| V verificar1 | 1 | 8 s | Tipos correctos. ESLint detectó complejidad 15 y 14. Se separaron el cálculo de capacidad y las inclusiones y se reforzaron dos controles. |
| V verificar2 | 0 | 58 s | 94 archivos, 3848 correctas y 4 omitidas. Tipos, lint, cobertura y duplicados superados. Dos coincidencias ajenas en cache/indice y salida. |
| F focal | 0 | 5 s | 369 correctas en los tres archivos. |
| M mutar | 124 | 280 s | Límite externo en 391/590. Se descartó la ejecución parcial. |
| I inventario | 0 | 17 s | La redirección del resumen coincidió con el inventario y alteró el JSON. Lectura python3 rc 1. Se descartó. |
| I generar | 0 | 203 s | Inventario independiente de 590 mutantes con salidas separadas. |
| M parte1 con :1-139 | 0 | 218 s | 158 totales, 53 de compilación, 103 muertos y 2 supervivientes. |
| M parte2 con :139-207 | 0 | 160 s | 164 totales, 14 de compilación, 132 muertos, 14 supervivientes y 4 agotados. |
| M parte3 con :207-270 | 0 | 187 s | 125 totales, 47 de compilación, 71 muertos y 7 supervivientes. |
| M parte4 con :270-384 | 0 | 163 s | 143 totales, 47 de compilación, 91 muertos y 5 supervivientes. |

I ejecutó `timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module -e` con Instrumenter de la instalación local de Stryker sobre la única fuente autorizada, mutate=true, sin exclusiones. Se guardó la proyección en tmp_codex/salidas/inventario.txt con líneas y columnas de inicio y fin en base 1, operador y reemplazo. El resumen de la segunda ejecución quedó en generar.txt. Los tiempos incluyen la espera en la cola.

Para los tramos se añadió a M el sufijo indicado. Las uniones 139, 207 y 270 están en blanco y la fuente termina en 383. Los cuatro pases partieron de las mismas 241 pruebas. Cada cp de reports/mutation/mutation.json a tmp_codex/salidas/parteN-informe.txt dio rc 0. La conciliación con python3 y context-mode dio rc 0. Los cuatro informes contienen solo eval/copia-articulo.ts con contenido idéntico al archivo final. El multiconjunto de posiciones, operadores y reemplazos coincide con el inventario independiente, 590/590, sin faltantes ni sobrantes.

**Mutación neta 397/429 = 92,54 %** sobre eval/copia-articulo.ts, umbral 85 %. Se excluyen 161 errores de compilación. Se mantienen en el denominador 28 supervivientes y 4 agotados, con cero sin cobertura. Ningún agotado se suma al numerador. Cobertura de la fuente en verificar2 según coverage-final.json, 259/259 sentencias, 54/54 funciones y 137/137 ramas.

Conciliación final de archivos con git diff HEAD --name-only, git status --short, git diff --check, git diff --cached --check y shasum -a 256, todos rc 0. Solo hay dos archivos versionables, en estado AM por la recuperación inicial en el índice y la reparación en el worktree. El recibo y los registros quedan en tmp_codex. No se hizo commit.

- eval/copia-articulo.ts SHA-256 59d29939c785cfdb961d12e07ba737fb9f100536044ce3abe5d195168ddca07d
- tests/eval/copia-articulo.test.ts SHA-256 b7e7c2f9796ded5e470b2b1c5d7bfc62407d8678446ee1c9eae20b359495c63c

Siguiente paso: coordinación debe auditar el diff acumulado frente a HEAD y el recibo RD antes de integrar.
