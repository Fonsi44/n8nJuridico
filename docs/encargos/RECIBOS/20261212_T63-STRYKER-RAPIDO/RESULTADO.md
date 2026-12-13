# T63-STRYKER-RAPIDO · entrega parcial sobre 294ee0c

## Skills usadas

- superpowers:test-driven-development para reproducir los dos rojos del CLI y comprobar el verde.
- superpowers:verification-before-completion para repetir las suites, cotejar la tabla focal y verificar el diff.
- Consulté la cabecera de encargo-codex. Reserva esa skill al coordinador.

## Bloqueado

El punto 8g prohíbe expresamente el Stryker global y el punto 4 excluye src/. Las pasadas de producto descritas duran 25–28 minutos frente al máximo de cinco por orden. No ejecuté esas pasadas ni modifiqué src/. No hay medición del RSS completo del producto, comparación del cupo nuevo con cuatro procesos ni acreditación de la tabla global. Mantuve costeMB en 1024 y la reserva del 15 %. Usar el RSS de una prueba de herramientas para fijar la memoria de Vitest con todo el producto introduciría un dato sin respaldo.

## Cambiado

- herramientas/verificar.mjs resuelve la ruta antes de copiar, propaga el OID, comprueba el sello incluso con huella de producto, añade mutaciones-completas y publica el sello por renombrado atómico tras éxito con --force.
- package.json cambia solo scripts.verificar para conectar el push a la nueva ejecución y conserva pnpm mutar y --sin-mutantes.
- herramientas/lib/verificar.test.mjs cubre argumentos, ruta con espacios, sello ausente, roto, futuro y caducado, fallo, reutilización y orden manual con dobles de Git y pnpm.
- herramientas/lib/frontera.test.mjs comprueba en un repositorio efímero el OID, la ruta absoluta, pnpm verificar sin argumentos y la caducidad ante la caché de producto.
- docs/conocimiento/paginas/ganchos.md documenta el estado persistente y la orden manual.

## Encontrado

- herramientas/codex.mjs captura el informe únicamente para pnpm verificar sin otros argumentos. Por ello la copia recibe N8N_STRYKER_OID y N8N_STRYKER_INCREMENTAL por entorno. La ruta predeterminada es ~/.local/state/n8njuridico/stryker/incremental.json. Los ensayos usaron solo tmp_codex. La comprobación de las 24 horas se activa en la siguiente integración o push. Un sello ilegible o futuro también fuerza la pasada. Una fallida conserva el sello anterior.
- El umbral break de stryker.config.json y el control por archivo de integrar siguen en 85 %. No hice un push ni una integración reales. El CLI y el sello se probaron con dobles. El Stryker real se probó solo en la función procesosOptimos.
- pjm precheck avisó de diez cambios en verificar.mjs en 30 días. pjm search recuperó D27.
- Sin node_modules en la raíz, usé tmp_codex/ensayo, copia de los archivos seguidos con las dependencias del mismo lockfile. pnpm generó .pnpm-store en la raíz y la trasladé a tmp_codex/almacen-pnpm. Las cinco rutas cambiadas coinciden con la copia mediante cmp.

### Medición focal, Stryker 10.1.1, herramientas/lib/pesado.mjs líneas 32–37

| Pasada | s de pared | procesos Stryker | puntuación | agotados | reutilizados | RSS Node estimado MiB |
|---|---:|---:|---:|---:|---:|---:|
| Forzada | 3,87 | 4 | 100 % | 0 | 0/13 | 2128,72 |
| Incremental sin cambios | 3,57 | 4 | 100 % | 0 | 13/13 | 1998,56 |
| Incremental tras añadir Number(nucleos) en la copia de pesado.mjs | 3,63 | 4 | 100 % | 0 | 9/13 | 2323,39 |
| Forzada tras restaurar la copia | 3,82 | 4 | 100 % | 0 | 0/13 | 2135,19 |

Dos procesos de comprobación TypeScript y dos de pruebas con commandRunner. La fila de pesado.mjs coincide exactamente entre las dos primeras pasadas, con 13 muertos. El sandbox denegó ps. El muestreo propio de process.memoryUsage.rss() cada 50 ms suma procesos Node con muestra en los últimos 80 ms, incluye lanzadores y excluye procesos no Node. Es una aproximación focal. Los logs están en tmp_codex/salidas/focal{2,3,4,5}.txt y rss{2,3,4,5}.txt.

## Órdenes ejecutadas

- rc 0 para git status --short, git rev-parse HEAD, lecturas con rg, grep, sed y head de reglas, memoria, fuentes y documentación, node -v, pnpm -v y stryker run --help. Las consultas iniciales de rutas sin instalar y globs inexistentes devolvieron 1 o 2. La guía Vitest de Next se consultó en el principal.
- rc 0 por orden en el principal para pjm brief, pjm search Stryker y pjm precheck herramientas/verificar.mjs.
- rc 0 para git ls-files -z y la copia con tar a tmp_codex/ensayo. rc 1 para pnpm install --offline --frozen-lockfile por optionator ausente. rc 0 para cmp de lockfiles y cp -cR de dependencias del principal tras retirar un enlace temporal.
- rc 1 para node --test herramientas/lib/verificar.test.mjs, recibió solo mutar. rc 1 para node --test --test-name-pattern=P2-13 herramientas/lib/frontera.test.mjs, faltó el entorno del push. rc 0 para node --test herramientas/lib/{verificar,frontera}.test.mjs tras implementar, 12/12.
- rc 0 en tmp_codex/ensayo para timeout 240 pnpm verificar --sin-mutantes con N8N_PESADO_DIR y N8N_STRYKER_INCREMENTAL en tmp_codex. pnpm instaló dependencias. Typecheck, lint, cobertura 1017/1017 en 49 archivos y duplicados pasaron. Cobertura de líneas 99,95 %.
- rc 1 para python3 ../focal.py focal --force --concurrency 4 por ps denegado. El hijo encontró ENOTSUP en .claude/skills. Restauré las exclusiones y medí desde Node.
- rc 0 por orden desde tmp_codex/ensayo para python3 ../focal.py focal2 --force --concurrency 4, python3 ../focal.py focal3 --concurrency 4, sed -i '' en la copia de pesado.mjs, python3 ../focal.py focal4 --concurrency 4, cp de restauración y python3 ../focal.py focal5 --force --concurrency 4. El script limita a 180 s pnpm mutar --mutate herramientas/lib/pesado.mjs:32-37 --testRunner command --commandRunner.command "node --test --test-name-pattern='el cupo deja' herramientas/lib/pesado.test.mjs" --coverageAnalysis off --ignorePatterns /.agents,/.claude,/.codex,/.projectmem,/tmp_codex,/coverage,/docs,/.pnpm-store --incremental --incrementalFile "$N8N_STRYKER_INCREMENTAL" con los argumentos de cada pasada y el archivo tmp_codex/medicion/focal.json. rc 0 para diff de las filas de la tabla.
- rc 1 inicial en raíz para node --test herramientas/lib/*.test.mjs y GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs por fast-check ausente. En tmp_codex/ensayo ambas órdenes sin ajustes salieron a 0, 207 aprobadas, 0 fallidas, 0 omitidas en 10,72 s y 10,60 s.
- node herramientas/saber.mjs lint devolvió 1 dos veces por longitud de ganchos.md. Tras acortar, rc 0 dos veces, ok 19 páginas. Avisos previos CLAUDE.md 40/40 y docs/DECISIONES.md 30/30.
- rc 0 para git diff --check, git status --short y cmp de los cinco archivos. Sin commit.
- rc 0 en raíz para node --test herramientas/lib/*.test.mjs y GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs, 207 aprobadas y 0 fallidas en cada caso. Usé NODE_OPTIONS="--import=$TMPDIR/dependencias.mjs" únicamente para resolver fast-check desde las dependencias de la copia. Salidas en raiz.txt y raiz-sin-git.txt.

Siguiente paso: medir el producto completo en una ventana autorizada para Stryker global, muestreo del árbol y cambio temporal en una copia de src/, y calibrar costeMB con el pico por proceso más el 25 % antes de aceptar T63.
