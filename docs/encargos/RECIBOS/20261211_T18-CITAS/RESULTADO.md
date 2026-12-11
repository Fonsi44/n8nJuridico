# T18-CITAS · Núcleo de citas

## Skills usadas

- `superpowers:using-superpowers` para activar las guías aplicables y priorizar el encargo.
- `superpowers:brainstorming` y `superpowers:writing-plans` para concretar el diseño a partir de T16 y de la rúbrica existente. El encargo ya fija el diseño, los archivos y el orden de ejecución.
- `superpowers:systematic-debugging` para seguir el fragmento desde el borrador hasta el cotejo y contrastar el desempate de versiones y la identidad de la fuente.
- `superpowers:test-driven-development` para registrar rojos por hallazgo antes de cambiar producción, incluida la propiedad de comillas anidadas.
- `superpowers:requesting-code-review` para una revisión independiente del diff. Detectó que una marca dentro de comillas podía aprovechar una cita anterior. Se reprodujo en rojo y se cerró con dos regresiones.
- `superpowers:verification-before-completion` para repetir las pruebas, comprobar la batería sellada y registrar los códigos de salida.
- `cierre-de-sesion` para comprobar el estado de Git, el lint documental y cerrar con este recibo.

## Bloqueado

- `pnpm verificar` en la cola común devuelve 1. El sandbox deniega crear el ticket en `/Users/fonsi/.cache/n8njuridico/pesado/` con `EPERM` antes de iniciar la verificación. La cobertura y las mutaciones auxiliares usan tickets locales en `tmp_codex/salidas/` y se registran por separado.
- Las mutaciones auxiliares alcanzaron el límite de tiempo. El último intento focal dejó 663 de 703 mutantes procesados y quedó sin puntuación final.

## Cambiado

- `src/core/citas.ts` — extrae literales con delimitadores anidados, vincula grupos y coteja cada marca. Comparte identidad de fuente y comparación de la versión aplicable.
- `src/core/audit.ts` — retira la línea si un marcador carece de cita literal propia o su bloque o versión falla la comprobación compartida.
- `src/core/normalize.ts` — expone la limpieza de etiquetas para que se pueda aplicar antes de emparejar comillas.
- `eval/judge.ts` — llama a las funciones compartidas conservando los cálculos de la rúbrica y el mapeo de P0.
- `tests/core/audit.test.ts` — regresiones de vínculo, marcas dentro de comillas, desempate de versión e identidad.
- `tests/eval/judge-citas.test.ts` — reproduce P1-3 con el art. 43 de la LAU y prueba con fast-check pares interiores y alteraciones.
- `tests/eval/judge-rubrica.test.ts` — fija el P0 que se deriva de reauditar un grupo que tiene una marca sin literal en su fuente.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` — recibo y salidas locales.

## Encontrado

| T16 | Test | Arreglo |
|---|---|---|
| P1-3 | `tests/eval/judge-citas.test.ts:29`, literal oficial con solo dos palabras antes de las comillas internas. `:38`, nombre interior alterado. `:50`, propiedad con guillemets, comillas tipográficas, dobles rectas y simples tipográficas. | `src/core/citas.ts:11`, pila de cierres sobre el texto con sus comillas originales. `:51`, cotejo de la cita completa con `verifyQuote`. |
| P1-4 | `tests/core/audit.test.ts:53`, una cita en dos fuentes, marcadores antes de las citas, grupos cruzados, marcador huérfano y dos límites que cortan una cita. `tests/eval/judge-rubrica.test.ts:149`, conteo por fuente en un grupo contiguo. | `src/core/citas.ts:33`, vínculo por fragmento previo y control del cierre. `:51`, cotejo por evidencia. `src/core/audit.ts:34` y `eval/judge.ts:28`, uso compartido. |
| P2-2 | `tests/core/audit.test.ts:64`, empate de vigencia con publicación, identificador o texto distintos y control positivo de la versión aplicable. `:75`, bloque de otra norma. | `src/core/citas.ts:70`, identidad y ambigüedad de referencia. `:84`, `resolveVigencia` y cotejo de la versión que devuelve. |

- En un grupo de marcas contiguas cada fuente necesita respaldar al menos un fragmento, y todos los fragmentos necesitan alguna fuente de ese grupo. Un grupo vacío da `sin_cita`. Una fuente del grupo que no contiene ninguno de sus literales da `cita_no_literal`.
- Una marca que corta una cita abierta se rechaza. Se conserva el significado reservado de `[E#]`, que también reconoce la interfaz al mostrar el texto. Una cita suelta tras la última marca se retira con la línea. La regla de cifras por línea sigue la spec §5.1, paso 5.
- El juez conserva su fecha de caso y el auditor usa la fecha de cada evidencia, según sus contratos. El P0 adicional de una marca sin literal resulta del mapeo existente sobre el veredicto del auditor.
- La v1.1 pasa sus controles sin modificar la batería. Los cien casos ordinarios validan oro y corrupta. Los cinco canarios siguen suspendiendo según su contrato.
- Las pruebas usaron fixtures locales y dobles, con `N8N_LIVE=0`.

## Órdenes ejecutadas

| Orden | Código y resultado |
|---|---|
| `pjm brief`, `pjm search "citas auditor juez"`, `pjm precheck src/core/audit.ts`, `pjm precheck eval/judge.ts` en el repo principal | 0. La búsqueda no devolvió resultados y los prechecks no dieron advertencias. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0, `salidas/install.txt`. |
| `pnpm test tests/core/audit.test.ts tests/eval/judge-citas.test.ts` | 1 en ambos intentos previos a producción. El primero detectó un identificador de fixture equivocado. El rojo válido dio 11 fallos por aserción, `salidas/rojo-final.txt`. |
| `pnpm test tests/core/audit.test.ts -t 'marca.*(literal\|corta)'` | 1, dos fallos por aserción previos al arreglo de los límites, `salidas/rojo-marca-interior.txt`. |
| `pnpm test tests/core tests/eval` | 1 intermedio y 0 final. 282 pruebas aprobadas, incluida la batería, `salidas/area-final.txt`. |
| `pnpm test` | 0 final, 544 aprobadas y 3 omitidas, `salidas/test-final.txt`. |
| `pnpm test tests/eval/bateria.test.ts` | 0, 5 pruebas de la batería, `salidas/bateria.txt`. |
| `pnpm verificar` en la cola común, con límite total de 285 s | 1 en ambos intentos, por `EPERM` al crear el ticket, `salidas/verificar-final.txt`. |
| `pnpm test:cobertura --coverage.reportsDirectory=tmp_codex/salidas/cobertura` en cola auxiliar | 0 en ambos intentos. El final dio 544 pruebas aprobadas y 100 % de líneas y 98 % de ramas en `citas.ts`, `salidas/cobertura-final.txt`. |
| `pnpm mutar --tempDirName tmp_codex/salidas/stryker` en cola auxiliar con tope de 4 min de ejecución | 124. La tanda base pasó sobre la versión anterior al ajuste de la revisión. El tope terminó la mutación global en el 32 %, `salidas/mutar.txt`. |
| `pnpm mutar --tempDirName tmp_codex/salidas/stryker-focal --mutate src/core/citas.ts,src/core/audit.ts,src/core/normalize.ts,eval/judge.ts` en cola auxiliar | 124. La espera en cola consumió parte del plazo total de 285 s. El primer intento focal llegó al 49 %, `salidas/mutar-focal.txt`. |
| Mismo alcance focal con `--tempDirName tmp_codex/salidas/stryker-focal-final` tras vaciarse la cola auxiliar | 124. Tanda base aprobada. El tope de 4 min de ejecución interrumpió la mutación tras 663/703 mutantes, `salidas/mutar-focal-final.txt`. |
| `pnpm typecheck --incremental false` y `pnpm lint` | 0 ambos, `salidas/tipos-final.txt` y `salidas/lint-final.txt`. |
| `pnpm duplicados` | 0, 0 clones, `salidas/duplicados.txt`. |
| `node herramientas/saber.mjs lint` | 0, 11 páginas. Avisos de tamaño en CLAUDE.md (34/40) y DECISIONES.md (30/30). |
| `git diff --check`, `git diff --cached --exit-code`, `git status --short --untracked-files=all` | 0. Índice vacío y solo archivos permitidos en el diff y los nuevos. |

Siguiente paso: ejecutar `pnpm verificar` sobre este worktree desde una sesión con permiso de escritura en la cola común y auditar la entrega.
