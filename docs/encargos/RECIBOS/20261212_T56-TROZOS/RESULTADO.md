# T56-TROZOS · Reaperturas de jerarquía

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías del encargo.
- `superpowers:systematic-debugging` para localizar la incorporación del cuerpo de los capítulos al prefijo y reproducir la herencia indebida de disposiciones y anexos.
- `superpowers:brainstorming` y `superpowers:writing-plans` para acotar la reparación al troceador, los fixtures y la línea de formato autorizada. El encargo ya fijaba el diseño y los casos de aceptación.
- `superpowers:test-driven-development` para ejecutar los nuevos casos en rojo antes del cambio y comprobarlos en verde con Postgres local.
- `superpowers:verification-before-completion` para comprobar los códigos y las salidas finales.
- `superpowers:requesting-code-review` para encargar una revisión independiente del diff sin tocar la copia real.
- `cierre-de-sesion` para validar la documentación y dejar este recibo.

## Bloqueado

- La exportación de aceptación de toda la copia corresponde al coordinador. Quedan pendientes sus mediciones del prefijo máximo, el recuento de disposiciones con TÍTULO o CAPÍTULO heredado, la lectura de 20 prefijos aleatorios y la explicación de las normas sin trozos.

## Cambiado

- `src/indice/trozos.ts` mantiene los niveles vigentes y el anexo por norma. Distingue encabezados breves de capítulos con contenido y acota el prefijo en UTF-8.
- `src/indice/exportar.ts` conserva el troceador durante la lectura del cursor para aplicar la jerarquía en orden de `copy_position`.
- `tests/indice/trozos.test.ts` cubre capítulos de 50 KB, límites de 200, 300 y 1.000 bytes, reinicios, párrafos, vigencia y cuerpos vacíos.
- `tests/indice/exportar.db.test.ts` verifica una LAU sintética en un esquema propio, la disposición adicional sin jerarquía anterior y la idempotencia del JSONL y el manifiesto.
- `docs/conocimiento/paginas/recuperacion.md` actualiza la línea del formato.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/t56-r2-*` guardan este recibo y la evidencia.

## Encontrado

- La versión anterior incorporaba el texto completo de un capítulo a la jerarquía y omitía su cuerpo del índice. Ahora el bloque de más de 300 bytes conserva su cuerpo y actualiza la pila con el rótulo de la primera línea para los bloques siguientes. El propio bloque lleva el título una sola vez.
- Se usa el título BOE como rótulo y se recurre a la primera línea cuando está vacío. El título de un artículo impide interpretar un encabezado citado en su cuerpo como un cambio de nivel.
- Anexos, disposiciones, preámbulos y firmas reinician los niveles de libro a subsección. El anexo abre un ámbito que dura hasta el siguiente anexo o el cambio de norma.
- La revisión independiente detectó que un anexo corto podía perderse antes que los niveles intermedios y que la fórmula `Por tanto,` de una firma sin título heredaba la jerarquía. Se conserva el anexo cuando cabe y se reconocen las fórmulas exactas `Por tanto,` y `FELIPE VI` en la primera línea de bloques sin título. Se mantiene la detección por texto para los demás casos.
- El máximo de 1.000 bytes incluye el salto de línea. Si hace falta espacio, se quitan niveles intermedios desde el más externo y después se recorta el título de la norma entre caracteres UTF-8. El anexo solo se omite si su presencia impide reservar espacio para norma y bloque. Si el título del propio bloque impide por sí solo componer el prefijo, se devuelve un error con su identificador para conservar el título íntegro.
- `pjm search` no encontró coincidencias para T56 y `pjm precheck` no emitió avisos.

## Órdenes ejecutadas

- Desde el repositorio principal, `pjm brief`, `pjm search 'T56 trozos jerarquía'` y `pjm precheck src/indice/trozos.ts` devolvieron 0. Salidas en `t56-r2-pjm-*.txt`.
- `pg_isready -h 127.0.0.1 -p 5433` devolvió 0 y `accepting connections`.
- Rojo, `pnpm exec vitest run tests/indice` con Postgres del proyecto, código 1. Diez fallos. La disposición de la LAU conservaba `TÍTULO III`, el anexo conservaba `TÍTULO I` y un prefijo alcanzaba 1.594 bytes. Salida en `t56-r2-rojo.txt`.
- `pnpm test tests/indice` con Postgres del proyecto devolvió 0 antes de la revisión. `Test Files 2 passed (2)`, `Tests 26 passed (26)`. Salida en `t56-r2-verde.txt`.
- Rojo de la revisión, `pnpm exec vitest run tests/indice` con Postgres del proyecto, código 1. Tres fallos por pérdida del anexo y herencia en bloques sin título. Salida en `t56-r2-revision-rojo.txt`.
- `pnpm exec vitest run tests/indice` con Postgres del proyecto devolvió 0 tanto en el entorno normal como con `GIT_DIR=/nonexistent`. `Test Files 2 passed (2)`, `Tests 29 passed (29)` en ambas ejecuciones. Salidas en `t56-r2-revision-final.txt` y `t56-r2-revision-sin-git.txt`.
- `pnpm exec tsx tmp_codex/salidas/t56-r2-replay.ts` devolvió 0 sobre los XML locales de la LAU y la Ley 40/2015. El artículo 9 de la LAU quedó bajo TÍTULO II y CAPÍTULO II y las firmas salieron sin esos niveles. Salida en `t56-r2-replay.txt`.
- `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/t56-r2-final.tsbuildinfo` devolvió 0, sin diagnósticos. Salida en `t56-r2-typecheck-final.txt`.
- El primer `pnpm lint` devolvió 1 por complejidad 23 en el troceador. Tras extraer el reconocimiento de niveles y rótulos, devolvió 0. Salidas en `t56-r2-lint.txt` y `t56-r2-lint-final.txt`.
- `pnpm mutar tmp_codex/salidas/t56-r2-stryker.json` devolvió 124 en el primer intento por límite de tiempo y 0 en el siguiente, con 88,00 % antes de los ajustes de la revisión. Solo mutó `src/indice/trozos.ts`. Salidas en `t56-r2-stryker.txt` y `t56-r2-stryker-final.txt`.
- `pnpm mutar tmp_codex/salidas/t56-r2-stryker.json` sobre el diff final devolvió 0. Solo mutó `src/indice/trozos.ts`. Puntuación 86,32 % con umbral 85 %, 161 eliminados, 3 agotaron su tiempo, 25 supervivientes, 1 sin cobertura y 47 descartados por el verificador de tipos. Salidas en `t56-r2-stryker-revision.txt` y `t56-r2-mutantes.json`.
- `pnpm verificar --sin-mutantes` devolvió 0 sobre una copia de HEAD más el diff, bajo `tmp_codex/salidas/`, con dependencias locales en modo offline y `PGOPTIONS` apuntando a un esquema temporal del Postgres del proyecto. `Test Files 47 passed (47)`, `Tests 956 passed (956)`, `Found 0 clones`. Cobertura de `trozos.ts` de 100 % en sentencias, funciones y líneas y 98,21 % en ramas. Salida en `t56-r2-verificar-pgoptions.txt`.
- Los intentos previos de la puerta global devolvieron 1. El enlace a dependencias falló durante la verificación de pnpm. Al usar una copia local de dependencias, la URL con `options` sobrescribió los esquemas propios de las pruebas de reservas y hubo 12 fallos por compartir tablas del esquema temporal. El reintento con `PGOPTIONS` dejó que las pruebas eligieran sus propios esquemas. Salidas en `t56-r2-verificar*.txt`.
- `node herramientas/saber.mjs lint` devolvió 0, `ok: 18 páginas`. Avisos de tamaño en `CLAUDE.md` y `docs/DECISIONES.md`.
- `git diff --check` devolvió 0.

Siguiente paso: ejecutar la exportación de aceptación del coordinador para el 2026-12-12 y registrar las comprobaciones del fichero completo.
