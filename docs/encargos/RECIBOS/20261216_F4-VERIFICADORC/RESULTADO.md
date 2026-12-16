# F4-VERIFICADORC · 44deb21d

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables. La ficha local encargo-codex corresponde al coordinador que lanza el trabajo.
- superpowers:test-driven-development para reproducir la ausencia del enum y de las instrucciones antes de editar el producto.
- superpowers:verification-before-completion para contrastar la petición efectiva, repetir focal y verificación tras el último test y calcular la mutación neta.

## Bloqueado

Nada pendiente de la comprobación local. context-mode no pudo acceder al socket Docker. La terminal ordinaria autorizada ejecutó las mismas órdenes con el gestor y la cola compartida intactos. Se analizaron los registros con context-mode.

## Cambiado

- `src/pipeline/verificador.ts` especializa solo motivo al generar el JSON Schema y compacta VERIFIER_SYSTEM para todas las preguntas.
- `tests/pipeline/verificador.test.ts` añade siete pruebas con dobles sobre la petición, lectura histórica, instrucciones, prioridad de responde y salidas técnicas, conservando las anteriores.
- `tmp_codex/RESULTADO.md` recoge el recibo y remite a los registros locales en `tmp_codex/salidas/`.

## Encontrado

- La sonda local pasó de `1 1656 true 0` a `1 1570 true 5`. Una llamada, 86 bytes UTF-8 menos en `JSON.stringify([system,jsonSchema])`, lectura válida de 4096 caracteres y cinco motivos solicitados. El doble ignoró deliberadamente el esquema y devolvió el veredicto negativo con vacíos. También se probó la lectura histórica positiva con cita suficiente y referencias repetidas.
- Envío mediante objeto estricto con cuatro campos obligatorios y additionalProperties falso. Responde es booleano, refs es una lista de cadenas sin restricciones de identificador o cantidad, fragmento es cadena libre y motivo admite «total», «parcial», «corrección», «falta hecho» o «sin apoyo». Se pide cada E# útil una vez y el menor literal suficiente de refs con al menos 25 caracteres y 4 palabras. Se conservan la respuesta parcial, repregunta, premisa, prioridad del hecho decisivo ausente, aislamiento de instrucciones y vacíos negativos.
- Recepción mediante el mismo contrato estricto con motivo de cadena libre. VerificacionSchema, parseVerificacion y verificarEvidencia son idénticos a HEAD. Se mantienen una llamada, low, 1000 tokens, mensajes de usuario, selección, orden, renumeración y comprobación literal. Incluso con motivo «total» y cita válida prevalece responde falso. Un id inexistente solo o un literal ajeno dan negativo ordinario. JSON truncado, campo extra, ausente o de tipo incorrecto dan salida_invalida en una llamada. run.ts:373-377 conserva la abstención técnica llm_no_disponible. Sin observadores, relecturas, trazas, reparación ni reintentos del modelo.
- El primer informe nominal de Stryker daba 96 %, pero solo 15/25 = 60 % neto por nueve agotados. El superviviente 28 eliminaba el corte por responde falso. La prueba anterior también vaciaba el literal, de modo que el control posterior ocultaba el fallo. Se añadió el caso con literal válido y se repitió toda la fuente con más tiempo por mutante, sin alterar la cola ni el límite exterior.
- Ambos informes coinciden con la fuente y entre sí en los 49 mutantes por posición inicial y final, operador, reemplazo y multiplicidad. El segundo mató al 28, mantuvo las 15 muertes anteriores y mató ocho de los nueve agotados. Quedó el 9, que sustituye las opciones de z.toJSONSchema por {}. Una sonda comprobó que produce el mismo JSON serializado para este esquema. Se mantiene en el denominador. Final de verificador.ts **24/25 = 96 % neto**, 0 agotados, 0 sin cobertura, 1 superviviente y 24 errores de compilación excluidos. Informes locales mutacion1.json y mutacion2.json.
- Sin instalación, red, proveedor real, credenciales de API, gasto ni evaluaciones. El dominio de motivo queda acotado si el proveedor cumple el esquema. La brevedad del literal es una instrucción. No hay garantía sobre el total de tokens necesarios. Se desconoce la causa de #0009 y no se atribuye a truncamiento ni a una pregunta. Solo otra terna autorizada permitirá observar incidencia de errores, respuestas correctas, citas, P0 y abstenciones indebidas. Incluso una terna limpia sería insuficiente para establecer la causa histórica.

## Órdenes ejecutadas

Cada shell partió de `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"` (rc 0). Se mantuvieron las variables heredadas N8N_PESADO_DIR, N8N_PESADO_TITULAR y N8N_PESADO_PROCESOS sin sobrescribirlas. La guarda `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3` dio rc 0 antes de las ejecuciones. Los tiempos de las tandas incluyen la cola.

| Orden o tanda | rc | Tiempo y salida resumida |
| --- | ---: | --- |
| ctx_resume, pwd, git status --short --branch, mkdir -p tmp_codex/salidas, git rev-parse --short HEAD, command -v timeout, command -v pnpm, node -v | 0 | Worktree inicialmente limpio, 44deb21d. |
| ctx_execute con wc, ls, find, awk, grep, rg, sed, head, tail, cut, nl y diff de consulta | 0 | Lectura filtrada de AGENTS, mapa, D3/D32/D33/D34, evidencia, trampas, método, T38, revisiones A/B, skills, guía Vitest de Next, fuentes, pruebas, gestor y configuración. Almacén v11 coincidente con el principal. |
| node --require tsx/cjs por entrada estándar, sonda previa | 1 | <1 s. Motivo libre, 1656 bytes. |
| apply_patch en tests, después en producto y finalmente un control adicional en tests | 0 | Tres ediciones, sin cambiar otros archivos de producto. |
| Focal rojo desde context-mode | 1 | 0 s. Permiso denegado en docker.sock, rojo.txt. |
| Focal rojo desde terminal | 1 | 7 s. 271 pasan y fallan exactamente el enum y la instrucción de motivo, rojo-terminal.txt. |
| node --require tsx/cjs por entrada estándar, sonda posterior y repetición con aserciones | 0 | <1 s cada una. 1570 bytes, cinco valores, una llamada, lectura histórica. |
| Focal verde | 0 | 7 s. 273/273 en 3 archivos, verde.txt. |
| Verificación | 0 | 47 s. 3202 pasan y 4 omitidas, verificar.txt. |
| Mutación | 0 | 83 s. 49 mutantes, mutar.txt. |
| cp reports/mutation/mutation.json tmp_codex/salidas/mutacion1.json y node por entrada estándar para el corte neto | 0 y 1 | Copia correcta. El cálculo detecta el 60 % y obliga a repetir. |
| Focal tras añadir el control del mutante 28 | 0 | 7 s. 274/274 en 3 archivos, verde2.txt. |
| Mutación con --timeoutMS 90000 | 0 | 85 s. 96 % neto, mutar2.txt. |
| node por entrada estándar para cotejar fuente, inventario y tasa, cp reports/mutation/mutation.json tmp_codex/salidas/mutacion2.json y node --require tsx/cjs para el 9 | 0 | Inventarios iguales y JSON equivalente para el superviviente. |
| Verificación final | 0 | 45 s. 92 archivos, 3203 pasan, 4 omitidas. Líneas 99,92 %, ramas 98,74 %. Dos duplicados fuera del cambio. verificar2.txt. |
| node por entrada estándar con git show y lecturas locales, git diff --stat, git diff --numstat y git status --short | 0 | Código de lectura y decisión idéntico, pruebas anteriores conservadas, dos archivos versionados modificados. |
| docker-compose exec -T db psql sobre postgres administrativo, solo SELECT de bases verif_* | 0, 1, 0, 0 | Recuento, error de comillas en shell antes de ejecutar la segunda consulta y dos consultas corregidas. 35 bases compartidas, una reciente de otro proceso iniciada durante Stryker con PID 74413 y conexiones activas. Ningún error de borrado del verificador. Sin borrado manual. |
| git diff --check | 0 | Sin incidencias. |
| git diff --cached --check | 0 | Sin incidencias. |

Órdenes completas de las tandas, cada una por separado con el Postgres efímero del verificador en 127.0.0.1:5433.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts --timeoutMS 90000
```

Siguiente paso: revisión cruzada del coordinador y, solo con autorización, otra terna conforme a las reglas de medición.
