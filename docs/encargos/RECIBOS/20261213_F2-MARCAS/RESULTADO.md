# F2-MARCAS · Comparación literal de redacciones

Base observada en el worktree `f65313dc6cc8f6092377c181d3dfdaad24849b73`. Sin commit. La aceptación global sigue pendiente.

## Skills usadas

- `superpowers:test-driven-development` para escribir el test, comprobar la ausencia del módulo y pasar a verde antes de refactorizar.
- `superpowers:systematic-debugging` para aislar el filtro de pnpm, reproducir la denegación de Darwin y corregir el exceso de complejidad detectado por ESLint.
- `superpowers:verification-before-completion` para repetir las órdenes sobre las copias finales cotejadas, comprobar cobertura y separar resultados focales y de conjunto.
- Consulté `superpowers:using-superpowers` para seleccionar las anteriores. La ficha local `encargo-codex` excluye al ejecutor. No corresponde integrar ni cerrar la sesión de coordinación.

## Bloqueado

- La orden literal con `pnpm test --` pasó el separador a Vitest 5.1.2 y ejecutó los 76 archivos. Fallaron los dos casos de Darwin de `tests/expediente/adaptadores/trabajador-aislado.test.ts:221,231` con «Trabajador no disponible» en las líneas 227 y 250. Ya fallaban antes de implementar marcas. El lanzador de `src/expediente/adaptadores/trabajador-aislado.ts:86,92` invoca sandbox-exec y oculta el error específico. El mismo perfil con /usr/bin/true devolvió `sandbox_apply: Operation not permitted`, rc 71. No modifiqué el lanzador ni sus pruebas.
- `pnpm verificar --sin-mutantes` pasó tipos y lint, y se detuvo en esos dos casos. No se acredita cobertura global. Duplicados se ejecutó por separado.
- Incidencia de red en el primer rojo. El worktree carecía de node_modules. Copié los módulos del principal tras cotejar los lockfiles. Pese a esa copia, pnpm 12.8.1 inició una instalación automática al ejecutar el primer test y registró 643 descargas (`salidas/rojo.txt`). La ejecución inicial incumplió la condición de red. Moví el almacén que creó en la raíz a tmp_codex, fijé offline=true y verifyDepsBeforeRun=false y comprobé la configuración antes de repetir. No se añadieron dependencias ni se modificaron manifiestos. No se llamó a Anthropic.

## Cambiado

- `src/comprobador/marcas.ts` exporta Marca y marcarCambios con Myers acotado y etiquetas de texto.
- `tests/comprobador/marcas.test.ts` incluye 17 casos con ejemplos, fronteras, propiedades y un oráculo independiente de subsecuencia común máxima.
- `tmp_codex/RESULTADO.md` recoge evidencia, decisiones y pendientes.

## Encontrado

- Cada capa d guarda d + 1 alcances en Int32Array. El índice i cuenta supresiones y la diagonal es 2i − d. Al igualar el alcance tras el paso, gana la supresión. La misma función decide durante el avance y el retroceso. Se reconstruyen los intervalos comunes y se emiten los huecos en orden de supresión y adición. No se reserva una matriz de longitudes en el producto.
- La semilla es 20261211. Las pruebas conservan literalmente ambos textos, incluidos blancos, CRLF, etiquetas y grafías Unicode. Una sustitución cuesta dos. A 1800 se conserva el ancla, a 1801 se entregan las dos redacciones enteras. Con igual número de tokens se probaron 900 y 901 sustituciones, es decir, 1800 y 1802 ediciones.
- La web usa `diffWordsWithSpace` en `web/lib/boe/diferencias.ts`. Sus fronteras de edición no son comparables con las de estos tokens de blancos y no blancos. La selección de vigencia, el estado jurídico `sin_texto` y la comprobación visual quedan fuera de estas propiedades de texto. No cambié la web.
- La función y su prueba no usan BD ni red. Solo la verificación general obligatoria lleva Postgres. Revisé que `herramientas/lib/postgres.mjs` restringe el destino local a 127.0.0.1:5433 y genera y elimina una base propia verif_*. Sin acceso a la base del proyecto.

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/`. Las comprobaciones pnpm se ejecutaron en una copia del núcleo y de sus herramientas en `tmp_codex/ensayo`, sin .git. Se mantuvo TMPDIR en el tmp_codex del worktree, la cola de pesado.mjs en `$TMPDIR/pesado`, N8N_LIVE=0 y DATABASE_URL sin definir al arrancar. Se usaron límites inferiores a cinco minutos.

| Orden o comprobación | rc | Resultado |
| --- | --- | --- |
| `git status --short`, `git rev-parse HEAD`, lecturas con cat, head, sed, rg | 0 | AGENTS, mapa, trampas, planes 5 y de empresa, D5/D7/D33/D34, guía Vitest de Next del principal, configuración y referencias |
| `pjm search "F2-MARCAS"` y `pjm search "Myers"` en el principal | 0 cada una | Sin coincidencias |
| `rg -ni 'marcas accesibles\|F2-COMPARADOR' docs/` | 0 | Plan 5 y PLANES |
| `rg -n 'marcarCambios\|comprobador/marcas\|\bMyers\b' src tests` | 1 | Sin implementación previa |
| `ls -ld node_modules web/node_modules` | 1 | Ausentes. La primera consulta con glob también falló |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `git ls-files -z` con tar y `cp -R ../n8nJuridico/node_modules tmp_codex/ensayo/` | 0 | Preparación de la copia sin instalar dependencias nuevas |
| `GIT_DIR=/nonexistent pnpm test -- tests/comprobador/marcas.test.ts` antes de implementar | 1 | Cannot find module '../../src/comprobador/marcas' y dos fallos Darwin. rojo.txt |
| `mv .pnpm-store tmp_codex/store`, `pnpm config get offline`, `pnpm config get verifyDepsBeforeRun`, `pnpm config get storeDir` | 0 | true, false y almacén temporal |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/marcas.test.ts` | 1 → 0 → 0 | Rojo aislado por módulo ausente, verde y repetición final de 17/17. rojo-focal.txt, verde.txt y focal-final.txt |
| `node herramientas/pesado.mjs estado` | 0 | Inspección de espera en cola |
| `pnpm typecheck` y `pnpm exec eslint --max-warnings 0 src/comprobador/marcas.ts tests/comprobador/marcas.test.ts` | 0 y 1 | ESLint señaló complejidad 12 con máximo 10. Extraje la tokenización repetida y pasó el lint en la verificación final |
| `GIT_DIR=/nonexistent pnpm test -- tests/comprobador/marcas.test.ts` tras implementar y tras refactorizar | 1 y 1 | 1350 pasaron, 283 omitidos, 2 fallos de Darwin. literal-final.txt |
| `/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' /usr/bin/true` | 71 | Denegación del entorno reproducida |
| `pnpm verificar --sin-mutantes` | 1 → 1 | Primera pasada detenida en complejidad. Final con tipos y lint correctos, 1631 pasaron, 2 omitidos, 2 fallos de Darwin. verificar-final.txt |
| `pnpm duplicados` | 0 | 0,07 % de líneas duplicadas, fuera de marcas |
| `GIT_DIR=/nonexistent pnpm test tests/comprobador/marcas.test.ts --coverage --coverage.include=src/comprobador/marcas.ts --coverage.reportsDirectory=coverage-focal` | 0 | 17/17. 100 % en sentencias, ramas, funciones y líneas. cobertura-focal.txt |
| `node --input-type=module` con enumeración exhaustiva antes y después de refactorizar | 0 y 0 | 116281 pares de cadenas de longitud 0 a 4 sobre a, b, espacio y LF. Reconstrucción, orden y coste frente a LCS recursiva. exhaustiva-final.txt |
| `node --input-type=module` con sustituciones e inserción opcional | 0 | 1798, 1799, 1800 y 1801 ediciones en ambos sentidos. mixta.txt |
| `pnpm mutar --mutate src/comprobador/marcas.ts` | 0 y 0 | 92,08 % antes de extraer tokens. Final **91,67 %** sobre un solo archivo, corte 85 %. 83 muertos, 5 tiempos agotados, 8 supervivientes, 25 errores de compilación de mutantes. mutar-final.txt |
| `cmp` de ambos archivos y `node -e` sobre el JSON de Stryker | 0 | Copias idénticas. El informe solo contiene marcas.ts y coincide con la fuente entregada. Copiado a salidas/mutacion-final.txt |
| `git diff --check`, `git status --porcelain --untracked-files=all` | 0 | Solo dos archivos nuevos sin añadir al índice. Revisé aparte los espacios finales con rg, rc 1 sin coincidencias |
| Limpieza de la copia y el almacén propios | 0 | El entorno rechazó la forma forzada antes de ejecutarla. Tras comprobar rutas, copias e informe, se retiraron con rm -r sin forzar. Se conservaron las salidas de prueba |

Entre los supervivientes hay un cambio de `>=` a `>` en el desempate. Por encargo, los casos con varios caminos comprueban estabilidad, coste, orden y reconstrucción sin fijar una secuencia exacta. La preferencia por suprimir se verificó en el predicado compartido de la línea 15.

Siguiente paso: repetir las dos órdenes con rc 1 en un entorno Darwin que permita sandbox-exec y con las dependencias disponibles sin red antes de integrar.
