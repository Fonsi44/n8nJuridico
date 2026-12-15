# H16-GANCHOSH · pruebas de normas.mjs

## Skills usadas

- superpowers:test-driven-development para las matrices de comportamiento. El rojo de regresión procede de Stryker sobre copias temporales. No se modificó producción.
- superpowers:verification-before-completion para contrastar las pruebas con GIT_DIR inválido, el lint, los JSON y el estado del worktree.

## Bloqueado

La medición general con herramientas/lib/*.test.mjs y ocho procesos agotó los 284 s tras completar 16 de 1201 mutantes. La ejecución inicial sin mutar pasó en 77 s. El último progreso mostró un superviviente y cero agotados de mutante. No se generó JSON general, por lo que su desglose y su puerta quedan pendientes. No se extrapola el resultado parcial. La medición focal del archivo completo sí terminó.

## Cambiado

- `herramientas/lib/normas-cobertura.test.mjs` añade 25 pruebas Node con tablas de entradas públicas, rutas ficticias y respuestas en memoria del índice y los cambios. No ejecuta las órdenes analizadas ni necesita Git.
- `tmp_codex/RESULTADO.md` recoge las mediciones y decisiones. Los registros e informes temporales están en `tmp_codex/salidas/`.

## Encontrado

El archivo completo pasa la puerta focal con **1070/1201 = 89,09 %**. El mínimo entero es 1021. El porcentaje de Stryker (89,59 %) también acredita los seis tiempos agotados. Aquí se conservan en el denominador y solo cuenta Killed en el numerador.

| Corte de normas.mjs | Eliminados | Supervivientes | Sin cobertura | Agotados | Solo eliminados | Duración con cola |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Base a2fb835, normas.test.mjs | 597 | 601 | 0 | 3 | 49,71 % | 13 s |
| Cuatro familias prioritarias | 848 | 347 | 0 | 6 | 70,61 % | 12 s |
| Más resultados, claves y controles de Bash | 995 | 200 | 0 | 6 | 82,85 % | 12 s |
| Final con todas las pruebas de normas*.test.mjs | 1070 | 125 | 0 | 6 | 89,09 % | 13 s |

Cada fila corresponde a `tmp_codex/salidas/mutacion-h16h-{base,cuatro,ampliada,focal}.json` en ese orden. Las filas intermedias documentan el desarrollo. El JSON de cada ejecución contiene el mismo fuente que herramientas/lib/normas.mjs. Con coverageAnalysis off, cero NoCoverage es el recuento declarado por Stryker.

Para comparar se emparejaron los 1201 mutantes por ubicación inicial y final, mutador y reemplazo. El orden de los arrays varía. De los 601 supervivientes iniciales, **473 pasan a eliminados**, 125 sobreviven y tres agotan tiempo. Los 597 eliminados iniciales siguen eliminados. Los tres agotados iniciales siguen agotados.

| Familia y líneas | Supervivientes de base | Pasan a eliminados | Siguen vivos | Pasan a agotados |
| --- | ---: | ---: | ---: | ---: |
| Escrituras Bash 248–279 | 128 | 110 | 18 | 0 |
| Alcance del commit 286–310 | 66 | 57 | 9 | 0 |
| Código en ctx_execute 330–371 | 54 | 31 | 23 | 0 |
| Destinos de sed 227–247 | 52 | 26 | 24 | 2 |

Ejemplos de rojo sobre mutantes que sobrevivían en la base y que ahora fallan con la suite ampliada son 671 en la selección de tee y sed, 823 en el filtro de Git, 986 en el reconocimiento de órdenes críticas y 613 al vaciar la función de destinos de sed. El fuente sin mutar pasa. Los números de F eran orientativos y su selección de suites era distinta.

Las pruebas de frontera, advisor y lecciones se ejecutaron con las de normas antes de ampliar y entran en la orden general. La comparación focal usa solo normas.test.mjs frente a esa suite más normas-cobertura.test.mjs con aislamiento desactivado. Al quedar por debajo del umbral tras las cuatro familias se añadieron resultados y claves de fallo, límites de salida y cola. El último corte añade la selección de herramientas, vigencia de consulta, extracción de órdenes, avisos y secretos ficticios. Se preservan D18 y D19.

### Comportamiento dudoso observado

En Bash, `python -c "print(\\"open('docs/DECISIONES.md', 'w')\\")"` pide advisor aunque solo imprime texto. Se reprodujo con requiereAdvisor. La prueba negativa usa el mismo contenido en un heredoc sin ese escape y comprueba que imprimir texto se permite. No se fijó el falso positivo como contrato. #0154 sigue abierta para H16-GANCHOSI.

## Órdenes ejecutadas

Se usaron `TMPDIR="$PWD/tmp_codex"` y, tras el fallo de permisos de la cola por defecto, `N8N_PESADO_DIR="$PWD/tmp_codex/cola"` como en F. Pruebas y mutación con `GIT_DIR=/nonexistent`. Toda orden larga se limitó a menos de cinco minutos. Códigos entre paréntesis.

- (0) Inventario y lecturas agrupadas con context-mode mediante pwd, which, ls, find, grep, awk, sed, head, tail, wc, df, date, git status --short, git rev-parse --short HEAD, git --version, node -v, pnpm -v, pnpm store path, pnpm config get verifyDepsBeforeRun, node -p y node herramientas/pesado.mjs estado. Se leyeron AGENTS.md, docs/README.md, ganchos, ganchos-codex, gancho-advisor, D32, el recibo de F, las suites, la implementación y la configuración.
- (1) Inspección inicial de node_modules/@stryker-mutator ausente. (1) `timeout -k 4 200 pnpm install --frozen-lockfile --ignore-scripts` no pudo descargar del registro. (0) `cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml`. (0) `cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/` copió dependencias locales ignoradas con el mismo lock. Stryker 10.1.1.
- (0) `timeout -k 4 260 node --test herramientas/lib/{normas,frontera,advisor,lecciones}.test.mjs` pasó 114 pruebas. (0) `node --test --test-isolation=none herramientas/lib/normas.test.mjs` pasó 36.
- (1) Focal de base con la cola predeterminada dio EPERM. (1) Base con cola local por umbral. (0) Ediciones de la nueva suite con heredoc, Python y apply_patch. `node --test --test-isolation=none herramientas/lib/normas*.test.mjs` dio (1) por el falso positivo anterior y después (0) con 48, (0) con 56 y (0) con 61 pruebas. Mutaciones intermedias (1) y (1) por umbral, final (0).
- (1) `timeout -k 4 284 pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs` intentó reinstalar dependencias y falló por red a los 75 s, antes de Stryker. (1) `timeout -k 4 284 node --test herramientas/lib/*.test.mjs` coincidió con esa reinstalación y falló por falta de fast-check en ganchos y mutantes. (0) Se repitió la copia local y se comprobó require.resolve de fast-check.
- (124) `timeout -k 4 284 env pnpm_config_verify_deps_before_run=false pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs` usó la copia comprobada y llegó a 16/1201 en 284 s. Registro general-local.txt. (0) `node herramientas/pesado.mjs estado` sin tareas en curso al terminar.
- (0) `node --test herramientas/lib/normas-cobertura.test.mjs herramientas/lib/normas.test.mjs` pasó 61/61. (0) `timeout -k 4 284 node --test herramientas/lib/*.test.mjs` pasó 391/391 en 79 s. (0) `node --test herramientas/lib/normas-cobertura.test.mjs` pasó 25/25 y (0) `node --check herramientas/lib/normas-cobertura.test.mjs`.
- (1) `GIT_DIR=/nonexistent node herramientas/saber.mjs lint` necesita git ls-files. (0) `node herramientas/saber.mjs lint` con el Git normal validó 28 páginas, con avisos de tamaño de CLAUDE.md y docs/DECISIONES.md.
- (0) Lecturas de JSON y cotejo por clave con python3 y node --input-type=module en context-mode. (1) `git diff --no-index --check /dev/null herramientas/lib/normas-cobertura.test.mjs` por archivo nuevo, sin errores de espacios. (0) Comprobación final de estado y líneas.

### Reproducción focal

Desde la raíz, con tmp_codex/salidas creado. Para repetir la base sobre el mismo árbol se usa `corte=base`. La cola asigna la concurrencia.

```sh
export TMPDIR="$PWD/tmp_codex" GIT_DIR=/nonexistent
export N8N_PESADO_DIR="$TMPDIR/cola"
export corte=focal
timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e '
  const nombre = process.env.corte;
  const patron = nombre === "base" ? "normas.test.mjs" : "normas*.test.mjs";
  import("@stryker-mutator/core").then(({ Stryker }) => new Stryker({
    configFile: "stryker.herramientas.json",
    mutate: ["herramientas/lib/normas.mjs"],
    thresholds: { break: 85 },
    concurrency: Number(process.env.N8N_PESADO_PROCESOS),
    tempDirName: "tmp_codex/salidas/stryker-h16h-" + nombre,
    jsonReporter: { fileName: "tmp_codex/salidas/mutacion-h16h-" + nombre + ".json" },
    commandRunner: { command: "node --test --test-isolation=none herramientas/lib/" + patron }
  }).runMutationTest())'
```

Siguiente paso: auditar la suite y mantener #0154 abierta hasta resolver los tres P2 en H16-GANCHOSI.
