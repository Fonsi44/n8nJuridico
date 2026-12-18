# F4-NORMATITULOB · 17/12/2026

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones. Las tres skills del repositorio reservan la preparación, integración y cierre a coordinación.
- superpowers:test-driven-development para comprobar el rojo de las pruebas de A sobre la base y el del duplicado global sobre A, antes de corregirlo.
- superpowers:verification-before-completion para contrastar la focal, sonda, controles y artefactos con el árbol entregado.

## Bloqueado

Ningún control bloqueado. Los 11 mutantes agotados quedan sin resolver y se cuentan contra el porcentaje real.

## Cambiado

- `src/pipeline/run.ts` aplica el complemento BOE de A y evita anteponer la primera por título cuando su id ya figura en las candidatas globales.
- `tests/pipeline/run.test.ts` conserva los casos de A y añade los dos escenarios con una evidencia anterior y siete plazas libres.
- `tmp_codex/RESULTADO.md` recoge reproducción y controles.

## Encontrado

La base local 3d26ce5d solo incluye ENCARGO.md del recibo de A. Consulté REVISION.md y codex.diff en el principal, sin modificarlo. Apliqué por separado los tests y la fuente de ese parche en este worktree. No se tocó la rama devuelta.

En la base, la secundaria ocupaba las ocho plazas. En A la sonda dio candidatas A,B y evidencia A. El único fallo focal de A fue la ausencia de C. El complemento añadía A a B y collectCandidates atribuía la evidencia previa de A a la mixta. La corrección conserva [B] y reserva [A,C] íntegra para el turno ordinario. La sonda verde dio A,B,C y evidencias A,C con las mismas tres consultas. Si la propia mixta contiene A, sigue siendo útil y no se lee C. En las pruebas también coincide el título de C para detectar si se promoviera indebidamente el segundo resultado.

La verificación general pasó tipos, ESLint sin avisos, cobertura y duplicados. 94 ficheros, 3788 pruebas aprobadas y 4 omitidas de 3792. Cobertura de run.ts en sentencias, ramas, funciones y líneas del 99,31 %, 97,16 %, 100 % y 99,79 %. jscpd informó dos clones (13 líneas, 0,11 %) dentro del umbral.

### Mutación del archivo completo

Una ejecución limpia de Stryker. El JSON de `reports/mutation/mutation.json` contiene solo `src/pipeline/run.ts` y la fuente coincide byte por byte con el árbol (SHA-256 `ee9dcd58cecd125d55e3d0d746784864c0547592168fc1c831879410075275ec`). Inventario de 567 identificadores distintos, 219 errores de compilación y 348 puntuables. Se mataron 332, sobrevivieron 5, se agotaron 11 y quedaron 0 sin cobertura. **332/348 = 95,40 %** frente al umbral del 85 %. Stryker muestra 98,56 % al sumar los agotados. En las líneas 144–196 del buscador hubo 92 muertos y 37 errores de compilación, sin supervivientes ni agotados. En la línea 188 murió el mutante 229 y no compilaron 228 y 230.

| Superviviente | Línea | Motivo |
|---|---:|---|
| 40 | 98 | Quitar reverse no cambia el conjunto de fechas. validarFechaDelPlan rechaza más de una fecha distinta. |
| 295 | 235 | Con <= en lugar de <, el único caso nuevo vuelve a asignar al límite el mismo valor. |
| 471 | 366 | Cambiar el texto interno al abstenerse carece de efecto visible. En la línea 445 se devuelve la abstención sin pasar por answer. |
| 482 | 371 | La referencia ficticia de una oración retirada no coincide con ninguna ref de evidencia y el filtro de la línea 372 la descarta. |
| 516 | 397 | Falta una aserción del nombre saneado en el registro cuando se lanza un valor ajeno a Error. Ese manejo queda fuera de este encargo. |

Agotados por id y línea. Los literales 3, 4 y 5 corresponden a las líneas 57–59 y los 7–12 a 63–68. Los operadores 83 y 86 corresponden al bucle de la línea 116. No se presupone que los tests los detecten.

La comparación de las bases verif_* antes, tras verificar y al final dio los mismos nueve nombres. Sin residuos nuevos de BD ni entradas en .stryker-tmp. Quedan dependencias locales, cobertura, informe de mutación y temporales ignorados. Solo hay dos archivos versionados con cambios, sin cambios en el índice.

No hay medición de efecto jurídico. No se llamó a proveedores ni se cambió la cola compartida.

## Órdenes ejecutadas

Entorno común `export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_offline=true`. Los tiempos son segundos de pared redondeados e incluyen la espera. Salidas en `tmp_codex/salidas/<nombre>.txt` y registro en `tiempos.txt`.

- Focal = `timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/run.test.ts`
- Sonda = `timeout -k 8 280 node /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/norma/duplicada.cjs .`
- BD = `timeout -k 8 20 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c "SELECT datname FROM pg_database WHERE datname ~ '^verif_' ORDER BY 1"`
- Verificar = `20046`
- Mutar = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts`

| Salida o paso | Orden | Código | s | Conclusión |
|---|---|---:|---:|---|
| Preparación | pwd, mkdir -p tmp_codex/salidas, git status --short, git log -1, date, which, node -v, pnpm --version, pnpm store path | 0 | <1 | Árbol limpio. Node 24.22.2, pnpm 12.8.1 |
| Localización | wc -l y ls de REVISION.md, codex.diff y node_modules locales, test -d node_modules, node -p "require.resolve('vitest')" | 1 | <1 | Faltaban recibo completo y dependencias locales |
| Consulta | ctx_resume, ctx_execute con grep, head, tail, sed, find, cat y ls de reglas, skills, documentación, guía Vitest de Next del principal, recibo A, sonda, fuentes, scripts y salidas. pjm precheck src/pipeline/run.ts desde el principal | 0 | <1 por tanda | Sin modificar el principal |
| Parche | git apply --check y git apply --include=tests/pipeline/run.test.ts sobre codex.diff de A, apply_patch para los dos casos | 0 | <1 | Pruebas primero |
| almacen | mkdir -p node_modules/.pnpm-store/v11 && timeout -k 8 280 cp -cR /Users/fonsi/Library/pnpm/store/v11/files /Users/fonsi/Library/pnpm/store/v11/index.db node_modules/.pnpm-store/v11/ | 0 | 12 | Copia local del almacén |
| instalar | timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts | 0 | 4 | Vitest 5.1.2 |
| base | Focal | 1 | 3 | 17 fallos, 170 pasan |
| Reproducción | git apply --include=src/pipeline/run.ts sobre codex.diff de A | 0 | <1 | A sin la corrección |
| rojo-sonda | Sonda | 1 | <1 | Falta C |
| rojo | Focal | 1 | 2 | 1 fallo esperado, 186 pasan |
| Corrección | apply_patch en run.ts | 0 | <1 | Guarda por id |
| verde-sonda | Sonda | 0 | <1 | A,C y tres consultas |
| verde | Focal | 0 | 1 | 187/187 |
| bd-antes | BD | 0 | <1 | 9 bases temporales preexistentes |
| cola | timeout -k 8 15 node herramientas/pesado.mjs estado | 0 | 1 | Cola común accesible |
| verificar | Verificar | 0 | 122 | 3788 pasan, 4 omitidas |
| bd-verificar | BD y comparación con bd-antes | 0 | <1 | Mismos 9 nombres |
| mutar | Mutar | 0 | 255 | 332/348 muertos, 95,40 % |
| bd-final | BD y cmp con bd-antes | 0 | <1 | Mismos 9 nombres |
| Auditoría | python3 sobre mutation.json, comparación de fuente, inventario y ubicaciones. find de residuos, git check-ignore, git status --short, git diff --stat y --name-only | 0 | <1 | Informe único y alcance correcto |
| Diff | git diff --check | 0 | <1 | Limpio |
| Índice | git diff --cached --check | 0 | <1 | Limpio |
| Recibo | cat >tmp_codex/RESULTADO.md y validación de apartados | 0 | <1 | Registro actualizado |

Siguiente paso: Claude debe auditar el cambio acumulativo y medir el efecto jurídico.

