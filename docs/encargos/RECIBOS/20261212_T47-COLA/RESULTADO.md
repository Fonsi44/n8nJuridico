# T47-COLA · Reapertura de la verificación por árbol

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo del encargo.
- `superpowers:brainstorming` para acotar la persistencia al flujo de push aprobado por el propietario.
- `superpowers:test-driven-development` para introducir y ejecutar primero las pruebas de huella, fallo, verificación parcial y reutilización.
- `superpowers:systematic-debugging` para reproducir el rechazo del pathspec en `ls-tree`, corregir el alcance de `envGit` y resolver la dependencia ausente de las pruebas.
- `superpowers:verification-before-completion` para repetir y comprobar las dos corridas completas y el lint.
- `cierre-de-sesion` para cerrar por recibo, según los límites del encargo.

## Bloqueado

Las pruebas de persistencia usaron directorios temporales del worktree. El pre-push real con Stryker global y escritura en `~/.local/state/n8njuridico/verificados/` queda para el coordinador. En esta sesión no se ejecutaron Stryker, `pnpm verificar` real ni Postgres.

## Cambiado

- `herramientas/verificar.mjs` — consulta la huella en push tras las comprobaciones del repositorio y ejecuta la puerta completa si el producto todavía no está verificado.
- `herramientas/lib/verificar.mjs` — calcula SHA-256 sin las entradas bajo `docs/` y publica de forma atómica la marca con OID y fecha tras un éxito completo.
- `herramientas/lib/verificar-producto.test.mjs` — cubre cambios documentales, cambios de `package.json`, fallos, ejecuciones parciales y el OID que se anuncia al reutilizar.
- `docs/conocimiento/paginas/encargos-codex.md` — explica la reutilización del pre-push y conserva la receta de mutación focal, `--sin-mutantes` y Postgres Docker en `127.0.0.1:5433`.
- `tmp_codex/salidas/` — deja las salidas acotadas por orden y un resolvedor de pruebas para `fast-check`.
- `tmp_codex/RESULTADO.md` — registra la reapertura, los límites y la verificación.

El encargo inicial ya estaba preparado en el índice al comenzar. Sus cambios en `herramientas/lib/pesado.mjs`, `herramientas/lib/pesado.test.mjs`, `herramientas/lib/verificar.test.mjs`, `herramientas/pesado.mjs` y los scripts de `package.json` entraron en las corridas finales.

## Encontrado

- La auditoría citada está en el repo principal. Se consultó allí en modo lectura.
- El Git local rechaza el pathspec de exclusión en `ls-tree`. La huella filtra la salida de Git con rutas citadas de forma determinista. La prueba incluye un nombre de documento con tilde y un archivo `docs.txt` fuera del directorio excluido.
- La marca exige un commit y el éxito de las comprobaciones del repositorio y del producto. Los OID de árbol usados como dobles por las pruebas existentes pasan por la verificación sin acceder al estado del usuario. Si la marca no puede leerse se verifica el producto, y si no puede guardarse la CLI avisa.
- El worktree carece de `node_modules`. Las dos corridas finales cargaron mediante `NODE_OPTIONS` un resolvedor temporal que apunta solo `fast-check` a la instalación del repo principal. La resolución se hizo en lectura y sin instalar dependencias. El primer intento del resolvedor llamó a la resolución de módulos desde su propio hook y produjo recursión. Se corrigió resolviendo la ruta antes de registrar el hook.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `git status --short`, `git diff --stat`, `git diff --cached --stat` | 0 | Cambios del encargo inicial ya preparados. |
| Lectura de `AGENTS.md`, `docs/README.md`, página del encargo y auditoría en el repo principal | 0 | Propuesta 1 y restricciones cotejadas. La búsqueda inicial de la auditoría en el worktree salió a 2 porque allí no existe. |
| `pjm brief`, `pjm search 'verificación por árbol'`, `pjm precheck herramientas/verificar.mjs` (repo principal) | 0 | Sin coincidencias para el tema. Aviso de rotación alta en `verificar.mjs`. |
| `node --test herramientas/lib/verificar-producto.test.mjs` antes de implementar | 1 | `tests 5 · pass 0 · fail 5`. Faltaban la huella y la puerta de persistencia. Registro `salidas/t47-producto-rojo.txt`. |
| `node --test herramientas/lib/verificar-producto.test.mjs` con el primer borrador | 1 | Git rechazó el pathspec `exclude` de `ls-tree`. Registro `salidas/t47-producto-verde.txt`. |
| `node --test herramientas/lib/*.test.mjs` y variante con `GIT_DIR=/nonexistent`, primeras corridas | 1 ambas | 161 de 164. `envGit` fuera de alcance en pre-push y dos archivos sin `fast-check`. Registros `salidas/t47-normal.txt` y `salidas/t47-sin-git.txt`. |
| `node --test herramientas/lib/verificar*.test.mjs herramientas/lib/frontera.test.mjs` | 0 | `tests 16 · pass 16 · fail 0`. |
| `node --test herramientas/lib/*.test.mjs` y variante con `GIT_DIR=/nonexistent`, primer resolvedor | 1 ambas | Dos archivos fallaron con `RangeError: Maximum call stack size exceeded`. |
| `node --test herramientas/lib/ganchos.test.mjs herramientas/lib/mutantes.test.mjs`, resolvedor corregido | 0 | `tests 22 · pass 22 · fail 0`. |
| `node --test herramientas/lib/*.test.mjs`, resolvedor corregido | 0 | `tests 184 · pass 184 · fail 0 · skipped 0`. Registro `salidas/t47-normal-final.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`, resolvedor corregido | 0 | `tests 184 · pass 184 · fail 0 · skipped 0`. Registro `salidas/t47-sin-git-final.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). |
| `git diff --check HEAD`, `git diff --cached --name-only`, `git diff --name-only`, `git ls-files --others --exclude-standard` | 0 | Solo rutas autorizadas. |

Siguiente paso: auditar e integrar el encargo y comprobar la primera marca y su reutilización en el pre-push del coordinador.
