# T28-PREPUSH

## Skills usadas

- Superpowers: using-superpowers para seleccionar el flujo, brainstorming para confirmar el alcance ya definido, test-driven-development para reproducir el rechazo antes de editar el verificador y verification-before-completion para ejecutar y revisar las comprobaciones.
- cierre-de-sesion para documentar la entrega y los resultados en este recibo.

## Bloqueado

- La orden de tests sin preparación del entorno devuelve 1 porque el worktree carece de `node_modules/fast-check`. La misma orden, con la resolución local indicada abajo, ejecutó los 102 tests y devolvió 0. Se leyó la dependencia instalada en el repositorio principal sin instalar paquetes ni acceder a la red.

## Cambiado

- `herramientas/verificar.mjs` elimina el rechazo por estado del checkout y conserva la verificación de la copia de cada OID.
- `herramientas/lib/frontera.test.mjs` mantiene la comprobación de stdin en lefthook y prueba ambos resultados del gancho con un archivo modificado y un directorio con archivos sin seguimiento.
- `docs/conocimiento/paginas/ganchos.md` describe la admisión de cambios locales y la comprobación de cada árbol enviado.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*` contienen el recibo, las salidas y el módulo temporal de resolución de la dependencia.

## Encontrado

- Se reutilizó el doble de resolución Git de la prueba existente con dos árboles escritos por Git. En el caso inválido, la aserción exige que el diagnóstico de lint identifique el OID enviado. La prueba ejecuta la CLI real y usa dobles locales para las herramientas externas.
- El archivo modificado aparece como `AM` en la fixture porque está añadido al índice y modificado en disco. La aserción inicial esperaba ` M`. Se corrigió antes de registrar el rojo por el rechazo de pre-push.
- `ctx_resume` no estaba expuesto entre las herramientas de la sesión.

## Órdenes ejecutadas

- `pjm brief`, `pjm search "pre-push"` y `pjm precheck` de los tres archivos editados, desde el repo principal → 0 en cada orden.
- `node --test herramientas/lib/frontera.test.mjs`, primera ejecución → 1 por la aserción sobre el estado de la fixture (`t28-fixture.txt`).
- `node --test herramientas/lib/frontera.test.mjs`, con la fixture corregida y el verificador original → 1. Salida resumida: `pass 5`, `fail 1`, «verificar: hay cambios sin comitear; prepara un árbol limpio antes del push».
- `node --test herramientas/lib/*.test.mjs`, tras el cambio → 1. Salida resumida: `pass 81`, `fail 2`. La regresión de pre-push pasó. Los módulos `ganchos.test.mjs` y `mutantes.test.mjs` devolvieron `ERR_MODULE_NOT_FOUND` para `fast-check`.
- `NODE_OPTIONS="--import=./tmp_codex/salidas/t28-dependencia.mjs" node --test herramientas/lib/*.test.mjs` → 1. Los procesos hijos con otro directorio de trabajo no encontraban el módulo por ruta relativa.
- `NODE_OPTIONS="--import=$PWD/tmp_codex/salidas/t28-dependencia.mjs" node --test herramientas/lib/*.test.mjs` → 0. Salida resumida: `tests 102`, `pass 102`, `fail 0`.
- `node herramientas/saber.mjs lint` → 0. Salida: `ok: 13 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30).
- `git diff --stat`, `git diff --check` y `git status --short` → 0. Los tres archivos visibles en el diff están autorizados. Los recibos quedan en `tmp_codex/`.

Siguiente paso: el coordinador audita el diff y el recibo antes de integrar.
