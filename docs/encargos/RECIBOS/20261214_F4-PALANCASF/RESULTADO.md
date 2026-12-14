# F4-PALANCASF · Instrumento de referencia por artículo

Base local `6b3d905`. Carril A. Pruebas exclusivamente sintéticas en los dos módulos nuevos. Sin recopilación real de oro, manifiesto, evaluación de brazos, red externa, modelos, gasto ni cambios de Git.

## Skills usadas

- Superpowers `using-superpowers` para comprobar el alcance y `test-driven-development` para las pruebas rojas antes de implementar y la regresión del solape.
- Superpowers `verification-before-completion` para contrastar salidas, códigos, fuentes, cobertura, mutación y limpieza.
- Comprobé la descripción de `encargo-codex`. Excluye expresamente a quien ejecuta la tarjeta. El lanzamiento, la integración y el cierre de sesión corresponden a coordinación.

## Bloqueado

En comprobación.

## Cambiado

- `eval/oro-articulo.ts` forma el universo por estrato, exige procedencia, identidad, vigencia y todos los literales, y contrasta dos extracciones.
- `eval/copia-oro.ts` valida los bytes sellados de desarrollo y lee checkpoint, fichas y bloques con un SELECT parametrizado.
- `tests/eval/oro-articulo.test.ts` reproduce la pérdida de un miembro del conjunto, la ambigüedad y la deriva de identidad con ejemplos inventados y permutaciones de fast-check.
- `tests/eval/copia-oro.db.test.ts` inyecta los dos archivos en memoria y prueba el lector con PostgreSQL real, migraciones y datos sintéticos.
- `tmp_codex/RESULTADO.md` registra el alcance, los controles y los pendientes.

## Encontrado

El mapa histórico contó 3 respondibles y 2 aciertos (66,7 %) con los dos flujos simulados. Al separar el canario quedan dos conjuntos ordinarios con tres identidades exigidas aunque falten bloques. El juez dio [true, true, false, true, true] y [true, true, true] en los controles de rótulos. Se cuentan sus candidatos antes de verificar el límite del número. Una ambigüedad o un miembro dudoso queda para revisión. No se fabrican identificadores.

El lector de pg convirtió los dos instantes de prueba a la misma milésima .123Z. El SELECT comprueba el tiempo en PostgreSQL y entrega texto UTC con seis decimales. El corte identifica un instante de la copia. La prueba de deriva conserva la marca y el anclaje, pero cambia el SHA-256 íntegro al quitar un espacio. Los empates máximos con textos o disposiciones distintos invalidan la referencia.

Las posiciones y los índices de diagnóstico empiezan en cero. Las exigencias conservan la designación original y el digest por posición, también para contrastar el canario sin resolver su fecha artificial. En ordinarios se agrupan únicamente las identidades canónicas. Los errores anteriores al universo rechazan la promesa con un código. Los posteriores mantienen el universo y dejan incidencias. El cotejo reconstruye agrupación y recuentos, verifica la coherencia entre casos y compara los campos de los dos resultados. Los hashes de contenido requieren dos extracciones independientes desde la fuente. La igualdad de dos objetos no prueba por sí sola la autenticidad del contenido original.

Pendiente de coordinación revisar el candidato, preparar el manifiesto separado, congelar y cotejar contenido, marcas, copia e índices antes y después del par, prerregistrar y auditar con D33 el protocolo, cribado y métricas de B, y separar después los universos léxico y vectorial. Pendiente del propietario cualquier decisión de gasto, modelo o controles. Estos ejemplos no acreditan oro revisado, cobertura de recuperación ni permiso para medir.

## Órdenes ejecutadas


Las órdenes se ejecutaron con `export GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex"`. Sin abrir ni cargar ficheros de entorno. Comprobé con `test -e` y `test -L` la ausencia de `.env.local` y `web/.env.local`, incluidos enlaces, antes de probar. Guardas rc 0. Cada orden pesada lleva delante `timeout -k 8 280`, incluida la espera. Los nombres de intento remiten a `tmp_codex/salidas/<intento>.txt`, `.rc` y capturas `.antes.txt`, `.durante.txt`, `.despues.txt` de bases temporales.

| Orden o grupo de lecturas | rc | Evidencia |
| --- | --- | --- |
| `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, `which`, `node -v`, `pnpm -v` | 0 | Árbol limpio de partida, Node 24.22.2, pnpm 12.8.1 |
| `rg`, `sed`, `cat`, `grep`, `head`, `tail`, `wc` sobre reglas, método, trampas, decisiones, antecedentes y contratos citados | 0 | Extractos en met.txt, tram.txt, antes.txt, tipos.txt, core.txt, repo.txt, run.txt, pg.txt. La comprobación de web/node_modules y dos listados con glob sin resultados no hallaron las rutas. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "F4-PALANCAS"`, `rg -il 'artículo.*oro\|bloques.py\|por rúbrica' docs/` | 0 | pjm.txt, rg.txt. #0090–0092 son precedentes de elegibilidad, identidad y conector. No usé sus implementaciones para resolver el oro. |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps -q db` y consultas de catálogo por `exec -T db` sobre postgres | 0 | El control del envoltorio exige Docker local en 127.0.0.1 puerto 5433 y nombre verif_* sin parámetros. Primera consulta auxiliar de recuento rc 1 por precedencia SQL, corregida con SELECT de nombres verif_* en pg_database. |
| Sonda histórica del encargo por `python3 -I -B -` y sondas de pg y juez por `env -i … TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module` | 0 | Solo flujos en memoria. Resultados arriba. |
| Misma sonda TS de espacio final, bloque a1-4 y empate | 1 → 0 | Antes faltaba el módulo. Después oro true, empate false, cambio false. |
| Sonda TS adicional de solape de intervalos y canario con clave ilegible | 1 → 0 | Reproducidos y corregidos ambos falsos positivos. |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/oro-articulo.test.ts` | 1 | rojo1, falta el módulo puro |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts` | 1, 1, 0 | rojo2, faltan ambos módulos, 36 pruebas preexistentes pasan. focal1, 46 pasan y 6 fallan por la inyección ESM y el solape. focal2, 54/54 en cinco archivos sin omitidos. |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck` | 2, 0, 2, 0 | tipos1 a tipos4. Ajusté el tipo Buffer y la sobrecarga de vi.mock. |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm exec eslint eval/{copia-oro,oro-articulo}.ts tests/eval/{copia-oro.db,oro-articulo}.test.ts` | 0, 0, 0 | lint1, lint3, lint4. Retiré el import sin usar. |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | verif1. Tipos, lint, cobertura y jscpd. 88 archivos, 1962 pasan y 4 omitidas de 1966. Cobertura de ramas de oro-articulo 99,47 % y de copia-oro 93,10 %. |

| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/oro-articulo.ts` | 0 | mutO1, fuente completa. Inicio 15:27:03 UTC, instrumentación 15:27:24, salida 15:30:56. Dos Timeout, pendientes. |
| `awk 'END { print NR }'` por fuente, `shasum -a 256`, `node --input-type=module` para cotejo de informes | 0 | La primera invocación del auxiliar de cotejo tuvo rc 1 por escape del salto de línea en la orden. Corregida y repetida sobre el mismo JSON sin modificarlo. |
| `git diff --check`, `git status --short` | 0 | Cuatro fuentes de código y pruebas sin seguimiento. Comprobé también `git diff --no-index --check /dev/null <archivo>` por archivo, rc 1 por diferencia con el vacío y cero líneas de diagnóstico. |

