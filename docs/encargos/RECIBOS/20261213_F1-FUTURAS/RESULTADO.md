# F1-FUTURAS · Carga histórica y consulta a fecha

Base de trabajo `90489fe`. PostgreSQL Docker en `127.0.0.1:5433`, base propia `f1_futuras_90489fe_7319` con esquemas aislados. El verificador crea y retira su propia base `verif_*`. Sin consultas a la base del proyecto, APIs ni inventario real.

## Skills usadas

- superpowers:using-superpowers para seleccionar las guías. La skill local encargo-codex excluye al ejecutor y las de integración y cierre corresponden al coordinador.
- superpowers:test-driven-development para reproducir primero el fallo de ejecución directa.
- superpowers:systematic-debugging para distinguir el rechazo ausente, la regla de consola y la diferencia entre las dos invocaciones de Vitest.
- superpowers:verification-before-completion para contrastar PostgreSQL, el proceso real, la suite y los mutantes.

## Bloqueado

Sin bloqueos. Las tres órdenes de aceptación terminaron con rc 0. Ninguna prueba del encargo se omitió.

## Cambiado

- `src/indice/cargar-versiones.ts` añade la guarda de ejecución, valida la URL antes del pool, escribe el total y espera el cierre en finally.
- `tests/indice/cargar-versiones.db.test.ts` cubre la CLI y la búsqueda en la copia de una norma con dos redacciones futuras desordenadas.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance y pruebas.

## Encontrado

Antes del cambio nadie fuera de tests llamaba a `cargarIndiceVersiones` ni a `buscarEnIndice` en src, app, eval o web/lib. Solo aparecían sus definiciones. Por diseño `boe_trozos` sigue sin esas normas mientras sean íntegramente futuras (plan 5, líneas 47–49). Las 68 de #0013 son un antecedente histórico. F0-CONSOLIDACION queda al coordinador.

El caso usa fechas y textos sintéticos, sin atribución jurídica. Se conserva el documento fresco de lau. El histórico vacío da SourceUnavailableError 503. La carga del chat resuelve con cero y deja a1 sin filas. La histórica crea dos partes. El proveedor devuelve cero resultados el 2098-12-31, solo «Garantía inicial» el 2099-01-01 y el 2099-12-31, y solo «Garantía revisada» el 2100-01-01, con fin nulo. Se comparan pasajes, intervalos, claves, huellas, marcas y filas tras repetir la carga. La funcionalidad temporal ya existía.

La primera versión con console.log incumplía tests/core/sin-consola.test.ts. La CLI usa stdout para emitir exclusivamente el rótulo fijo y el total numérico. No se modificó la regla. La prueba fuerza un error SQL 42P01 retirando la tabla del esquema efímero, comprueba los tres cierres y restaura argv y la URL del esquema en finally. La fixture restaura el entorno original.

## Órdenes ejecutadas

Códigos de salida entre paréntesis. Temporales en `TMPDIR=$PWD/tmp_codex`, registros en `tmp_codex/salidas/`, N8N_LIVE=0. Límite de 275 s en las comprobaciones pesadas.

- (0) git status --short, git rev-parse --short HEAD, lectura de AGENTS.md, mapa, trampas, plan, spec, D5/D7, guía Vitest de Next, fuentes y pruebas con cat, head, tail, sed y rg. (0) rg -i 'F1-FUTURAS|#0013' docs/ y rg -n 'cargarIndiceVersiones|buscarEnIndice' src app eval web/lib.
- (0) pjm brief desde el principal. Un bucle inicial pasó la búsqueda como argumento único (2) y falló al redirigir los dos precheck (1). Repetidos individualmente desde el principal, pjm search futuras (0, sin coincidencias) y pjm precheck para ambos archivos (0 cada uno, sin avisos).
- (0) docker ps, node -v, pnpm --version, node herramientas/pesado.mjs estado. (1) ls de dependencias ausentes y pnpm install --offline --frozen-lockfile por verkit ausente. (0) cmp de pnpm-lock.yaml y cp -a ../n8nJuridico/node_modules/. node_modules/ dentro del worktree. pnpm completó la instalación al ejecutar los tests.
- (0) node con pg contra postgres de administración para CREATE DATABASE f1_futuras_90489fe_7319. URL derivada de .env.example comprobando host y puerto, sin imprimir credenciales.
- (1) sed -i incompatible con BSD al preparar imports. Corregido con apply_patch antes de ejecutarse el test en cola (0).
- Orden literal A = `GIT_DIR=/nonexistent pnpm test -- tests/indice/cargar-versiones.db.test.ts tests/indice/proveedor.db.test.ts tests/indice/trozos.test.ts`. Esta versión de pnpm transmite el separador y Vitest ejecuta los 66 archivos.
- (1) A, rojo.txt, 1208 pasan y una omitida. Único rojo en cargar-versiones.db.test.ts:119 al exigir Falta DATABASE_URL, `AssertionError: promise resolved "undefined" instead of rejecting`. (1) A, rojo2.txt, segunda ejecución durante la edición, mismo rojo y regla de consola. La norma futura pasó.
- (0) A sin el separador --, foco.txt, 38 de 38. (1) pnpm verificar --sin-mutantes, verificar.txt, 1209 pasan, una omitida y solo falla sin-consola por indice/cargar-versiones.ts:55.
- (1 esperado) env -u DATABASE_URL TSX_DISABLE_CACHE=1 node --import tsx src/indice/cargar-versiones.ts, Error: Falta DATABASE_URL. (0) node --import tsx --input-type=module con pg, migrate y spawnSync para dos ejecuciones reales en esquema propio, ambas rc 0 y salida exacta «Trozos históricos cargados: 2», proceso.txt.
- (0) A final, verde.txt, 66 archivos, 1210 pasan y una omitida. (0) GIT_DIR=/nonexistent pnpm test tests/indice/cargar-versiones.db.test.ts tests/indice/proveedor.db.test.ts tests/indice/trozos.test.ts tests/core/sin-consola.test.ts, foco2.txt, 39 de 39.
- (0) pnpm verificar --sin-mutantes, verificar2.txt, tipos, lint, cobertura y duplicados superados. 1210 pasan y una omitida. El resumen no identifica la omitida. El caso condicional del llavero de macOS es el candidato por inspección. Las pruebas live están excluidas.
- (0) pnpm mutar --mutate src/indice/cargar-versiones.ts, mutar.txt, solo ese archivo, 100 % frente a 85 % exigido. De 36 mutantes, 29 eliminados, 3 agotaron el tiempo, 4 no compilaron y 0 sobrevivieron. (0) node sobre reports/mutation/mutation.json confirmó los estados.
- (0) node con pg para DROP DATABASE f1_futuras_90489fe_7319. (0) git diff --check y git status --short, solo los dos archivos versionados permitidos. Sin commit ni cambios en package.json.

Siguiente paso: el coordinador añadirá indice:cargar-versiones a package.json y conectará su ejecución diaria a la sincronización del BOE tras una copia correcta.
