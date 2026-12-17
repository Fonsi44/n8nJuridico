# F4-PALANCASQB · Admisibilidad de las bolsas

## Skills usadas

- superpowers:test-driven-development para reproducir los tres contraejemplos contra Q antes de cambiar la fuente, comprobar el motivo del rojo y pasar al verde.
- superpowers:verification-before-completion para revisar salidas, códigos, inventario de mutación y alcance final.
- Revisé la aplicabilidad de las skills del repositorio. La preparación e integración son del coordinador y el cierre de Codex corresponde a este recibo.

## Bloqueado

El primer intento focal en context-mode no pudo abrir el socket de Docker de Colima. Repetí mediante la terminal ordinaria autorizada y analicé los registros con context-mode. El verificador gestionó el Postgres efímero. Ninguna prueba añadida abre conexiones.

## Cambiado

- `eval/cribado-articulo.ts` conserva el clasificador de Q y comprueba el límite por intento, los dos ids excluidos y el orden base de todas las bolsas antes de aplicar preferencias o calcular filas.
- `tests/eval/cribado-articulo.test.ts` corrige la expectativa de cinco visitas, conserva los casos acumulados y añade regresiones sintéticas en los dos brazos.
- `tmp_codex/RESULTADO.md` recoge antecedentes, decisiones y verificación.

## Encontrado

- HEAD `6a354c13638c5f88d07d5fb90dd74f8e4a45b457`. Versión 4 sellada en `5fffefac`, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`, idéntica en principal y worktree. Sin diferencias desde ese commit en el documento, src, eval, tests, herramientas, package.json ni pnpm-lock.yaml en HEAD. La aclaración #0180 se consultó en la regla sellada.
- El diff de Q del principal coincide con `6c41a0ac2c7f9602229efa339e3d330a6598a7570cc54dc78566d41460f9c93b`. Sus únicos dos archivos ya estaban recuperados íntegramente en el índice y el árbol al empezar. Comprobé los blobs `0f2702e4` y `e930d969` y la aplicabilidad inversa sin modificar el índice. La reparación se suma en el árbol. Para auditar el acumulado hay que comparar contra HEAD.
- D32 de Q y sondaQ17 reproducidos con datos inventados. Con una búsqueda, cinco candidatas con tres bolsas vacías pasaban. También pasaban B/firma en bolsa, oro y copia y la inversión 2,1,3 sin términos. En rojo faltaba ErrorOrdenArticulo en los tres casos. El rechazo no produce clasificación ni sustituye casos.
- El máximo de cinco del esquema se combina con tres por intento registrado, incluidas huellas repetidas. La validación recorre la bolsa completa incluso sin oro y después del último elegible que cabe. El orden de copia admite huecos y reinicia el ordinal por norma. Las exclusiones son literales. Con términos se admite otra ordenación y la variante puede adelantar preferencias. Sigue siendo inválido visitar otra norma después de agotar las ocho plazas.
- Se mantienen externos el cotejo del par, la comprobación de la copia y la preparación del oro. Sin ensayos, proveedores, instalaciones ni gasto. Estas pruebas sintéticas no acreditan mejora jurídica ni autorizan medición.

## Órdenes ejecutadas

Cada shell empezó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"` (rc 0). Se mantuvo la cola compartida, gestor, permisos y variables heredadas. Cada orden pesada se ejecutó por separado con 280 s de límite y 8 s de gracia. Registros en `tmp_codex/salidas/`.

- rc 0 en ctx_resume, pwd, mkdir -p tmp_codex/salidas, git status --short, git log, git rev-parse, git ls-files -s, git diff --stat, git diff --numstat y variantes --cached y HEAD. rc 0 en shasum -a 256, git apply --reverse --check sobre codex.diff de Q y git diff --exit-code 5fffefac HEAD para la compatibilidad indicada.
- rc 0 en lecturas y filtros locales mediante ctx_execute con ls, which, wc, cat, head, tail, sed, grep, awk, find, cut, sort, uniq y node herramientas/pesado.mjs estado. Una búsqueda inicial de D3/D32/D33 como encabezados dio rc 1, se localizaron como filas de tabla (rc 0). Desde el principal, pjm search "#0180" sin coincidencias. Node v24.22.2 y pnpm 12.8.1 (rc 0). Ediciones por apply_patch correctas.
- Lecturas de AGENTS.md, docs/README.md, evidencia del cribado y diagnóstico, DECISIONES, metodo-evaluacion, trampas-encargos, guía Vitest instalada, recibo, dictamen y sonda de Q, contratos y productores citados.
- Antes de las tandas, rc 0 en `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3`.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/cribado-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts
```

| Registro | Orden | rc | Tiempo total | Resultado |
| --- | --- | ---: | ---: | --- |
| rojo | focal en context-mode | 1 | 1 s | Permiso de Docker, sin ejecutar tests |
| rojo-terminal | focal sobre Q | 1 | 23 s | 9 fallos por ausencia de excepción, 229 pasan |
| verde | focal | 0 | 74 s | 238/238, 3 archivos |
| verificar | verificar --sin-mutantes | 0 | 52 s | Tipos y lint correctos, 94 archivos, 3710 pasan y 4 omitidas, 2 clones fuera del encargo |
| mutar | mutar completa | 124 | 280 s | Límite de la orden con 280/363 procesados, descartado |
| mutar2 | mutar completa | 124 | 281 s | Límite con 348/363, descartado |
| tramo1 | mutar con sufijo :1-123 | 0 | 219 s | 167 registros, 122 muertes, 1 superviviente, 44 errores de compilación |
| tramo2 | mutar con sufijo :123-228 | 0 | 176 s | 196 registros, 135 muertes, 1 superviviente, 60 errores de compilación |
| inventario | instrumentación local y cotejo con Node | 0 | 157 s | 363/363, igualdad exacta y fuente actual |

No quedan bloqueos de verificación. Los tiempos incluyen la espera en la cola. Las órdenes por tramos fueron independientes y usaron la misma configuración y 110 pruebas focales de la fuente.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:1-123
cp reports/mutation/mutation.json "$S/tramo1.json"
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:123-228
cp reports/mutation/mutation.json "$S/tramo2.json"
timeout -k 8 280 env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --input-type=module
git diff --check
git diff --cached --check
git diff HEAD --check
```

- rc 0 en ambas copias. Al preparar la lectura local, node -e con createRequire desde el enlace de core dio rc 1 por resolución de módulo. Con fs.realpathSync dio rc 0. No se instaló nada.
- El cotejo por entrada estándar de Node usó Instrumenter del propio Stryker local para enumerar únicamente `eval/cribado-articulo.ts` completa. Comprobó que cada JSON contiene solo esa ruta y la misma fuente byte a byte. Comparó listas ordenadas de línea y columna de inicio y fin en base 1, mutatorName y replacement con multiplicidad. La línea 123 está vacía. Coincidieron las 363 claves, todas distintas, SHA-256 de las tuplas JSON separadas por salto de línea `251451b33e300ffa1d437b4575d688a34c2b512a1ca9f97c85997a7df507bebb`.
- Mutación neta por fuente **257 / (257 + 2 + 0 agotados + 0 sin cobertura) = 99,23 %**, superior al 85 %. Se excluyen 104 CompileError. Ninguna muerte por agotamiento. No se suman los dos intentos incompletos.
- Sobreviven la sustitución por true de la comprobación de índice de candidata (línea 91, una posición ajena sigue fallando al cotejar la bolsa) y cambiar > por >= (línea 135, la unicidad de ids en bolsa y copia ya impide empates).
- rc 0 en git diff --check, git diff --cached --check, git diff HEAD --check, git status --short, git diff --name-status, git diff --cached --name-status, git diff HEAD --numstat y shasum -a 256. Solo dos archivos AM, sin cambios de índice ni commits durante QB. Frente a HEAD hay 228 líneas de fuente y 517 de prueba. El recibo y los registros quedan en tmp_codex/.
- SHA-256 fuente `bae7b6eef04c49c336195029c953194cf15647bbb40ef072d7033ba550d0e23c`.
- SHA-256 prueba `015fa094ee3e4c1f80350bf959e3d292b433ae089b4798744f43ef56e63bf06c`.

Siguiente paso: auditar el acumulado contra HEAD y los tres rechazos de D32 antes de integrar.
