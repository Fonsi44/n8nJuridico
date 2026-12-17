# F4-PALANCASRC · Cotejo de la copia congelada

## Skills usadas

- superpowers:test-driven-development para corregir los controles, reproducir los fallos sobre RB y pasar de rojo a verde.
- superpowers:verification-before-completion para contrastar resultados, cobertura, inventario de mutación y alcance del diff.
- Revisé la aplicabilidad de las skills del repo. Encargo e integración corresponden a coordinación. Para Codex, cierre-de-sesion remite a este recibo.

## Bloqueado

Ningún bloqueo pendiente. Dos intentos completos y un primer tramo agotaron el límite externo. Se descartaron sus resultados parciales. Los tres tramos definitivos completaron el inventario en la cola compartida.

## Cambiado

- eval/copia-articulo.ts — Descuenta la búsqueda vacía de la capacidad, detecta el filtro explícito con selectBlocks y comprueba una ruta común de selección antes de atribuir una pérdida.
- tests/eval/copia-articulo.test.ts — Corrige el orden de los controles, conserva R y RB y añade casos sintéticos de capacidad, filtro exhaustivo, rutas incompatibles, textos puntuables, empates y ciclos en ambos brazos.
- tmp_codex/RESULTADO.md — Recibo de RC.

## Encontrado

La versión 4 de docs/evidencia/2026-12-14-cribado-articulo.md coincide con 5fffefac y con el principal. SHA-256 ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45. #0180 se recoge en Comparación. Las búsquedas de projectmem por número no devolvieron coincidencias. Se mantienen los 105 casos previstos, con 5 canarios, 25 negativos y 75 ordinarios, sin ejecutar el ensayo.

En 90dfa805 ya estaban preparados los dos archivos de RB. Tanto codex.diff del recibo 20261217_F4-PALANCASRB como git diff --cached dieron e94e055cb5129aee2331e7ff59a988c64a0f0ded102b70d377c2fcb0c82b35c8. git apply --reverse --check pasó y los dos SHA iniciales coinciden con RESULTADO.md de RB. No reapliqué el parche ni cambié el índice. git status --short muestra AM en ambas rutas. git diff HEAD --name-only contiene solo esas dos. No se importó Q ni S.

La sonda y D32 identifican atribuciones erróneas con una pregunta explícita incompatible o una búsqueda vacía. También era imposible el control con copia d,b,u y bolsa u,d sin versión de d. El control corregido usa u,b,d y la variante mantiene u,b,d antes de aplicar preferencias. Se conservó la copia invertida como negativo y se probó la inversión admisible con texto puntuable de una versión suprimida.

La pregunta se contrasta mediante un testigo independiente y el selector real. Si no impone números y todos los órdenes son subsecuencias, se admite la posibilidad de filtro por plan. Una inversión obliga a justificar todas las bolsas por puntuación. Cada texto en minúsculas es un nodo. Los puestos consecutivos imponen puntuación no creciente y las inversiones obligan a descenso estricto. Si desde el extremo inferior se vuelve al superior, hay contradicción. Los ordinales solo se comparan dentro de la norma. No se recuperan términos ni se infieren resultados de las huellas.

Estos controles comprueban condiciones necesarias en datos sintéticos. No acreditan la procedencia de la copia, una mejora jurídica ni autorización para medir. Sin proveedor, credenciales, gasto, base de proyecto ni copias reales. No se cambió el selector, la planificación, el juez ni el verificador.

## Órdenes ejecutadas

Todas las shells usaron el entorno siguiente. Los registros de comprobación se guardaron en tmp_codex/salidas/. Se conservó la cola compartida con su gestor, permisos y variables. El verificador gestiona el Postgres efímero. Ningún test nuevo abre Pg.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
export TMPDIR="$PWD/tmp_codex"
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
```

- rc 0 en preparación y comprobación de entorno. pwd, mkdir -p tmp_codex/salidas, ls, which timeout, git status --short, git rev-parse --short HEAD, git log -1, git apply --reverse --check del recibo, git diff --cached, git diff 5fffefac HEAD sobre la regla, shasum -a 256 sobre diff, índice, regla y fuentes. Dependencias presentes, sin instalación.
- rc 0 en las tandas de lectura y resumen con context-mode, head, tail, sed, grep, awk, wc, cut, sort, uniq, tr, node y python3. Se revisaron AGENTS.md, mapa, páginas, decisiones D3/D32/D33, evidencias, skills, recibo RB, auditoría D32, sondaRB17.ts, regla-qs17.md, contratos y fuentes de evaluación y pipeline, configuración y salidas. pjm brief, pjm search "#0180" y pjm search "0180" desde el principal, solo consulta. Filtros sin coincidencias en las búsquedas de #0180. node herramientas/pesado.mjs estado para observar la cola, rc 0.
- rc 0 en ediciones por python3 y cat de los tests, fuente tras los rojos y recibo. git diff --stat, git diff --cached --stat, git diff HEAD --name-only, git diff --check y git diff --cached --check, rc 0.
- F, V y M se ejecutaron por separado, con el control de .env.local antes de cada orden. Los tiempos de pared incluyen la espera en cola.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/copia-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-articulo.ts
```

| Orden y registro | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| F rojo | 1 | 9 s | 32 fallos y 253 correctas. RB aceptaba incoherencias o atribuía pérdida. |
| F rojo2 | 1 | 11 s | 48 fallos y 253 correctas al separar sondas y ampliar negativos. Fallos de aserción técnica, sin fallos de carga. |
| F verde | 0 | 3 s | 301 correctas en 3 archivos. |
| F focal | 0 | 41 s | Tras extraer la comprobación de ciclos y ampliar exclusiones, 309 correctas en 3 archivos. |
| V verificar | 0 | 75 s | Tipos, lint, cobertura y duplicados superados. 94 archivos, 3788 correctas y 4 omitidas. Las dos coincidencias de duplicados son ajenas al cambio. |
| M mutar | 124 | 280 s | Límite externo en 310/458. Descartado en su totalidad. |
| I generar | 0 | 104 s | Inventario independiente de 458 mutantes en la misma cola. |
| M mutar2 | 124 | 280 s | Límite externo en 419/458. Descartado en su totalidad. |
| M tramo1 con :1-159 | 124 | 280 s | Límite externo en 175/221. Descartado en su totalidad. |
| M parte1 con :1-139 | 0 | 198 s | 157 mutantes, 53 de compilación, 101 muertos y 3 supervivientes. 97,12 %. |
| M parte2 con :139-199 | 0 | 107 s | 150 mutantes, 32 de compilación, 117 muertos y 1 superviviente. 99,15 %. |
| M parte3 con :199-315 | 0 | 103 s | 151 mutantes, 55 de compilación, 85 muertos y 11 supervivientes. 88,54 %. |

En cada tramo se añadió el sufijo indicado a eval/copia-articulo.ts en la orden M. Los tres partieron de 181 pruebas y abarcan toda la fuente. Las líneas de unión 139 y 199 son una línea vacía y un comentario. La última línea de código es la 314.

Conciliación con python3 mediante context-mode, rc 0. Se conservó cada reports/mutation/mutation.json en tmp_codex/salidas/parte{1,2,3}-informe.txt antes de continuar. Cada informe contiene únicamente la fuente autorizada y coincide byte a byte con la actual. Se ajustó la base de línea y columna del instrumentador de cero a uno. La unión como multiconjunto de inicio, fin, operador y reemplazo coincide en 458/458, sin ausencias ni excesos. Para Python 3.9 se sumaron las multiplicidades con sum en lugar de Counter.total, no disponible en esa versión.

Mutación neta de eval/copia-articulo.ts **303/318 = 95,28 %**, umbral 85 %. Se excluyeron 140 errores de compilación. Hubo 15 supervivientes, 0 sin cobertura y 0 agotados. Los agotados contarían solo en el denominador. Sobreviven cambios en el mensaje de la excepción, guarda de array, caché y exigencia de búsquedas (48, 62, 76, 153), valores del testigo (201, 203, 204), ordinal inicial (230), cambio de minúsculas a mayúsculas (232) y comparaciones inclusivas de ordinales (237, 267). No se presupone que sean equivalentes. En particular las pruebas de caja no distinguen todas las diferencias Unicode entre mayúsculas y minúsculas.

I ejecutó timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node -e con createInstrumenter del Stryker local, solo sobre eval/copia-articulo.ts, mutate=true y sin exclusiones. Se guardó la proyección de ubicación, operador y reemplazo en tmp_codex/salidas/inventario.txt.

Cobertura del archivo en coverage/coverage-final.json, 202/202 sentencias, 95/95 ramas y 45/45 funciones.

SHA-256 finales

- eval/copia-articulo.ts, 314 líneas, 2745968685bc0bf8cb90e9fb1cc4e052747242901d6019654230c11abda56ef6
- tests/eval/copia-articulo.test.ts, 794 líneas, 3467340c8480f2166a2f0cfb8ce072fb79952bfe5df5cf55cca413480d09200c

Siguiente paso: auditar el diff íntegro contra HEAD y el recibo de RC antes de decidir la integración.
