# H12-TANDAS

## Skills usadas

- superpowers:test-driven-development para reproducir el fallo antes de modificar la CLI y comprobar el verde.
- superpowers:verification-before-completion para contrastar las cinco órdenes y las rutas finales.
- Consulté encargo-codex para delimitar el rol del coordinador.

## Bloqueado

Ninguno.

## Cambiado

- herramientas/lib/tarjetas.mjs comparte la carga, validación, generación del bloque y cotejo mediante un lector inyectado.
- herramientas/tarjetas.mjs reutiliza la comprobación y conserva la escritura exclusiva de tabla.
- herramientas/saber.mjs incorpora los diagnósticos al recuento de fallos del lint.
- herramientas/lib/tarjetas.test.mjs prueba la CLI con bloque desfasado, datos correctos, T99 sin tarjeta y dependencia T99 inexistente.
- docs/conocimiento/paginas/encargos-codex.md explica tanda, depende y lint en la línea existente de consulta.

## Encontrado

El rojo devolvía «ok: 0 páginas» y rc 0 ante el bloque vacío. La prueba usa una copia mínima en tmp_codex y un Git temporal sin commits para la comprobación previa de estructura. El lector del lint usa la raíz del script. La CLI de tarjetas sigue leyendo desde el directorio de trabajo.

Añadir una línea superaba el límite de 6144 bytes. Condensé la línea existente y quedaron 59 líneas y 6140 bytes. Sin cambios en los datos ni en PLANES.md.

## Órdenes ejecutadas

TMPDIR fue $PWD/tmp_codex. Registros en tmp_codex/salidas. Límites de 240 a 280 segundos en órdenes largas.

- mkdir -p tmp_codex/salidas, git status --short, cat, head, tail, grep, sed, wc, git diff --stat y edición con python3 y cat dieron 0 en las consultas y ediciones pertinentes. Sin coincidencia de H12 en memoria. ls de node_modules dio 1 antes de instalar dependencias y ps fue denegado.
- node --test herramientas/lib/tarjetas.test.mjs dio 1 en rojo (0 !== 1) y 0 en verde (19/19).
- node herramientas/saber.mjs lint dio 1 por TAMAÑO y después 0 con «ok: 19 páginas». Avisos CLAUDE.md 40/40 y DECISIONES.md 30/30.
- node herramientas/tarjetas.mjs comprobar dio 0 sin salida.
- node --test herramientas/lib/*.test.mjs dio inicialmente 1 por falta de fast-check en ganchos y mutantes antes de la instalación automática de pnpm.
- docker ps, psql, createdb h12_tandas_72672 y psql de comprobación dieron 0. DATABASE_URL temporal en 127.0.0.1:5433, h12_tandas_72672|public.
- pnpm verificar --sin-mutantes dio 0. Typecheck y ESLint correctos, 49/49 archivos y 1022/1022 pruebas, 7 líneas duplicadas (0,10 %). dropdb h12_tandas_72672 dio 0.
- node --test herramientas/lib/*.test.mjs repetido dio 0, 276 aprobadas, 0 fallidas y 0 omitidas.
- GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs dio 0, 276 aprobadas, 0 fallidas y 0 omitidas.
- git diff --check y git status --short dieron 0, solo cinco archivos permitidos en el diff.

Siguiente paso: el coordinador puede auditar e integrar H12-TANDAS.
