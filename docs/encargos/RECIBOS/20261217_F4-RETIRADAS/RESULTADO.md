# F4-RETIRADAS

## Skills usadas

- superpowers:test-driven-development para escribir primero los casos de canal y de integración y observar los fallos.
- superpowers:verification-before-completion para exigir resultados actuales, comprobar cada fuente y separar esperas de fallos.
- Las guías locales de encargo e integración son del coordinador. La de cierre remite a este recibo para Codex.

## Bloqueado

Provisional. Mutar run.ts del 291 al 413 y cotejar los tres tramos.

## Cambiado

- src/pipeline/retiradas.ts — canal interno por identidad débil, ciclo de un solo uso y resumen con las ocho causas cerradas.
- src/pipeline/run.ts — toma única al comenzar, recuento al auditar y tras el juez válido, vínculo con la abstención producida y clasificación por LlmRefusalError.
- tests/pipeline/retiradas.test.ts — identidad, colisiones, entrega tardía, aislamiento, reuso y motivos completos.
- tests/pipeline/run.test.ts — comparación del contrato y de las llamadas, motivos, vacío, repetición, errores, rechazo y umbral acumulado.
- tmp_codex/RESULTADO.md — recibo y evidencias de la ejecución.

## Encontrado

- La revisión de METAPRUEBAS se encuentra en docs/encargos/RECIBOS/20261217_F4-METAPRUEBAS/REVISION.md. Falta la ruta indicada del día 16. Leí la del 17, que trata la identidad y el orden de las parejas del informe.
- Sin cambios en contrato, proveedor ni evaluación. Queda para F4-UNION conectar el informe. Los recuentos se limitan a intentos instrumentados. Las 49 abstenciones previas no permiten reconstruir motivos ni inferir cortes, modelo o sitio.
- La primera apertura es dueña del cierre. Una segunda apertura invalida la primera y obtiene un cierre inerte. Dos tomas del mismo ciclo anulan la entrega. Un intento anterior que termine tarde solo conoce su colector separado.
- Sin auditoría completada, rechazo lleva tres nulos. Una auditoría vacía tiene ceros. Tras auditar solo cuentan las retiradas deterministas y la diferencia entre aprobadas y conservadas si el juez entrega una salida válida.
- El entorno de context-mode denegó el socket local de Docker. Para las órdenes con Postgres usé la terminal ordinaria, conservando el verificador, la cola común y sus variables. Las salidas se analizaron en context-mode.

## Órdenes ejecutadas

Cada shell exportó COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Control previo de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. No hubo instalaciones, red, ensayos ni llamadas reales. Salidas en tmp_codex/salidas/ con el nombre de la tanda y extensión .txt.

Consultas locales agrupadas con rc 0 salvo las rutas ausentes ya indicadas. Usé ctx_resume, pwd, mkdir -p tmp_codex/salidas, git status --short --branch, wc, find, ls, head, tail, grep, python3 para lectura y edición, cat para archivos nuevos, git diff --stat, date, node herramientas/pesado.mjs estado, node -v y pnpm -v. Desde el principal, pjm search "F4 retiradas" sin coincidencias. Comparé storeDir en ambos node_modules/.modules.yaml, mismo almacén local v11. Ediciones rc 0.

- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/retiradas.test.ts`
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate RANGO`

| Tanda | rc | Tiempo con cola | Conclusión |
| --- | --- | --- | --- |
| rojo | 1 | 0 s | context-mode sin acceso al socket Docker |
| rojo-terminal | 1 | 182 s | dos suites sin recoger por módulo retiradas ausente |
| rojo-recuentos | 1 | 177 s | 14 fallos y 149 verdes. La comparación incluía el UUID variable del delimitador de evidencia |
| rojo-motivos | 1 | 90 s | 13 fallos y 150 verdes. Normalizado solo el identificador aleatorio en las llamadas comparadas, faltaban los diagnósticos de línea sin marcador, cita inventada y vacío, entre otros |
| verde | 0 | 112 s | dos archivos, 163/163 pruebas |
| verificar | 0 | 171 s | tipos, lint, cobertura y duplicados. 94 archivos, 3618 pruebas pasaron y 4 omitidas. Líneas globales 99,93 % |
| inventario-inicial | 1 | 19 s | Instrumenter ya devuelve los mutantes en formato API. Sobraba toApiMutant() |
| inventario | 0 | 47 s | 47 mutantes de retiradas.ts y 465 de run.ts con instrumentador local 10.1.1 |
| retiradas | 0 | 69 s | src/pipeline/retiradas.ts completa. 47/47, 30 CompileError y 16/17 netas (94,12 %). Sobrevivió el borrado del bloque de colisión, línea 67. Añadí la prueba de doble apertura antes de ejecutar |
| verde-final | 0 | 29 s | 164/164 focales |
| verificar-final | 0 | 91 s | tipos, lint, cobertura y duplicados. 94 archivos, 3619 pasaron y 4 omitidas. Líneas globales 99,93 % |
| retiradas-final | 0 | 101 s | src/pipeline/retiradas.ts completa, 1–88. Inventario 47/47, 30 CompileError, 17 Killed, cero agotados y cero vivos. Neto 17/17 (100 %) |
| run1 | 0 | 160 s | src/pipeline/run.ts:1-200, 192 mutantes, 58 CompileError, 121 Killed, 2 Timeout, 11 vivos. Neto 121/134 (90,30 %) |
| run2 | 0 | 118 s | src/pipeline/run.ts:200-290, 101 mutantes, 45 CompileError, 56 Killed. Neto 56/56 (100 %) |

Ejecuté el inventario antes de mutar con `timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module` mediante entrada estándar. Usé Instrumenter.instrument con mutate=true por separado para cada fuente y sin exclusiones. Guardé los bytes y la lista en tmp_codex/salidas/*.inventario.json. Para cotejar apliqué Counter de Python a inicio y fin (línea y columna convertidas de base cero a uno), operador y reemplazo. Cada aparición cuenta. El neto divide las muertes efectivas por Killed + Survived + NoCoverage + Timeout, sin premiar los agotados de Vitest en Killed. No cuentan errores de compilación o ejecución ni ignorados. Copié cada informe completo con cp reports/mutation/mutation.json a tmp_codex/salidas/<tanda>.json (rc 0). La primera consulta de cotejo en Python falló por Counter.total no disponible (rc 1). Repetida con sum de multiplicidades (rc 0). El mutante de bloque 200:73–206:2 queda fuera de 1-200 por atravesar el límite. Por eso el tramo siguiente empieza en 200. Dividí en el final de collectEvidence para dejar margen a la cola.

Siguiente paso: Mutar run.ts del 291 al 413 y cotejar los tres tramos.
