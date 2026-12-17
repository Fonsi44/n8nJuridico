# F4-HECHOSD · Verificación de hechos

## Skills usadas

- `superpowers:test-driven-development` para el rojo de los tres archivos de pruebas, el cambio mínimo y el verde.
- `superpowers:verification-before-completion` para revisar los resultados, los inventarios y el alcance del diff.
- `cierre-de-sesion` en la modalidad de Codex, con este recibo y sin modificar la memoria del principal.

## Bloqueado

**No se cumple la aceptación global.** La verificación sin mutantes pasa TypeScript y ESLint, pero falla en cuatro pruebas de dos archivos fuera de la lista permitida. Se conservaron íntegros. La orden se detiene antes de duplicados. No doy por aprobada la cobertura.

- `tests/eval/articulo.db.test.ts:134` busca el pasaje entre comillas angulares de redacción en el mensaje de V. El mensaje lleva ahora el texto íntegro en JSON. Cotejar `JSON.parse(paso.texto).evidencia[0].texto` con `version.text` dentro del bucle de las tres variantes.
- `tests/eval/plan-congelado.test.ts:433–469` alarga solo la autónoma a 100 000 caracteres. La pregunta original es «duración señuelo». V ya no recibe esa cadena larga, por lo que el contador que debía fallar no se activa. Se observa `etapa_busqueda` en lugar de `contador_tokens` y la segunda posición se resuelve en las dos variantes de guardado. Para conservar la prueba del cierre, alargar la pregunta original de la primera entrada y pasarla también a la primera ejecución, como en la prueba de P largo de las líneas 111–127. Conservar la segunda entrada y ambas variantes de espera.

Estos fallos también afectan al arranque ordinario de Stryker para run y verificador. Los resultados focales de mutación se detallan por separado y no subsanan el fallo de la verificación completa.

## Cambiado

- `src/pipeline/run.ts` entrega a V la pregunta original y los contenidos de usuario de los seis últimos mensajes, en orden.
- `src/pipeline/verificador.ts` usa el literal solicitado y un único mensaje JSON con pregunta, contexto y seis campos por evidencia.
- `eval/diagnostico-hechos.ts` observa la autónoma efectiva en P, clasifica solo al llegar a V, valida su mensaje completo y coteja R e I con la autónoma observada.
- `tests/pipeline/run.test.ts` captura los ocho pares con los limitadores de ambos canales y comprueba procedencia, ventana, flujo y abstenciones.
- `tests/pipeline/verificador.test.ts` fija el sistema completo, el límite de bytes, el JSON ordenado y la integridad de turnos, metadatos y pasajes.
- `tests/eval/diagnostico-hechos.test.ts` separa las entradas de P, V y R, contrasta los pares y altera las salidas de P y campos de V.
- `tmp_codex/RESULTADO.md` recoge este recibo. Los registros de pruebas e informes locales quedan en `tmp_codex/salidas/`.

## Encontrado

- Base `d0e7d28a`, rama `codex/f4-hechos-d`. Antes de editar se comprobó la existencia en el principal de las tres salidas r1, r2 y r3 del lote `75c99080`, posteriores a `a77caa3b`. No se evaluó ese lote.
- El problema #0146 era la lectura común de V y R. El arnés comprueba que las 136 consultas llegan con historial vacío. Su expectativa de V se construye a partir del caso y la evidencia del ensayo. La etiqueta de P queda en `sin_verificador` cuando no se llega a V. R sigue comprobando el id observado y auditando lo devuelto. I se contrasta con la misma autónoma efectiva en el observador. El producto conserva P, recuperación, R e I.
- Resultado sintético de 136 filas, 68 por canal, con las etiquetas del oráculo. Las ocho parejas aporta/inventa coinciden en P de salida y en evidencia. **Cero de ocho mensajes iguales en V**. Se conserva el aislamiento, el orden inverso y el control SSE. El doble de flujo usa los datos recibidos y ante contradicción se abstiene por diseño del test. No se añadió ninguna regla léxica al producto.
- `JSON.stringify([VERIFIER_SYSTEM, VERIFICACION_JSON_SCHEMA])` ocupa 1478 bytes UTF-8 frente al máximo de 1570. Se conservan 4000 tokens, esfuerzo bajo, esquema, lector histórico y selección. Sin proveedor real, red, instalaciones ni gasto.
- Estas pruebas miden transporte y flujo sintético. No acreditan mejora jurídica, reducción de P0 ni autorizan medición. Queda para Claude la comparación emparejada con UNIDADES, incluidas las contestables y pérdidas por abstención, sin atribuir el efecto conjunto a un cambio individual.

## Órdenes ejecutadas

En cada shell, rc 0 para las exportaciones y la guarda de entorno.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
export TMPDIR="$PWD/tmp_codex"
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
```

Se usó el Postgres efímero del verificador, la cola compartida sin alterar variables, permisos ni gestor, y las dependencias presentes. Los tiempos incluyen la cola. Cada prueba se ejecutó por separado. Tras la denegación del socket Docker en context-mode, se ejecutaron las pruebas en la terminal ordinaria y se examinaron los registros con context-mode.

```sh
F="timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/verificador.test.ts tests/eval/diagnostico-hechos.test.ts"
G="timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes"
M="timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate"
T="--testFiles tests/pipeline/run.test.ts,tests/pipeline/verificador.test.ts,tests/eval/diagnostico-hechos.test.ts"
I="--ignorePatterns /.claude,/.agents,/.codex,/.projectmem,/docs,/herramientas,/graphify-out,/coverage,/reports,/tmp_codex,/.pnpm-store,/tests/**/*.test.ts,!/tests/pipeline/run.test.ts,!/tests/pipeline/verificador.test.ts,!/tests/eval/diagnostico-hechos.test.ts"
```

| Registro | Orden | rc | s | Resultado |
|---|---|---:|---:|---|
| rojo | F en context-mode | 1 | 0 | Permiso denegado en docker.sock, sin ejecutar tests |
| rojo-terminal | F | 1 | 15 | 18 fallos y 223 verdes. V aún enviaba XML y la autónoma, el sistema era el anterior y el observador rechazaba los cambios de P |
| verde | F | 0 | 116 | 241/241 |
| general | G | 2 | 80 | TS2322 en la referencia E8 de la prueba, resuelto al tipar la entrada como Evidence |
| general2 | G | 1 | 48 | 3759 correctas, 4 fallidas, 4 omitidas, 92/94 archivos verdes |
| mut-run | M src/pipeline/run.ts | 1 | 19 | 474 mutantes, falla el arranque en articulo.db |
| mut-ver | M src/pipeline/verificador.ts | 1 | 19 | 76 mutantes, falla el arranque en articulo.db |
| mut-diag | M eval/diagnostico-hechos.ts | 0 | 171 | 379 mutantes, 41 pruebas relacionadas |
| focal-run | M src/pipeline/run.ts T | 0 | 201 | 247/277 netos, 2 agotados |
| focal-ver | M src/pipeline/verificador.ts T | 1 | 52 | 27/36, sobreviven 9 estáticos |
| focal-ver2 | M src/pipeline/verificador.ts T | 1 | 56 | 27/36, se reproduce |
| solo-ver | M src/pipeline/verificador.ts --testFiles tests/pipeline/verificador.test.ts | 1 | 51 | 27/36, diagnóstico de activación |
| estaticos-ver | M src/pipeline/verificador.ts I | 0 | 160 | 35/36, 241 pruebas |
