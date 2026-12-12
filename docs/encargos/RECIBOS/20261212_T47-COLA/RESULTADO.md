# T47-COLA · Cola de trabajos pesados

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías del encargo.
- `superpowers:brainstorming` para acotar el cambio al contrato de cola y a los scripts ya aprobados en el encargo.
- `superpowers:test-driven-development` para reproducir los cuatro fallos antes de cambiar producción.
- `superpowers:systematic-debugging` para diagnosticar la falta de `fast-check` y la resolución relativa del cargador en las pruebas que cambian de directorio.
- `superpowers:verification-before-completion` para ejecutar la suite de herramientas, el lint documental y comprobar el diff.
- `cierre-de-sesion` para documentar la evidencia y entregar este resultado a coordinación.

## Bloqueado

- La suite de herramientas sin preparación del entorno salió a 1 porque el worktree carece de `node_modules/fast-check`. La repetición de la orden completa, con la versión 4.11.0 del repo principal (la fijada en el lockfile) resuelta mediante un cargador temporal, salió a 0. No se instaló nada.
- Stryker, la suite de producto, Docker, el pre-push real y la CI semanal quedaron fuera de la ejecución. Se probaron con dobles las etapas que selecciona el script y se comprobó la ruta de hooks y CI por lectura.
- La página histórica de la cola y el mensaje de la guarda aún describen el 15 % general. Sus archivos quedan fuera de la lista permitida.

## Cambiado

- `herramientas/lib/pesado.mjs` — identifica órdenes exclusivas, exige un 30 % de CPU libre para compartidos y limita el cupo a los núcleos libres medidos.
- `herramientas/pesado.mjs` — aplica la exclusividad al ticket, transmite el cupo calculado e impide que una orden exclusiva anidada use el turno de un titular compartido.
- `herramientas/lib/pesado.test.mjs` — comprueba el ticket que publica un Stryker sin bandera, el bloqueo de la cola, los comandos reconocidos y los umbrales.
- `herramientas/lib/verificar.test.mjs` — sustituye pnpm por un doble para probar las etapas, la omisión de Stryker y el paso de argumentos.
- `package.json` — fija el turno exclusivo de los scripts de suite y mutación y añade `--sin-mutantes` a `verificar`.
- `docs/conocimiento/paginas/encargos-codex.md` — documenta mutación acotada, verificación sin mutantes y Postgres Docker del proyecto en `127.0.0.1:5433`.
- `tmp_codex/RESULTADO.md` — recibo del encargo.
- `tmp_codex/salidas/` — logs de las tandas, consultas de projectmem y cargador temporal de la dependencia de pruebas.

## Encontrado

- El 30 % se aplica a la CPU de compartidos. Se conserva el umbral de memoria del 15 % y el de CPU del 15 % en exclusivos. Sin medición de CPU, un exclusivo admitido recibe un proceso.
- El pre-push ya envolvía `node herramientas/verificar.mjs push` en la cola y ejecutaba `pnpm verificar` dentro del turno. Se clasifica como exclusivo desde su entrada para que la suite pueda reutilizar ese turno. Las mutaciones semanales siguen llamando a `pnpm mutar` sin selector de archivos.
- Una envoltura compartida que lance una orden exclusiva anidada falla con un mensaje para relanzar la envoltura con `--exclusivo`. Esperar un segundo ticket mientras se conserva el compartido bloquearía ambos.
- El fixture de Stryker publica un ticket real en una cola temporal con un exclusivo activo simulado. No existe un ejecutable Stryker en ese fixture.
- Projectmem respondió desde el repo principal. La búsqueda de «cola Stryker pesado» devolvió «No matches».

## Órdenes ejecutadas

Las tandas de pruebas fijaron `TMPDIR="$PWD/tmp_codex"`. Los logs citados están en `tmp_codex/salidas/`.

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `git status --short` inicial | 0 | Worktree limpio. |
| Lectura de `AGENTS.md`, `docs/README.md`, `docs/conocimiento/paginas/encargos-codex.md`, skills y código aplicable | 0 | Reglas, scripts y recorridos de pre-push y CI revisados. |
| `pjm brief` y `pjm search 'cola Stryker pesado'` desde el repo principal | 0 / 0 | `pjm-brief.txt` y `pjm-cola.txt`. |
| `node --test herramientas/lib/pesado.test.mjs herramientas/lib/verificar.test.mjs` (rojo inicial) | 1 | Cuatro fallos esperados. CPU al 20 % admitida, 15 procesos en vez de 6, Stryker con ticket compartido y `--sin-mutantes` reenviado a mutación. `t47-rojo.txt`. |
| Misma orden focal tras el primer cambio | 0 | 12 pruebas aprobadas. |
| `node --test herramientas/lib/pesado.test.mjs` (rojo adicional) | 1 | `pnpm -C . test` se clasificaba como compartido. `t47-rojo-pnpm-directorio.txt`. |
| Orden focal final de `pesado` y `verificar` | 0 | `tests 14, pass 14, fail 0`. `t47-verde-focal.txt`. |
| `timeout 280s node --test herramientas/lib/*.test.mjs` (entorno inicial) | 1 | `tests 159, pass 157, fail 2`. Faltaba `fast-check` en `ganchos.test.mjs` y `mutantes.test.mjs`. `t47-tests.txt`. |
| Consulta de versión de `fast-check` en el repo principal y del lockfile | 0 | Ambas indicaron 4.11.0. |
| Misma suite con `NODE_OPTIONS=--import=./tmp_codex/salidas/t47-dependencia.mjs` | 1 | `tests 179, pass 174, fail 5`. Procesos de prueba con otro cwd no resolvían el cargador relativo. `t47-tests-dependencia.txt`. |
| `timeout 280s node --test herramientas/lib/*.test.mjs` con `NODE_OPTIONS=--import=$PWD/tmp_codex/salidas/t47-dependencia.mjs` | 0 | `tests 179, pass 179, fail 0, skipped 0`. `t47-tests-verde.txt`. |
| `timeout 280s node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). `t47-lint.txt`. |
| `git diff --check` y `git status --short` | 0 / 0 | Diff sin errores de espacios. Los seis archivos versionados modificados están permitidos. |

Siguiente paso: auditar e integrar el encargo desde coordinación.
