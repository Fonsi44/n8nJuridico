# F4-SERIES · Citas literales de listas e intervalos

Base local `d0e7d28a` en `codex/f4-series`. Antes de editar comprobé que ya estaban las tres réplicas r1–r3 de `75c99080` en el principal y que no seguía corriendo la medición. No leí sus resultados ni lancé ensayos.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al ejecutor. Las de encargo e integración del repo corresponden a coordinación. Para Codex el cierre se hace con este resultado.
- `superpowers:test-driven-development` para fijar el contrato antes de editar el producto, observar el fallo por ausencia de la línea y pasar al verde con una sola inserción.
- `superpowers:verification-before-completion` para revisar las salidas, el inventario de mutación, el árbol y el índice antes del cierre.

## Bloqueado

Nada pendiente. Context-mode no tuvo permiso para acceder al socket local de Docker en el primer intento. Repetí desde la terminal autorizada con el mismo verificador y la cola compartida. Analicé los registros con context-mode.

## Cambiado

- `src/pipeline/prompts.ts` (+1) añade el literal solicitado una vez en WRITER_SYSTEM, entre el mínimo de cita y la prohibición de comentarios.
- `tests/pipeline/prompts.test.ts` (+57) añade 11 pruebas de posición, formato y rechazo con evidencia inventada, conservando las 10 anteriores.
- `tmp_codex/RESULTADO.md` recoge el resultado y los límites.

## Encontrado

- Rojo real con 1 fallo y 20 aciertos. Al dividir por la regla exacta se obtuvo un elemento en vez de dos. Verde con 21/21. Las dos líneas completas pasaron por `answerFromDraft` a 0,3 y `judge` reales con la fecha de la evidencia, igualdad exacta frente a la versión, una cita emitida y correcta y cero P0 en cada caso.
- `auditDraft` retiró 15 días, 3 meses, 6 meses, 5 %, 10 % y 999 años por `cifra_sin_respaldo` y la respuesta fue abstención. Sustituir cinco por siete dentro de la cita también produjo abstención. La paráfrasis falsa exterior falló el cotejo íntegro. Ese control es independiente del juez para no exigir que perdure el falso negativo de #0312.
- Según la corrección #0311 de la nota de `a77caa3b`, el problema afecta a unidades compartidas o elípticas. No se aplicó F4-UNIDADES. Se conservaron planificación, mensaje de usuario, escapes, auditor, verificador, juez, umbrales, batería y evidencias.
- Verificación con 94 archivos aprobados, 3756 pruebas aprobadas y 4 omitidas de 3760. Cobertura global de líneas del 99,93 %. Tipos, lint y duplicados pasaron. Las dos coincidencias de duplicados están fuera de estos archivos.
- Stryker focal en una sola tanda. El informe JSON contiene únicamente `src/pipeline/prompts.ts` y su texto coincide con la fuente. Los 31 mutantes instrumentados corresponden a 31 claves distintas de posición, operador y reemplazo, multiplicidad uno. Hubo 26 muertos, 5 errores de compilación de mutantes (IDs 2, 4, 11, 14 y 15), 0 agotados, 0 supervivientes y 0 sin cobertura. **Neta 26/26 = 100 %** sobre los mutantes ejecutables, con los agotados solo en el denominador. Umbral del 85 %. El mutante de WRITER_SYSTEM murió. No hubo tramos ni reutilización incremental.
- El verificador usó Postgres Docker local en 127.0.0.1:5433 y bases efímeras. El catálogo no mostró bases `verif_*` creadas durante nuestras ejecuciones al terminar. Las dos recientes eran posteriores a la última ejecución. No borré bases manualmente.
- Conciliación con HEAD por comparación de texto. Quitar la inserción recupera exactamente la fuente anterior. Todas las líneas del test original permanecen en orden. Solo hay dos archivos versionados modificados, 58 inserciones, cero borrados e índice vacío. Recibo y registros locales en `tmp_codex/`. Sin instalación, red, proveedor, gasto, commit ni cambio de rama.
- Los testigos prueban formato y contrato. No acreditan obediencia del modelo ni mejora jurídica y no autorizan medición.

## Órdenes ejecutadas

Todas las shells comenzaron con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"` (rc 0). No modifiqué el gestor, permisos ni variables de la cola. Tiempos de pared con espera de cola incluida. Registros en `tmp_codex/salidas/`.

| Orden | rc | Tiempo y salida resumida |
|---|---:|---|
| `mkdir -p tmp_codex/salidas` y `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` | 0 | Guarda repetida antes de cada prueba |
| `pwd`, `git status --short --branch`, `git log -1 --oneline`, `which pnpm timeout node`, `ls`, `wc -l` | 0 | Árbol inicial limpio y dependencias ya presentes |
| Lecturas locales con Python, `rg`, `grep`, `head`, `tail`, `sed`, `node -e`, `date` | 0 por bloque | AGENTS, mapa, conocimiento, nota, diseño §5.1, plan de auditoría, guía Vitest de Next, skills, fuentes, pruebas, scripts, configuración y registros. La búsqueda final de N8N_LIVE o it.skip no dio coincidencias |
| Desde el principal, `pjm brief`, `pjm search terna`, `pjm search 0311`, `git log -5 --oneline`, listado de réplicas y recuento de procesos con `ps` | 0 | Solo consulta. #0311 leído en la nota |
| `pjm precheck src/pipeline/prompts.ts` y `pjm precheck tests/pipeline/prompts.test.ts` desde el principal | 1 y 1, luego 0 y 0 | Falló la redirección inicial al incluir directorios en el nombre del log. Con los nombres base, ambos sin avisos |
| `apply_patch` del test | 0 | Solo pruebas |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts` | 1 | 0 s, socket denegado en context-mode, rojo.txt. No cuenta como rojo |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts` | 1 | 48 s, fallo esperado, rojo-terminal.txt |
| `apply_patch` de WRITER_SYSTEM | 0 | Una línea |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/prompts.test.ts` | 0 | 66 s, 21/21, verde.txt |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 51 s, verificar.txt |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/prompts.ts` | 0 | 160 s, mutar.txt y reports/mutation/mutation.json |
| `node herramientas/pesado.mjs estado` | 0 | Consultas de espera en la cola compartida |
| Python sobre `git show HEAD:<ruta>` y sobre el JSON de Stryker | 0 | Conciliación de textos e inventario |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` con `psql` en postgres, solo SELECT sobre pg_stat_database | 0 en las cuatro consultas | Recuento global, filtro inicial con separador sobrante descartado, recuento corregido y horas de creación |
| `git diff --check` | 0 | Sin errores |
| `git diff --cached --check` | 0 | Sin errores |
| `git status --short`, `git diff --stat`, `git diff --numstat` y variantes `--cached` | 0 | Solo los dos archivos permitidos, índice vacío |
| `apply_patch` del recibo | 0 | Resultado local |

Siguiente paso: coordinación audita el cambio y, tras integración y autorización, coteja cada recuperación de la medición pareada con juez fijo frente a la versión completa, incluidos números sin unidad, orden y condiciones, e informa pérdidas y P0 sin aislar el efecto si concurren variantes.
