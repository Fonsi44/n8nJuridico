# H02-PROPIEDADES · Propiedades del núcleo

## Skills usadas

- `superpowers:using-superpowers` al seleccionar las skills aplicables.
- `superpowers:test-driven-development` al ejecutar todas las propiedades antes de omitir las dos que dieron rojo por contraejemplo.
- `superpowers:systematic-debugging` al comprobar las causas de los contraejemplos, el error de tipos de los generadores y la estabilidad de los nombres que usa Stryker.
- `superpowers:verification-before-completion` al comprobar la prueba focal, la puerta completa y el alcance del cambio.
- `cierre-de-sesion` al comprobar el lint documental y registrar el resultado en este recibo.

## Bloqueado

Ningún bloqueo de ejecución. Las dos propiedades refutadas quedan omitidas a la espera de la decisión del coordinador.

## Cambiado

- `tests/core/propiedades.test.ts` añade 20 propiedades para las cinco funciones del núcleo, con 18 activas y 2 omitidas por contraejemplo.
- `tmp_codex/RESULTADO.md` recoge el resultado y las decisiones.
- `tmp_codex/salidas/` conserva los registros de instalación, diagnósticos y pruebas.

## Encontrado

- `normalizeText` no es idempotente para `"<<>>"`. La primera pasada sustituye el par interior y devuelve `"< >"`. La segunda reconoce ese par como etiqueta y devuelve `""`. fast-check redujo el caso con semilla `719900187` y ruta `0:1:1`. La propiedad general queda en `test.skip.prop`, que es la sintaxis de la versión instalada. La propiedad con etiquetas planas sigue activa.
- `resolveVigencia` depende del orden si coinciden publicación y vigencia. Con dos versiones del mismo bloque, textos `a` y `b`, ambas fechas y `refDate` en `1950-01-01`, el orden `[a, b]` selecciona `a` y la permutación `[b, a]` selecciona `b`. La comparación conserva la primera candidata en el empate exacto, comportamiento recogido en los tests de ejemplos. fast-check redujo el caso con semilla `-315588954` y ruta `3:0:0:0:0:0:0:0:0`. La propiedad general queda omitida y la de pares de fechas distintos sigue activa.
- El núcleo ya estaba integrado. Las propiedades ciertas pasaron en la primera ejecución. El primer typecheck señaló dos inferencias de literales demasiado estrechas en los generadores. Se corrigieron con los tipos de versión y de texto que consume cada propiedad.
- Se fijó la semilla `20261211` y se conservó el límite predeterminado de 100 ejecuciones. `@fast-check/vitest` incluye la semilla en el nombre del test y Stryker selecciona por ese nombre al ejecutar mutantes.
- La literal del artículo 9 y su evidencia E1 se tomaron de `tests/core/audit.test.ts`. Las fechas generadas pasan por `parseIsoDate`. La variante que invierte fragmentos usa palabras de longitud fija sin repetición para impedir coincidencias accidentales.
- Stryker antes, según el encargo, **96,1 %** total. La ejecución intermedia también dio **96,10 %**. Stryker después, **96,10 %** total (345 eliminados, 14 supervivientes, 0 sin cobertura, 0 por tiempo y 200 excluidos por errores del verificador de mutantes).
- Se usó el ejecutor de cola de `herramientas/pesado.mjs` con `N8N_PESADO_DIR="$PWD/tmp_codex/pesado"` para mantener sus archivos en el worktree. El argumento `--tempDirName tmp_codex/stryker` y una opción añadida a la CLI de Vitest mediante `NODE_OPTIONS` enviaron los temporales de mutación y cobertura a `tmp_codex/`.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | ---: | --- |
| `pjm brief`, `pjm search "fast-check"`, `pjm precheck tests/core/propiedades.test.ts`, en el repo principal | 0 cada una | Sin alertas de projectmem ni coincidencias en la búsqueda. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | pnpm 12.8.1. Instalación en 8,9 s. |
| `pnpm test tests/core/propiedades`, rojo inicial | 1 | 17 verdes y 2 contraejemplos. Véase `salidas/rojo.txt`. |
| `pnpm test tests/core/propiedades`, verde inicial y repeticiones | 0 cada una | 18 verdes y 2 omitidas, también con semilla fija. Véase `salidas/verde-semilla.txt`. |
| `pnpm verificar --tempDirName tmp_codex/stryker`, primer intento | 2 | Typecheck detectó tipos de literales demasiado estrechos. Véase `salidas/verificar.txt`. |
| `pnpm verificar --tempDirName tmp_codex/stryker`, ejecución intermedia | 0 | 170 verdes, 2 omitidas, cero clones y Stryker al 96,10 %. Véase `salidas/verificar-final.txt`. |
| `pnpm verificar --tempDirName tmp_codex/stryker`, versión final con semilla fija | 0 | 10 archivos, 170 pruebas verdes, 2 omitidas, cero clones y Stryker al 96,10 %. Véase `salidas/verificar-semilla.txt`. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas válidas. Avisa de que DECISIONES.md alcanza 26 de 30 filas. |
| `git diff --check` | 0 | Sin errores de espacios en el diff de archivos ya versionados. |
| `git diff --no-index --check /dev/null tests/core/propiedades.test.ts` | 1 | Archivo nuevo frente a `/dev/null`, sin diagnósticos de espacios. |
| `rg` de construcciones prohibidas en el archivo nuevo | 1 | Sin coincidencias. |
| `git status --short` | 0 | Solo aparece el archivo de pruebas como nuevo. |

Las ejecuciones de pruebas y de la puerta se hicieron con límite de 290 s y con `TMPDIR="$PWD/tmp_codex"`.

Siguiente paso: El coordinador audita las propiedades omitidas y decide si abre cambios en el núcleo.
