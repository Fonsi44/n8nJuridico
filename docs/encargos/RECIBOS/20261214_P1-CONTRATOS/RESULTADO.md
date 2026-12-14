# P1-CONTRATOS · Índice v1 por fecha jurídica

Base `f224bb5`, rama `codex/contrato-indice`. Entrega parcial de servidor del 14/12/2026, sin commit.

## Skills usadas

- `superpowers:using-superpowers` para determinar las guías aplicables. Las tres skills del repositorio reservan sus flujos al coordinador o a Claude.
- `superpowers:test-driven-development` para comprobar los dos rojos antes de crear la copia y el consumidor.
- `superpowers:systematic-debugging` para aislar las excepciones de los accesores, el cruce entre configuraciones TypeScript y los fallos de lectura de la copia BOE.
- `superpowers:verification-before-completion` para cotejar bytes, resultados de ambas instalaciones, mutantes y retirada de temporales.

## Bloqueado

**La aceptación literal de todas las órdenes a cero sigue pendiente.** En el entorno del lanzador, la focal web dio 58 aprobadas y 4 fallidas. La suite web dio 640 aprobadas y 8 fallidas. Todas las caídas dieron `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string` al consultar la copia BOE en pruebas existentes. Afectan a `normas` (4), `cita-documento` (2), `copia` (1) y `escrito-nube` (1). Las 52 pruebas nuevas de web pasaron también por separado en ese entorno. No abrí ni edité `web/.env.local`.

Repetí ambas órdenes completas por la cola con una copia BOE de prueba en sendas bases desechables de PostgreSQL, preparada con los XML y metadatos locales. Pasaron **62/62 y 648/648**, respectivamente. Esta ejecución alternativa comprueba el software con una copia aislada. Queda sin acreditar la conexión configurada por el lanzador.

## Cambiado

- `web/lib/nucleo/contrato-indice.ts` reproduce byte a byte la fuente de F1, con Zod como única importación.
- `web/config/indice.ts` añade el proveedor opcional y el consumidor por fecha con validaciones y errores separados, conservando la vía de fichas.
- `web/pruebas/indice-nucleo.test.ts` cubre activación, llamadas, privacidad de errores, formato estricto, intervalos, identidad, orden y mutaciones de la consulta.
- `tests/herramientas/indice-nucleo.db.test.ts` coteja ambas instalaciones y prueba el recorrido JSON de ida y vuelta con el productor SQL real en tres casos aislados.
- `tmp_codex/RESULTADO.md` recoge el alcance, las comprobaciones y la reproducción del ensayo alternativo.

## Encontrado

- La tabla actual recoge F1-INDICE y F1-PROVEEDOR (#0022). Prevalece `copiaDerogada` (#0045). Zod 4.6.7 en ambas raíces. SHA-256 de ambas fuentes `6d0b0db9a1e13e42a89a4741465746751c7d743d50c390d93f92c46b5a08e9c1`. El cotejo se hizo sobre los originales fuera de Stryker.
- La sonda confirmó que ambos accesores atraviesan `safeParse`. Las validaciones y la espera del proveedor tienen ámbitos de captura independientes. Se retienen los valores civiles de fecha y límite antes de llamar y se identifica cada artículo por la pareja serializada. Se conserva el orden y se rechaza toda la lista ante un fallo.
- El import estático de la configuración en la prueba raíz arrastraba el tipo `Ficha` y activaba TS2532 en `web/lib/boe/articulo.ts:25` por `noUncheckedIndexedAccess` del núcleo. La prueba carga esa configuración en ejecución con una firma local basada en el contrato web. La web comprueba el módulo con su propio TypeScript. El cotejo de esquemas conserva imports estáticos. Sin excepciones de compilador ni cambios en la pantalla.
- El productor y el consumidor intercambiaron datos por JSON con PostgreSQL real. Quedaron probados tabla vacía frente a cero coincidencias, cambio de versión el 29 de febrero, copia derogada, marcas antiguas y actualización pendiente, desempate de partes, orden y límite de artículos. El fixture de `tests/indice/copia.ts` deshace los stubs y elimina su esquema en `finally`.
- Solo se consultaron catálogos de bases y nombres de esquemas para verificar la limpieza. Los 52 nombres `web_prueba_*` previos coinciden exactamente con los finales. Ninguna base nueva de las tandas de núcleo quedó presente. Las dos bases de la repetición web, con prefijos `verif_35156_` y `verif_38941_`, desaparecieron. En la última lectura había una base previa y otra con prefijo `verif_41955_` creada después de las tandas de núcleo, mientras esta repetición web usaba la 38941. No se eliminó ningún recurso ajeno.
- El índice localiza artículos. Citar requiere recuperar y verificar la copia histórica. Quedan para A la conexión al buscador y el enlace histórico. Siguen pendientes los contratos del comprobador, eventos del chat y coste. P1-CONTRATOS sigue abierta y los dependientes conservan su estado.

## Órdenes ejecutadas

Desde la raíz, con `TMPDIR="$PWD/tmp_codex"`, límite de 288 s y salidas bajo `tmp_codex/salidas/`. Registro detallado por tanda con órdenes y rc en `tmp_codex/salidas/ordenes.txt`. Los nombres de la primera columna identifican los ficheros de salida.

| Tanda | rc | Orden y resultado |
| --- | ---: | --- |
| Inicio | 0 | `pwd`, `git status --short --branch`, `git rev-parse --short HEAD`, localización de dependencias, herramientas, skills y memoria, `mkdir -p tmp_codex/salidas`. Árbol inicialmente limpio. |
| reglas, skills, docs, guias, referencias, fuentes | 0 | Lecturas con `cat`, `sed`, `head` y `rg` de AGENTS, mapa, trampas, D2/D3/D7/D22/D35, planes, spec, recibos, guías Next, fuentes y pruebas. `rg -i 'P1-CONTRATOS\|versión del índice' docs/`. |
| pjm-* | 0 | Desde el principal, `pjm brief`, `pjm search "P1-CONTRATOS"`, `pjm search "F1-PROVEEDOR"` y `pjm precheck web/config/indice.ts`, cada una con rc 0. |
| aislamiento, entorno, entorno2 | 125, 0, 0 | `docker compose ps --services` no reconoce la opción. `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps --services` confirmó db. La ruta consultada `web/vitest.config.ts` no existe, se leyó `web/vitest.config.mts`. |
| rojo-contrato | 1 | `GIT_DIR=/nonexistent DATABASE_URL='' pnpm test tests/herramientas/indice-nucleo.db.test.ts` falló en colección por el módulo web ausente. |
| rojo-consumidor | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/indice-nucleo.test.ts` dio 52 fallos por `indicePorFecha is not a function`. |
| copia | 0 | `cp src/indice/contrato.ts web/lib/nucleo/contrato-indice.ts`. Ediciones de pruebas y consumidor con apply_patch correctas. |
| previa | 1 | `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e …` con los accesores del encargo, `consulta propaga true` y `respuesta propaga true`. |
| cmp, cmp-final | 0, 0 | `cmp src/indice/contrato.ts web/lib/nucleo/contrato-indice.ts`. |
| sin, sin2 | 0, 0 | `GIT_DIR=/nonexistent DATABASE_URL='' pnpm test tests/herramientas/indice-nucleo.db.test.ts` pasó la matriz y omitió solo los 3 casos de pool en ambas pasadas. |
| con, con2 | 0, 0 | `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/herramientas/indice-nucleo.db.test.ts tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts` dio 19/19 en 3 archivos, cero omisiones en ambas pasadas. |
| verificar, verificar2 | 2, 0 | `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` dio TS2532 inicialmente. Tras separar la carga de configuración, 82 archivos, 1708 aprobadas y 4 omitidas de 1712. Cobertura de líneas 99,96 %, duplicación 0,13 %. |
| focal | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/indice-nucleo.test.ts pruebas/contratos.test.ts pruebas/normas.test.ts` dio 58/62, cuatro fallos SASL. |
| web | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` dio 640/648, ocho fallos SASL. |
| web-nueva | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/indice-nucleo.test.ts` dio 52/52. |
| tipos | 0 | `pnpm -C web typecheck`. |
| lint | 0 | `pnpm -C web lint`. |
| build | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` compiló y generó las páginas. |
| mutar | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/nucleo/contrato-indice.ts,config/indice.ts'` ejecutó 52 pruebas iniciales e instrumentó solo dos fuentes web. |
| mutantes | 0 | Lectura de `web/reports/mutation/mutation.json` con Node. Configuración 32 eliminados de 32 evaluables y 21 CompileError. Contrato 5 de 5 y 3 CompileError. **100 % por archivo**, sin agotados, supervivientes ni mutantes sin cobertura. |
| focal-aislada | 1 | Primer intento de preparar la copia temporal con `node --import tsx -e` y require. El módulo de migración requiere ESM por await de nivel superior. |
| focal-temporal, web-temporal | 0, 0 | Repetición en ESM de las órdenes focal y web, 62/62 y 648/648, sin omisiones. Receta abajo. |
| antes, tras-producto, intermedio, limpieza1, despues, final-bd | 0 | Seis lecturas de `pg_database` y `pg_namespace` con `docker-compose … exec -T db … psql -XAtq`. El diff intermedio de catálogos dio 1 por actividad concurrente. |
| retiro, revisar-bd, limites | 0 | Comparación de nombres con `cmp`, fechas y ausencias con Node, `git diff --check`, `git diff --exit-code -- src`, estado del árbol y finales de línea. La consulta opcional de PID con `ps` fue denegada. La comprobación usó las marcas de tiempo y nombres de los catálogos. |

### Reproducción de la comprobación web aislada

La siguiente orden se ejecutó una vez por cada valor del argumento final, primero la focal indicada y luego la misma orden sin los tres nombres de archivo. La variable de conexión de lectura solo se fija para el proceso hijo y apunta a una base temporal creada y retirada por `producto`. Se mantienen la cola, los controles y los esquemas de pruebas web.

```sh
export TMPDIR="$PWD/tmp_codex"
node herramientas/verificar.mjs producto env TSX_DISABLE_CACHE=1 node --import tsx --input-type=module -e '
const { Pool } = await import("pg")
const { readFileSync } = await import("node:fs")
const { spawnSync } = await import("node:child_process")
const { migrate } = await import("./src/cache/migrate.ts")
const { createPgBoeCopyRepo } = await import("./src/cache/repo.ts")
const { parseMetadata, parseFullText, parseBlock } = await import("./src/sources/boe/parse.ts")
const leer = nombre => readFileSync("tests/fixtures/boe/"+nombre, "utf8")
async function probar() {
 const url = new URL(process.env.DATABASE_URL)
 if(url.host!=="127.0.0.1:5433" || !/^\/verif_[0-9]+_[a-f0-9]+$/.test(url.pathname)) throw Error("Falta base aislada")
 console.log(url.pathname.slice(1))
 const pool = new Pool({connectionString:url.href})
 try {
  await migrate(pool,"db/migrations")
  const repo = createPgBoeCopyRepo(pool)
  const lau = parseMetadata(JSON.parse(leer("lau-metadatos.json")))
  const lo = parseMetadata(JSON.parse(leer("lopdgdd-metadatos.json")))
  await repo.guardar(lau,parseFullText(lau.id,leer("lau-texto.xml")))
  await repo.guardar(lo,[parseBlock(lo.id,leer("lopdgdd-a1-4.xml"))])
 } finally {await pool.end()}
 process.exitCode = spawnSync("bash",["-c",process.argv[1]], {stdio:"inherit",env:{...process.env, WEB_BOE_DATABASE_URL:url.href}}).status ?? 1
}
probar()' "GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/indice-nucleo.test.ts pruebas/contratos.test.ts pruebas/normas.test.ts"
```

Siguiente paso: coordinación debe revisar la conexión BOE de pruebas del lanzador y repetir las dos órdenes web ordinarias, el cotejo y la prueba conjunta en el mismo árbol antes de integrar esta entrega parcial.
