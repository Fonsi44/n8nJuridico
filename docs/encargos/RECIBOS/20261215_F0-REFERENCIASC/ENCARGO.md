# F0-REFERENCIASC · Validar tablas funcionales y etiquetas completas
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-REFERENCIASB.resultado.md y F0-REFERENCIASB.d32.md, además de las reglas y oráculos de la tarjeta.

F0-BATERIAS (dictamen 012103, sección 3, y contrato 825a3b3). Segunda devolución de F0-REFERENCIAS, sin incidencia propia. Repara el P2 y el P3 de F0-REFERENCIASB.d32.md en el índice acumulado de REFERENCIASB. Lee la regla general, su oráculo y el RESULTADO anterior que facilite coordinación.

## Lo que hay que hacer

1. Comprueba que cada tabla revisada es funcional antes de elegir una fila. Para cada regla, la clave incluye el dato efectivo (texto exacto, null en fechaHecho) y el multiconjunto de identidades aplicables (norma, bloque, redacción y disposición). Compara las conclusiones según su equivalencia semántica vigente, incluida la normalización decimal. Las conclusiones incompatibles para esa clave invalidan la tabla aunque todos los soportes, citas o anclas se hayan permutado o la contradicción esté en una fila que no se seleccionaría. Conserva multiplicidades y coteja después el orden, la correspondencia, cada literal y cada ancla de la fila elegida. Conserva el orden de los originales y la interfaz pública de REFERENCIASB.
2. Una cabecera exige dos etiquetas completas. Tras la segunda no puede continuar una letra, marca combinante, número ni guion bajo, también en Unicode. Ignora la sangría solo al clasificar y conserva los bytes originales y las demás prohibiciones, incluidos los tabuladores.
3. En TDD, reproduce por la interfaz pública las dos fechas 2023-12-30 y 2023-12-31 con la misma redacción y conclusiones sí/no en órdenes intercambiados. Prueba permutaciones con soportes repetidos, diferencias aisladas de cada campo de identidad, multiplicidades distintas, decimales semánticamente iguales, cambio real de dato o redacción y contradicción fuera de la fila elegida. Una permutación incoherente debe seguir fallando por el cotejo ordenado posterior. Cubre etiquetas con y sin sangría, al final o seguidas de puntuación, seguidas de letras, marcas combinantes, números y guion bajo. «  Fecha valorada por el tribunal.» debe aceptarse como prosa sin alterar su ancla UTF-8. «  Fecha valor» y «  Fecha valor:» deben rechazarse como cabeceras. Mantén las pruebas anteriores de lector independiente, atestación, lote y privacidad.

## Comprobación previa

D32 reprodujo la contradicción permutando las referencias privadas y el rechazo de la prosa sangrada con datos inventados. En mesa, `node tmp_codex/mesa/coordinador/regla-referencias.cjs` pasó 516 combinaciones sintéticas del oráculo. Repite el oráculo facilitado por coordinación y muéstralo junto con el rojo y el verde de las regresiones sobre la interfaz real.

## Archivos que puedes tocar

- `eval/referencias.ts`
- `tests/eval/referencias.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Lector sintético, con Postgres efímero en la verificación de producto.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/referencias.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
git diff --check
git diff --cached --check
```

Desde el inicio ejecuta todos los tramos con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Usa como referencia 1–182 y 183–322 del acumulado, ajustados al archivo final y al tiempo por orden. Coteja todos los informes completos con el inventario de `Instrumenter.instrument()` de toda la fuente final, con los mismos ajustes. Compara el multiconjunto de ruta, posiciones inicial y final, operador y reemplazo, incluidos mutantes multilínea. Puntúa solo tramos completos y cotejados, conservando el informe de cada uno.

## Aceptación

Ambos rojos reproducidos y en verde después de la corrección. La equivalencia de tablas y las etiquetas completas cumplen las propiedades del oráculo en las entradas sintéticas y los casos de la interfaz pública. Mantén el suelo vigente de mutación y la cobertura del acumulado, con todos los tramos cotejados. Entrega RESULTADO con órdenes, estados y recuentos. Solo datos inventados, sin adaptador de actos oficiales, acceso privado, API, medición ni commits.

No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
