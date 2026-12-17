# F4-SINCITA · Selección previa del pasaje

## Skills usadas

- superpowers:test-driven-development para ver fallar el contrato antes de tocar WRITER_SYSTEM y repetir el mismo focal.
- superpowers:verification-before-completion para contrastar los códigos, los resultados y el inventario con los archivos actuales.
- Consulté la cabecera de encargo-codex. Reserva su uso al coordinador. No se preparó, integró ni cerró ningún encargo desde este worktree.

## Bloqueado

Ningún criterio de aceptación pendiente. El socket de Docker rechazó el acceso desde context-mode. Repetí el focal desde la terminal autorizada y mantuve allí los demás comandos con Docker. Analicé las salidas guardadas con context-mode. No hubo que instalar dependencias.

## Cambiado

- src/pipeline/prompts.ts (+1/−0) añade la línea literal pedida en WRITER_SYSTEM entre la exigencia de cita y el mínimo. Pasa de 1358 a 1731 bytes con los 373 bytes del añadido, incluido el salto. Al quitarlo se recupera HEAD byte por byte.
- tests/pipeline/prompts.test.ts (+56/−1) amplía un import y añade el contrato y siete testigos sintéticos. Se conservan las líneas anteriores en orden, incluida la contigüidad de SERIES.
- tmp_codex/RESULTADO.md recoge decisiones y comprobaciones. Es un archivo ignorado. Los registros temporales están en tmp_codex/salidas/.

## Encontrado

- HEAD d023fefb en codex/f4-sincita incluye cf271372. Los dos archivos de partida coinciden con 305d1f25. Comprobé en el repositorio principal el cierre de la terna de SERIES en 4f7ac0a2. No pude resolver 75c99080 como commit. Leí las líneas 329–331 del documento local de la medición de ese lote. Son 21 de 44 retiradas en 28 abstenciones atribuidas y 29 de 55 en 33 abstenciones totales.
- El contrato exige la línea exacta una sola vez y los dos vecinos inmediatos. Las dos variantes válidas, con y sin paráfrasis en la segunda línea, conservaron el texto completo y obtuvieron cada una 2 citas correctas de 2 y cero P0 con el juez real. Se usaron versiones coherentes en las evidencias de prueba y la fecha de referencia del caso se ajustó a refDate.
- Quitar solo las comillas de E2 dejó ok y sin_cita, fracción fallida 0,5 y abstención por auditoría con umbral 0,3. El primer grupo plano seguido por la cita de E2 en la misma línea y la cita sin cerrar dieron sin_cita. El cruce E1 con [E2] dio cita_no_literal y «La solicitud» [E1] dio cita_corta.
- Son comprobaciones del contrato y del formato. Se desconoce la forma de los borradores retirados. No acreditan mejora jurídica ni autorizan medición. La comparación posterior corresponde a Claude sobre el mismo subconjunto atribuido, separando pérdidas, aciertos, P0 y desplazamientos entre motivos. Una caída aislada de sin_cita no acredita ganancia.
- Postgres efímero por el verificador en 127.0.0.1:5433. Sin errores de borrado en los registros. El catálogo compartido mostraba 15 bases verif_ sin conexiones, 14 anteriores al trabajo y una creada a las 10:26:43, después del inicio de la instrumentación de Stryker a las 10:26:03. Ninguna coincide con los arranques de nuestros verificadores. No borré bases ajenas ni accedí a la base del proyecto.
- Sin cambios en el juez, el auditor, el planificador, los mensajes de usuario, los umbrales, el contexto, la batería o las evidencias. Sin red, proveedor, credenciales reales, medición, gasto ni operaciones de escritura de Git.

## Órdenes ejecutadas

Cada shell arrancó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. Sin modificar el gestor, los permisos ni las variables de la cola compartida. Tiempos de pared en segundos, incluida la espera. Límite por ejecución pesada de 280 s con 8 s de gracia. Cada prueba se lanzó por separado.

| Orden | rc | Tiempo y conclusión |
| --- | ---: | --- |
| `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` | 0 | También antes de los ensayos |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts` en context-mode | 1 | 0 s, permiso denegado en Docker. No cuenta como rojo |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts` en terminal | 1 | 64 s, rojo esperado. 28 pasan y solo falla la regla ausente. split produjo longitud 1 en vez de 2 |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts` en terminal tras editar producto | 0 | 213 s, verde. 29/29 en 1 archivo |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 125 s. Tipos y lint correctos, 94 archivos, 3764 pasan y 4 omitidas. Cobertura global de líneas 99,93 %. Dos duplicados fuera del cambio, 0,11 % de líneas |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/prompts.ts` | 0 | 141 s. 1 fuente completa, sin tramos. 31 mutantes, 26 muertos y 5 CompileError |
| `git diff --check` | 0 | Sin incidencias |
| `git diff --cached --check` | 0 | Sin incidencias, índice vacío de cambios |

Mutación neta del único archivo src/pipeline/prompts.ts en reports/mutation/mutation.json. La fuente coincide byte por byte. Hay 31 claves por posición, operador y reemplazo, todas de multiplicidad 1, igual al total instrumentado. Los 5 errores de compilación (IDs 2, 4, 11, 14 y 15) quedan fuera de los puntuables. Ambos mutantes estáticos murieron. Con 0 supervivientes, 0 sin cobertura y 0 agotados, la tasa neta es 26 / (26 + 0 + 0 + 0) = 100 %, superior al 85 %. Los agotados contarían solo en el denominador.

Consultas auxiliares agrupadas por orden y resultado.

- rc 0 en `ctx_resume`, `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short --branch`, `git log` local y de main, `git merge-base --is-ancestor cf271372 HEAD`, `git rev-parse --show-toplevel`, `git rev-parse --is-shallow-repository`, `git show` de HEAD y de 4f7ac0a2, `git diff --stat 305d1f25 -- src/pipeline/prompts.ts tests/pipeline/prompts.test.ts`, `git diff --numstat`, `git diff --cached --numstat` y `git check-ignore tmp_codex/RESULTADO.md`.
- rc 128 en `git show 75c99080:docs/evidencia/2026-12-16-medicion-diagnostica.md`, `git rev-parse --verify '75c99080^{commit}'` y `git log -1 --oneline 75c99080`. Se usó el documento local citado.
- rc 0 en `command -v timeout`, `command -v pnpm`, `node -v`, `pnpm -v`, `node herramientas/pesado.mjs estado` (dos consultas), búsquedas y lecturas locales con `ls`, `find`, `wc`, `grep`, `sed`, `awk`, `head`, `tail` y `tr` sobre reglas, guías, documentación, fuentes y registros. Coinciden los almacenes v11 del principal y el worktree. Las búsquedas sin coincidencia con grep dieron 1, incluida la de fallos de borrado. Las rutas alternativas de guía de Next y configuración de Stryker dieron 2 con ls/grep, resueltas en app/guides/testing/vitest.md y stryker.config.json.
- rc 0 en los cotejos con `python3` de bytes, orden de las pruebas, inventario JSON y fuente. Registros en rojo.txt, rojo-terminal.txt, verde.txt, verificar.txt, mutar.txt, cola.txt y cola-verde.txt.
- `timeout -k 8 30 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c 'exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres'` con SELECT en pg_stat_database. Recuento rc 0, desglose inicial rc 3 por comilla mal interpolada y desglose corregido rc 0.

Siguiente paso: el coordinador puede auditar el cambio y el recibo. La comparación posterior queda para Claude.
