# T12-JUEZC · Tests del juez determinista

## Skills usadas

- `superpowers:using-superpowers` al identificar las guías aplicables al encargo.
- `superpowers:test-driven-development` al medir la suite de partida con mutantes y reproducir los tres defectos con aserciones ordinarias antes de marcarlas como `test.fails`.
- `superpowers:verification-before-completion` al recoger códigos de salida, comprobar el alcance del diff y comparar los informes de mutación.
- `superpowers:systematic-debugging` al reproducir el `ENOENT` del test del conector en el sandbox de Stryker y comprobar el origen de la dependencia de orden.
- `cierre-de-sesion` para el recibo de Codex y la comprobación de documentación. El coordinador conserva los cambios de Git y el registro en projectmem.

## Bloqueado

- `pnpm verificar` devolvió **1** antes de ejecutar sus comprobaciones. El sandbox denegó con `EPERM` la escritura del ticket temporal en `/Users/fonsi/.cache/n8njuridico/pesado/`. `pnpm mutar` por la cola falló por el mismo motivo. Ambos se lanzaron en este worktree con la cola común.
- La medición directa de Stryker y los controles individuales aportan evidencia del worktree. El criterio que exige `pnpm verificar` en la cola común queda pendiente.

## Cambiado

- `tests/eval/datos.ts` incorpora la evidencia histórica de la Ley 30/1992 desde los fixtures locales para distinguir normas y atribuciones.
- `tests/eval/fixtures.test.ts` crea su propio directorio padre temporal para poder correr antes que los demás tests.
- `tests/eval/judge-rubrica.test.ts` ejercita P0, los cinco ejes, los recuentos de citas y el umbral individual, y deja tres regresiones con fallo esperado.
- `tests/eval/judge.test.ts` comprueba motivos de validación, avisos por norma, evidencia retenida y el resumen prerregistrado con abstenciones y canarios.
- `tests/eval/schema.test.ts` comprueba tipos, roles, opcionales, normalización, campos obligatorios y diagnósticos de calendario.

## Encontrado

### Medición de Stryker

Mediciones focales con el comprobador TypeScript de la configuración del repositorio. La referencia usa las pruebas de partida y la segunda medición usa los tests finales del worktree.

| Archivo | Antes | Después | Detectados antes → después | Supervivientes antes → después | Sin cobertura antes → después |
|---|---:|---:|---:|---:|---:|
| `eval/judge.ts` | 68,42 % | **97,37 %** | 208 → 296 | 93 → 6 | 3 → 2 |
| `eval/schema.ts` | 72,73 % | **100,00 %** | 8 → 11 | 3 → 0 | 0 → 0 |

Quedaron excluidos del cálculo 88 mutantes con error de compilación en el juez y 18 en el esquema, en ambas mediciones. Hubo cero tiempos agotados. Los dos archivos superan el objetivo de 90 % en la medición focal.

`salidas/stryker.txt` conserva la salida de partida. `salidas/stryker-focal-final.txt` conserva la última medición. `salidas/mutantes-comparados.txt` registra el destino de cada superviviente y mutante sin cobertura de partida. Los ocho mutantes residuales se justifican abajo. Los tres mutantes del esquema se detectaron con los casos de diagnóstico de fecha y recorte de identificadores y términos.

### Reproducibilidad

La prueba del conector que usa `mkdtemp` dependía de que otra prueba hubiera ejecutado `mkdir` antes. Stryker comienza en un sandbox que excluye `tmp_codex`, y la ejecución focal reprodujo el `ENOENT` en la prueba aislada por orden de arranque. La preparación del directorio ahora forma parte de esa misma prueba.

### Defectos reproducidos

- Una cita inventada se asocia a un bloque existente y produce cero citas correctas, pero deja `p0: []`. La spec §9 exige un P0 para ese supuesto.
- Ante una afirmación de veinte años de duración mínima con una cita literal que solo respalda la libre estipulación de la duración, `judge` devuelve `aprobado: true`. El oráculo puntúa la presencia de la cita sin contrastar esa cifra con la fuente. El auditor de borradores sí coteja cifras. La regresión invoca directamente al juez sobre la respuesta final.
- Una frase que presenta como aplicable en España el artículo 9 del Código Civil francés, seguida de una cita literal de la LAU española, devuelve `aprobado: true`. La evidencia del marcador queda identificada, pero el juez acepta la atribución ajena al texto de la respuesta.

Los tres fallos se reprodujeron en rojo con `pnpm test tests/eval` y quedan en `test.fails` a la espera de la decisión del coordinador. La forma canónica `9-bis` se comprueba por separado de la forma desarrollada `9 bis`. Se conserva el rechazo de la forma mixta `art. 9-bis` por el comparador actual.

### Mutantes equivalentes

Los identificadores corresponden a la ejecución focal de partida. Para comparar la ejecución global se usa el archivo, la posición, el operador y el reemplazo, ya que el identificador de Stryker depende de los archivos incluidos.

| ID focal | Línea de `eval/judge.ts` | Justificación |
|---|---:|---|
| 7 | 24 | Cambiar `\\s+` por `\\s` en el encabezado acepta los mismos títulos. `normalizeText` colapsa cada secuencia de espacios en uno antes de aplicar el patrón. |
| 72 | 48 | Cambiar el valor por defecto de la captura de comillas carece de efecto. Toda coincidencia de `/"([^"]+)"/gu` aporta su grupo 1. Stryker lo clasifica sin cobertura. |
| 97 | 56 | Cambiar el valor por defecto de la literalidad carece de efecto. La matriz se construye con el mismo `refs.map` que determina los índices consultados. Cada fila existe y `some` devuelve un booleano. Stryker lo clasifica sin cobertura. |
| 123 | 69 | Quitar el `trim` final carece de efecto. La línea ya se normalizó y el último grupo consume todos los espacios inmediatamente posteriores al marcador. |
| 228 | 128 | Cambiar el texto interno de una abstención carece de efecto. La abstención siempre produce cero líneas y cero fuentes citadas. El contenido vale 2 con la lista de términos vacía y 0 con cualquier lista no vacía, porque ningún término puede estar respaldado. |
| 262 | 144 | Eliminar la exigencia de cero P0 da el mismo veredicto con los P0 que actualmente genera el juez. Una cita inventada impide la literalidad, una vigencia falsa lleva a cero el eje de versión y una afirmación sin fundamento lleva a cero el de abstención. |
| 270 | 144 | Eliminar la suma mínima de ocho da el mismo resultado. Con los cinco ejes por encima de cero, literalidad, versión y abstención puntúan necesariamente 2. Citas y contenido puntúan al menos 1 cada uno. El test en el límite sí mata el cambio de `>= 8` a `> 8`. |
| 308 | 167 | Introducir `"Stryker was here"` en el conjunto interno de marcadores de frases descartadas carece de efecto. El adaptador solo selecciona referencias de evidencia con la forma `E${number}`. |

## Órdenes ejecutadas

Las salidas se guardaron en `tmp_codex/salidas/`. Las comprobaciones que escriben temporales se lanzaron con `TMPDIR="$PWD/tmp_codex"`.

| Orden | Código | Resultado |
|---|---:|---|
| `pjm brief`, `pjm search 'Stryker'`, `pjm precheck eval/judge.ts`, `pjm precheck eval/schema.ts`, `pjm precheck tests/eval/judge.test.ts` | 0 | Consultas desde el repo principal. Los prechecks carecían de avisos. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Dependencias instaladas desde el lockfile. |
| `pnpm mutar` | 1 | La cola común devolvió `EPERM` al crear el ticket. `mutar-cola.txt`. |
| `pnpm verificar` | 1 | La cola común devolvió `EPERM` al crear el ticket. `verificar.txt`. |
| `pnpm exec stryker run --jsonReporter.fileName …` | 1 | El parámetro anidado se debe pasar en la configuración. Se corrigió usando un JSON temporal. |
| `pnpm exec stryker run tmp_codex/salidas/stryker-config.json --concurrency 4` | 130 | Primera medición global de partida interrumpida antes de cinco minutos. `stryker-completa-antes-interrumpida.txt`. |
| `pnpm exec stryker run tmp_codex/salidas/stryker-antes-config.json --mutate eval/judge.ts,eval/schema.ts --concurrency 10` | 1 | Medición focal de partida, por debajo del umbral global configurado para Stryker. `stryker.txt`. |
| `pnpm test tests/eval` en la primera tanda | 1 | Una fecha elegida para alterar la publicación coincidía con la original del fixture. Se corrigió el dato de la prueba. |
| `pnpm test tests/eval` con las tres regresiones como tests ordinarios | 1 | 94 tests pasaron y fallaron las tres aserciones previstas. `tests-rojo.txt`. |
| `pnpm exec stryker run tmp_codex/salidas/stryker-focal-config.json --mutate eval/judge.ts,eval/schema.ts --concurrency 6` | 0 | Medición intermedia de 93,42 % para el juez y 100 % para el esquema. `stryker-focal.txt`. |
| `pnpm test tests/eval` final | 0 | 6 archivos, 110 tests pasaron y 3 fallaron como se esperaba. `tests-final.txt`. |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/verificar.tsbuildinfo` | 0 | `typecheck.txt`. |
| `pnpm lint` | 0 | `lint.txt`. |
| `pnpm exec vitest run --coverage --coverage.reportsDirectory=tmp_codex/salidas/coverage --maxWorkers=6` | 0 | 448 tests pasaron, 3 fallaron como se esperaba y 3 se omitieron. Cobertura de ramas total 98,32 %. `cobertura.txt`. |
| `pnpm duplicados` | 0 | Cero clones. `duplicados.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `saber-lint.txt`. |
| `git diff --check` y `git status --short` | 0 | Solo hay cambios candidatos a integración bajo `tests/eval/`. |
| `timeout -k 5s 285s pnpm exec stryker run tmp_codex/salidas/stryker-final-config.json --concurrency 12` | 130 | Se interrumpieron las mediciones globales directas para respetar el plazo por comando y priorizar el diagnóstico focal. |
| Primera `pnpm exec stryker run` con `stryker-focal-final-config.json` | 1 | La prueba del conector carecía de su directorio temporal al arrancar en el sandbox. `stryker-focal-enoent.txt`. |
| Segunda ejecución focal final, anterior al último caso de literalidad | 0 | 97,04 % en el juez y 100 % en el esquema. Su único superviviente no equivalente fue el mutante 172, que exigía el fragmento en todas las redacciones citadas. `stryker-focal-penultima.txt`. |
| `timeout -k 5s 285s pnpm exec stryker run tmp_codex/salidas/stryker-focal-final-config.json --mutate eval/judge.ts,eval/schema.ts --concurrency 10` | 0 | Medición final en 1 min 27 s. 97,37 % para el juez y 100,00 % para el esquema. `stryker-focal-final.txt`. |
| `node tmp_codex/salidas/supervivientes.mjs …` y `rg` sobre los informes | 0 | Comparación de todos los supervivientes de partida con la medición final. |

Siguiente paso: El coordinador ejecuta `pnpm verificar` con acceso de escritura a la cola común y decide el arreglo de las tres regresiones.
