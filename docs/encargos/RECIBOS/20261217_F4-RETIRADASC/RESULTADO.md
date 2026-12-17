# F4-RETIRADASC · Resultado

## Skills usadas
- superpowers:test-driven-development para ver fallar la sonda y las regresiones sobre B antes de corregir las dos causas.
- superpowers:verification-before-completion para contrastar focal, verificación, mutantes e inventario.
- cierre-de-sesion en su modalidad para Codex. El recibo local queda para el coordinador.

## Bloqueado
Nada pendiente. Los dos intentos interrumpidos de mutación se completaron por subdivisión, sin reutilizar informes obsoletos. El permiso de Docker denegado en context-mode quedó resuelto con la terminal ordinaria y la misma cola.

## Cambiado
- src/pipeline/retiradas.ts conserva la factoría de B. Lee por índice y comprueba la revocación tras cada acceso. El cierre devuelve solo el diagnóstico o undefined.
- src/pipeline/run.ts conserva íntegra la integración privada de B con la toma al inicio y el vínculo a la respuesta real.
- tests/pipeline/retiradas.test.ts conserva B y añade la sonda, 16 cruces de revocación, recorrido completo sin iterador y cinco cierres con valores falsos tras un rechazo real.
- tests/pipeline/run.test.ts conserva las regresiones de integración de B, incluidos los umbrales 0.49 y 0.5.
- tmp_codex/RESULTADO.md registra el avance, las verificaciones y los límites.

## Encontrado
- HEAD 90dfa805. Los cuatro archivos de B ya estaban preparados en el índice. El SHA-256 de git diff --cached --binary coincide con el de codex.diff del principal, b168d30a895efe37016fffe7e45bb8fe3c314d969d53d927498b939291ff0ea2. La comprobación inversa con índice pasó. Conservé esa base sin aplicar dos veces el parche ni cambiar el índice. El delta de C queda en el árbol de trabajo. Para recoger todo, comparar con HEAD.
- La revisión METAPRUEBAS se encuentra con fecha 20261217 en ambos árboles. Leí esa revisión en lugar de la ruta 20261216 ausente, junto con la documentación solicitada, el recibo B, el dictamen D32, la regla y la sonda del principal.
- Los accesos reentrantes se reprodujeron en la factoría aislada. auditDraft entrega objetos simples. La revocación borra la variable léxica de entregas del ciclo y ninguna reapertura puede reponerla. El único cambio de cierre es normalizar la salida ante valores falsos. Las pruebas nuevas no abren Pg.
- Sin red, proveedor real, gasto, ensayos ni atribución causal de abstenciones, cortes, modelos o sitios. Las dependencias estaban instaladas con el mismo storeDir v11 del principal. No se instaló nada.

## Órdenes ejecutadas
En cada shell, COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR dentro de tmp_codex. Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0 antes de verificar. Salidas en tmp_codex/salidas. Verificador con Pg temporal y cola compartida sin modificar sus variables.
- ctx_resume, mkdir -p, pwd, git status -sb, git rev-parse HEAD, git diff --stat, git diff HEAD --stat, shasum -a 256, git diff --cached --binary | shasum -a 256, git apply --stat y git apply --reverse --check --index sobre B, rc 0. Inspecciones agrupadas con ls, find, git ls-files, wc, grep, awk, sed, cat, head, tail, paste, cut, tr, command -v, node -v y pnpm -v, rc 0 salvo las búsquedas de la revisión del día 16 y de storeDir sin comillas, sin coincidencias. Localizadas las rutas y la clave JSON con las búsquedas corregidas.
- En el principal pjm brief, pjm search "F4-RETIRADAS" y pjm precheck src/pipeline/retiradas.ts, rc 0. Sin avisos aplicables.
- node -e con typescript.transpileModule y sondaRetB17.cjs en memoria, rc 0 en ambas ejecuciones. B dio accesos 1 y cuatro false. C dio accesos 0 y cuatro true.
- Edición de pruebas con cat, apply_patch y ajuste de sangría con sed y mv, rc 0. Corrección en la fuente con apply_patch, rc 0 después del rojo.
- timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/retiradas.test.ts. rojo rc 1 en 0 s por permiso del socket de Docker en context-mode. En terminal rojo2 rc 1 en 3 s, 22 fallos. Con el control completo rojo3 rc 1 en 3 s, 23 fallos y 172 aciertos. Una lectura de reason tras cerrar, 17 accesos al iterador y cinco valores distintos de undefined, incluido NaN. verde rc 0 en 2 s, 195 de 195 en dos archivos.
- timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes, rc 0 en 51 s. Tipos, lint, cobertura y duplicación dentro de límites. 94 archivos, 3657 pruebas superadas y 4 omitidas.
- git diff --check y git diff --cached --check, rc 0 cada uno.
- timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module -e con Instrumenter 10.1.1 local, mutate=true, sin exclusiones, rc 0 en 13 s. Inventario completo de 78 mutantes de retiradas.ts y 465 de run.ts.

### Mutación
Cada ejecución usa timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate seguido de la ruta o rango indicado. Se conservan los informes JSON de cada tramo. El neto excluye del denominador los CompileError y descuenta del numerador los agotamientos, incluidos los que solo mató el reloj de Vitest.
- src/pipeline/retiradas.ts (1–108), rc 0 en 68 s. Copia de informe y cotejo con python3 rc 0. Coinciden las 78 apariciones, 42 CompileError y 36 Killed con motivo, sin agotamientos. Neto 36/36 (100 %).
- src/pipeline/run.ts:1-200, run1 rc 0 en 207 s con espera de cola incluida. Copia y cotejo rc 0. 191 apariciones, 57 CompileError, 120 Killed, 10 Survived, 4 Timeout. Neto 120/134 (89,55 %). El bloque 190:64–201:2 exige solape. Para cada aparición repetida se conserva la primera medición.
- src/pipeline/run.ts:190-293, run2 rc 0 en 211 s. Copia y cotejo rc 0. 123 apariciones, 57 CompileError, 65 Killed, 1 Survived, sin agotamientos. Solape de 21 apariciones. Aporta 56/56 nuevas computables. Acumulado 293/465, neto 176/190 (92,63 %). No hay bloques que crucen de 293 a 294.
- src/pipeline/run.ts:294-416, run3 rc 124 en 280 s, incluida la espera compartida. Interrumpido tras 139/172 según el último avance. cmp -s rc 0 confirmó que el JSON copiado era idéntico a run2. Descartado en su totalidad. node herramientas/pesado.mjs estado rc 0 en las consultas de cola.
- src/pipeline/run.ts:294-416, run3b rc 124 en 280 s. Último avance 125/172 y mismo informe anterior (cmp -s rc 0). No se suma. El inventario confirma que ningún mutante cruza 347–348. Se divide en 89 y 83 apariciones.
- src/pipeline/run.ts:294-347, run4 rc 0 en 191 s. Copia y cotejo rc 0. 89 apariciones, 42 CompileError, 45 Killed y 2 Survived. Sin Timeout explícito. Descuento además el Killed 7 de 301:9 por statusReason vacío, aunque consta killedBy 283 en 254 ms. Neto prudente 44/47 (93,62 %). Acumulado 382/465 y 220/237 (92,83 %).
- src/pipeline/run.ts:348-416, run5 rc 0 en 142 s. Copia y cotejo rc 0. 83 apariciones, 50 CompileError, 32 Killed, 1 Survived, sin agotamientos. Neto 32/33 (96,97 %).
- Cotejo final con python3, rc 0. Se comparó el texto fuente de cada informe válido con la fuente local y el inventario independiente. Se normalizaron líneas y columnas a base uno y se compararon multiconjuntos de inicio, fin, operador y reemplazo. Coincidencia exacta en cada tramo y en la unión. Ninguna ausencia ni exceso. Los 21 repetidos se descuentan una vez. Revisados statusReason y duración, sin indicios de agotamientos de Vitest entre las muertes acreditadas.
- run.ts, 465/465 apariciones en las 416 líneas. 195 CompileError, 253 Killed, 13 Survived y 4 Timeout. Neto conservador (253 − 1) / (465 − 195) = 252/270 (93,33 %). Los cuatro Timeout y el Killed sin motivo permanecen en el denominador. Supervivientes en líneas 98, 138, 160, 161, 177, 197, 328, 333 y 359. Ambas fuentes superan el 85 % por separado.
- Al cierre, git diff --check, git diff --cached --check, git diff HEAD --check, git status --short y repetición del SHA-256 del índice, rc 0 cada uno. Escritura y actualizaciones del recibo con cat y python3, rc 0. Solo se modificaron las rutas previstas. Sin commit.

Siguiente paso: auditar el diff acumulado frente a HEAD y reservar la conexión con el informe para F4-UNION.
