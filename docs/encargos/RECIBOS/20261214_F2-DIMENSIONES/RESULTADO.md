# F2-DIMENSIONES

## Skills usadas

- superpowers:using-superpowers y superpowers:test-driven-development para seleccionar el flujo y hacer las pruebas antes de cada dimensión.
- superpowers:systematic-debugging para contrastar fallos con el contrato, las entradas del fixture y la salida observada.
- superpowers:verification-before-completion y cierre-de-sesion para comprobar las puertas y preparar este recibo de Codex. Las operaciones de integración corresponden al coordinador.

## Bloqueado

Ninguna de las tres órdenes de aceptación quedó bloqueada. Las tres terminaron con código 0. La verificación de producto informa de cuatro pruebas omitidas. Las focales se ejecutaron todas.

## Cambiado

- `tests/comprobador/dimensiones.test.ts` cubre el contrato y el dictamen con datos sintéticos y el fixture local del BOE.
- `src/comprobador/dimensiones.ts` valida referencia, lectura y resultado, y comprueba las tres dimensiones.
- `tmp_codex/RESULTADO.md` recoge pruebas y decisiones.

## Encontrado

- HEAD inicial `76d9e67` incluye `8f92a35`. Su comparador coincide con el de la base de trabajo.
- Desde el principal, projectmem ya devuelve para F2-DIMENSIONES la revisión previa al lanzamiento. «literalidad» sigue sin resultados y «comprobador» recoge la incidencia #0067 sobre recarga del índice, fuera de este módulo.
- El fixture local de LAU a9 contiene la reforma de 2013 y otra futura en octubre de 2026. No acredita vigencia real fuera de esa copia.
- El consumidor delimita la referencia, proyecta los campos y aporta una lectura única. Quedan fuera la detección y elección interactivas, la adquisición y consumo de la copia, la literalidad y segmentación de apartados, la decisión humana, la revisión del escrito y la batería ciega.
- La existencia de una copia y la coincidencia del artículo se deciden por separado. Tras exigir fuente BOE en ficha y bloque, se comprueban todas las fichas y revisiones por norma y los bloques por par de ids, incluso los que se descartarán por artículo. Una discrepancia entre copias de una identidad pesa más que una marca antigua. Los duplicados idénticos aportan un solo par. El orden es lexicográfico por código UTF-16, sin depender de la configuración regional.
- Los ids y el artículo rechazan cadenas de espacios sin recortar los valores. El apartado se expresa como entero decimal positivo sin ceros iniciales. La posición se conserva tal como llega y no se puede cotejar con la longitud del documento porque el módulo no lo recibe. Los errores públicos de entrada son fijos y omiten los datos recibidos.
- Con fecha, el estado jurídico procede de resolveVigencia. La versión solo se atribuye si hay texto vigente no vacío. Se reutiliza vigenteHasta del comparador para el fin exclusivo y se calcula aparte la siguiente vigencia estrictamente posterior. Para LAU en 2015 se obtuvo BOE-A-1994-26003, reforma BOE-A-2013-5941, intervalo [2013-06-06, 2018-12-19). Para 2024, [2019-03-06, 2026-10-01).
- La primera verificación detectó complejidad 11 en resolverTiempo con máximo 10. Se extrajo el cálculo independiente de la reforma siguiente. No se modificaron umbrales, configuración, dependencias ni reglas del chat.

## Órdenes ejecutadas

Directorio temporal `TMPDIR="$PWD/tmp_codex"`, salidas largas en `tmp_codex/salidas/`. Las comprobaciones con cola se acotan con timeout. Los códigos de salida se indican por orden o grupo de órdenes iguales.

- 0 · `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, `ls src/comprobador`, `git merge-base --is-ancestor 8f92a35 HEAD`, `git diff 8f92a35 --stat -- src/comprobador/comparador.ts`.
- 0 · Lecturas con cat, rg, grep, head, tail, sed y wc de las reglas, memoria local, skills, documentación, decisiones, fuentes, pruebas y configuración. La primera ruta de la guía de Vitest no existía, localizada con `find node_modules/next/dist/docs -iname '*vitest*'` (0). Sondeos sin coincidencias de arquitectura y de rutas de caché (glob 1, rg 1 o 2 al faltar el archivo).
- 0 cada una · En el principal, `pjm brief`, `pjm search "F2-DIMENSIONES"`, `pjm search "literalidad"`, `pjm search "comprobador"`, `pjm precheck src/comprobador/dimensiones.ts`.
- 0 · `node -v`, `pnpm -v`, localización de pnpm, timeout, docker y docker-compose. `node --import tsx -e …` con parseMetadata y parseFullText para fechas e identificadores del fixture LAU. `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps --services --status running` devolvió db. Consulta de catálogo pg_database desde postgres para verif_* y `node herramientas/pesado.mjs estado` (0).
- TDD · `GIT_DIR=/nonexistent pnpm test tests/comprobador/dimensiones.test.ts` por tandas. rojo1 (1, falta el módulo), verde1 (0, 7 pruebas).
- Misma orden focal de TDD · rojo2 (1, 4 fallos y 8 aciertos, se trataba toda copia como vacía), verde2 (0, 12/12), rojo3 (1, 8 fallos y 12 aciertos, seguía devolviendo fecha_ausente con fecha conocida), verde3 (0, 20/20).
- 1 y luego 0 · `pnpm verificar --sin-mutantes`. Primer intento detenido por ESLint. Segundo con TypeScript, ESLint, cobertura y duplicados correctos. 81 archivos, 1723 pruebas superadas, 4 omitidas de 1727. Duplicación total 0,13 %. Lectura de coverage/coverage-final.json con Node (0), en dimensiones.ts se ejecutaron 105/105 sentencias, 18/18 funciones y 74/74 ramas.
- 0 · `GIT_DIR=/nonexistent pnpm test tests/comprobador/dimensiones.test.ts tests/core/quotes.test.ts tests/core/vigencia.test.ts` dio 68/68 en tres archivos. Las 20 pruebas de dimensiones usan solo entradas sintéticas y los dos archivos del fixture LAU. La propiedad de permutación usa semilla 20261211. La propiedad y la prueba del fixture tienen timeout de 35 s.
- 0 · `node herramientas/saber.mjs lint` dio 23 páginas y avisos previos de CLAUDE.md 40/40 y DECISIONES.md 30/30. `git diff --check` (0) solo cubre cambios seguidos por git. Los dos archivos de producto y pruebas son nuevos.
- Docker local · Se desactivaron GITHUB_ACTIONS, DATABASE_URL y N8N_LIVE para las puertas de producto. El verificador local valida 127.0.0.1:5433 y genera verif_* con una salida de limpieza. Se consultó el catálogo antes, durante y después de cada ejecución con `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` y psql sobre postgres (0). Las bases verif_46834_* y verif_47692_* aparecieron durante verificar1 y verificar2 respectivamente y ya no figuraban en la consulta posterior. No se actuó sobre bases ajenas. El intento auxiliar de consultar procesos con ps se denegó (1), por lo que la evidencia es la diferencia de catálogo. En la primera orden en segundo plano, el shell avisó que no podía ajustar la prioridad. El verificador sí se ejecutó.
- 0 · `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/dimensiones.ts` en 1 min 19 s. Solo dimensiones.ts. 20 pruebas en la pasada inicial y 314 mutantes instrumentados. El informe de Stryker da 100 % sobre 193 eliminados, 0 supervivientes, 0 sin cobertura y 0 tiempos agotados. Excluye 111 errores de compilación y 10 errores de ejecución por uniones discriminadas invalidadas por la mutación. Incluso computando esos 10 como fallos, 193/203 = 95,07 %. La única base añadida durante esta orden, verif_49579_*, desapareció al terminar.
- 0 · Lecturas con `node -e` y `node -` de reports/mutation/mutation.json y de los tres cortes del catálogo por ejecución. Se confirmó que el informe solo incluye la fuente encargada, idéntica al archivo final, y se comprobó la retirada de cada temporal. `shasum -a 256 src/comprobador/dimensiones.ts tests/comprobador/dimensiones.test.ts` dio cbc9b3f7b302121d93040d4860881898d296d9966feb1bd515be4c6f95f5f72f y 7f9f0eb921e6561fffefb52ccae60980f388fa306d1fa4c773859896712cce2a respectivamente.
- 0 · Edición con cat y python3 de los tres archivos autorizados y lectura selectiva de salidas. `git status --short` muestra solo los dos archivos nuevos. No se prepararon cambios en el índice ni se hizo commit.

Siguiente paso: el coordinador audita F2-DIMENSIONES antes de integrar y continuar con F2-LITERALIDAD.
