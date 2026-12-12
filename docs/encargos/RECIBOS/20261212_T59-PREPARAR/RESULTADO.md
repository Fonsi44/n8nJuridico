# T59-PREPARAR · Incidencia #0006

## Skills usadas

- superpowers:test-driven-development para observar los seis fallos antes de implementar.
- superpowers:verification-before-completion para comprobar la CLI, la suite y el alcance del diff.

## Bloqueado

Sin bloqueos pendientes. Este worktree carece de node_modules. Para reproducir el verde se necesita la resolución temporal de fast-check indicada abajo.

## Cambiado

- herramientas/lib/codex.test.mjs añade seis pruebas de titularidad, fechas, ausencia de recibo y cambios.
- herramientas/lib/codex.mjs incorpora motivoReutilizacion y comprueba ambas rutas de un traslado.
- herramientas/codex.mjs lee los inicios y conserva el estado porcelain sin recortar antes de autorizar la reutilización y crear el recibo.
- tmp_codex/RESULTADO.md recoge las comprobaciones.

## Encontrado

La incidencia #0006 documenta la colisión T58/T37. El identificador se compara completo y si falta se deniega. La CLI pasa worktree como dato adicional para nombrar la ruta real, ausente de los cuatro argumentos descritos. Sin ella se usa la ruta del recibo o la rama. Se omiten directorios sin INICIO.json. Un JSON ilegible interrumpe la preparación.

## Órdenes ejecutadas

- Lecturas con cat, head, grep y sed de AGENTS.md, docs/README.md, skills, incidencia y fuentes, rc 0. La búsqueda de T59 en MEMORY.md con rg no encontró coincidencias, rc 1.
- En el principal, pjm brief, pjm search "preparar reencargo rama" y pjm precheck herramientas/codex.mjs, rc 0. La búsqueda no devolvió resultados.
- mkdir -p tmp_codex/salidas, node -v y git status --short inicial, rc 0. Node v24.22.2 y árbol limpio.
- cat para añadir pruebas, rc 0. node --test herramientas/lib/codex.test.mjs, rc 1, 31 pasan y 6 fallan por ReferenceError de motivoReutilizacion. node --test --test-name-pattern='rama de otra tarjeta' herramientas/lib/codex.test.mjs, rc 1 por el mismo motivo.
- Edición con python3 y cat, rc 0.
- python3 con copia temporal de la CLI y Git simulado, rc 0. Cada ejecución de node herramientas/codex.mjs preparar T58B-REDACTOR partió de un directorio de recibo y usó el slug redactor. Sin recibo coincidente, con dueño T37 y con src/x.ts modificado, rc 1 en cada caso y un solo directorio al finalizar. Con T58 y solo tmp_codex, rc 0 y dos directorios. No se crearon ramas reales.
- node --test herramientas/lib/*.test.mjs y GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs sin ajuste, rc 1 ambas, 184 pasan y 2 fallan por ERR_MODULE_NOT_FOUND en ganchos y mutantes. ls -ld node_modules ../n8nJuridico/node_modules, rc 1 por ausencia local. ls y grep de fast-check en el principal y el lockfile, rc 0. Coinciden en 4.11.0.
- Repetición con resolución temporal solo de fast-check, sin instalar dependencias ni modificar el principal. Exportaciones y ambas órdenes rc 0.

```sh
export TMPDIR="$PWD/tmp_codex"; s="$TMPDIR/salidas"
export NODE_OPTIONS="--import=data:text/javascript;base64,$(node -e 'console.log(Buffer.from(process.argv[1]).toString("base64"))' 'import { registerHooks } from "node:module"; registerHooks({ resolve(name,ctx,next){return next(name,name==="fast-check"?{...ctx,parentURL:"file:///Users/fonsi/Documents/n8nJuridico/package.json"}:ctx)} });')"
node --test herramientas/lib/*.test.mjs
# tests 206, pass 206, fail 0, cancelled 0, skipped 0, todo 0, duration_ms 23406.406708
GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs
# tests 206, pass 206, fail 0, cancelled 0, skipped 0, todo 0, duration_ms 23540.693625
```

- git diff --check, git diff --stat y git status --short, rc 0. Solo los tres archivos de herramientas aparecen modificados. Los registros quedan en tmp_codex/salidas/.

Siguiente paso: el coordinador puede auditar el diff e integrar T59-PREPARAR.
