# F1-INDICE · Exportación histórica

## Skills usadas

- superpowers:test-driven-development para reproducir el fallo antes de modificar el producto y repetir las pruebas tras la implementación.
- superpowers:verification-before-completion para contrastar códigos, recuentos, mutaciones y alcance del diff. Revisada la descripción de encargo-codex, reservada al coordinador.

## Bloqueado

Nada bloqueado. Las tres órdenes de aceptación salieron a 0 y ambos archivos superaron el 85 % de mutaciones.

## Cambiado

- `src/indice/trozos.ts` añade el modo `crearTrozador(fecha, 'todas')`, el tipo TrozoVersionado y la selección ordenada con fusión de duplicados.
- `src/indice/exportar.ts` admite `exportarCopia(pool, salida, fechaReferencia, 'todas')`. Omitir el cuarto argumento mantiene la exportación por fecha.
- `tests/indice/trozos.test.ts` cubre intervalos, derogación, estabilidad, desempates, duplicados, unicidad con fast-check y regresión de ids, prefijos y hashes.
- `tests/indice/exportar.db.test.ts` comprueba en Postgres el JSONL histórico de 14 líneas con una versión de dos partes y su manifiesto, además del caso por fecha de 10 líneas.
- `tmp_codex/RESULTADO.md` recoge la evidencia. Salidas auxiliares en `tmp_codex/salidas/`.

## Encontrado

- La fecha de referencia fija la jerarquía de encabezados. En modo histórico cada redacción parte de los mismos padres y solo la elegida por versionEnFecha modifica el contexto posterior. Así un encabezado futuro no cambia el hash vigente. No se reconstruye una jerarquía histórica por cada fecha. Se mantienen los filtros de encabezados breves y cuerpos vacíos.
- El orden descendente por vigencia, publicación, idNorma y texto permite conservar el duplicado mejor situado antes de invertir la lista. El intervalo termina al inicio de la siguiente versión, incluso con fechas iguales. El último extremo nulo no acredita vigencia de una norma derogada.
- La clave usa los primeros 12 hex del SHA-256 del texto original completo, incluido el espacio exterior. La huella del trozo sigue calculándose sobre prefijo y cuerpo. El formato prescrito de 48 bits tiene un riesgo teórico de colisión.
- Sin cambios en prefijoPara, partir, carga, migraciones, búsqueda ni CLI. El manifiesto mantiene el formato previo. Reservar un fichero separado para el histórico. No se ha cargado en boe_trozos.
- El verificador informó de un clon previo de 7 líneas entre cache/migrate.ts y indice/cargar.ts, ambos fuera de alcance. La consulta de projectmem señala una discrepancia documental sobre P1-CONTRATOS (issue #0022), sin efecto en el cambio.

## Órdenes ejecutadas

Códigos entre paréntesis. TMPDIR apuntó a `$PWD/tmp_codex`. DATABASE_URL se dirigió exclusivamente a la base temporal propia `f1_indice_131226_1620` en 127.0.0.1:5433 para las pruebas con BD. Se omiten credenciales.

- Consulta local con pwd, mkdir -p, git status --short, grep, cat, head, tail, wc, which y lectura de AGENTS.md, docs/README.md, plan, spec, reglas y fuentes (0). ls inicial de node_modules y guía antes de instalar (1), grep de ruta abreviada de Vitest (2). find y lectura de node_modules/next/dist/docs/app/guides/testing/vitest.md (0).
- Desde el principal, `pjm brief`, `pjm search "F1-INDICE"` y `pjm precheck src/indice/trozos.ts` (0). node -v y pnpm -v (0).
- `pnpm test -- tests/indice/trozos.test.ts` inicial (0), pnpm instaló las dependencias del lockfile. Sin DATABASE_URL, 989 pasaron y 33 omitidas.
- pg_isready y psql sobre postgres (0), createdb --maintenance-db=postgres f1_indice_131226_1620 (0), psql con SELECT current_database(), current_schema() (0) devolvió f1_indice_131226_1620|public. `pnpm db:migrate` (0).
- Dos ediciones con sed -i incompatible con BSD (1 cada una). Edición de pruebas con cat y python3 (0). `pnpm exec vitest run tests/indice/{trozos.test,exportar.db.test}.ts` (1), incluida una importación ausente. Corrección con python3 (0) y repetición (1), 4 fallos esperados y 29 aciertos. Se obtuvo 1 en vez de 3 y 10 líneas en vez de 14. Evidencia en rojo2.txt.
- Edición de producto con python3 (0). `GIT_DIR=/nonexistent pnpm exec vitest run tests/indice/{trozos.test,exportar.db.test}.ts` (0), 33/33 en 2 archivos.
- `pnpm test -- tests/indice/trozos.test.ts` (0), Test Files 49 passed (49), Tests 1026 passed (1026). El separador doble del script hizo que se ejecutara toda la suite.
- `pnpm verificar --sin-mutantes` (0), typecheck y lint correctos, Test Files 49 passed (49), Tests 1026 passed (1026). Cobertura de src/indice 100 % de sentencias, funciones y líneas, 98,87 % de ramas. Duplicados dentro del umbral.
- `pnpm mutar --mutate src/indice/trozos.ts,src/indice/exportar.ts` (0), 4 min 13 s. Stryker midió 88,93 % global, **89,08 % en trozos.ts** y **87,88 % en exportar.ts**. De 314 mutantes hubo 229 eliminados, 4 agotaron el tiempo, 28 sobrevivieron, 1 sin cobertura y 52 con CompileError excluidos por Stryker. Consulta del informe JSON con node -e (0). Las tres órdenes de aceptación se ejecutaron con timeout 285.
- `git rev-parse --short HEAD` (0), 2e326a8. Comparación sintética adicional con `node --require tsx/cjs` y `git show HEAD:src/indice/trozos.ts` (0). Se probaron dos normas, nueve bloques por norma y cuatro fechas. En 72 combinaciones se obtuvieron 60 trozos idénticos al serializar el modo por defecto frente a HEAD y coincidieron sus sha256 con los del histórico al filtrar por intervalo.
- `dropdb --maintenance-db=postgres f1_indice_131226_1620` (0). `git diff --stat`, `git diff --check`, `git diff --exit-code -- src/indice/cargar.ts src/indice/exportar-cli.ts src/sources/boe/local.ts` y `git status --short` (0). Solo aparecen los cuatro archivos de producto y pruebas autorizados. Redacción y revisión del recibo con cat, python3 y grep (0).

Siguiente paso: auditar e integrar F1-INDICE y reservar la carga histórica y la búsqueda para el encargo posterior con F1-FUTURAS.
