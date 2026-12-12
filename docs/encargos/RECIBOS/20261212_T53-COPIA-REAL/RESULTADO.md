# T53-COPIA-REAL · Reapertura del test de caché

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills del encargo.
- `superpowers:systematic-debugging` para reproducir el fallo y localizar la petición que agotaba las respuestas del doble.
- `superpowers:test-driven-development` para ejecutar la prueba en rojo, corregir el doble y comprobar el verde.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, los recuentos de Vitest y el alcance del diff.
- `cierre-de-sesion` para comprobar la documentación y dejar este recibo.

## Bloqueado

Ningún bloqueo en la reapertura. La ejecución contra el BOE real queda a cargo del coordinador, según el encargo.

## Cambiado

- `tests/cache/boe-copia.test.ts` — El fetch de prueba selecciona por URL la ficha, el texto y las páginas del listado, incluido `from` en la copia incremental.
- `tmp_codex/RESULTADO.md` — Recibo de la reapertura con resultados y alcance.
- `tmp_codex/salidas/reapertura-*` — Registros y resúmenes de las comprobaciones.

## Encontrado

- En `d316c17`, el doble consumía tres respuestas por orden. La cuarta petición, para comprobar que la siguiente página estaba vacía, dejaba la copia `incompleta`. El rojo registró una norma guardada, dos bloques y cuatro peticiones.
- El doble usa los metadatos grabados de la LAU y el formato de la página de listado grabada. La prueba construye una página con esa norma y una página vacía, y conserva el XML de dos redacciones para comprobar el orden de los bloques y la eliminación de `a2`. El XML grabado en `boe-real` pertenece a otra norma.
- La prueba mantiene el esquema propio y su `search_path`. Verifica la sustitución de la copia, la derogación posterior, la lectura desde caché y el rechazo de una revisión fallida. Para la tanda del área, las demás conexiones heredaron por `PGOPTIONS` un esquema independiente y desechable.
- La configuración se verificó contra el Postgres del proyecto en `127.0.0.1:5433`. Vitest usó respuestas HTTP locales y ejecutó las pruebas de la reapertura con `GIT_DIR=/nonexistent`. Tras las pruebas quedaron cero esquemas temporales del BOE.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm brief` y `pjm precheck tests/cache/boe-copia.test.ts` desde el repo principal | 0 / 0 | Sin avisos activos para el archivo. |
| `pg_isready -h 127.0.0.1 -p 5433` | 0 | `accepting connections` |
| `pnpm test tests/cache/boe-copia.test.ts` antes del cambio | 1 | `Tests  1 failed (1)`, 0 omitidos. Esperaba `completa` y obtuvo `incompleta`. Registro `reapertura-rojo.txt`. |
| `pnpm test tests/cache/boe-copia.test.ts --reporter=default --reporter=json --outputFile.json=tmp_codex/salidas/reapertura-focal.json` | 0 | `Tests  1 passed (1)` · **1 ejecutado, 0 omitidos**. Registro `reapertura-verde.txt`. |
| `pnpm test tests/cache tests/sources/boe --reporter=default --reporter=json --outputFile.json=tmp_codex/salidas/reapertura-area.json` | 0 | `Test Files  8 passed (8)`, `Tests  98 passed (98)` · **98 ejecutados, 0 omitidos**. Registro `reapertura-area.txt`. |
| Consulta de limpieza en `pg_namespace` | 0 | `Esquemas temporales BOE restantes: 0` |
| `node herramientas/saber.mjs lint` | 0 | `ok: 18 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). |
| `git diff --check` y `git status --short --branch` | 0 / 0 | El único archivo versionado modificado es `tests/cache/boe-copia.test.ts`. |

Siguiente paso: el coordinador puede auditar el cambio sin commit e incorporarlo tras su comprobación real.
