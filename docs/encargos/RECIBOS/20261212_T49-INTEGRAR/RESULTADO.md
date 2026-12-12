# T49-INTEGRAR

## Skills usadas

- `superpowers:using-superpowers`, identificación de las guías aplicables al encargo.
- `superpowers:brainstorming` y `superpowers:writing-plans`, revisión del diseño aprobado y división del trabajo en validación, integración y corte de procesos. El encargo y su lista cerrada de archivos sirvieron de plan.
- `superpowers:test-driven-development`, nueve fallos iniciales del contrato y reproducción aparte del nieto que sobrevivía al corte. Después, implementación y regresiones con Git temporal y procesos reales de prueba.
- `superpowers:verification-before-completion`, dos suites completas, lint y comprobación de alcance después del último cambio.
- `cierre-de-sesion`, comprobaciones y recibo para coordinación. `encargo-codex` e `integrar-encargo` se leyeron como los documentos que había que actualizar.

## Bloqueado

- El sandbox protege `.agents/`. La herramienta de parche rechazó la escritura por la configuración de aprobación y `open('r+')` devolvió `EPERM` en ambas skills. Dejé el cambio listo en `tmp_codex/salidas/skills-t49.patch`. `git apply --check` valida que encaja con los dos originales.
- En la base `68f35ea`, `package.json` todavía reenvía `--sin-mutantes` a Stryker. El soporte real figura en el diff de T47-COLA. T49 añade la norma al prompt como se pidió. La ejecución de esa variante queda pendiente de integrar T47-COLA.
- La integración se probó en repositorios temporales con dobles de commitlint, del modo push y del informe JSON. El corte sí usó procesos reales con un compañero y bróker de prueba. Las órdenes de Stryker y `pnpm verificar` quedaron fuera de la ejecución por el encargo.

## Cambiado

- `herramientas/codex.mjs` — añade la orden `integrar`, valida mensajes antes del primer commit, encadena rebases, puntúa los archivos de cada tarjeta y protege `main` hasta superar ambas puertas. `lanzar` lista y termina los procesos por tiempo o señal.
- `herramientas/lib/codex.mjs` — fija las normas del prompt, exige una comprobación previa con contenido y añade la enumeración y terminación de árboles de procesos.
- `herramientas/lib/codex.test.mjs` — cubre las reglas, la integración por lotes, el reintento con una sola tarjeta y los cortes por tiempo y por señal.
- `herramientas/lib/auditoria.mjs` — genera una comprobación previa para los encargos de auditoría de solo lectura.
- `herramientas/lib/auditoria.test.mjs` — comprueba el encabezado en el encargo recién generado y conserva la aserción de aceptación por el validador.
- `docs/encargos/PLANTILLA_ENCARGO.md` — solicita el rojo observado, las fuentes y el cotejo del encargo.
- `tmp_codex/salidas/skills-t49.patch` — parche comprobado para las dos skills protegidas.
- `tmp_codex/salidas/*` — registros de las pruebas, consultas y cargador de la dependencia de test.
- `tmp_codex/RESULTADO.md` — recibo del encargo.

## Encontrado

- `verificar push` borra su copia del árbol al terminar. El comando usa un ejecutable temporal en `PATH` que delega en el `pnpm` habitual y copia el JSON recién generado antes de que desaparezca el árbol. Si no obtiene un informe válido, bloquea el avance. Se usa el informe de la última punta, incluso cuando dos tarjetas modifican el mismo archivo.
- El umbral usa `Killed` y `Timeout` como detectados y `Survived` y `NoCoverage` como no detectados. La herramienta informa de exclusiones de la configuración, archivos borrados y archivos sin mutantes puntuables. Para un archivo final dentro del alcance, la falta de datos bloquea la integración.
- La orden requiere `main` activo con los cambios versionados limpios y conserva los recibos pendientes de versionar. En caso de conflicto aborta el rebase de esa tarjeta. Tras un rechazo de verificación, el reintento rebasa exclusivamente el commit propio de cada tarjeta incluida. El test reintenta solo la segunda y comprueba que la primera queda fuera de `main` y conserva su worktree.
- `summary.md` aparece ignorado en la base. Se restaura cuando la rama lo versiona, como fuerza el fixture. `--autor-claude` acepta rutas separadas por comas y pone en cada mensaje las que corresponden a sus cambios.
- El rojo de procesos reprodujo un nieto vivo después del corte. Se terminó el proceso de prueba y se añadió limpieza del fixture en `finally`. El verde prueba también una señal sin PID de bróker y un nieto con directorio distinto al worktree. macOS devolvió `EPERM` para `ps` y permitió el inventario con `lsof`.
- El worktree carece de `node_modules`. Para ejecutar la suite completa se cargó `fast-check` 4.11.0, la versión fijada en el lockfile, de una instalación local existente mediante `tmp_codex/salidas/fast-check-loader.mjs` y `NODE_OPTIONS=--import=$PWD/tmp_codex/salidas/fast-check-loader.mjs`. No hizo falta instalar dependencias ni escribir fuera del worktree.
- `HEAD` del worktree sigue en `68f35ea`, rama `codex/integrar`. Los commits, rebases y merges de las pruebas ocurrieron en repositorios desechables bajo `tmp_codex/salidas/`.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `git status --short`, lecturas de `AGENTS.md`, `docs/README.md`, auditoría del procedimiento, documentación pertinente y configuración de ganchos | 0 | Worktree inicialmente limpio. La copia de verificación se elimina en `finally` y el gancho usa `pnpm exec commitlint --edit`. |
| `pjm brief` y `pjm search 'integrar lotes Stryker'` desde el repo principal | 0 | Brief disponible. Búsqueda sin coincidencias. |
| `ps -axo pid=,ppid=` y `lsof -w -a -p <pid> -d cwd -FpcRn` | 126 y 0 | `ps` denegado en sandbox. `lsof` devolvió PID, padre y cwd. |
| `node --test herramientas/lib/{codex,auditoria}.test.mjs` antes de implementar | 1 | `pass 20`, `fail 9`. Faltaban la regla, la sección y la orden de integración. `salidas/t49-rojo.txt`. |
| `node --test --test-name-pattern 'lanzar corta' herramientas/lib/codex.test.mjs` antes de implementar | 1 | `Missing expected exception: nieto … sigue vivo`. `salidas/t49-rojo-procesos.txt`. |
| `node --test herramientas/lib/{codex,auditoria}.test.mjs` tras el cambio inicial | 0 | `pass 30`, `fail 0`. `salidas/t49-verde-focal.txt`. |
| `node --test --test-name-pattern 'lanzar corta' herramientas/lib/codex.test.mjs` | 0 | `pass 2`, `fail 0`. `salidas/t49-cortes.txt`. |
| `node --test --test-name-pattern 'falla verificar' herramientas/lib/codex.test.mjs` | 0 | `pass 1`, `fail 0`. Reintento de un subconjunto. `salidas/t49-reintento.txt`. |
| `node --test herramientas/lib/*.test.mjs` y `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` en el primer intento | 1 y 1 | `pass 161`, `fail 4` en cada tanda. Dos módulos requerían `fast-check` y dos fixtures copiaban una lista cerrada de módulos. Reutilizada la dependencia local y ubicada la lógica de procesos en `lib/codex.mjs`. |
| `node --test herramientas/lib/*.test.mjs` con `NODE_OPTIONS` indicado | 0 | `tests 185`, `pass 185`, `fail 0`. `salidas/t49-suite-con-deps.txt`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` con el mismo `NODE_OPTIONS` | 0 | `tests 185`, `pass 185`, `fail 0`. `salidas/t49-suite-sin-git-con-deps.txt`. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos `CLAUDE.md: 40/40` y `docs/DECISIONES.md: 30/30`. `salidas/t49-lint.txt`. |
| `node --check herramientas/codex.mjs`, `node --check herramientas/lib/codex.mjs`, `git diff --check` y `git status --short --branch` | 0 | Sintaxis y diff limpios. Seis archivos versionados con cambios, todos dentro del alcance. |
| Intentos de editar las dos skills y comprobación de apertura `r+` | Denegados | Herramienta de parche rechazada por la configuración de aprobación. `EPERM` en los dos archivos. |
| `git apply --check tmp_codex/salidas/skills-t49.patch` | 0 | El parche encaja en ambas skills. |

Siguiente paso: coordinación aplica el parche de skills desde una sesión con permiso y verifica la integración real con T47-COLA disponible.
