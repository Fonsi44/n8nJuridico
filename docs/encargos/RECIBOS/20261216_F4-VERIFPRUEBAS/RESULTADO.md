# F4-VERIFPRUEBAS · Pedido 225604 · c1f93bee

## Skills usadas

- `superpowers:using-superpowers` para identificar las reglas aplicables al ejecutor.
- `superpowers:test-driven-development` para reproducir los falsos verdes, comprobar cada rojo con el nuevo test y repetir con el original.
- `superpowers:verification-before-completion` para verificar el fichero, la suite, los bytes y el alcance del diff antes de cerrar.

## Bloqueado

Nada pendiente. Context-mode no pudo acceder al socket de Docker en la primera sonda. La terminal ordinaria autorizada pudo ejecutar el mismo comando. Se mantuvieron el verificador, el gestor de la cola compartida, sus variables y los permisos. Las salidas se analizaron con context-mode.

## Cambiado

- `tests/pipeline/verificador.test.ts` sustituye siete expresiones por igualdad literal de las nueve líneas enviadas, ajusta la cota UTF-8 y valida el esquema de la petición con Zod.
- `tmp_codex/RESULTADO.md` recoge el contraste, los controles y la verificación.

## Encontrado

La expectativa es un literal independiente en el test de petición. No normaliza el texto. Las variantes se aplicaron en memoria mediante un plugin de Vitest sin escribir en producción. Se seleccionaron solo los dos casos afectados para estas sondas. Cada fila usa el par `[system, jsonSchema]` serializado en ese orden.

| Cambio en memoria | Bytes | Antes | Con las nuevas pruebas |
| --- | ---: | --- | --- |
| Quitar la primera frase y el espacio siguiente | 1535 | 2 pasan | Falla la igualdad |
| Añadir `!` al final | 1571 | 2 pasan | Fallan igualdad y cota |
| Sustituir el primer `solo` por `todo` | 1570 | 2 pasan | Falla la igualdad |
| Original, 9 líneas | 1570 | — | 2 pasan |

`assert.isDefined` estrecha el esquema capturado. Se conservan las comprobaciones estructurales. `z.fromJSONSchema(jsonSchema).safeParse` rechaza el objeto histórico de 4096 caracteres en motivo. La sonda independiente confirmó que la única ruta con error es `motivo`. Con los mismos valores de responde, refs y fragmento pasan total, parcial, corrección, falta hecho y sin apoyo. `VerificacionSchema.safeParse` acepta el histórico. Siguen pasando el parseo y la renumeración de la evidencia por la vía pública.

Solo cambió el test en el diff (+22, −12). Sin cambios preparados, producción, dependencias, proveedores reales ni mediciones de gasto. El almacén de pnpm coincide con el del principal en ambos `node_modules/.modules.yaml`. No se necesitó instalación. Se usó Postgres temporal del verificador en 127.0.0.1:5433 y se conservó la configuración de cola heredada.

## Órdenes ejecutadas

En cada shell, antes de las órdenes, rc 0.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
export TMPDIR="$PWD/tmp_codex"
```

- Preparación y control de entorno, rc 0 en `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short --branch`, `git log -1 --oneline` y la comprobación siguiente, repetida antes de las pruebas.
  ```sh
  test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
  ```
- Inspección local con context-mode, rc 0 en las tandas de lectura y filtrado con `wc`, `cat`, `grep`, `sed`, `awk`, `head`, `tail`, `find`, `ls`, `command -v`, `env` y `cut`. Se revisaron AGENTS.md, docs/README.md, trampas-encargos.md, REVISION.md de F4-VERIFICADORC, skills, guía Vitest instalada, test, fuente, tipos, scripts, Postgres y cola. La primera búsqueda de storeDir sin comillas no encontró coincidencias. La lectura con la clave entrecomillada verificó el almacén.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm precheck tests/pipeline/verificador.test.ts`, rc 0, sin avisos. `node -v`, `pnpm --version`, consulta de scripts con `node -p` y comprobación de `startVitest` con `node --input-type=module`, rc 0 en cada orden. Node 24.22.2 y pnpm 12.8.1.
- Las sondas se lanzaron una por orden con el prefijo siguiente y código en memoria. Cada identificador corresponde a `tmp_codex/salidas/<identificador>.txt`. Tiempos de pared en segundos enteros.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --input-type=module -e "$sondaVitest" "$variante"
```

La sonda usó `startVitest` sobre el fichero con el patrón `acota motivo solo|pide motivo cerrado`. Tras las primeras ejecuciones se desactivó la caché de Vitest en la sonda y se añadió una comprobación del tamaño de cada variante en la captura. El contraste de la tabla anterior usa las repeticiones.

| Orden | Variante | rc | s |
| --- | --- | ---: | ---: |
| base-omision (context-mode, permiso Docker) | omision | 1 | 0 |
| base-omision-cli | omision | 0 | 2 |
| base-insercion | insercion | 0 | 2 |
| base-sustitucion | sustitucion | 0 | 2 |
| antes-omision | omision | 0 | 2 |
| antes-insercion | insercion | 0 | 2 |
| antes-sustitucion | sustitucion | 0 | 2 |
| tdd-omision | omision | 1 | 3 |
| tdd-insercion | insercion | 1 | 2 |
| tdd-sustitucion | sustitucion | 1 | 2 |
| tdd-original | original | 0 | 4 |

- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts`, rc 0, 2 s. 35/35 en 1 fichero. Salida focal.txt.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, rc 0, 49 s. Tipos, lint, cobertura y duplicados en verde. 92/92 ficheros, 3564 pruebas aprobadas, 4 omitidas, 0 fallos. Cobertura global de sentencias 99,70 %, ramas 98,81 %, funciones 99,64 % y líneas 99,92 %. Salida general.txt.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --import tsx --input-type=module -e "$control"`, rc 0, 2 s. Doble de complete, una llamada, 9 líneas, 1570/1535/1571/1570 bytes, único error en motivo, lectura correcta y 5/5 controles. Salida control.txt.
- `git diff --stat`, `git diff --numstat`, `git diff --cached --numstat`, `git status --porcelain`, `git diff --check` y `git diff --cached --check`, rc 0 cada una, menos de 1 s por orden. Sin errores de espacios.

Siguiente paso: auditar el cambio de pruebas e integrarlo desde coordinación.
