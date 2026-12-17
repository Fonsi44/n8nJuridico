# F4-PALANCASUC · Reparación acumulativa sobre UB

## Skills usadas

- `superpowers:test-driven-development` para reproducir los dos P2 contra UB y comprobar el cambio con el mismo focal.
- `superpowers:verification-before-completion` para cotejar los resultados, la mutación neta y los archivos.

## Bloqueado

Nada pendiente de ejecución. La terminal autorizada permitió verificar con Postgres efímero tras la denegación de acceso a Docker en context-mode.

## Cambiado

- `eval/observacion-articulo.ts` conserva la primera resolución de cada método y valida la cadena completa hasta null. Reconstruye datos propios por descriptores sin clonar originales.
- `tests/eval/observacion-articulo.test.ts` añade 35 casos a los 51 anteriores con el índice real y dobles sintéticos. Cubre ambas regresiones, precedencia, marcas internas, accesores, ciclos, alias y `__proto__`.
- `tmp_codex/RESULTADO.md` recoge comprobaciones, límites y conciliación.

## Encontrado

- Base `27fc07ca`. La versión 4 coincide con HEAD y con el sello del recibo UB, último cambio `5fffefac`, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. #0180 confirma el reintento solo tras parsePlan nulo.
- SHA-256 del diff UB y del índice inicial idénticos, `a317f5ef5610de13953de36abb02ffdef1a3575ac749a31d46dd88c2962f8e95`. La aplicación inversa en modo comprobación pasó. Sin diferencias desde la base de UB en los productores, la ruta de índice ni manifiesto y lockfile comprobados. Los dos archivos de UB ya estaban preparados. Conservé íntegros los casos U y UB y comprobé el rojo de UC sobre esa base. No reapliqué U ni recuperé QD, RD o SD.
- Rojo sobre UB. Una query propia o heredada delante de un proxy llegó a ejecutarse y permitió cerrar válido. La clonación leyó una vez el getter interior del Map disfrazado en entrada, vista y query, y también del Set. Los 179 casos del focal anterior siguieron verdes.
- En UC la primera resolución prevalece incluso ante otro descriptor más arriba. Se comprueba cada receptor antes de consultar descriptor o prototipo, sin atravesar proxies. El control sigue sin examinar el pool.
- La copia rechaza las marcas cubiertas por predicados intrínsecos seguros de Node, con independencia del prototipo aparente. Conserva el orden y las referencias compartidas ya reconstruidas. Rechaza referencias a ancestros en curso. Define datos propios incluso para `__proto__`. Los clonadores restantes reciben material interno.
- Límite de detección. JavaScript no ofrece una comprobación general de campos privados ni de todos los objetos exóticos. Una instancia sin marca detectable que tenga prototipo plano y solo datos propios admisibles puede pasar. Solo se reconstruyen esos datos, sin transportar estado privado. Se presupone el contrato asíncrono de los dobles. La resolución de una promesa de JavaScript puede asimilar el `then` del resultado raíz antes de entregarlo. La copia no consulta `then` anidados.
- Solo desarrollo sintético. Sin ensayo, llamadas externas ni gasto. Ninguna prueba acredita mejora jurídica ni autoriza medición.

## Órdenes ejecutadas

Cada shell comenzó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. Sin instalación, con las dependencias locales ya disponibles. Se mantuvieron el gestor, la cola compartida y sus variables. Tiempos de pared en segundos, incluida la cola. Salidas en `tmp_codex/salidas/`.

| Orden o grupo de consultas con el mismo resultado | rc | Resultado |
| --- | ---: | --- |
| `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3` | 0 | También antes de cada orden de verificación. |
| `pwd`, `git status --short`, `ls`, `command -v timeout pnpm node`, `wc -l` | 0 | Ubicación, estado y dependencias locales. |
| `shasum -a 256`, `git diff --cached \| shasum -a 256`, `git apply --reverse --check` del diff UB, `git log -1`, `git show`, `git rev-parse --short HEAD`, `git diff --stat 81931a8f HEAD -- …` | 0 | Identidad, sello y compatibilidad. |
| `ls node_modules/next/dist/docs/01-app/02-guides/*vitest*` y búsqueda de decisiones como títulos | 1 | Ruta y formato distintos. |
| `find node_modules/next/dist/docs/ -iname '*vitest*'`, `head`, `tail`, `grep`, `awk`, `sed`, `cut`, `cat` | 0 | Lectura filtrada de reglas, skills, guía Vitest, documentación, decisiones en tabla, recibo, mesa, sonda, código, pruebas, configuración y registros mediante context-mode. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search cribado` | 0 | Consulta de #0180 y su resolución. |
| `node -p`, `node -e`, `node herramientas/pesado.mjs estado`, `date` | 0 | Node 24.22.2, predicados disponibles y seguimiento de la cola. |
| `cat >> tests/eval/observacion-articulo.test.ts` y `python3` para la fuente tras el rojo | 0 | Dos ediciones separadas. |

### Focal

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/observacion-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`

| Salida | rc | Tiempo | Resultado |
| --- | ---: | ---: | --- |
| rojo.txt | 1 | <1 s | Docker denegado en context-mode, sin pruebas. Se usó la terminal autorizada con los mismos ajustes. |
| rojo-cli.txt | 1 | 18 s | 18 rojos esperados, 196 verdes en 3 archivos. |
| verde.txt | 0 | 162 s | 214 pruebas verdes en 3 archivos. |

### Verificación general

`timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`

`verificar.txt` terminó con rc 0 en 161 s. Pasaron tipos, lint, cobertura y control de duplicados. 95 archivos, 3800 pruebas superadas y 4 omitidas. En la fuente, 168/169 sentencias, 41/42 funciones y 71/71 ramas. La única línea sin ejecutar es la función de rechazo `prohibido` de la línea 107. Los dos duplicados detectados corresponden a otros archivos.

### Mutación focal

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/observacion-articulo.ts`

`mutar.txt` terminó con rc 0 en 276 s incluida la cola compartida. Stryker empleó 85 s y ejecutó 86 pruebas iniciales. Fuente entera de una vez. No hubo tramos.

| Orden | rc | Resultado |
| --- | ---: | --- |
| `node --input-type=module` con Instrumenter 10.1.1 local | 1 | En la primera consulta de inventario faltaba indicar el alcance del archivo a Instrumenter. |
| Misma consulta con `mutate: true` solo para la fuente del encargo | 0 | 315 mutantes en `tmp_codex/salidas/inventario.json`. |
| `python3` sobre coverage-final.json y cotejo con Counter sobre el inventario y reports/mutation/mutation.json | 0 | Cobertura confirmada y fuente idéntica. 315 de 315 coincidencias por línea y columna de inicio y fin, operador, reemplazo y multiplicidad. Cero sobrantes y cero ausentes. |

De 315 mutantes, 161 no compilaron. De los 154 puntuables, 139 murieron por pruebas, 14 sobrevivieron, 0 quedaron sin cobertura y 1 agotó el tiempo (línea 96). Stryker informó 90,91 %. **Neto 139/154 = 90,26 %**. El agotado sigue en el denominador y queda fuera del numerador. Supera el 85 % exigido.

### Conciliación

- `git diff --check` y `git diff --cached --check` dieron rc 0 por separado antes y después de terminar Stryker.
- `git status --short`, `git diff --numstat`, `git diff HEAD --numstat`, `git diff --cached --numstat`, `git diff --cached | shasum -a 256` y `shasum -a 256` de los dos archivos dieron rc 0. Solo los dos archivos previstos figuran AM. Los tres archivos sin seguimiento del recibo UB estaban al inicio y se conservaron. Índice intacto con UB (281 y 613 líneas). UC sin preparar suma 54 y retira 32 líneas de fuente, añade 121 líneas de pruebas sin retirar ninguna. Frente a HEAD quedan 303 y 734 líneas respectivamente. Sin commit ni cambios de rama.
- SHA-256 final de la fuente `d44d10fcef348f3d1bbc19c53d9aec5ca50d916760dd24e0bad0557b9863e581`.
- SHA-256 final de las pruebas `13f6905df6a8b71e743205f663366f86c4acf311af9fc159f58064d23de2bf85`.
- `cat > tmp_codex/RESULTADO.md` y comprobación de apartados con `grep` y `python3`, rc 0.

Siguiente paso: auditar en D32 los dos archivos completos del árbol de trabajo, incluidos los cambios UC sin preparar, antes de integrar.
