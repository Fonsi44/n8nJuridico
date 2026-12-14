# F0-JUEZC · Limpieza tras publicar el lote

## Skills usadas

- superpowers:test-driven-development para reproducir el defecto con el oráculo y las ocho máscaras antes del cambio de producto.
- superpowers:verification-before-completion para revisar los resultados de Vitest, la verificación general, el cotejo independiente y ambos diffs.

## Bloqueado

Nada pendiente. Los dos tramos con salida 1 por el umbral local completaron sus informes. Ambas fuentes superan el 85 % estricto.

## Cambiado

- eval/run.ts — publicarLote agota las retiradas de pendientes tras publicar, contextualiza cada fallo con falloArchivo y lanza AggregateError con «Lote publicado», rutas y causas originales en errors[i].cause.
- tests/eval/run.test.ts — separada la preparación para evitar una ejecución extra y añadidos ocho casos con archivos reales, 300 preguntas simuladas por lote y fallos solo al retirar pendientes.

## Encontrado

- En rojo, el oráculo detectó los siete subconjuntos no vacíos. Vitest registró 7 fallos y 129 aciertos. Seis casos interrumpieron la retirada y el caso de fallo solo en r3 devolvió el error sin contexto.
- En verde, cero fallos del oráculo y 136/136 pruebas (34 judge, 95 run, 7 cli). Cada lote mantiene tres JSON aprobados comparados íntegramente con sus pendientes salvo la etiqueta de aprobación. Se comprueban tres intentos, archivos ajenos, pendientes restantes y asociación por identidad entre cada causa y su ruta. La rama de reversión previa a publicar sigue intacta.
- Se usa AggregateError incluso con un solo fallo para que el llamador inspeccione siempre el mismo formato y sepa que el lote ya está publicado. No se repiten réplicas.
- Verificación general con GIT_DIR=/nonexistent y entorno efímero del proyecto, 87 archivos aprobados, 2032 pruebas superadas y 3 omitidas. Sin nuevas pruebas de base de datos ni llamadas externas.
- Instrumentación completa independiente de cada fuente mediante Instrumenter.instrument con mutate=true. El cotejo comprueba la fuente de cada informe y compara multiconjuntos por inicio y fin con columnas, operador y reemplazo. Cero faltantes y cero sobrantes, incluidos los multilínea. El último tramo llega ahora a la línea 822.
- Cálculo estricto por fuente con Killed / (total − CompileError). Los tiempos agotados permanecen en el denominador.

| Fuente | Total | Multilínea | CompileError | Killed | Survived | NoCoverage | Timeout | Estricto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| eval/judge.ts | 505 | 52 | 114 | 337 | 54 | 0 | 0 | 337/391 = 86,19 % |
| eval/run.ts | 1106 | 175 | 394 | 632 | 72 | 4 | 4 | 632/712 = 88,76 % |

- Los tramos judge 1–154 (77,57 %) y run 271–384 (84,47 %) quedaron bajo el umbral local. En las líneas añadidas sobrevivió la sustitución del separador entre errores por una cadena vacía. La prueba exige cada detalle y su causa sin fijar el formato del separador.
- Se conservan los cuatro archivos del índice de F0-JUEZB. Los dos cambios de F0-JUEZC quedan sin añadir al índice.

## Órdenes ejecutadas

Desde la raíz, en serie. TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false, N8N_LIVE=0, pnpm_config_verify_deps_before_run=false y N8N_PESADO_DIR="$PWD/tmp_codex/cola". Guarda de ausencia de .env.local y web/.env.local incluidos enlaces antes de cada ejecución, rc=0. Duraciones de pared en segundos enteros. Salidas en tmp_codex/salidas/c-*.txt e informes en c-*.json.

Consultas locales con context-mode, lectura de reglas, skills, guía de Vitest, recibo B, oráculo y fuentes, git status, git diff --stat y --numstat, preparación de temporales y ediciones con python3, rc=0 y <1 s por tanda. sed -i al preparar el entorno dio rc=1 (<1 s) por sintaxis BSD, corregido con python3 antes de ejecutar Vitest. Copias de los siete informes con cp, rc=0 y <1 s cada una.

```text
oraculo-rojo rc=1 0s node tmp_codex/mesa/coordinador/regla-juez.cjs
rojo rc=1 12s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
oraculo-verde rc=0 0s node tmp_codex/mesa/coordinador/regla-juez.cjs
verde rc=0 7s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/judge.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts
verificar rc=0 14s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
judge-1-154 rc=1 154s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts:1-154 --timeoutMS 45000
instrumentar rc=0 0s node tmp_codex/instrumentar-c.mjs
judge-155-263 rc=0 99s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/judge.ts:155-263 --timeoutMS 45000
cotejo-judge rc=0 0s python3 tmp_codex/cotejar-c.py judge
run-1-270 rc=0 106s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:1-270 --timeoutMS 30000
run-271-384 rc=1 66s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:271-384 --timeoutMS 30000
run-385-511 rc=0 57s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:385-511 --timeoutMS 30000
run-512-660 rc=0 95s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:512-660 --timeoutMS 30000
run-661-822 rc=0 109s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:661-822 --timeoutMS 30000
cotejo-run rc=0 0s python3 tmp_codex/cotejar-c.py run
diff rc=0 0s git diff --check
indice rc=0 0s git diff --cached --check
```

Recuentos por tramo

```text
c-judge-1-154 266 {'CompileError': 52, 'Killed': 166, 'Survived': 48}
c-judge-155-263 239 {'CompileError': 62, 'Killed': 171, 'Survived': 6}
judge total 505 multilínea 52 faltan 0 sobran 0
estados {'CompileError': 114, 'Killed': 337, 'Survived': 54}
estricto 337/391 = 86.189%
c-run-1-270 333 {'Killed': 207, 'CompileError': 107, 'Survived': 16, 'NoCoverage': 3}
c-run-271-384 151 {'CompileError': 48, 'Killed': 87, 'Survived': 16}
c-run-385-511 147 {'CompileError': 63, 'Killed': 74, 'Survived': 9, 'NoCoverage': 1}
c-run-512-660 251 {'CompileError': 110, 'Killed': 128, 'Survived': 12, 'Timeout': 1}
c-run-661-822 224 {'CompileError': 66, 'Killed': 136, 'Survived': 19, 'Timeout': 3}
run total 1106 multilínea 175 faltan 0 sobran 0
estados {'Killed': 632, 'CompileError': 394, 'Survived': 72, 'NoCoverage': 4, 'Timeout': 4}
estricto 632/712 = 88.764%
```

Siguiente paso: Auditar los dos cambios junto al acumulado del índice antes de integrar.
