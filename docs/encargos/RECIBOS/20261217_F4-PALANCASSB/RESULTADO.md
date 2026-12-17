# F4-PALANCASSB · Reparación acumulada de S

## Skills usadas

- superpowers:test-driven-development para reproducir P1 y P2 contra S y probar las fronteras antes de modificar la fuente.
- superpowers:verification-before-completion para verificar el focal, la suite, la cobertura, los mutantes y el alcance del diff.
- cierre-de-sesion en su modalidad Codex, con documentación en este recibo. La integración y la memoria quedan a cargo de coordinación.

## Bloqueado

Sin bloqueos pendientes. El primer intento del focal desde context-mode no tuvo permiso sobre el socket de Colima. Repetí desde la terminal autorizada con las salidas en tmp_codex/salidas/ y las analicé con context-mode. Conservé la cola compartida, su gestor, permisos y variables. El verificador gestionó el Postgres efímero.

## Cambiado

- eval/balance-articulo.ts — Valida la huella de entrada de los dos brazos en los 105 casos y la correspondencia por norma y vigencia con multiplicidad en los 75 ordinarios.
- tests/eval/balance-articulo.test.ts — Conserva las 50 pruebas de S y añade 19 de regresión, historial, tuplas, exclusiones, privacidad e inmutabilidad.
- tmp_codex/RESULTADO.md — Recibo local ignorado con la conciliación y las comprobaciones.

## Encontrado

- HEAD e INICIO.json de SB coinciden en 6a354c13638c5f88d07d5fb90dd74f8e4a45b457. Tomé el encargo lanzado por coordinación, su INICIO.json y .lanzar.lock como señal de reanudación solo para desarrollo sintético. La regla v4 sellada en 5fffefac coincide con la del principal y el recibo S, SHA-256 ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45. La aclaración de #0180 se consultó en v4, ya que pjm search no devolvió coincidencias.
- S ya estaba aplicado íntegro en el índice al comenzar. El SHA-256 de git diff --cached era el del codex.diff del principal, c5b7f483e01bd0024434604c3a9f1f29ec1a20586c7bef2336c1e3a3b43acc26. Solo contenía los dos archivos permitidos y la comprobación inversa pasó. No reapliqué ni modifiqué el índice. Sin diferencias entre la base S y HEAD en artículo, par, plan congelado, esquema, contrato y regla v4. Se conservan en orden las líneas originales no vacías salvo las importaciones ampliadas.
- P1 aceptaba los brazos de otros casos. Ahora se calcula huellaJson sobre question y todos los turnos proyectados a role y content en ese orden, sin modificar espacios ni exigir huellas únicas. Se comprueba también en canarios y negativos.
- P2 admitía oros ajenos a las citas. Cada identidad consume una cita de su tupla JSON [norma, vigencia]. Se exige cubrir todas las tuplas y se admiten citas sobrantes dentro de una tupla cubierta. Los excluidos mantienen oro vacío aunque tengan citas. El error genérico evita publicar entradas y balances parciales.
- El cotejo externo de R sigue siendo necesario para rúbrica, fragmento y versión completa contra la copia, junto con la comprobación externa de eventos y vigencia. El resultado solo concierne a dobles sintéticos. Ninguna prueba acredita mejora jurídica ni autoriza medición. Sin ensayos, consultas a proveedores, gasto ni intervención en el juez o el buscador.

## Órdenes ejecutadas

En cada shell, `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true` y `export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0`. Límite de cada orden pesada de 280 s con 8 s de gracia. Salidas en tmp_codex/salidas/. Las consultas de lectura se agrupan por paso.

- ctx_resume sin entradas. pwd, mkdir -p tmp_codex/salidas, git status --short, git log -1, git rev-parse HEAD, inspección de INICIO.json, lectura con wc, grep, rg, sed, head, tail y ls de AGENTS.md, mapa, reglas, páginas citadas, skills, guía Vitest, fuentes, instrucciones, recibo S, D32 y sonda, rc 0 por bloque. Búsqueda del encabezado D3/D32/D33 sin coincidencias como título, localizado en la tabla. Desde el principal, pjm brief, pjm search "0180" y pjm precheck eval/balance-articulo.ts, bloques rc 0.
- command -v, node --version y pnpm --version, rc 0. Node v24.22.2, pnpm 12.8.1. Consulta de ambos .modules.yaml, rc 0, mismo almacén /Users/fonsi/Library/pnpm/store/v11, dependencias presentes sin instalar.
- shasum -a 256 del diff y la regla, git diff --cached | shasum -a 256, git apply --reverse --check del diff, git diff --exit-code --stat inicial y git diff --stat 5fffefac HEAD sobre dependencias y v4, rc 0 cada uno.
- `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3`, rc 0 antes de las comprobaciones.
- apply_patch de las pruebas, correcto. F = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/balance-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`.
- F desde context-mode, rc 1 en 0 s, permiso de Docker (rojo-ctx.txt). Ese intento no acredita el rojo.
- F desde terminal contra S, rc 1 en 31 s (rojo.txt). 180 verdes y 13 rojos por falta de excepción. Ambos originales dieron pasa falso. S admitió intercambiar los dos brazos c1/c2 en lote({ 0: 9, 2: 9 }) y sustituir pares[4].oro[1] por version(9) en lote({ 4: 9 }).
- apply_patch de la fuente, correcto. F desde terminal, rc 0 en 35 s (verde.txt), 193/193 en tres archivos.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, rc 0 en 67 s (verificar.txt). Tipos, lint, cobertura y duplicados superados. 94 archivos, 3665 aprobadas y 4 omitidas de 3669. Los dos duplicados reportados por jscpd están fuera del encargo. Node sobre coverage-final.json, rc 0. Fuente con 142/143 sentencias, 82/84 ramas y 23/23 funciones. Las ramas pendientes corresponden al cambio de desenlace en búsqueda y a ganar sin todas las normas candidatas en control. El contrato de los pares válidos impide ambos supuestos.
- M = `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts`. Primera ejecución, rc 0 en 119 s (mutacion.txt). Fuente completa con 281 mutantes, 81 CompileError, 183 Killed, 17 Survived, 0 Timeout y 0 NoCoverage. Neto 183/200 = 91,50 %. Node sobre mutation.json, rc 0. Conservé el inventario ordenado en inventario-inicial.txt para comparar las repeticiones sin sumar recuentos.
- Cuatro mutaciones supervivientes mostraron que los controles de entrada y de citas podían rechazar los ejemplos antiguos antes de probar de forma aislada la identidad del par, el duplicado de oro y las dos comprobaciones de vigencia. apply_patch para añadir cuatro casos independientes, correcto, sin tocar de nuevo la fuente.
- F final, rc 0 en 118 s (focal-final.txt). 197/197 en tres archivos, de ellas 69 de balance y 128 de par y plan.
- Verificación general final con la misma orden --sin-mutantes, rc 0 en 73 s (verificar-final.txt), 94 archivos, 3669 verdes y 4 omitidas de 3673. Node sobre cobertura y conservación de líneas de S, rc 0. Cobertura idéntica.
- M con 69 pruebas, rc 124 en 280 s (mutacion-final.txt). El límite de la orden, incluida la espera compartida, interrumpió el proceso a 265/281. Se descarta íntegro ese intento.
- M repetida en la misma cola, rc 124 en 280 s (mutacion-reintento.txt). Se descarta el parcial a 192/281. Consulta del inventario con Node, rc 0. Ningún mutante cruza la línea libre 99. Se cubrió toda la fuente en dos tramos, con las 69 pruebas en ambos.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts:1-99`, rc 0 en 189 s (tramo-a.txt). 134 entradas con 35 CompileError, 98 Killed y 1 Survived.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts:100-211`, rc 0 en 200 s (tramo-b.txt). 147 entradas con 46 CompileError, 89 Killed y 12 Survived.
- Node sobre mutation.json en cada tramo y unión de inventario-a.txt e inventario-b.txt, rc 0 cada uno. Fuente idéntica a la local y coincidencia exacta de las 281 entradas ordenadas por línea y columna de inicio y fin, operador y reemplazo, multiplicidad uno. SHA-256 de las tuplas JSON ordenadas y unidas con salto de línea d7fc398ccf4fb0b5f06664c13a8038cbd43fb974283a5ad66349a57ad9fa2b99. Sin faltantes ni extras. Mutación neta final de la fuente 187 / (281 − 81) = 93,50 %, umbral 85 %. 13 supervivientes, 0 sin cobertura y 0 agotados. El denominador incluye los Timeout y el numerador solo Killed. No se suman ejecuciones anteriores.
- git diff --check, git diff --cached --check, git status --short, git check-ignore tmp_codex/RESULTADO.md, git diff --cached | shasum -a 256 y shasum -a 256 de ambos TS, rc 0 cada uno. Solo los dos archivos permitidos en estado AM, con S en el índice y SB en el árbol de trabajo. El índice conserva la huella original. Sin commit ni cambios de rama.
- SHA-256 final de eval/balance-articulo.ts 8e73bdf852d4ed9449e7579f27c58fc9164f0a58641e5cbefa8b9a8a161462e8 (211 líneas) y de tests/eval/balance-articulo.test.ts b3a6d3588cffbbdb0df5ea8b31f8bce824ab982ecf28542187062e56b49dce3f (358 líneas).

Siguiente paso: auditar el acumulado frente a HEAD con los dos contraejemplos de D32 antes de integrar, sin lanzar mediciones.
