# T05-BOE · Conector de legislación consolidada

## Skills usadas

- `superpowers:using-superpowers`, `superpowers:brainstorming` y `superpowers:writing-plans` para contrastar el alcance con el diseño aprobado y la Tarea 5 ya escrita.
- `superpowers:test-driven-development` para ejecutar los tests contra los módulos aún ausentes y después contra la implementación.
- `superpowers:systematic-debugging` para comparar el recuento del a10 con los atributos de sus versiones en el XML.
- `superpowers:verification-before-completion` para verificar el conector en el worktree y distinguir las pruebas locales de la prueba real.
- `cierre-de-sesion` para el lint documental y este recibo.

## Bloqueado

- Ningún bloqueo de ejecución. El tipo `BlockVersion` exige una fecha de vigencia. Incorporar redacciones sin esa fecha requeriría ampliar el contrato del dominio.

## Cambiado

- `src/sources/types.ts` define las interfaces del plan y el error de indisponibilidad.
- `src/sources/boe/schemas.ts` valida el JSON de búsqueda y ficha.
- `src/sources/boe/parse.ts` transforma los metadatos y los bloques XML, construye consultas y ordena resultados.
- `src/sources/boe/client.ts` implementa los cinco endpoints, la cadencia, el timeout y el reintento.
- `tests/sources/boe/parse.test.ts` cubre fixtures, entradas inválidas, contenido mixto y ordenación.
- `tests/sources/boe/client.test.ts` comprueba el contrato HTTP con reloj y transporte controlados.
- `tests/sources/boe/vigencia-real.test.ts` verifica los cinco cortes del a38 de la LAU con el motor de vigencia.
- `tests/live/boe.live.test.ts` ejecuta la búsqueda y el a9 contra el BOE. Stryker omite esta prueba.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` recogen los resultados.

## Encontrado

- Los metadatos reales contienen la ficha en un array de un elemento. El preámbulo llega sin título y se representa con una cadena vacía.
- El a10 trae once redacciones. `BOE-A-2026-20822` trae `fecha_vigencia=""`. Según la anotación del BOE, el cambio previsto para el 15 de noviembre quedó sin efecto el 13. El parser excluye las redacciones con esa fecha vacía para no asignar vigencia sin respaldo. Se conservan las diez redacciones fechadas del a10 y los 90 bloques.
- Las notas editoriales quedan fuera del texto. El a38 se reconoce como derogado desde 2001-01-08 y 2026-10-02 en las consultas de 2010 y 2026-10-05. Las otras tres consultas recuperan la redacción vigente esperada.
- La configuración de Stryker descubre también `tests/live/`. La prueba se omite en sus workers para que el análisis de mutaciones use solo el transporte local.
- Las consultas de projectmem no encontraron alertas activas, coincidencias sobre legislación consolidada ni avisos para los cuatro archivos consultados.
- Una inspección exploratoria de las notas del a10 excedió el límite de salida. Las salidas de pruebas y verificaciones quedaron redirigidas.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. `salidas/install.txt`. |
| `pnpm test tests/sources` en rojo | 1 | `Error: Cannot find module '../../../src/sources/boe/parse'` y ausencia de `client`. Tres suites fallaron antes de implementar. `salidas/rojo.txt`. |
| `pnpm test tests/sources` tras implementar | 1 | `expected […] to have a length of 9 but got 10`. El propio fixture confirmó las diez redacciones fechadas y se corrigió el recuento esperado. `salidas/verde.txt`. |
| `pnpm test tests/sources` tras corregir el recuento | 0 | 20 pruebas en tres suites. `salidas/verde-final.txt`. |
| `pnpm test:live` | 0 | Una ejecución, una prueba aprobada en 1,23 s. Se añadió después la condición que la omite bajo Stryker. `salidas/live.txt`. |
| `pnpm verificar` con límite de 290 s | 0 | TypeScript y ESLint aprobados, 145 pruebas, 100 % de líneas, 98,14 % de ramas y cero clones. Stryker 94,72 % global, 88,89 % en `parse.ts`, 92,50 % en `client.ts` y 100 % en `schemas.ts`. Corte global 85 %. `salidas/verificar.txt`. |
| `pjm brief`, `pjm search 'legislación consolidada BOE'` y `pjm precheck` de `src/sources/types.ts` y los tres archivos BOE | 0 cada una | Ejecutadas en el repo principal en modo de consulta. `salidas/projectmem.txt`. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas. Aviso de 26/30 entradas en DECISIONES.md. `salidas/saber-lint.txt`. |
| `git status --short --untracked-files=all` y `git diff --check` | 0 cada una | Solo los ocho archivos fuente y de pruebas permitidos aparecen como nuevos. |
| `git diff --no-index --check /dev/null <archivo>` sobre los ocho archivos nuevos | 1 por archivo nuevo | Sin diagnósticos de espacios en blanco. El código 1 de `--no-index` indica la diferencia respecto de `/dev/null`. |
| `rg -n '\bany\b\|as unknown as\|@ts-ignore\|eslint-disable' <archivos nuevos>` | 1 | Cero coincidencias. |

Siguiente paso: Auditar los cambios e integrar el conector desde coordinación.
