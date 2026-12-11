# T40-HERRAMIENTAS-A02 · Ganchos y lanzador

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills del encargo.
- `superpowers:brainstorming` y `superpowers:writing-plans` para delimitar los seis cambios y ordenar las tandas según el alcance fijado por el coordinador.
- `superpowers:systematic-debugging` para contrastar A02 con el código y localizar la dependencia de `GIT_DIR` en los fixtures.
- `superpowers:test-driven-development` para observar los seis fallos antes de implementar y volver a ejecutar tras los cambios.
- `superpowers:verification-before-completion` y `cierre-de-sesion` para comprobar los códigos de salida, el alcance del diff y dejar el recibo de Codex.

## Bloqueado

- La herramienta de edición rechazó la escritura en `.agents/skills/integrar-encargo/SKILL.md` por la protección de `.agents/` del entorno. La página `auditoria-cruzada.md` sí documenta el contrato. Texto para añadir al paso 6 de la skill: «Si el commit también incluye cambios de Claude, añade en el mismo bloque final `Autor-claude: docs/ci.md, docs/ganchos.md` con las rutas exactas, relativas a la raíz y separadas por comas. Consulta `auditoria-cruzada.md` para el formato».

## Cambiado

- `herramientas/codex.mjs` calcula la base con `git merge-base HEAD refs/heads/main` al lanzar y la registra en `META.json`.
- `herramientas/lib/auditoria.mjs` conserva los commits mixtos y expone el alcance de sus rutas en el encargo de auditoría.
- `herramientas/lib/auditoria.test.mjs` reproduce la exclusión del commit mixto y comprueba la lista, el encargo generado y el caso de una ruta inválida.
- `herramientas/lib/codex.mjs` exige una única declaración con uno de los cuatro niveles de D24.
- `herramientas/lib/codex.test.mjs` cubre niveles compuestos, cabeceras duplicadas y valores en otra línea.
- `herramientas/lib/normas.mjs` identifica destinos de escritura y conserva selectores de test con su valor en la clave del contador.
- `herramientas/lib/normas.test.mjs` comprueba patrones distintos y equivalencia entre formas con `=` y valor separado.
- `herramientas/lib/advisor.test.mjs` cubre lectura más escritura externa y mantiene los casos de escritura protegida.
- `herramientas/lib/frontera.test.mjs` comprueba la guía D32 y ejecuta el lanzador simulado con una rama rebasada y un avance posterior de main. Aísla el entorno Git de los fixtures.
- `docs/conocimiento/paginas/auditoria-cruzada.md` documenta el trailer de autoría mixta.
- `docs/conocimiento/paginas/gancho-advisor.md` documenta la llamada posterior y los selectores de test.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*` recogen el recibo, las trazas y la resolución local de la dependencia de pruebas.

## Encontrado

- El recibo A02 aún no estaba en el worktree de T40. Contrasté el recibo del repositorio principal y la reproducción del worktree de auditoría.
- D33 compara las rutas declaradas con las del commit. Una ruta ausente o vacía amplía la auditoría al commit entero. Las comas delimitan la lista y se aceptan trailers repetidos. Para una ruta cuyo nombre incluya una coma, la guía indica usar un commit separado.
- D32 usa rutas literales en los fragmentos Python que inspecciona el gancho. Los controles incluyen `open` con modo de escritura, redirección de entrada en `tee` y archivo de guion de `sed -f`.
- D24 conserva las notas de complejidad que ya usan los encargos, entre paréntesis o precedidas por raya y separadas del nivel con un espacio.
- El fixture del lanzador hace commits y el rebase únicamente en su repositorio temporal. Los binarios de Codex y Companion son dobles locales. El diff contiene la edición del encargo, excluye el avance incorporado con el rebase y el avance posterior de main, y usa en el recibo el ancestro común.
- El worktree carece de `node_modules`. Las verificaciones usaron `NODE_OPTIONS=--import=$PWD/tmp_codex/salidas/dependencias-locales.mjs` para resolver `fast-check` desde la instalación local del repositorio principal. El resto de módulos usa la resolución habitual. Sin red, instalación de paquetes ni llamadas a Anthropic.
- El primer pase con `GIT_DIR=/nonexistent` detectó tres pruebas de frontera existentes que heredaban esa variable en los subprocesos. El entorno de cada fixture se aisló y las tres pasaron.
- El precheck de projectmem avisó de seis cambios recientes en `normas.mjs`. El lint avisó de los topes de tamaño de `CLAUDE.md` y `DECISIONES.md`.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'A02'`, `pjm precheck herramientas/lib/normas.mjs` desde el repo principal | 0 cada una | A02 registra el cruce entre la lectura de DECISIONES y otra escritura. Precheck: `1 warning(s)`. |
| `node --test --test-name-pattern='A02 P\|diff contra main' herramientas/lib/*.test.mjs` | 1 | Seis fallos esperados y dos archivos sin `fast-check` local. `salidas/rojo.txt`. |
| `node --test --test-name-pattern='A02 P\|diff contra main' herramientas/lib/{advisor,auditoria,codex,frontera,normas}.test.mjs` | 1 | `tests 6 / pass 0 / fail 6`. Exclusión del mixto, denegación de la lectura, clave común, nivel inválido admitido, secuencia ausente y avance de main en el diff. `salidas/rojo-focal.txt`. |
| `node --test --test-name-pattern='A02 P2-4' herramientas/lib/advisor.test.mjs` | 1 | Reproducción adicional con `tee` y redirección de entrada. `salidas/rojo-destinos.txt`. |
| Pruebas focales con el patrón anterior completo, después de los cambios | 0 | `tests 6 / pass 6 / fail 0`. `salidas/verde-focal.txt`. |
| `node --test herramientas/lib/*.test.mjs` | 0 | `tests 175 / pass 175 / fail 0 / skipped 0`. `salidas/suite.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 0 | `tests 175 / pass 175 / fail 0 / skipped 0`. `salidas/suite-sin-git.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos `CLAUDE.md: 40/40` y `docs/DECISIONES.md: 30/30`. `salidas/lint.txt`. |
| `git diff --check` | 0 | Salida vacía. |
| `git status --short --untracked-files=all` y `git diff --numstat` | 0 cada una | Once archivos visibles en alcance. `tmp_codex/` está ignorado. |

Siguiente paso: incorporar el texto de `Autor-claude:` al paso 6 de `integrar-encargo` desde un entorno con permiso de escritura en `.agents/` y auditar la entrega.
