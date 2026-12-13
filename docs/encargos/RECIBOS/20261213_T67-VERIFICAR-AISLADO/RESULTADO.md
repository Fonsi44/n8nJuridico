# T67-VERIFICAR-AISLADO · #0012

## Skills usadas

- superpowers:using-superpowers para elegir el flujo, superpowers:test-driven-development para observar el rojo antes del parche y superpowers:verification-before-completion para comprobar las órdenes y los catálogos al cierre.
- Consulté encargo-codex para delimitar el papel del ejecutor. El lanzamiento y la integración corresponden al coordinador.

## Bloqueado

Nada pendiente para la aceptación local. GitHub Actions se cubrió con un entorno simulado.

## Cambiado

- herramientas/lib/postgres.mjs crea una base local por proceso, protege las bases configuradas y limpia al salir y al arrancar.
- herramientas/lib/postgres.test.mjs prueba URL, creación, salidas 0 y 7, antigüedad, PID vivo, colisiones y ruta de CI.
- herramientas/lib/codex.mjs fija la regla 8f de base temporal propia.
- herramientas/lib/codex.test.mjs exige el puerto y la prohibición de tocar la base del proyecto.
- docs/conocimiento/paginas/encargos-codex.md sustituye la regla en la línea 23. Se mantienen 59 líneas.

## Encontrado

La verificación real usó verif_97013_1797118155668a81e1f39a0e18e5e. La observé en pg_database y leí en ella public.schema_migrations con 001 a 005 aplicadas el 12 de diciembre entre 23:29:21.660237 y 23:29:21.698978 UTC. Al terminar quedaban 0 bases con prefijo verif_.

En chat, antes y después, 521 esquemas y 2571 tablas, incluidos los objetos internos. Las filas completas de public.schema_migrations, los OID y nombres de esquemas y los OID, esquemas y nombres de tablas coinciden byte a byte. SHA-256 de ambas capturas 7cbd1f828b008580b14a50e8b5bfd3142679e192aa3e1999a3d4c591d8587fed. Fechas UTC sin cambios.

    001_init.sql                   2026-12-11 10:46:04.450858
    002_llm_spend_reservations.sql 2026-12-11 14:32:42.168361
    003_boe_copy.sql               2026-12-11 22:12:59.638601
    004_busqueda_local.sql         2026-12-12 15:31:03.630161
    005_frescura_por_norma.sql     2026-12-12 16:27:58.122336

La administración usa psql dentro del servicio db contra postgres. El producto recibe las credenciales de .env.example en 127.0.0.1:5433. Rechazo parámetros locales que puedan cambiar el destino. El sufijo contiene milisegundos de creación y 64 bits aleatorios. Solo retiro nombres de ese formato con más de seis horas, sin conexiones y con PID inexistente. Conservo nombres de origen incierto y PID reutilizados. SIGKILL no ejecuta exit y deja la limpieza al siguiente arranque que cumpla esas condiciones. Solo fuerzo la desconexión al eliminar la base propia al salir.

## Órdenes ejecutadas

TMPDIR fue $PWD/tmp_codex. Salidas en tmp_codex/salidas/. Códigos de salida por orden o grupo equivalente.

- 0 · pwd, git status --short, cat, head, tail, grep, rg, wc, which y consultas de versiones para inspección. Sin coincidencias de entornoPostgres en la memoria. ls node_modules inicial falló por ausencia de dependencias. Consulté la guía de entorno de Next del principal.
- 0 cada una desde /Users/fonsi/Documents/n8nJuridico · pjm brief, pjm search "#0012", pjm precheck herramientas/lib/postgres.mjs y pjm precheck herramientas/lib/codex.mjs. El brief enumera #0011 y #0012.
- 0 · docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db. Servicio sano. Para SQL se sustituyó ps db por exec -T db psql -XAt -U chat -v ON_ERROR_STOP=1 -d BASE -c CONSULTA.
- 0 · Capturas antes, despues y final en chat con SET default_transaction_read_only=on y estas consultas. cmp antes.txt despues.txt y cmp antes.txt final.txt dieron 0. shasum -a 256 dio la misma huella en las tres.

    select * from public.schema_migrations order by 1;
    select 'S',oid,nspname from pg_namespace order by 2;
    select 'T',c.oid,n.nspname,c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where relkind in ('r','p','f') order by 2;

- 1 · pnpm install --offline --frozen-lockfile --ignore-scripts por falta de tarballs. 0 · cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml y cp -R ../n8nJuridico/node_modules/. node_modules/. Al verificar, pnpm completó la instalación automáticamente con descargas de dependencias. Sin llamadas a APIs de producto ni a Anthropic.
- 0 · python3, cat y sed para editar los archivos permitidos.
- 1 · node --test herramientas/lib/{postgres,codex}.test.mjs en rojo, 5 fallos. Las dos salidas recibían chat, faltaba la limpieza y fallaban la protección del destino y la regla. GitHub Actions ya pasaba.
- 0 · node --test herramientas/lib/postgres.test.mjs pasó 7/7 y después 8/8 al ampliar las colisiones.
- 7 esperado · node herramientas/verificar.mjs producto node -e 'console.log(new URL(process.env.DATABASE_URL).pathname);process.exitCode=7' dos veces. En el segundo ensayo se borró verif_90365_17971181383017d64481b6b25fa1d. CREATE DATABASE desde postgres para dos bases de prueba dio 0 en ambas. Desapareció verif_99999999_17970929381024704b1d78dc126d4 de siete horas y permaneció verif_99999999_1797118138131065c38350ed076ad reciente. DROP DATABASE IF EXISTS dio 0 para ambas y confirmó que la antigua ya no existía.
- 0 · node herramientas/saber.mjs lint → ok: 19 páginas. Avisos de tope en CLAUDE.md y docs/DECISIONES.md.
- 0 · pnpm verificar --sin-mutantes (timeout 280) → tsc y eslint correctos, 49/49 archivos, 1022/1022 tests, cobertura de líneas 99,95 %, ramas 98,17 %, funciones 99,68 % y sentencias 99,69 %. jscpd encontró un clon TypeScript de siete líneas y cero en JavaScript.
- 1 y luego 0 · node --test herramientas/lib/*.test.mjs (timeout 240). Durante la instalación faltó fast-check en ganchos y mutantes. Con dependencias listas, 210 tests, 210 pass, 0 fail, 0 skipped.
- 0 · GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs (timeout 240) → 210 tests, 210 pass, 0 fail, 0 skipped.
- 0 · SELECT datname FROM pg_database WHERE datname ~ '^verif_' desde postgres antes, durante y después. SELECT count(*) con el mismo filtro al cierre dio 0. Consulta de migraciones en la temporal a 0.
- 0 · git diff --check, git diff --numstat y git status --short. Solo los cinco archivos versionados permitidos. Sin cambios en verificar.mjs ni commit.

Siguiente paso: el coordinador puede auditar e integrar T67.
