# F4-CORTEARTICULO · 17/12/2026 · base d023fefb

## Skills usadas

- `superpowers:test-driven-development` para escribir y ejecutar las pruebas propias antes del cambio de producto.
- `superpowers:verification-before-completion` para contrastar resultados, códigos y alcance antes del cierre.
- `cierre-de-sesion` en la parte de Codex, con recibo local y sin operaciones de integración ni escritura en projectmem.

## Bloqueado

En comprobación.

## Cambiado

- `src/pipeline/select.ts` desempata por el número de términos distintos completos en la rúbrica vigente, después del recuento primario y antes del límite.
- `tests/pipeline/select.test.ts` añade 12 pruebas con cortes, bolsa e identidad, prioridad, estabilidad, fecha, encabezados, límites, metacaracteres y referencias.
- `tmp_codex/RESULTADO.md` recoge decisiones, incidencias y comprobaciones locales.

## Encontrado

- `run.ts` pide todos los bloques antes del corte global. `parse.ts` separa los párrafos con saltos de línea. El selector extrae la rúbrica del mismo texto en minúsculas ya elegido por `versionEnFecha`. Mantiene la rama explícita, la puntuación por subcadena, la deduplicación y la ordenación estable.
- Para evitar encabezados ambiguos se exige «Artículo» o «Articulo», numeración decimal con los sufijos admitidos, punto y espacio en la primera línea. Se excluyen etiqueta, número y sufijo. La búsqueda literal con `indexOf` continúa tras coincidencias parciales. Letras, marcas, números y puntuación de conexión Unicode impiden cortar una palabra.
- Matriz sintética de coordinación y LAU local a 2025-01-01. En rojo fallaron 124/176, en verde pasaron 176/176. Se conservaron las bolsas para 61 términos. En las 20 consultas con más de ocho candidatos, los pares término y bloque de rúbrica entre los ocho primeros pasaron de 28 a 47, con cero pérdidas y 19 bloques desplazados sumando los cortes. Solo se midió el orden. El efecto jurídico queda para Claude.
- El worktree arrancó sin dependencias instaladas. Se comprobó igualdad de `package.json`, `pnpm-lock.yaml` y `pnpm-workspace.yaml` con el principal y se copiaron sus dependencias locales. Se indicó a pnpm el almacén original para evitar que volviera a sustituirlas. Versiones tsx 4.23.15 y Vitest 5.1.2. Sin cambios de dependencias.
- El subproceso de context-mode obtuvo EPERM al pedir turno en la cola compartida. La CLI del worktree sí pudo encolar las mismas órdenes en la misma cola. Las salidas se redirigieron a `tmp_codex/salidas/` y se analizaron con context-mode. Sin modificar el directorio ni los controles.
- Stryker dio inicialmente 94,74 % al sumar 45 agotados. Para comprobar los estáticos se repitió sobre el archivo completo con las pruebas de select y run. Con `--testFiles` sobrevivieron los 52 estáticos compilables. El planificador instalado usa activación en ejecución si recibe un filtro de tests (`mutant-test-planner.js`, líneas 44 y 148). Se repitió acotando solo los archivos de prueba copiados al sandbox. Así se conservó la activación durante la carga. No se excluyeron mutantes, ni se cambió el umbral o la configuración del proyecto.
- En esa repetición sobrevivieron 37 mutaciones de los nombres de números. Se añadió una prueba de referencias explícitas para los 29 cardinales y 10 ordinales frente a una rúbrica competidora. La rama de referencias quedó intacta.
- Resultado focal definitivo de select y run sobre `src/pipeline/select.ts` completo, con fuente idéntica al árbol y los mismos 168 mutantes cotejados por identificador, ubicación y sustitución. 35 errores de compilación, 124 muertos, 6 supervivientes, 0 sin cobertura y 3 agotados. De los 45 agotados iniciales, 42 murieron. Los 3 restantes modifican el avance o la condición de búsqueda en la línea 48 (83, 84 y 85). Cómputo conservador **124/133 = 93,23 %**, con los tres en el denominador y ninguno en el numerador. Huellas en `tmp_codex/salidas/huellas-{1,2,3,4}.txt`.

## Órdenes ejecutadas

Tiempos de pared en segundos enteros, incluida la cola. Se usaron `TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_offline=true`. Tras restaurar las dependencias se añadió `pnpm_config_store_dir=/Users/fonsi/Library/pnpm/store`.

| Orden | rc | s | Resultado |
|---|---:|---:|---|
| Lectura local de reglas, skills, fuentes, pruebas y configuración, git status, git rev-parse y cmp de manifiestos | 0 | < 10 por tanda | Base limpia y manifiestos iguales |
| En el principal, `pjm brief`, `pjm search selectBlocks`, `pjm precheck src/pipeline/select.ts`, `pjm precheck tests/pipeline/select.test.ts` | 0 cada una | 2 | Solo lectura |
| `timeout -k 8 280 pnpm install --offline --frozen-lockfile` | 1 | 0 | Faltaba snapshot offline |
| La anterior con `--store-dir=/Users/fonsi/Library/pnpm/store --package-import-method=copy` | 1 | 0 | Faltaba snapshot offline |
| `timeout -k 8 280 cp -Rp /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/` | 0 | 46 | Copia local |
| `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts` | 1 | 3 | pnpm sustituyó la instalación por discrepancia de almacén |
| `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/contraste.ts` | 1 | 0 | Faltaba tsx |
| `timeout -k 8 280 cp -cRp /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/` | 0 | 10 | Restauración desde el principal |
| Matriz, misma orden | 1 | 1 | Rojo, 124 fallos de orden |
| Select, misma orden en context-mode | 1 | 0 | EPERM en cola |
| Select, misma orden en CLI | 1 | 140 | Rojo, 10 fallos de orden y 9 aprobadas |
| Matriz tras el cambio | 0 | 0 | 176/176 |
| Select tras el cambio | 0 | 1 | 19/19 |
| Misma orden de select añadiendo `tests/pipeline/run.test.ts` | 0 | 2 | 174/174 |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 94 | Tipos y lint correctos, 94 archivos, 3767 aprobadas y 4 omitidas, 99,93 % de líneas. Dos duplicados ajenos al cambio |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/select.ts` | 0 | 264 | 81 muertos, 45 agotados, 7 supervivientes, 35 no compilables |
| Misma mutación con `--testFiles tests/pipeline/select.test.ts,tests/pipeline/run.test.ts` | 1 | 180 | 72 muertos, 3 agotados, 58 supervivientes, 35 no compilables |
| Mutación focal con la selección de sandbox indicada abajo | 1 | 176 | 86 muertos, 3 agotados, 44 supervivientes, 35 no compilables |
| Select tras ampliar el caso de títulos en letra | 0 | 2 | 20/20 |
| Matriz final | 0 | 0 | 176/176 y mismos recuentos LAU |
| Select y run finales | 0 | 2 | 175/175 |
| Mutación focal con la misma selección de sandbox | 0 | 57 | 93,23 % conservador |
