# G-SALIDA-RED-DESTINOSB

## Skills usadas

- `superpowers:test-driven-development` para reproducir D32 y el fallo de tipos antes de corregir las fuentes.
- `superpowers:verification-before-completion` para cotejar salidas, códigos de retorno y mutantes por fuente con el código probado.
- `cierre-de-sesion` en la parte de Codex, con lint documental y recibo para el coordinador.

## Bloqueado

Nada pendiente dentro del alcance. Las pruebas usan datos sintéticos, rutas .invalid y dobles de transporte. Sin HTTPS real, llamadas de pago, API de Anthropic, expedientes reales ni reservas económicas.

## Cambiado

Se comprobó y aplicó íntegro el parche de G-SALIDA-RED-DESTINOS. Se conservan sus pruebas.

- `src/salida/registro.ts` conserva la definición común de familias y la copia validada y congelada de destinos.
- `src/salida/puerta.ts` conserva la validación en ejecución y acepta el callback histórico sin cuarto argumento mediante sobrecargas.
- `src/salida/proxy.ts` delimita el contexto al consumo unario con la selección efectiva del proxy.
- `src/salida/autorizaciones.ts` comprueba la pertenencia antes de retirar el ID y cierra el acceso de tareas hijas al terminar el consumidor.
- `src/salida/conciliacion.ts` conserva la validación común de marcas con selección capturada antes de esperar las fuentes.
- `tests/salida/puerta.test.ts` prueba ambos envíos históricos, la incompatibilidad europea con tsc y la copia congelada de registro.
- `tests/salida/proxy.test.ts` cubre cruces, mutación de la lista, barreras, reentrada, revocación, excepción, restauración y consumo único.
- `tests/salida/autorizaciones.test.ts` conserva el corpus de subconjuntos, consumo directo, vigencia e historial.
- `tests/salida/conciliacion.test.ts` conserva el corpus de marcas cruzadas y cambios de selección durante la lectura.

## Encontrado

- SHA256 de `codex.diff` comprobado antes de aplicar, `8dfdab1f6345559ac10542ffb0e7654f0df434f37c5028323c589a22b1c21462`.
- Rojo D32 en `salidas/rojo.txt`, 4 fallos y 125 aciertos. Con idéntico ID, cuerpo, longitud y huella, la instantánea daba `consumida: true` tras un rechazo con cero observaciones, resultados y transportes. Los cuatro pares marca → proxy fueron openai → contador-ue, contador-ue → openai, openai → anthropic y contador-ue → bedrock-ue. Al ampliar los casos fallaron también el solapamiento y la restauración, 6 fallos y 129 aciertos.
- Rojo de tipos en `salidas/tipos-rojo.txt`, TS2345 en puerta.test.ts al pasar el callback restringido a DestinoHistorico sin selección. En verde tsc acepta ese callback, comprueba el rechazo con selección europea mediante `@ts-expect-error` y la prueba ejecuta un envío por cada destino histórico.
- Verde en `salidas/verde.txt`, 135/135 en 5 archivos sin Git. Tras cada cruce la instantánea queda en `consumida: false`, sin consultar de nuevo la vigencia ni observar, anotar o transportar. El proxy correcto pasa a `consumida: true`, con una observación, un resultado confirmado y un transporte. El segundo intento falla. Cuando ambos destinos están permitidos, el cambio de destino consume la marca y falla el cotejo sin observarla.
- El contexto asíncrono usa un conjunto privado por llamada derivado de la copia congelada. Al terminar se vacía para que una tarea hija tardía no use permisos. Al volver se recupera el ámbito anterior. Sin contexto sigue disponible el consumo directo. La comprobación y retirada son síncronas, sin leer instantáneas ni reinsertar. Entre dos llamadas legítimas concurrentes y la reentrada hay un solo éxito. Revocación o excepción en vigencia dejan la marca sin consumir en el historial pero retirada de pendientes, con cero usos posteriores.
- Verificación global en `salidas/verificar.txt` con Postgres Docker temporal en 127.0.0.1:5433. Pasaron 91 archivos y 2902 pruebas, con 4 omitidas, 99,68 % de sentencias y 98,72 % de ramas. jscpd informa de un clon previo entre cache/migrate.ts e indice/cargar.ts. El lint documental avisa de los topes de CLAUDE.md (40/40) y DECISIONES.md (30/30).

### Mutación por fuente

Cotejo de cada fuente con el campo source de los informes JSON de las dos tandas. Se excluyen errores de compilación. Solo Killed cuenta en el numerador.

| Fuente | Eliminados / puntuables | Agotados | Nota |
| --- | ---: | ---: | ---: |
| registro.ts | 22/22 | 0 | 100 % |
| puerta.ts | 42/42 | 0 | 100 % |
| proxy.ts | 78/82 | 0 | 95,12 % |
| autorizaciones.ts | 25/25 | 0 | 100 % |
| conciliacion.ts | 59/59 | 0 | 100 % |

En proxy.ts sobreviven cuatro mutantes. Los mensajes de las líneas 38 y 42 se sustituyen por un error común. Vaciar los bloques de captura en 57 y 67 devuelve undefined, que tampoco supera la comprobación de vigencia ni confirma el transporte.

## Órdenes ejecutadas

Órdenes agrupadas por paso. Salidas en `tmp_codex/salidas/`. Se usaron `TMPDIR="$PWD/tmp_codex"`, `N8N_PESADO_DIR="$TMPDIR/pesado"`, `pnpm_config_verify_deps_before_run=false` y `pnpm_config_offline=true`. Los procesos de pruebas tuvieron límite de `timeout -k 4s 275s`. D designa `docs/encargos/RECIBOS/20261216_G-SALIDA-RED-DESTINOS` y P el repositorio principal.

| Orden | Código y resultado |
| --- | --- |
| `mkdir -p tmp_codex/salidas`, `pwd`, `git status --short --branch` | 0 cada una, inicio limpio |
| Lectura filtrada con context-mode, `wc`, `grep`, `sed`, `head`, `tail`, `rg` y `git apply --stat "$D/codex.diff"` sobre instrucciones, skills, documentación, recibo, fuentes, pruebas y configuración | 0 en las consultas resueltas |
| `cd "$P" && pjm brief` y `pjm search "G-SALIDA-RED"` desde el principal | 0 en las consultas filtradas |
| `node -v`, `pnpm -v`, `command -v` para las herramientas | 0 |
| `ls -ld node_modules` | 1, faltaban dependencias locales |
| `cmp pnpm-lock.yaml "$P/pnpm-lock.yaml"`, `cp -Rc "$P/node_modules" node_modules` | 0 y 0, copia local con el mismo lockfile |
| `find node_modules/next/dist/docs` y consulta del runtime de Next | 0, tras corregir la ruta inicial 01-app inexistente (grep 2) a app/api-reference/edge.md |
| `shasum -a 256 -c -` con el SHA256 indicado | 0 |
| `git apply --check "$D/codex.diff"`, `git apply "$D/codex.diff"` | 0 y 0 |
| `docker ps --format '{{.Ports}}'` filtrado por 5433 | 1 en context-mode por denegación del socket, 0 por CLI |
| `nc -z -w 2 127.0.0.1 5433` | 0 |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/salida` | 1 en rojo, 1 al ampliar aislamiento y 0 en verde |
| `pnpm typecheck` | 2 en rojo y 0 en verde |
| `pnpm verificar --sin-mutantes` | 0 |
| `node herramientas/saber.mjs lint` | 0, 29 páginas |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/salida/registro.ts,src/salida/puerta.ts,src/salida/proxy.ts` | 0 |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/salida/autorizaciones.ts,src/salida/conciliacion.ts` | 0 |
| `cp reports/mutation/mutation.json` a salidas/mutacion1.json y salidas/mutacion2.json y cotejos con `node` en context-mode | 0 por tanda |
| `docker compose -p n8njuridico … exec -T db … psql` y repetición con `docker-compose` para contar bases verif_* en postgres | 125 por falta del subcomando y 0 con el ejecutable del proyecto. Se contaron 19 bases temporales en el clúster compartido. No se puede atribuir su procedencia solo por el total. No hice borrados manuales. |
| `git diff --check` y `git status --short` | 0, nueve archivos versionados permitidos, sin commit |

Siguiente paso: revisión D32 por el coordinador antes de integrar. Quedan para otros tramos el transporte HTTPS y las reservas económicas.
