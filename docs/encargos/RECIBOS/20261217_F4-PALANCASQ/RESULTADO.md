# F4-PALANCASQ · Cribado sintético de artículos

## Skills usadas

- superpowers:test-driven-development para la sonda de ausencia, el rojo funcional con un cuerpo provisional que lanzaba un error, la implementación y la ampliación de las pruebas.
- superpowers:verification-before-completion para contrastar códigos de salida, cobertura por fuente, inventario de mutación y archivos finales.

## Bloqueado

Ninguno pendiente. El primer fallo de acceso y la corrección de lint se detallan abajo.

## Cambiado

- `eval/cribado-articulo.ts` añade el clasificador síncrono, valida las dos selecciones por tuplas y calcula grupos, rangos, aciertos y capacidad conjunta.
- `tests/eval/cribado-articulo.test.ts` prueba con datos inventados el control aislado, la variante cotejada, los cinco grupos y el rechazo de incoherencias.
- `tmp_codex/RESULTADO.md` recoge comprobaciones, decisiones e incidencias.

## Encontrado

- HEAD `5fffefac`, con la versión 4 en el historial y en el árbol. SHA-256 del documento `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. La regla de #0180 se toma del propio documento. La consulta de memoria por ese identificador no dio coincidencias.
- Conservo las filas en orden base por norma visitada. El puesto de brazo incluye a los no elegibles, el rango solo a elegibles y el puesto global solo a seleccionados. Las listas de aciertos siguen el orden del oro. Sin oro quedan en falso también todasNormas y parcial.
- Exijo que el bloque de oro de una norma visitada figure en la copia incluso si quedó fuera de bolsa. Una versión presente distinta invalida también sin plaza y sin elegibilidad. Un miembro sin versión solo se admite como no elegible. Una referencia repetida por norma y bloque invalida aunque cambie otro campo. Compruebo la marca por norma y la fecha de vigencia frente a la del caso. La publicación puede ser posterior según la regla de vigencia del proyecto.
- El control se valida por sí solo. La variante presupone el cotejo del par y vuelve a contrastar preferencias y posiciones sin consultar el índice. Un rechazo lanza ErrorOrdenArticulo sin detalles de entrada. La integridad externa de la copia, los literales, la deduplicación y la decisión de qué estratos puntúan siguen a cargo del llamador.
- Se usaron dependencias ya presentes. Sin instalación, llamadas a proveedores, copias reales, cambios en el juez o ensayos. La verificación usa el gestor del proyecto, la cola compartida sin alterar variables y bases verif_* de Docker en 127.0.0.1:5433. Los tests nuevos no abren Pg. Las pruebas sintéticas no acreditan mejora jurídica ni autorizan medición.
- El primer intento en context-mode no pudo acceder al socket de Docker. La terminal ordinaria autorizada permitió ejecutar el mismo verificador. Los registros se conservaron en `tmp_codex/salidas/` y se analizaron con context-mode.

## Órdenes ejecutadas

Cada shell empezó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. El control de ausencia de archivos y enlaces .env.local en raíz y web pasó antes de las comprobaciones. Límite por orden pesada de 280 s con 8 s de gracia. Los tiempos incluyen la cola.

- rc 0 para ctx_resume, pwd, git status, mkdir -p tmp_codex/salidas, git log y git rev-parse. Lecturas locales mediante wc, grep, rg, sed, awk, cat, head, tail, find, ls, shasum y consultas de versiones con node y pnpm. `pjm search "#0180"` desde el principal sin resultados. Consultas de cola con `node herramientas/pesado.mjs estado`. Lecturas y ediciones agrupadas por paso, rc 0 de los bloques. El listado inicial de guías encontró Next en la raíz y no en web.
- Sonda del encargo por entrada estándar con `node -r tsx/cjs` antes de crear la fuente, undefined y rc 1. Con la implementación, function y rc 0.

Órdenes de referencia para las tandas siguientes

```sh
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/cribado-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts
git diff --check
git diff --cached --check
```

| Registro | Orden | rc | s | Resultado |
| --- | --- | ---: | ---: | --- |
| rojo | focal | 1 | 0 | Fallo de permisos en el socket desde context-mode |
| rojo-terminal | focal | 1 | 4 | Rojo funcional por Clasificación pendiente en el caso 7 + 3, 128 acumuladas verdes |
| rojo-total | focal | 1 | 3 | Fallan las 92 nuevas con el cuerpo provisional, pasan las 128 acumuladas |
| focal1 | focal | 0 | 47 | 220 de 220 |
| verificar1 | verificar | 1 | 49 | TypeScript pasó. ESLint detectó complejidad 12 en una prueba. Simplifiqué las aserciones y añadí cuatro casos |
| focal2 | focal | 0 | 16 | 224 de 224 en 3 archivos |
| verificar2 | verificar | 0 | 110 | 3696 pasaron, 4 omitidas, 94 archivos |
| mutar1 | mutar | 0 | 212 | 225/239, 94,14 %. Añadí pruebas para los supervivientes, incluida la capacidad simultánea entre normas |
| focal3 | focal | 0 | 62 | 228 de 228 en 3 archivos, 100 nuevas y 128 acumuladas |
| verificar3 | verificar | 0 | 198 | 3700 pasaron, 4 omitidas, 94 archivos. TypeScript, lint, cobertura y duplicados verdes |
| mutar2 | mutar | 0 | 223 | 238/239, 99,58 % neto |
| final | git diff --check | 0 | <1 | Sin incidencias |
| final | git diff --cached --check | 0 | <1 | Sin incidencias |

- Lectura mediante Node de coverage/coverage-final.json, coverage/clover.xml y reports/mutation/mutation.json, rc 0. Cobertura de la fuente del 100 % en líneas, ramas y funciones. Clover recoge 118/118 líneas, 75/75 condiciones y 31/31 métodos.
- Dos ejecuciones completas sobre una única fuente idéntica a la del árbol. Concilié mediante Node las listas ordenadas de posición inicial y final, operador y reemplazo, sin eliminar repeticiones, rc 0. Coinciden los 339 registros de cada tanda, todos con multiplicidad 1. Se conserva el primer inventario en `tmp_codex/salidas/inventario1.txt`. Sin tramos. En ambas hubo 100 errores de compilación excluidos, cero agotados y cero sin cobertura. El numerador solo cuenta Killed y el denominador incluye Killed, Survived, Timeout y NoCoverage. Umbral del 85 % superado.
- Un superviviente final en la línea 89 hace incondicional la comprobación del índice de candidata. Incluso al omitir el rechazo explícito, una candidata ajena no tiene bolsa y falla la comprobación posterior. La prueba de posición ajena exige el mismo rechazo público.
- Conciliación con git status --short, git diff --check, git diff --cached --check y comprobación directa de espacios finales en los dos archivos nuevos, rc 0. Solo aparecen la fuente y su prueba sin seguimiento. El recibo y los registros están en tmp_codex, ignorado. Nada preparado ni confirmado. SHA-256 con shasum -a 256, rc 0.
  - Fuente `4f8757780330a60d326920ff5ef2f98cdfd3da5f8d111c19e0feb515e33377a7`
  - Prueba `0f7ad825a84347952c04ad336bd11c13e6d7fbd450c4c3c1fb6f013308a8d57e`

Siguiente paso: auditoría del coordinador de la clasificación y sus pruebas sintéticas antes de integrar.
