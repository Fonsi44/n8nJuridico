# G-IDEMPOTENCIA · Carril B

Worktree `n8nJuridico-wt-idempotencia`, HEAD `9535d1ae37b87adaf13771f53a182b5803730a23`. Sin commit.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías. Las skills locales de preparación e integración corresponden al coordinador. De `cierre-de-sesion` apliqué el cierre de Codex con este recibo.
- `superpowers:test-driven-development` para exigir ambos símbolos con el módulo ausente antes de implementar.
- `superpowers:systematic-debugging` para comprobar el motivo del rojo, el alcance real de Vitest con el separador y los errores de mutantes.
- `superpowers:verification-before-completion` para contrastar salidas, cobertura, fuente del informe de Stryker y archivos pendientes.

## Bloqueado

Nada del encargo. Las tres órdenes de aceptación devolvieron 0. La verificación general registró una prueba omitida sin identificarla en el resumen. Las 17 del encargo se ejecutaron todas.

## Cambiado

- `tests/expediente/dominio/idempotencia.test.ts` añade 17 pruebas con SHA-256 de Node, entradas sintéticas congeladas, permutaciones, duplicados, límites, rechazos e invalidación por campo.
- `src/expediente/dominio/idempotencia.ts` define los tipos desde Zod, valida las dos variantes estrictas y exporta `claveEtapa` y `huellaExtraccion`.
- `tmp_codex/RESULTADO.md` recoge el contrato, las comprobaciones y sus límites.

## Encontrado

- La clave depende de las entradas disponibles antes de ejecutar la etapa. Las versiones recuperadas sí participan. Las versiones finalmente citadas se conocen después y nunca entran en la clave. Los objetos estrictos rechazan campos de texto de cliente, citas y propiedades de la otra variante.
- El llamador valida ambas huellas y entrega por pasaje `sha256(JSON.stringify([huellaPasaje, huellaAprobacion]))`. La aprobación debe identificar la revisión vigente. La prueba mantiene el original y cambia por separado «100 €» a «1.000 €», la revisión con idéntico texto y la configuración. Cada cambio invalida la clave. El dominio comprueba el formato de la huella recibida y no puede deducir su procedencia.
- Cada fecha confirmada identifica la pareja ordenada (cuestión, fecha). Intercambiar fechas entre cuestiones debe cambiar sus huellas aunque las fechas sueltas coincidan. El test intercambia dos fechas y verifica que cambia el dictamen que se debe generar mediante su clave.
- Los identificadores conservan los espacios interiores. Se rechazan blancos extremos y tamaños fuera de 1 a 256 bytes UTF-8. Cada lista admite de 0 a 4096 huellas (256 KiB antes de JSON). El límite se comprueba antes de copiar. Se ordenan copias independientes sin eliminar repeticiones. No se registra la entrada.
- Sin dependencias nuevas, datos reales, llamadas a API, cambios de controles ni trabajo de G-COLA. El módulo no usa archivos ni Postgres. Verifiqué en `herramientas/lib/postgres.mjs` que la comprobación local crea una base temporal `verif_…` en el Docker de 127.0.0.1:5433 y dispone su borrado al salir. GitHub Actions estaba desactivado y se retiró DATABASE_URL del entorno de las órdenes.
- La orden literal con `--` pasó el separador a Vitest y ejecutó 70 archivos contando los omitidos. Repetí sin ese separador para confirmar la prueba aislada. El clon que informó jscpd está en `cache/migrate.ts` e `indice/cargar.ts`, fuera del cambio.
- Stryker informó 100,00 % sobre 24 mutantes computables, todos eliminados, sin supervivientes, tiempos agotados ni mutantes sin cobertura. De 41 generados excluyó 16 por compilación y uno por ejecución. El mutante 22 vació el discriminante de Zod en la línea 23 e impidió cargar la unión. El JSON contiene solo la fuente solicitada y coincide con el archivo entregado.

## Órdenes ejecutadas

Órdenes agrupadas por tanda. Se usó `TMPDIR="$PWD/tmp_codex"`, `N8N_LIVE=0` para pruebas y `timeout -k 5s 275s` para cada orden de aceptación. Salidas largas en `tmp_codex/salidas/`.

| Orden o inspección | rc | Resultado |
| --- | ---: | --- |
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `git rev-parse HEAD`, `git diff --stat` | 0 | Worktree inicialmente limpio. |
| `ls -ld tmp_codex{,/salidas} node_modules` | 1 | Faltaban salidas y dependencias locales. |
| `mkdir -p tmp_codex/salidas`, `which pnpm pjm timeout`, `which docker docker-compose`, `node -v`, `pnpm -v`, `pnpm store path` | 0 | Node 24.22.2 y pnpm 12.8.1. |
| `cat`, `wc`, `rg`, `sed`, `head`, `grep` y `tail` de reglas, skills, guía Vitest de Next, mapa, trampas, D7/D33/D35, plan 3, spec, dominio, aprobaciones, configuración y herramientas | 0 | Contrato y aislamiento revisados. Las búsquedas sin coincidencias devolvieron 1. |
| `rg -n 'G-IDEMPOTENCIA\|por etapa\|huella del conjunto' docs/superpowers` (alternativas de regex) | 0 | Plan 3, línea 88, antes de G-COLA. |
| `pjm brief` desde el repo principal | 0 | Sin avisos activos. |
| `pjm $orden` en el bucle inicial de zsh | 2 | Una búsqueda y dos precheck recibieron un único argumento cada uno. Repetidos con los argumentos separados. |
| `pjm search "idempotencia"` desde el principal | 0 | No matches. |
| `pjm precheck src/expediente/dominio/idempotencia.ts` y `pjm precheck tests/expediente/dominio/idempotencia.test.ts` desde el principal | 0 cada uno | Sin advertencias. |
| `rg -n 'claveEtapa\|huellaExtraccion\|EntradaEtapa' src/expediente tests/expediente` (alternativas de regex) | 1 | Sin símbolos previos. |
| `node -e 'console.log(Buffer.byteLength("a".repeat(64))*4096/1024)'` | 0 | 256. |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `cmp package.json ../n8nJuridico/package.json`, `timeout 100 cp -cR ../n8nJuridico/node_modules ./node_modules` | 0 | Manifiestos iguales. pnpm reaprovisionó la instalación local al arrancar la prueba con el lockfile vigente. |
| `cat > tests/expediente/dominio/idempotencia.test.ts` | 0 | Pruebas primero. |
| `GIT_DIR=/nonexistent pnpm test -- tests/expediente/dominio/idempotencia.test.ts` | 1 | Rojo en línea 4. Cannot find module '../../../src/expediente/dominio/idempotencia' al importar claveEtapa y huellaExtraccion. Único archivo fallido, rojo.txt. |
| `node herramientas/pesado.mjs estado` (tres consultas) | 0 cada una | Espera de turno en la cola compartida. |
| `cat > src/expediente/dominio/idempotencia.ts` | 0 | Implementación posterior al rojo. |
| `GIT_DIR=/nonexistent pnpm test -- tests/expediente/dominio/idempotencia.test.ts` | 0 | 1246 pasaron, 86 omitidas, verde.txt. |
| `pnpm verificar --sin-mutantes` | 0 | Tipos y lint correctos. 70 archivos, 1331 pasaron, 1 omitida. Duplicación 0,08 %. Ver verificar.txt. |
| `pnpm mutar --mutate src/expediente/dominio/idempotencia.ts` | 0 | 100,00 % frente al 85 % exigido, mutar.txt. |
| `GIT_DIR=/nonexistent pnpm test tests/expediente/dominio/idempotencia.test.ts` | 0 | Un archivo, 17/17, solo.txt. |
| `node --input-type=module` y `node -e` sobre coverage-final.json y mutation.json | 0 | 14/14 sentencias, 6/6 ramas y 6/6 funciones. Comprobados fuente y estados de los mutantes. |
| `node herramientas/saber.mjs lint` | 0 | 23 páginas. Avisos de tope en CLAUDE.md y DECISIONES.md. |
| `git diff --check`, `git ls-files --others --exclude-standard`, `git check-ignore tmp_codex/RESULTADO.md` | 0 | Solo fuente y test nuevos visibles en Git. Recibo ignorado. |
| `git diff --no-index --check /dev/null <archivo>` para cada archivo nuevo | 1 cada uno | Archivos distintos de /dev/null, sin mensajes de espacios. |
| `cat > tmp_codex/RESULTADO.md`, comprobación de apartados y `git status --short` | 0 | Recibo y alcance final. |

Siguiente paso: auditar e integrar G-IDEMPOTENCIA antes de conectar G-COLA, conservando las parejas de pasaje y revisión y de cuestión y fecha.
