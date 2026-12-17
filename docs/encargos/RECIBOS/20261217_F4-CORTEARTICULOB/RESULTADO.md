# F4-CORTEARTICULOB

## Skills usadas

- superpowers:test-driven-development para reproducir primero el rojo en la base y después aislar los nueve fallos de A.
- superpowers:verification-before-completion para contrastar resultados, códigos de salida, fuente e inventario.

## Bloqueado

Sin bloqueos pendientes. Se repitió la mutación por los 45 agotados de la pasada general. La repetición superó el 85 % conservando los tres agotados restantes en el denominador.

## Cambiado

- `src/pipeline/select.ts` desempata por términos completos distintos de la primera línea de la versión elegida, antes de limitar.
- `tests/pipeline/select.test.ts` incorpora las 12 pruebas de A, incluidos cardinales y ordinales en letra, y seis adicionales de punto, Unicode, ambigüedad, máximo negativo y falta de versión.
- `tmp_codex/RESULTADO.md` recoge decisiones, comprobaciones y residuos.

## Encontrado

- Base 5007f1a9. Consultados AGENTS.md, docs/README.md, trampas-encargos, la guía local de Vitest de Next, ENCARGO, REVISION y codex.diff de A. Sin avisos de selectBlocks en projectmem. En run.ts se ordena con blocks.length antes de comprobar vigencia y consumir el cupo. parse.ts separa párrafos con salto de línea.
- La rama de referencias explícitas sigue intacta. En la búsqueda por texto se conservan los términos normalizados y la puntuación primaria por inclusión. Para desempatar, se examina solo la primera línea, con número y sufijo del patrón existente. Después del punto se acepta espacio en esa línea o una letra Unicode inmediata. Se dejan fuera cifras y signos pegados, incluidas las secuencias de puntos. Se buscan literales con indexOf y se comprueban letras, marcas, números y conectores a ambos lados. El orden estable resuelve los demás empates. La ausencia de versión da texto vacío en esta rama.
- Rojo en la base por el orden de los bloques, con 14 fallos de 26 pruebas, 124 de 176 en contraste y 36 de 90 en punto. Solo con el cambio de A pasaron 23/26 y 176/176. Las tres pruebas de letra inmediata y nueve combinaciones de punto seguían fallando.
- Tras corregir el punto pasaron select 26/26, select con run 190/190, contraste 176/176 y punto 90/90.
- LAU local, misma bolsa en los 61 términos. En las 20 consultas con más de ocho candidatos, los pares término y bloque de rúbrica entre los ocho primeros pasaron de 28 a 47. Se mantuvieron los 28 previos y entraron 19, con 19 desplazamientos de bloques sumados por consulta. Solo mide orden. El efecto jurídico queda para Claude.
- El árbol llegó sin node_modules. Se cotejaron manifiesto, bloqueo y configuración de pnpm con el principal y se copiaron localmente sus dependencias sin cambiar versiones. Node 24.22.2, tsx 4.23.15 y Vitest 5.1.2.

- Verificación general con rc 0. Tipos y lint correctos, 94 archivos, 3791 pruebas aprobadas y 4 omitidas, 99,90 % de líneas globales. En select.ts se cubrieron 53/53 sentencias, 22/22 ramas y 19/19 funciones. Los dos duplicados indicados por el verificador corresponden a otros archivos (cache/indice y salida).

### Mutación de select.ts completo

- General con rc 0. De 168 mutantes hubo 35 errores de compilación, 86 muertos, 2 supervivientes, 45 agotados y 0 sin cubrir. Stryker publicó 98,50 %. Al mantener los agotados solo en el denominador quedaron 86/133 (64,66 %).
- Se repitió en cola común con las 11 exclusiones originales y las rutas de los otros 93 archivos de prueba en ignorePatterns. Se mantuvieron select.test.ts y run.test.ts, sin testFiles, sin desactivar estáticos y sin cambiar controles ni excluir mutantes.

- Focal con rc 0 y 190 pruebas en el arranque. De los 45 agotados iniciales, 42 murieron. Los otros estados se mantuvieron. Quedaron **128/133 muertos (96,24 %)**, 2 supervivientes, 3 agotados, 0 sin cubrir y 35 no compilables. Solo se descuentan los no compilables.
- Superviviente 68, línea 36. Quitar el ancla de la sustitución en títulos explícitos no altera la selección. Cuando hay letras al principio, ya son la primera secuencia. Tras un número solo se captura un sufijo admitido y ninguno es un cardinal u ordinal de la tabla.
- Superviviente 112, línea 56. Cambiar max <= 0 por max < 0 solo evita el retorno temprano con cero. Ambas ramas terminan entonces en slice(0, 0) y devuelven la misma lista vacía. La prueba negativa detecta la eliminación completa de la guarda.
- Agotados 83–85, línea 48. Invertir la condición o cambiar el centinela de -1 a +1 puede repetir una búsqueda sin coincidencia. Restar uno al índice puede repetir la misma coincidencia parcial. Ninguno se acredita como muerto.
- Ambos informes corresponden solo a la fuente actual, cotejada byte a byte. Coinciden las 168 claves por id, ubicación completa, operador y sustitución. SHA-256 de la fuente `b105c79086688f3159265a899a1f797f026374608a63be392f4b28c8ced5995d`. SHA-256 del inventario `739c2067a1d21cb736e6bb77da154e440e259e83a3e5d6607b03f18f82bcb91a`. Detalle en `tmp_codex/salidas/inventario-{general,focal}.txt`.
- Residuos locales de ejecución en node_modules, coverage, reports y tmp_codex. Las bases temporales observadas durante las mutaciones, con prefijos verif_90925 y verif_99231, ya no figuraban en el catálogo local al terminar. No se manipuló la base del proyecto. Git solo muestra los dos archivos previstos, sin cambios en el índice.

## Órdenes ejecutadas

En el worktree se usaron `TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_offline=true pnpm_config_store_dir=/Users/fonsi/Library/pnpm/store`. Cola común. Tiempos de pared en segundos enteros, incluida la espera. Salidas en `tmp_codex/salidas/`. Las auditorías con Node por entrada estándar contrastaron el JSON de Stryker con el árbol y entre pasadas. Las consultas de catálogo se limitaron a los nombres de bases temporales.


Consultas y edición sin cronometraje individual

- `git status --short`, `git rev-parse --short HEAD`, lecturas y filtrado local con context-mode, `git apply --check --include=tests/pipeline/select.test.ts`, `node -v`, `pnpm -v`, `git diff --stat`, `git diff --check` y `shasum -a 256 src/pipeline/select.ts` dieron rc 0.
- En el principal, `pjm brief`, `pjm search selectBlocks`, `pjm precheck src/pipeline/select.ts` y `pjm precheck tests/pipeline/select.test.ts` dieron rc 0.
- Sondeos iniciales de node_modules y guía local con ls y find dieron rc 1 por falta de instalación. Se consultó la guía equivalente en el principal. El sondeo auxiliar `ps -p 91192 -o pid,ppid,comm` dio rc 1 por restricción local. Se comprobó la retirada de las temporales directamente por catálogo.
- Aplicación de los parches de pruebas y de la corrección del punto sin errores. Escritura y actualización del recibo con rc 0.

| Paso | rc | s | Orden |
| --- | ---: | ---: | --- |
| cmp-package.json | 0 | 0 | `cmp package.json /Users/fonsi/Documents/n8nJuridico/package.json` |
| cmp-pnpm-lock.yaml | 0 | 0 | `cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml` |
| cmp-pnpm-workspace.yaml | 0 | 0 | `cmp pnpm-workspace.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-workspace.yaml` |
| deps | 0 | 11 | `timeout -k 8 280 cp -cRp /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/` |
| tests-A | 0 | 0 | `git apply --include=tests/pipeline/select.test.ts docs/encargos/RECIBOS/20261217_F4-CORTEARTICULO/codex.diff` |
| select-rojo | 1 | 2 | `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL= N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts` |
| contraste-rojo | 1 | 1 | `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/contraste.ts` |
| punto-rojo | 1 | 0 | `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/punto.ts` |
| fuente-A | 0 | 0 | `git apply --include=src/pipeline/select.ts docs/encargos/RECIBOS/20261217_F4-CORTEARTICULO/codex.diff` |
| select-intermedio | 1 | 2 | `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL= N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts` |
| contraste-intermedio | 0 | 0 | `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/contraste.ts` |
| punto-intermedio | 1 | 0 | `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/punto.ts` |
| select-verde | 0 | 1 | `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL= N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts` |
| contraste-verde | 0 | 0 | `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/contraste.ts` |
| punto-verde | 0 | 0 | `timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/punto.ts` |
| ambos-verde | 0 | 2 | `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL= N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts` |
| verificar | 0 | 51 | `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` |
| db-general | 0 | 0 | `timeout -k 3 25 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c SELECT datname FROM pg_database WHERE datname ~ '^verif_[0-9]+_[0-9a-f]+$' ORDER BY 1` |
| ignores | 0 | 0 | `node -e const fs = require('node:fs'); const rest = fs.globSync('tests/**/*.test.{ts,tsx}').filter(f=>!['tests/pipeline/select.test.ts','tests/pipeline/run.test.ts'].includes(f)).sort(); console.log([...require('./stryker.config.json').ignorePatterns,...rest.map(p=>'/'+p)].join(','))` |
| general | 0 | 197 | `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/select.ts` |
| auditoria-general | 0 | 0 | `node - general` |
| db-despues-general | 0 | 0 | `timeout -k 3 25 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c SELECT datname FROM pg_database WHERE datname ~ '^verif_[0-9]+_[0-9a-f]+$' ORDER BY 1` |
| db-focal | 0 | 0 | `timeout -k 3 25 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c SELECT datname FROM pg_database WHERE datname ~ '^verif_[0-9]+_[0-9a-f]+$' ORDER BY 1` |
| diff | 0 | 0 | `timeout -k 8 280 git diff --check` |
| cached | 0 | 0 | `timeout -k 8 280 git diff --cached --check` |
| focal | 0 | 74 | `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/select.ts --ignorePatterns $(cat tmp_codex/salidas/ignores.txt)` |
| auditoria-focal | 0 | 0 | `node - focal general` |
| db-despues-focal | 0 | 0 | `timeout -k 3 25 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c SELECT datname FROM pg_database WHERE datname ~ '^verif_[0-9]+_[0-9a-f]+$' ORDER BY 1` |

Siguiente paso: Claude debe auditar el diff y el recibo antes de integrar y medir el efecto jurídico.
