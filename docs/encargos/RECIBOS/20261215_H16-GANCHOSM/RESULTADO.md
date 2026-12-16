## Skills usadas

- `encargo-codex` para cotejar el alcance y preparar el recibo.
- `superpowers:test-driven-development` para comprobar el fallo del doble anterior y ensayar regresiones en copias temporales.
- `superpowers:verification-before-completion` para verificar las suites y cotejar el informe de mutación.

## Bloqueado

- La general alcanzó el límite de 284 s de K. Terminó con código 124 tras 286 s de reloj, sin JSON final. El último progreso fue de 10/1.201, con 0 supervivientes y 0 agotados informados en ese punto. K llegó a 20/1.201. Quedan pendientes los recuentos finales de eliminados, supervivientes, casos sin cobertura y agotados.
- La verificación adicional `pnpm verificar --sin-mutantes` no llegó a iniciar el script. pnpm intentó instalar dependencias y recibió un error de permisos al crear los enlaces en `node_modules`.

## Cambiado

- `herramientas/lib/normas-cobertura.test.mjs` refuerza la matriz de escritura, el doble de Git y las trazas de las simulaciones.
- `tmp_codex/RESULTADO.md` recoge el cotejo y las comprobaciones.

## Encontrado

- Base `13627993bf5c0ad67c3932d92b1967fc7d56c335`. `5e48130` es ancestro. El diff entre ambos para la prueba, `herramientas/gancho.mjs` y `herramientas/lib/normas.mjs` estaba vacío. El SHA256 de la revisión de K coincidió con `1c4d4fb2f2b2a5d44e9597fff2fe3e745a40bb26bdc9753d6666a506723a5844`.
- **#0250.** Las tres familias de muestras y sus dos variaciones inocuas recorren Write, Edit y MultiEdit en `docs/x`. Se conservan las denegaciones en las rutas vecinas y el permiso para el nombre exacto. En MultiEdit se conserva una primera edición inocua y se cambia únicamente la segunda. Los ensayos temporales que denegaban todo Edit o todo MultiEdit fallaron en la aserción de contenido inocuo.
- **#0251.** El doble devuelve rutas con el campo vacío que deja el NUL terminal. Una consulta sin coincidencias dentro del mismo repositorio devuelve `[""]`. Entre repositorios devuelve `[]`. La instantánea del índice se ordena por ruta y el estado emite primero las rastreadas y después las nuevas, cada grupo ordenado. Las aserciones de pertenencia ordenan copias de las listas y conservan la multiplicidad. Las trazas conservan los argumentos, el directorio y el número exacto de consultas. Las expectativas del NUL terminal fallaron en dos pruebas con el doble anterior antes de corregirlo.
- **Contraprueba del dictamen de K.** Cada una de las cinco variantes pasa por un índice inocuo y otro con una ruta protegida. Ambas consultas se realizan una sola vez desde `/proyecto/docs` y la decisión cambia con el índice. La traza exacta excluye consultas de cambios anticipados. Las órdenes sin commit tienen su propia prueba. En una copia temporal, omitir la lectura del índice tras un add hizo fallar la primera simulación.
- La focal de M conserva el inventario de K y su resultado. El JSON contiene 1.201 mutantes, con 1.044 eliminados reales, 151 supervivientes, 0 sin cobertura y 6 agotados. Revisados los diagnósticos de los marcados como Killed, ninguno se atribuye a un agotamiento del ejecutor. La proporción con los agotados en el denominador es 86,93 %.
- #0154 sigue abierta hasta H16-GANCHOSI. #0229 y #0237 quedan fuera de este encargo.

## Órdenes ejecutadas

- `git rev-parse HEAD`, `git merge-base --is-ancestor 5e48130 HEAD`, `git diff 5e48130 HEAD --stat` sobre los tres archivos cotejados y `shasum -a 256` sobre la revisión de K, salida 0.
- `GIT_DIR=/nonexistent node --test herramientas/lib/normas*.test.mjs`, salida 1 en rojo por el campo vacío ausente y salida 0 en verde, 65/65 en 61 ms. Registros `h16m-rojo.txt` y `h16m-normas.txt`.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`, salida 0, 398/398 en 78,85 s. Registros `h16m-lib.txt` y `h16m-lib-terminal.txt` (repetición en terminal). Un intento de repetición devolvió 127 al pasar la asignación de entorno como ejecutable de timeout. La orden corregida devolvió 0.
- `node --test --test-name-pattern` en la copia temporal con cada regresión deliberada, salida 1 por aserción en los tres casos. Registros en `tmp_codex/salidas/contrapruebas/`. El primer ensayo salió 1 porque faltaba el módulo auxiliar en la copia, que se añadió antes de contrastar los resultados.
- `node herramientas/saber.mjs lint`, salida 1 inicial por el enlace temporal de dependencias, que se retiró. Repetición con salida 0, 28 páginas y dos avisos de longitud ya presentes. Registro `h16m-lint.txt`.
- `pnpm verificar --sin-mutantes`, salida 1 por `ERR_PNPM_PACKAGE_MANAGER_SYMLINK_FAILED`. Registro `h16m-verificar.txt`.
- `pjm search "H16-GANCHOSK"`, `pjm search "#0251"` y `pjm precheck herramientas/lib/normas-cobertura.test.mjs`, consultas de solo lectura en el repo principal. El precheck seguía mostrando #0250 y #0251 abiertos en la memoria del coordinador.
- `GIT_DIR=/nonexistent timeout -k 4 284 pnpm mutar:herramientas --mutate herramientas/lib/normas.mjs`, dos intentos con salida 1. pnpm intentó instalar dependencias y recibió EPERM al enlazarlas. Registros `h16m-general-intento1.txt` y `h16m-general-intento2.txt`. Se ejecutó por la misma cola la expansión del script: `GIT_DIR=/nonexistent timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- sh -c 'exec stryker run stryker.herramientas.json ${N8N_PESADO_PROCESOS:+--concurrency "$N8N_PESADO_PROCESOS"} "$@"' -- --mutate herramientas/lib/normas.mjs`. Salida 124. La pasada inicial de `node --test herramientas/lib/*.test.mjs` duró 88,09 s. El inventario instrumentado coincide con K. Registros `h16m-general.txt` y `h16m-general.estado`.
- Focal solicitada con `GIT_DIR=/nonexistent timeout -k 4 284 node herramientas/pesado.mjs ejecutar -- node -e …`, salida 0 en 23 s de reloj. Ejecutó `node --test --test-isolation=none herramientas/lib/normas*.test.mjs` contra todo `normas.mjs`. Registro `h16m-focal.txt` e informe `mutacion-h16m-focal.json`.
- `git diff --check`, salida 0.

Siguiente paso: revisión del coordinador y repetición de la general si se necesita el informe completo.
