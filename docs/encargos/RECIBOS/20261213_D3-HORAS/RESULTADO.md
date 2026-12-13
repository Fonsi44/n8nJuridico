# D3-HORAS · Registro de horas y minuta por asunto

Worktree `n8nJuridico-wt-horas`, HEAD `4ae69bc`. Sin commit, sin cambios de rama ni de controles. Pruebas exclusivamente sintéticas.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al encargo ya diseñado y aprobado.
- `superpowers:test-driven-development` para comenzar por la migración en Vitest y escribir los casos de cálculo, módulo, ruta y límites antes de cada implementación.
- `superpowers:systematic-debugging` para aislar las causas del fallo de instalación, la comparación de JSON por orden de claves y los límites temporal y Unicode.
- `superpowers:verification-before-completion` para contrastar la suite completa, TypeScript, lint, build, ruta e informes Stryker por fuente.
- `cierre-de-sesion` en la modalidad de Codex, con comprobación del árbol y este recibo. `encargo-codex` e `integrar-encargo` están reservadas al coordinador.

## Bloqueado

Sin bloqueos técnicos del encargo. Para uso real siguen pendientes el visto bueno fiscal y jurídico del propietario y el acuerdo del coordinador sobre formato receptor, redondeo y alcance por profesional. La exportación local no acredita una exención de obligaciones de productor. La interfaz queda para D3-HORAS-UI y la facturación para sus encargos específicos.

## Cambiado

- `web/migraciones/025_c_horas.sql` crea los partes, las restricciones de pertenencia, tiempo y unicidad y la comprobación diferida del detalle cifrado.
- `web/lib/despacho/minuta.ts` valida líneas y tarifas, calcula céntimos exactos y genera el CSV protegido.
- `web/lib/despacho/horas.ts` implementa el registro manual, cronómetro, lectura propia, revisión y confirmación bajo bloqueo de expediente.
- `web/app/api/expedientes/[id]/horas/route.ts` ofrece GET y POST privados y la descarga confirmada con cabeceras restrictivas.
- `web/pruebas/despacho-minuta.test.ts` cubre límites, cálculo, formato decimal y CSV.
- `web/pruebas/despacho-horas.test.ts` prueba la migración, el módulo y las rutas con PostgreSQL en un esquema aleatorio de `aislamiento.ts`. Solo se sustituye la resolución de la sesión HTTP.
- `tmp_codex/RESULTADO.md` documenta las decisiones y comprobaciones.

## Encontrado

### Decisiones del piloto

- Un cronómetro activo por despacho, asunto y profesional. La autorización se comprueba de nuevo en cada petición mediante `conExpediente`. Ni el despacho ni el autor proceden del cuerpo. Incluso en un expediente compartido se consultan y exportan exclusivamente los tiempos propios. La revocación tras la vista devuelve 404. Una mezcla con un id ausente, abierto o ajeno devuelve el mismo 404 sin parciales.
- GET devuelve `{accesoEsperado, compartidoEsperado, partes}`. Las altas y paradas devuelven `{parte}`. El cronómetro abierto conserva inicio y versión, con segundos nulos. Los partes manuales conservan modalidad y fecha, con inicio y fin ocultos al cliente para no sugerir un horario real. En la base parten de medianoche de Madrid y suman segundos reales. No se registra actividad por parte.
- El INSERT fija el instante del cronómetro. El detalle se cifra en la misma transacción con fecha de Madrid, tarifa, concepto y modalidad. El contexto liga despacho, expediente, autor, id y versión. El cierre exige al menos un segundo, usa el reloj de PostgreSQL, trunca la duración a segundos completos, cambia versión y vuelve a cifrar. La operación repetida devuelve el parte existente incluso tras cerrarlo. Se compara la tarifa en céntimos, por lo que `12,3` y `12,30` son el mismo valor.
- Tarifa explícita en EUR por hora, sin honorario predeterminado. El cálculo usa BigInt y redondeo por línea al céntimo más cercano con mitad hacia arriba. Se suman importes redondeados y se rechazan resultados inseguros. Los cuatro ejemplos dieron 12345, 6173, 1 y 0 céntimos. La hora perdida y la repetida dieron 3600 segundos de tiempo real en los ejemplos controlados.
- La vista devuelve `{lineas,totalCentimos,revision}`. La revisión es un HMAC-SHA256 de la identidad, los pares id-versión ordenados y los valores finales, con subclave separada. Una nueva versión válida o un cambio de duración invalidan la revisión con 409. Un sobre no autenticable da 503 genérico. El POST con la misma selección, revisión y `confirmada:true` genera solo las cinco columnas revisadas en CSV UTF-8 con CRLF, sin ids internos, totales extra ni comunicación externa. No se emiten facturas ni se aplican impuestos.
- El coordinador debe volver a comprobar la numeración al integrar con G-MFA-RECUPERACION. Tanto en el worktree al comenzar como en `main` en las comprobaciones (`dd7addc`, `f65313d`) la última migración era `024_e_mfa.sql`. No se ha migrado la base compartida.

### Incidencias y evidencia

- Faltaba `web/node_modules`. La instalación offline falló al faltar un paquete en el almacén local. Verifiqué manifiesto y lockfile idénticos y copié dependencias del repo principal al worktree. El primer arranque de pnpm completó la instalación automáticamente con el lockfile existente. El estado Git final muestra solo las seis altas de código y pruebas, sin cambios de manifiesto ni de lockfile.
- Rojo de migración por columnas ausentes, seguido de una prueba verde en PostgreSQL. Los primeros rojos de minuta, horas y ruta fueron de importación por ausencia de cada módulo. En la primera ejecución conjunta pasaron 21 de 22 pruebas. Una aserción comparaba el orden de las claves JSON al volver a cifrar. Pasó a comparar el contenido y se mantuvo la comprobación del cambio de sobre.
- La ampliación de límites reprodujo 503 en vez de 400 para duraciones irrepresentables, incluso a tarifa cero. Se verificaron los SQLSTATE `22015` y `22008` y se tratan como entrada inválida. Se rechazan sustitutos Unicode aislados para conservar el texto al serializar a UTF-8. También se ensayó la omisión del UPDATE mediante un disparador en el esquema de prueba y se verificó la reversión sin partes incompletos.
- Tras los primeros informes de mutaciones reforcé la prueba de ordenación invirtiendo la fecha de una línea sin cambiar sus ids, y la de fallo interno del INSERT con una restricción temporal. Resultado focal final de 23/23 pruebas. Suite web completa con `GIT_DIR=/nonexistent` de 314/314 en 46 archivos. Typecheck, lint y build terminaron con rc 0. La tabla de rutas de Next incluye `ƒ /api/expedientes/[id]/horas`. El informe JSON de Stryker de la ruta contiene exactamente `app/api/expedientes/[id]/horas/route.ts`.

| Fuente | Puntuación | Muertos | Supervivientes | Sin cobertura | Timeouts | No puntuables |
|---|---:|---:|---:|---:|---:|---:|
| `lib/despacho/minuta.ts` | 100 % | 52 | 0 | 0 | 0 | 11 |
| `lib/despacho/horas.ts` | 99,10 % | 110 | 1 | 0 | 0 | 89 |
| `app/api/expedientes/[id]/horas/route.ts` | 100 % | 13 | 0 | 0 | 0 | 20 |

Stryker superó el 85 % en las tres fuentes. Sobrevivió la eliminación de la unidad explícita `" seconds"` de `horas.ts:172`. En el PostgreSQL de prueba, el número solo también se interpretó en segundos. Conservo la unidad para que la intención sea explícita. Los no puntuables corresponden a errores de compilación de mutantes salvo uno de ejecución en el discriminador de Zod (`horas.ts:36`). Se copiaron los informes JSON de las dos pasadas finales a `tmp_codex/salidas/modulos-informe.txt` y `tmp_codex/salidas/ruta-final-informe.txt` para evitar que una pasada sobrescriba la evidencia de la otra.

## Órdenes ejecutadas

Órdenes de trabajo en el worktree con `TMPDIR="$PWD/tmp_codex"`. Cada prueba, compilación y mutación pasó por la cola común. Cada ejecución de la tabla tuvo un límite de 287 s y un margen de 3 s para detener el proceso. Las salidas se conservan en `tmp_codex/salidas/<registro>.txt`. Los rojos y el diagnóstico son anteriores a las correcciones.

- `pwd`, `git status --short`, `git rev-parse --short HEAD`, `git rev-parse --short main`, `git ls-tree --name-only main:web/migraciones`, `ls web/migraciones`, `git check-ignore`, `git diff --stat` y `git diff --cached --stat` dieron rc 0. La comprobación de archivos nuevos lee su contenido expresamente porque los diff ordinarios no los incluyen.
- Lecturas locales mediante `cat`, `head`, `tail`, `sed`, `grep`, `rg`, `find`, `wc` y `nl` de reglas, skills, documentación, guías instaladas de Route Handlers, contratos, migraciones y pruebas dieron rc 0 en las consultas de referencia. `rg -ni 'D3-HORAS|minuta|cronómetro' docs/` dio rc 0. Las búsquedas sin coincidencias dieron rc 1. `ls` de dependencias y de `web/lib/despacho` ausentes y los glob iniciales de guías dieron rc 1. Una consulta con comillas incompletas dio rc 1 y se repitió correctamente con `rg` sobre `app/api-reference/file-conventions/route.md`.
- Desde `/Users/fonsi/Documents/n8nJuridico`, `pjm brief`, `pjm search "D3-HORAS"` y `pjm search "minuta"` dieron rc 0, sin coincidencias en las dos búsquedas. `pjm precheck <ruta>` sobre cada uno de los seis archivos del cambio dio rc 0 sin advertencias. No se registraron eventos.
- `node -v`, `pnpm -v`, `diff -q web/package.json ../n8nJuridico/web/package.json` y `diff -q web/pnpm-lock.yaml ../n8nJuridico/web/pnpm-lock.yaml` dieron rc 0. `node -e` para el límite de BigInt dio 2501999792984 y rc 0. `mkdir -p`, escrituras locales con `cat`, ediciones con `python3` y copias de informes con `cp` dieron rc 0. Los parches se aplicaron sin error.

| Registro | rc | Orden |
|---|---:|---|
| instalar | 1 | `pnpm -C web install --offline --frozen-lockfile` |
| dependencias | 0 | `cp -R ../n8nJuridico/web/node_modules web/ && find web/node_modules/next/dist/docs/app -name '*route*' | head -10` |
| rojo-sql | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts` |
| cola | 0 | `node herramientas/pesado.mjs estado` |
| rojo-minuta | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-minuta.test.ts` |
| cola2 | 0 | `node herramientas/pesado.mjs estado` |
| cola3 | 0 | `node herramientas/pesado.mjs estado` |
| verde-sql | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts` |
| verde-minuta | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-minuta.test.ts` |
| rojo-horas | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts` |
| rojo-ruta | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts` |
| primer-verde | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts` |
| tipo1 | 0 | `pnpm -C web typecheck` |
| formato | 0 | `pnpm -C web exec prettier --write --print-width 100 lib/despacho/{horas,minuta}.ts 'app/api/expedientes/[id]/horas/route.ts' pruebas/despacho-{horas,minuta}.test.ts` |
| focal2 | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts` |
| mutacion1 | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/despacho/minuta.ts,lib/despacho/horas.ts'` |
| lint1 | 0 | `pnpm -C web lint` |
| rojo-limites | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts` |
| codigo-postgres | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts -t "límite temporal"` |
| rojo-control | 1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts` |
| formato2 | 0 | `pnpm -C web exec prettier --write --print-width 100 lib/despacho/{horas,minuta}.ts 'app/api/expedientes/[id]/horas/route.ts' pruebas/despacho-{horas,minuta}.test.ts` |
| verde-limites | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts` |
| mutacion-ruta | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'app/api/expedientes/[[]id[]]/horas/route.ts'` |
| suite | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` |
| typecheck | 0 | `pnpm -C web typecheck` |
| lint | 0 | `pnpm -C web lint` |
| build | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` |
| mutacion-final | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/despacho/minuta.ts,lib/despacho/horas.ts'` |
| ruta-build | 0 | `grep -F '/api/expedientes/[id]/horas' tmp_codex/salidas/build.txt` |
| revision-archivos | 0 | `git status --short --untracked-files=all && git diff --check && git diff --cached --check && node (comprueba la lista exacta y el formato de los seis archivos nuevos)` |
| formato-final | 0 | `pnpm -C web exec prettier --check --print-width 100 lib/despacho/{horas,minuta}.ts 'app/api/expedientes/[id]/horas/route.ts' pruebas/despacho-{horas,minuta}.test.ts` |
| formato3 | 0 | `pnpm -C web exec prettier --write --print-width 100 lib/despacho/{horas,minuta}.ts 'app/api/expedientes/[id]/horas/route.ts' pruebas/despacho-{horas,minuta}.test.ts` |
| focal-final | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts` |
| mutacion-modulos | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/despacho/minuta.ts,lib/despacho/horas.ts'` |
| suite-final | 0 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` |
| tipo-final | 0 | `pnpm -C web typecheck` |
| lint-final | 0 | `pnpm -C web lint` |
| build-final | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` |
| check-final | 0 | `pnpm -C web exec prettier --check --print-width 100 lib/despacho/{horas,minuta}.ts 'app/api/expedientes/[id]/horas/route.ts' pruebas/despacho-{horas,minuta}.test.ts` |
| arbol-final | 0 | `git status --short --untracked-files=all && git diff --check && git diff --cached --check && node (comprueba la lista exacta y el formato de los seis archivos nuevos)` |
| cola-final | 0 | `node herramientas/pesado.mjs estado` |
| inclusion-final | 0 | `grep -F '/api/expedientes/[id]/horas' tmp_codex/salidas/build-final.txt` |
| mutacion-ruta-final | 0 | `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'app/api/expedientes/[[]id[]]/horas/route.ts'` |
| contraste | 0 | `node --input-type=module` compara el contenido de las tres fuentes con los dos informes JSON y comprueba el 85 % por archivo |

Siguiente paso: auditar la entrega, confirmar el número de la migración antes de integrar y acordar el alcance, el redondeo y el formato con el propietario antes del uso real.
