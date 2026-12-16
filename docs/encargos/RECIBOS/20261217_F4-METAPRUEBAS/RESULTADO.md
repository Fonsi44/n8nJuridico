# F4-METAPRUEBAS · Pedido 000444

## Skills usadas

- `superpowers:using-superpowers` para identificar las instrucciones aplicables al encargo.
- `superpowers:test-driven-development` para probar el oráculo con tres alteraciones en memoria y retirarlas antes del verde.
- `superpowers:verification-before-completion` para verificar el archivo final, la suite acumulada y el diff.

## Bloqueado

Ningún bloqueo pendiente. Context-mode recibió una denegación de acceso al socket Docker de Colima. Repetí la orden en la terminal ordinaria autorizada y mantuve la cola compartida y su entorno. Analicé los registros con context-mode.

## Cambiado

- `tests/eval/run.test.ts` añade una prueba integrada en serie con dos casos, tres réplicas solicitadas y cierre en la primera por código 2.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones del encargo.

## Encontrado

El cliente falso entrega el mismo texto privado ilegible dos veces. Cada petición pasa por el limitador y el adaptador de Anthropic con su propia identidad. La abstención conserva `error.causa`. Cada reserva liquida un cargo, respectivamente de 37 y 19 tokens de salida, sin `release`. Tras comprobar el cargo completo, el almacén cambia el valor a 900 para detectar una captura tardía.

Los tres controles temporales dieron rojo en las aserciones previstas.

- Clonar la petición al entregarla al proveedor produjo dos filas `no_disponible`.
- Invertir únicamente las filas de una copia del definitivo conservó tamaño y contadores. Falló `toStrictEqual` al recibir primero `end_turn/19`.
- Vaciar únicamente las filas de una copia del pendiente dejó cero filas para dos causas. Falló la comprobación de longitud al conciliar.

En verde, el doble de `rm` leyó el pendiente antes de delegar el borrado original. Se restauró en `finally` antes de limpiar. El definitivo se leyó desde disco. Ambos coincidieron con el lote, el nombre de archivo y la réplica 1 de 3. Se contrastó cada texto por separado con la misma lista literal ordenada, sin ordenar las filas ni comparar la etiqueta del resumen.

| Archivo | Casos en orden | Filas disponibles en orden | Ilegible / esquema / indeterminado | Causas propias | Marca privada |
| --- | --- | --- | --- | --- | --- |
| Pendiente | caso-0, caso-1 | max_tokens/37, end_turn/19 | 2 / 0 / 0 | 2 | Ausente |
| Definitivo | caso-0, caso-1 | max_tokens/37, end_turn/19 | 2 / 0 / 0 | 2 | Ausente |

La prueba cubre #0281, #0282 y #0283 con datos sintéticos. No permite atribuir los fallos históricos. Se conservaron las pruebas de historiales y límites. Sin cambios en producción, instalaciones, servicios externos ni Stryker.

## Órdenes ejecutadas

Cada shell exportó `COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true` y `TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0`. Se comprobó antes de cada tanda la ausencia de archivos y enlaces `.env.local` en la raíz y en `web/`. El verificador gestionó el Postgres Docker temporal en 127.0.0.1:5433.

| Orden | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| `mkdir -p tmp_codex/salidas` y comprobación inicial de entorno, dependencias y estado | 0 | <1 s | Dependencias presentes, árbol limpio |
| Lectura local con context-mode mediante `grep`, `sed`, `head`, `tail`, `find`, `wc` y `node -p` | 0 | <1 s por consulta | Reglas, skills, revisión, sonda, pruebas, adaptador y verificador |
| `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` | 0 | <1 s | Sin configuración local |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'atribuye por caso'` | 1 | 0 s | Context-mode sin acceso a Docker, `salidas/rojo.txt` |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'atribuye por caso'` | 1 | 6 s | Terminal, 3 fallos esperados y 156 omitidas por filtro, `salidas/rojo-terminal.txt` |
| `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts` | 0 | 8 s | 157/157, `salidas/focal-verde.txt` |
| `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | 0 | 57 s | Tipos y lint correctos. 93/93 archivos, 3599 pruebas superadas, 4 omitidas, 0 fallos. Cobertura de líneas del 99,93 %. Duplicación del 0,11 % en dos pares ajenos al cambio. Véase `salidas/verificacion.txt` |
| `git diff --check` | 0 | <1 s | Sin avisos |
| `git diff --cached --check` | 0 | <1 s | Sin avisos |
| `git status --short`, `git diff --stat` y `git diff --numstat` | 0 | <1 s por consulta | Solo `tests/eval/run.test.ts` en el diff, 78 altas y 3 bajas |

Siguiente paso: coordinación puede auditar la prueba y el recibo para integrar F4-METAPRUEBAS.
