# T60-ETIQUETAS · Incidencia #0007 · Base 1573234

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir el defecto antes de tocar el producto.
- superpowers:verification-before-completion para contrastar las salidas y los códigos de retorno.
- cierre-de-sesion para comprobar el alcance y preparar este recibo de Codex.

## Bloqueado

Sin bloqueos pendientes.

## Cambiado

- `src/core/normalize.ts` reconoce nombres de etiqueta ASCII y mantiene el espacio de sustitución y el bucle hasta el punto fijo.
- `tests/core/normalize.test.ts` cubre comparaciones, etiquetas con atributos, autocierre, nombre con guion y cifra, límites inválidos y segunda pasada.
- `tests/core/quotes.test.ts` rechaza la omisión de límites por `not_found` y acepta la cita literal.
- `tests/core/propiedades.test.ts` añade una propiedad de conservación exacta y conserva los generadores y propiedades anteriores.
- `tmp_codex/RESULTADO.md` recoge pruebas y decisiones. La sonda solicitada y los registros quedan en tmp_codex/.

## Encontrado

La sonda confirmó la incidencia. El patrón anterior reducía «a < b > c» a «a c». Ahora se exige un espacio en blanco antes de los atributos para evitar que «<a=b>» se interprete como etiqueta. Se aplica la gramática del encargo, de modo que «<b>» sí cuenta como etiqueta. La propiedad nueva excluye los inicios de nombre tras «<» y compara directamente con sinEtiquetas para detectar incluso cambios de espacios.

El ejemplo antiguo «<<>>» se conserva entero. El caso «<p<br/>data-x="1">dos» exige dos pasadas. El cambio afecta al juez por auditDraft. No se modificó eval/ ni se ejecutaron mediciones.

## Órdenes ejecutadas

Con TMPDIR="$PWD/tmp_codex", salidas largas en tmp_codex/salidas/ y límite de 280 s para las comprobaciones en verde. Para verificar y mutar se usó N8N_PESADO_DIR="$TMPDIR/pesado".

| Orden | rc | Salida resumida |
| --- | ---: | --- |
| `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD` | 0 | Inicio limpio en 1573234 |
| `pjm brief`, `pjm search sinEtiquetas`, `pjm precheck src/core/normalize.ts` desde el principal | 0 | Único aviso de precheck por #0007 |
| `ls node_modules/next/dist/docs` | 1 | Worktree sin dependencias al inicio |
| `pnpm install --offline --frozen-lockfile --ignore-scripts` | 1 | Faltaba is-unsafe en caché |
| `pnpm install --frozen-lockfile --ignore-scripts --store-dir "$TMPDIR/store" --fetch-retries=0` | 2 | Opción fetch-retries desconocida |
| `cmp pnpm-lock.yaml "$base/pnpm-lock.yaml"`, `cmp package.json "$base/package.json"`, `cp -a "$base/node_modules/." node_modules/` | 0 | base es el repo principal. pnpm completó la instalación al ejecutar Vitest |
| `./node_modules/.bin/tsx tmp_codex/sonda-norm.ts` antes | 0 | `{"ok":true}` |
| `pnpm exec vitest run tests/core/{normalize,quotes,propiedades}.test.ts` antes | 1 | 7 fallos y 78 aciertos. Fallaron ambas citas, cuatro normalizaciones y la propiedad con «<>», semilla 20261211 |
| `./node_modules/.bin/tsx tmp_codex/sonda-norm.ts` después | 0 | `{"ok":false,"reason":"not_found"}` |
| `pnpm exec vitest run tests/core` | 0 | 5 archivos, 210/210 |
| `GIT_DIR=/nonexistent pnpm exec vitest run tests/core` | 0 | 5 archivos, 210/210 |
| `pnpm typecheck` | 0 | tsc --noEmit sin errores |
| `pnpm lint` | 0 | eslint --max-warnings 0 sin avisos |
| `pnpm verificar --sin-mutantes` | 0 | 47 archivos, 967/967 con Postgres del proyecto. Cobertura global de sentencias 99,67 %, ramas 98,2 %, funciones 99,66 %, líneas 99,95 %. 0 clones |
| `node herramientas/saber.mjs lint` | 0 | 19 páginas. Avisos de tope en CLAUDE.md y docs/DECISIONES.md |
| `pnpm mutar --mutate src/core/normalize.ts` | 0 | 100,00 % frente al umbral del 85 %. De 58 mutantes, 43 eliminados, 3 por tiempo agotado, 12 descartados por CompileError según reports/mutation/mutation.json y 0 supervivientes |
| `git diff --check` y `git status --short` | 0 | Solo los cuatro archivos versionados permitidos, sin commit |

Siguiente paso: el coordinador audita e integra la corrección y declara el cambio del juez v3 en eval/PRERREGISTRO.md antes de medir.
