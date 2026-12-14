# H16-GANCHOSB

## Skills usadas

- `superpowers:systematic-debugging` para rastrear los dos cerrojos, sus lectores y la espera de los hijos.
- `superpowers:test-driven-development` para comprobar el rojo de las cinco pruebas nuevas antes de implementar y repetirlas en verde tras el cambio.
- `superpowers:verification-before-completion` para comprobar las órdenes del encargo, sus códigos y el alcance del diff.

## Bloqueado

- La suite completa exige actualizar una prueba fuera de la lista permitida. `herramientas/lib/codex.test.mjs:700` escribe el PID fijo `1234` y exige que Stop omita D33 aunque ese PID no exista. La nueva regla exige que Stop pida D33 en ese caso.
- Con `GIT_DIR=/nonexistent`, la fixture existente de `herramientas/lib/codex.test.mjs:821` también falla porque hereda esa variable en `git init`.
- `pnpm verificar --sin-mutantes` no llegó a ejecutar verificaciones. La instalación de dependencias falló con `ERR_PNPM_TARBALL_FETCH_TARBALL` y el entorno denegó la conexión a `registry.npmjs.org`. No se ejecutó Stryker. Las pruebas del encargo no requieren PostgreSQL.

## Cambiado

- `herramientas/lib/auditoria.mjs` clasifica el estado por PID, arbitra la retirada concurrente y libera ambos cerrojos al salir o recibir SIGINT, SIGTERM o SIGHUP.
- `herramientas/codex.mjs` aplica el estado a `auditar`, usa la toma compartida y recrea el directorio temporal huérfano con aviso.
- `herramientas/gancho.mjs` deja que Stop exija D33 cuando el PID del cerrojo no vive.
- `herramientas/lib/auditoria.test.mjs` añade pruebas de clasificación, vida real del PID y liberación por las tres señales sin editar pruebas existentes.
- `docs/conocimiento/paginas/ganchos.md` documenta cuándo cuenta el cerrojo, su recuperación y la limpieza por señal.

## Encontrado

- Cada aspirante anuncia su PID en un archivo de nombre único antes de inspeccionar el cerrojo. Quien ve otro aspirante vivo desiste. Esto serializa la retirada del huérfano. Un enlace duro publica el PID completo de forma exclusiva y se vuelve a leer antes de continuar. Dos aspirantes simultáneos pueden desistir ambos y dejar expedito el reintento.
- `verificarPunta` espera a `herramientas/verificar.mjs push` mediante `spawnSync`. `mutarWeb` también usa `spawnSync` para instalar y verificar. El manejador de Node corre cuando vuelve el hijo y se devuelve el control al bucle de eventos. Se cede el control antes del merge y en el `finally` exterior.
- Una señal dirigida solo a `integrar` no se reenvía a sus hijos. El hijo síncrono directo ya terminó cuando se ejecuta el manejador. Cualquier descendiente que siga vivo conserva su ejecución y puede recibir por separado la señal del grupo de la terminal. SIGKILL deja restos que la próxima ejecución retira.
- La comprobación de concurrencia cubrió 16 carreras con un PID muerto tras SIGKILL. Hubo una única toma efectiva en cada carrera o su reintento. También comprobó que un SIGHUP enviado durante `spawnSync` produjo código 129 y limpió antes de continuar.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `pjm search "cerrojo"` desde el repo principal | 0 | Encontrada la incidencia #0161. |
| `node --test herramientas/lib/auditoria.test.mjs` antes del cambio | 1 | 6 pasan y 5 fallan por faltar las funciones nuevas. |
| `node --test herramientas/lib/auditoria.test.mjs` tras el cambio | 0 | 11 pasan. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/auditoria.test.mjs` | 0 | 11 pasan. |
| `node --test herramientas/lib/*.test.mjs` | 1 | 331 de 334 pasan. Fallan la fixture del PID fijo y dos módulos que requieren `fast-check`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1 | 330 de 334 pasan. Se añade el fallo de la fixture que hereda `GIT_DIR`. |
| `NODE_OPTIONS=--import=…/tmp_codex/resolver-fast-check.mjs node --test herramientas/lib/ganchos.test.mjs herramientas/lib/mutantes.test.mjs` | 0 | 25 pasan con la dependencia ya instalada en el repo principal. El resolver temporal solo redirige el import de `fast-check`. |
| `NODE_OPTIONS=--import=…/tmp_codex/resolver-fast-check.mjs node --test herramientas/lib/*.test.mjs` | 1 | 356 de 357 pasan. Falla solo la fixture del PID fijo. |
| `GIT_DIR=/nonexistent NODE_OPTIONS=--import=…/tmp_codex/resolver-fast-check.mjs node --test herramientas/lib/*.test.mjs` | 1 | 355 de 357 pasan. Fallan las dos fixtures de `codex.test.mjs` descritas arriba. |
| `node herramientas/saber.mjs lint` final | 0 | 27 páginas y dos avisos de tamaño preexistentes. Se corrigió el primer intento, que excedía el límite de bytes de la página. |
| `pnpm verificar --sin-mutantes` | 1 | Descarga de dependencias denegada por el entorno. |
| Comprobación temporal de SIGKILL, concurrencia y SIGHUP durante `spawnSync` con `node --input-type=module` | 0 | 16 carreras y liberación por señal antes de continuar. |
| `git diff --check` y `git status --short --untracked-files=all` | 0 | Diff limpio y cinco archivos permitidos. El recibo y los registros quedan en `tmp_codex/`. |

Siguiente paso: ampliar el alcance a las dos fixtures de `herramientas/lib/codex.test.mjs` y volver a ejecutar la suite con las dependencias disponibles.
