# F4-PALANCASFB · Referencia independiente por artículo

## Skills usadas
Consulté encargo-codex (reservada a coordinación) y superpowers:test-driven-development para condicionar cualquier corrección a un rojo reproducible. Apliqué superpowers:verification-before-completion al contrastar códigos, agregados, informes y huellas finales.

## Bloqueado
Focal, general, sondas y ambas mutaciones completas superan sus controles. Queda pendiente únicamente la recogida automática de verif_4918_* del intento caducado. Confirmé cero conexiones en el catálogo Docker tras las repeticiones. No forcé DROP ni adelanté la guarda de seis horas. Las demás órdenes terminaron sin aviso de limpieza. Los parciales de F quedan fuera de las tasas.

## Cambiado
Las cuatro altas del índice proceden de F. Sin edición de producto ni pruebas en FB.
- eval/oro-articulo.ts conserva el cálculo por estrato y la comprobación de cada identidad, versión, vigencia y literal.
- eval/copia-oro.ts conserva la lectura sellada, el SELECT parametrizado y el corte UTC con seis decimales.
- tests/eval/oro-articulo.test.ts conserva los controles sintéticos de denominadores, rúbrica, intervalos, huellas y cotejo.
- tests/eval/copia-oro.db.test.ts conserva el doble de lectura en memoria y los controles SQL de procedencia y precisión.
- tmp_codex/RESULTADO.md recoge las comprobaciones.

## Encontrado
La primera focal falló antes de Vitest. El subproceso de context-mode no podía abrir el ticket de la cola compartida (EPERM). El terminal autorizado sí tiene escritura en la caché. Repetí con la misma cola, sin cambiar permisos ni directorio de cola. Redirigí las salidas largas a salidas/ para analizarlas en ctx_execute. Ningún rojo funcional.

- Focal2 pasó 58 de 58 en 5 archivos, sin omisiones. Vitest tardó 2,71 s de 158 s totales. Observé el turno 21 esperando antes del arranque.
- General pasó 1966 de 1970 en 88 archivos con 4 omitidas. Vitest tardó 7,55 s de 90 s totales, incluidos cola, tsc, ESLint y jscpd (2 clones, rc 0). Cobertura de sentencias, ramas, funciones y líneas en % para oro-articulo 99,55 / 99,47 / 100 / 100 y para copia-oro 98,61 / 96,55 / 100 / 100.
- Las cuatro sondas del contrato se ejecutaron con entradas sintéticas. La histórica contó 2 de 3 con canario y conjunto incompleto. El juez dio [true,true,false,true,true]. Con a1-4 y espacio final las dos anclas persisten, cambia el SHA, la extracción es válida, el empate se rechaza y el cotejo detecta la deriva. pg reduce .123456Z y .123457Z a .123Z y el juez acepta las tres rúbricas de la cuarta sonda. El fixture de BD compara los dos instantes por SQL en UTC y comprueba la estabilidad del primero en America/Tegucigalpa con rollback. El test de sello simula ambos archivos.

El acumulado coincide con el dictamen de F sobre 6b3d905. El ENCARGO de acd6a99 coincide con el recibo del principal (SHA-256 005718c7cf79f416e323947eba51240d559f9c29213ec8a849024d41fa7287c8).
Huellas SHA-256 de entrada
afe771eaaac90a0cc8e530e9899ec54c22d8708e3a2c3c37e15faeaf832a74fe  eval/oro-articulo.ts
99623c1344149fa5bd8fbe2b07c3e148b8a9d4012fdf2acfd4720273a49088f3  eval/copia-oro.ts
bcfd4f57098ce01c46e2774f5c8ca9aca335aadb02e07f930c760162c546355b  tests/eval/oro-articulo.test.ts
6b6b9923d7c31dd6280eb1328db66b5e76f261a2214cb6bc31bcd08b5d7d2bbe  tests/eval/copia-oro.db.test.ts

### Mutación y límites

Ambas tasas coinciden porque no hay Timeout ni RuntimeError en los informes nuevos. La primera divide Killed entre Killed + Survived + NoCoverage y la segunda agrega Timeout y RuntimeError al denominador. Ambas superan 85 % por fuente. Se compararon ruta única y bytes UTF-8 contra el fichero final, extremos inclusivos por tramo, unicidad y conjunto de claves (línea y columna de inicio y fin, mutador y sustitución). Solo se usaron las claves históricas como patrón de integridad y para localizar los agotados. Los dos de 23:34–23:53 ahora mueren. No se promediaron porcentajes. El detalle individual de supervivientes y faltas de cobertura queda en tmp_codex/salidas/mutOAB-detalle.txt y mutC-detalle.txt.

**eval/oro-articulo.ts** — 22 supervivientes y una rama sin cobertura. Distingo defensas redundantes de huecos de prueba. No presupongo equivalencia general.
- L104 (1) falta aislar un canario con fecha futura distinta del centinela. L115 (2) relajar los extremos puede cambiar el agrupamiento de claves inválidas, aunque L203 rechaza designaciones que no sean dígitos.
- L132 (1) los dos valores de error para Unicode mal formado incumplen el formato SHA. L134 (1) se reasigna normas en L137 antes de devolver el caso.
- L162 (1) el juez ya ancla Artículo al inicio. L164 (1) la captura empieza por letra. L165 (1) falta aislar el ordinal dentro de la primera palabra.
- L177 (1) falta aislar versiones con igual publicación e inicio diferente para distinguir un falso empate.
- L188 (5 y un NoCoverage en el mensaje) la selección del inicio máximo aplicable y el siguiente inicio mayor ya sitúan la referencia en el intervalo. El guardia no se disparó.
- L257 (4) no se distingue la sustitución por vacío de SIN_RESPUESTA, PREMISA_FALSA, VARIOS_TURNOS y DEROGADO en el esquema de cotejo.
- L271–272 (2) falta aislar la incoherencia interna de referencia de caso y versión, y la de inicio posterior a la referencia, en dos informes idénticos. La comparación entre informes diferentes puede seguir detectando la diferencia.
- L333 (2) la validación previa restringe las formas comparables. Falta aislar valores de distinta categoría con ambos operandos verdaderos para distinguir cada guarda de tipo.

**eval/copia-oro.ts** — 3 supervivientes y una rama sin cobertura.
- L36 (1 y NoCoverage del mensaje) el JOIN ya exige igualdad de doc_id y la ausencia sale por L35. No se falsificaron filas de Postgres.
- L75 (1) la selección previa de firmas y el corte fijo en posición 7 siguen descartando el prefijo desplazado. L77 (1) al vaciar el catch se alcanza el mismo error en L80.

Ninguna de estas mutaciones reproduce por sí misma un fallo del código original. No cambié las pruebas finales de F ni generé oro, abrí baterías, medí brazos o usé APIs. La revisión independiente y la congelación de la copia e índices corresponden a otra fase.

## Órdenes ejecutadas
Entorno de las comprobaciones: export GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex". GIT_DIR=/nonexistent en las órdenes indicadas y las sondas JS, con TSX_DISABLE_CACHE=1 en estas últimas. El envoltorio valida 127.0.0.1:5433 y nombre verif_* antes de crear la temporal.
- Lecturas locales con awk, sed, rg, wc, head y tail de reglas, plan, decisiones, conocimiento, recibos, código y controles → 0 en las lecturas relevantes. ls .env.local web/.env.local → 1 por ausencia. La guarda explícita posterior pasó.
- git show acd6a99:docs/encargos/RECIBOS/20261214_F4-PALANCASF/ENCARGO.md | shasum -a 256 y shasum -a 256 del contrato del principal → 0 en ambas.
- node herramientas/pesado.mjs estado → 0. test -w de la cola → 1 en ctx_execute y 0 en terminal. ps -Ao pid,ppid,comm denegado (EPERM, tubería con awk rc 0). No se usó para acreditar ejecución.
- timeout 15 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c SELECT… → 0, solo metadatos de verif_* en pg_database y pg_stat_database. Sin consultas de producto a la base del proyecto.
- git rev-parse --short HEAD → 0, 11ada24
- git diff --cached --name-only → 0, las cuatro rutas anteriores
- git diff --cached --binary | shasum -a 256 → 0, 4127721607165c5295a3a2a13d5a9001fd479f514b1319e4463e6f830e0ef227
- git diff --name-only → 0, vacío
- git diff --cached --check → 0
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:29:26 UTC. timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
  - rc 1, 1 s, tmp_codex/salidas/focal.txt
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:29:43 UTC. timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
  - rc 0, 158 s, tmp_codex/salidas/focal2.txt
- python3 -I -B - (sonda 1 del ENCARGO de F, línea 37) → rc 0, 0.52 s, tmp_codex/salidas/sonda1.txt
- node --import tsx --input-type=module (sonda 2 del ENCARGO de F, línea 51) → rc 0, 0.48 s, tmp_codex/salidas/sonda2.txt
- node --import tsx --input-type=module (sonda 3 del ENCARGO de F, línea 60) → rc 0, 0.44 s, tmp_codex/salidas/sonda3.txt
- node --import tsx --input-type=module (sonda 4 del ENCARGO de F, línea 100) → rc 0, 0.28 s, tmp_codex/salidas/sonda4.txt
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:32:31 UTC. timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
  - rc 0, 90 s, tmp_codex/salidas/general.txt
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:34:05 UTC. timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm mutar --mutate eval/oro-articulo.ts
  - rc 124, 280 s, tmp_codex/salidas/mutO.txt
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:38:54 UTC. timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm mutar --mutate eval/copia-oro.ts
  - rc 0, 161 s, tmp_codex/salidas/mutC.txt
- mutO agotó los 280 s. A las 16:34:13 UTC seguía en cola el turno 28. Instrumentación a las 16:35:02 (57 s de preparación y cola), prueba inicial a las 16:35:06 (22 pruebas), SIGTERM a las 16:38:45 tras unos 223 s desde la instrumentación. Último avance 247/608, sin JSON, fuera de tasas. A las 16:38:51 la temporal verif_4918_* creada a las 16:34:05 permanecía sin conexiones. La limpieza normal al salir no se completó. La guarda de herramientas/lib/postgres.mjs:69-78 reserva la recogida de huérfanas al superar seis horas con PID inexistente.
- awk 'END{print NR}' eval/oro-articulo.ts → 0, 346 líneas. Python sobre claves del parcial → 0, ningún intervalo atraviesa el límite 197/198 entre acreditar e incompatibles. Previstas 288 y 320 claves.
7ee9c908e549b676d8efe3a499b8e69f07569e3cfe852356540650edc8f14acf  tmp_codex/salidas/mutC.json
  - Killed 88, Timeout 0, Survived 3, NoCoverage 1, Ignored 0, CompileError 42, RuntimeError 0
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:41:40 UTC. timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm mutar --mutate eval/oro-articulo.ts:1-197
- python3 -I -B - (cotejo de fuente y claves, estados y tasas de mutC) → 0
  - tmp_codex/salidas/mutC.json L1–115 (134) · eval/copia-oro.ts idéntico byte a byte · 134 claves únicas, 18 multilínea. Frente a mutC2, 0 ausentes y 0 nuevas.
  - Killed 88, Timeout 0, Survived 3, NoCoverage 1, Ignored 0, CompileError 42, RuntimeError 0
  - 88/92 = 95.652 %, con agotados y errores 88/92 = 95.652 %
  - rc 0, 98 s, tmp_codex/salidas/mutOA.txt
20b3a7d0b17780c37af00bea6ad9a0bebdb89e87ff17839e76b0590827eacd2e  tmp_codex/salidas/mutOA.json
  - Killed 178, Timeout 0, Survived 14, NoCoverage 1, Ignored 0, CompileError 95, RuntimeError 0
- Guarda de ausencia de .env.local y web/.env.local (incluidos enlaces) → 0. Inicio 16:43:22 UTC. timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm mutar --mutate eval/oro-articulo.ts:198-346
  - rc 0, 209 s, tmp_codex/salidas/mutOB.txt
cab126006b8abf5a53dae11e0af2e8bc896b370ed2ce4cc3ba31e157ec3c798d  tmp_codex/salidas/mutOB.json
  - Killed 238, Timeout 0, Survived 8, NoCoverage 0, Ignored 0, CompileError 74, RuntimeError 0
- python3 -I -B - (cotejo de fuente y claves, estados y tasas de mutOAB) → 0
  - tmp_codex/salidas/mutOA.json L1–197 (288) + tmp_codex/salidas/mutOB.json L198–346 (320) · eval/oro-articulo.ts idéntico byte a byte · 608 claves únicas, 84 multilínea. Frente a mutO1, 0 ausentes y 0 nuevas.
  - Killed 416, Timeout 0, Survived 22, NoCoverage 1, Ignored 0, CompileError 169, RuntimeError 0
  - 416/439 = 94.761 %, con agotados y errores 416/439 = 94.761 %
  - (23, 34, 23, 53, 'ConditionalExpression', 'true') → Killed
  - (23, 34, 23, 53, 'EqualityOperator', 's.trim().length >= 0') → Killed
- cp reports/mutation/mutation.json a cada ruta indicada y shasum -a 256 por informe → 0 en las tres copias. Python 3 (hashlib, json, Counter) → 0 al verificar de nuevo informes, estados y las cuatro huellas de entrada.
- git status --short, git diff --check y git diff --cached --check → 0 cada uno. Cuatro altas en índice, sin cambios adicionales. git diff --cached --binary | shasum -a 256 → 0, misma huella inicial.

Siguiente paso: auditar el acumulado de F con estos informes nuevos y comprobar la recogida automática de la temporal caducada en una verificación posterior al plazo de guarda.
