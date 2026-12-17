# F4-PALANCASUE · Validación del contador

## Skills usadas

- `superpowers:test-driven-development` para reproducir el fallo sobre UD en ambos brazos antes de tocar la fuente y comprobar el verde con los mismos casos.
- `superpowers:verification-before-completion` para revisar los resultados, conciliar el inventario completo y comprobar ambos diffs.
- Revisé la aplicabilidad de las skills locales. El coordinador se encarga de preparar e integrar. Para Codex el cierre se documenta aquí.

## Bloqueado

Nada pendiente. Context-mode carecía de acceso al socket de Docker y de escritura en la cola compartida. La terminal ordinaria autorizada permitió ejecutar las mismas órdenes. Una espera de cola agotó los 280 s antes del rojo. El reintento conservó gestor, permisos y variables.

## Cambiado

- `eval/observacion-articulo.ts:243` exige entero seguro y después valor no negativo con cortocircuito tras comprobar vigencia y antes del retorno asíncrono de ambos contadores. Lanza el RangeError pedido.
- `tests/eval/observacion-articulo.test.ts:394–448` añade el ataque con la promesa ya resuelta, la omisión del contador con texto corto y los recuentos válidos 0 y 1 con texto largo en ambos brazos.
- `tmp_codex/RESULTADO.md` recoge comprobaciones, decisiones y límites.

## Encontrado

### Identidad y compatibilidad

HEAD `57649ae7`. Cribado v4 idéntico al sello de `5fffefac` y al del recibo UD, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. La búsqueda de #0180 en projectmem no devolvió coincidencias. Se tomó la aclaración de v4.

Las dos altas ya estaban en el índice. El SHA-256 del diff preparado coincide antes y después con `20261217_F4-PALANCASUD/codex.diff`, `0cef5b9bfb2ae980b44b40011987efdf4cf1cb2644d6f06c73592b14e40f1e81`. La comprobación inversa inicial pasó. No reapliqué parches. Frente a la base UD `2614ca2c`, de los módulos cotejados solo cambió en `eval/run.ts` la referencia al máximo de salida del verificador. El tramo de contarEntrada y limitarEntrada coincide byte por byte.

El diff sin preparar sobre UD tiene dos fragmentos, una línea sustituida en la fuente y 55 líneas de pruebas añadidas. Se conservan 1–11 y todas sus regresiones. Frente a HEAD solo aparecen las dos altas de 314 y 877 líneas. No se modificó el índice. SHA-256 finales en el mismo orden que en Cambiado, sin incluir el recibo.

- `633160b1b68df90c11d11a9cd6e5af357d52259469d415c53bc06f31feb52029`
- `5e92cccd693d608a2b97e2dfb306e1f153f688ba60ec24e19d9d4ff82ebf78ca`

### Frontera del contador

En UD, al resolver la promesa del adaptador con el objeto se consultaba el getter then añadido después de resolver la promesa externa. Podía sustituir el recuento por 1. UE valida tras el await y vigente, sin leer propiedades ni convertir el valor. La garantía comienza al recibirlo. No controla cómo el contador externo forma o resuelve su promesa. La prueba usa una función ordinaria en el brazo atacado. Para artículo se completa y cierra antes el control. Con texto largo se exige una llamada, cero lecturas, ErrorOrdenArticulo y cierre inválido. Con texto corto se completa el par sin llamar al contador atacado. Se mantienen los casos de negativo, fracción, entero inseguro, conversión observable y resolución tardía.

Ruta interna sin exponer ganchos. En `eval/run.ts:204–215` contarEntrada captura el RangeError y genera el fallo con sitio `contador_tokens` y clase RangeError. limitarEntrada (218–225) solo cuenta por encima de la estimación de 95 000 y el fallo precede al corte normal. `eval/plan-congelado.ts:133–139` registra el sitio y relanza. `src/pipeline/run.ts:353` conserva la causa en la abstención. `eval/par-articulo.ts:40–50,101–112` clasifica fallo y fin inválido. `eval/plan-congelado.ts:204–207` invalida y llama a guardar. El observador rechaza esa traza en la línea 212, antes de la comprobación posterior de la línea 213 de plan-congelado. Al exterior solo llega ErrorOrdenArticulo y la sesión queda liberada con cierre inválido (261–266, 285–286).

La copia heredada descarta proxies y las marcas reconocidas por los predicados intrínsecos de node:util/types enumerados en las líneas 43–49. Un objeto con campos privados o estado interno sin predicado reconocible puede parecer plano tras cambiar su prototipo. Solo se reconstruyen los datos propios admitidos. No existe aquí detección universal de objetos exóticos.

Solo dobles sintéticos y Postgres temporal del verificador. Sin instalación, red externa, API, ensayo, copia real ni gasto. Estas pruebas no acreditan mejora jurídica ni autorizan medición.

## Órdenes ejecutadas

Cada shell comenzó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0`, `export TMPDIR="$PWD/tmp_codex"` y la comprobación de ausencia de archivos y enlaces .env.local en raíz y web (rc 0). Node 24.22.2 y pnpm 12.8.1. El almacén de ambas instalaciones coincide en `/Users/fonsi/Library/pnpm/store/v11`. Salidas de ejecución en `tmp_codex/salidas/`. Tiempos de pared en segundos, incluida la espera. Los diagnósticos de lectura repetidos se agrupan por orden.

### Preparación y lecturas

| Órdenes | rc | Comprobación |
|---|---:|---|
| `ctx_resume`, `pwd`, `git status --short`, `ls`, `wc -l`, `command -v timeout`, `node -v`, `pnpm -v`, `env` filtrado | 0 | Worktree, herramientas y dependencias presentes. |
| `head`, `tail`, `grep`, `awk`, `sed`, `cat`, `find`, `nl`, `cut` en context-mode | 0 | AGENTS, mapa, skills, guía Vitest de Next, evidencias, D3/D32/D33, páginas indicadas, UD, propuesta y reglas de mesa, sonda, fuentes, pruebas, cola, configuración, instrumentador y salidas. |
| `pjm brief`, `pjm search "0180"`, `pjm precheck eval/observacion-articulo.ts` desde el principal, consultas filtradas | 0 | Solo lectura. |
| `git log -1`, `git rev-parse --short HEAD`, `git diff --exit-code 5fffefac -- docs/evidencia/2026-12-14-cribado-articulo.md`, `shasum -a 256`, `git diff --cached | shasum -a 256`, `git apply --reverse --check "$u/codex.diff"` | 0 | Sello e identidad. u es el directorio del recibo UD. |
| `git diff --name-only 2614ca2c HEAD` acotado a las dependencias, `git diff -U0 2614ca2c HEAD -- eval/run.ts`, `git show 2614ca2c:eval/run.ts` y comparación filtrada con SHA-256 | 0 | `git diff --exit-code` entre esas bases para eval/run.ts da 1 por los dos cambios descritos, filtro de cabeceras rc 0. |
| `date`, `node herramientas/pesado.mjs estado` | 0 | Seguimiento de cola sin modificarla. |
| `apply_patch` para pruebas, ajuste de aserción antes del rojo, guarda tras el rojo y recibo | 0 | Solo archivos permitidos. |

### Rojo y verde

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/observacion-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`

| Salida | rc | s | Resultado |
|---|---:|---:|---|
| ue-rojo.txt | 1 | 0 | Socket Docker denegado en context-mode. |
| ue-rojo2.txt | 124 | 280 | Espera de cola en terminal. |
| ue-rojo3.txt | 1 | 181 | 231 verdes y 2 fallos de UE. Ambos brazos resolvían sin ErrorOrdenArticulo. Una lectura en control y cierre válido en artículo. Vitest 778 ms. |
| ue-verde.txt | 0 | 2 | 233/233, 3 archivos. Vitest 580 ms. |

`timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- env GIT_DIR=/nonexistent node -r tsx/cjs tmp_codex/salidas/mesa16/sondaUDL17.cjs`

| Salida | rc | s | Resultado informativo |
|---|---:|---:|---|
| ue-sonda-rojo.txt | 1 | 0 | EPERM en la cola desde context-mode. |
| ue-sonda-rojo2.txt | 0 | 1 | UD dio una lectura y cierre válido en cada brazo. |
| ue-sonda-verde.txt | 0 | 2 | UE dio ErrorOrdenArticulo, cero lecturas y cierre inválido en cada brazo. |

### Verificación y mutación

`timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`

`ue-verificacion.txt`, rc 0 en 50 s. Tipos y lint correctos, 95 archivos, 3850 pruebas superadas y 4 omitidas, Vitest 41,58 s. Cobertura global de líneas 99,91 %. jscpd completado con dos clones dentro del límite.

`timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- env GIT_DIR=/nonexistent node --input-type=module` con Instrumenter 10.1.1 local sobre la única fuente completa, rc 0 en 71 s. Generó `inventario-ue.json` y diagnóstico `inventario-ue.txt`.

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/observacion-articulo.ts`

`ue-mutar.txt`, rc 0 en 129 s, 92 s de Stryker y 105 pruebas iniciales. `python3` con Counter contra `reports/mutation/mutation.json`, rc 0. Fuente idéntica, 335/335 coincidencias por archivo, inicio y fin en línea y columna de base cero a uno, operador, reemplazo y multiplicidad. Sin tramos, huecos ni sobrantes.

167 errores de compilación, 151 muertos por pruebas, 16 supervivientes, 0 sin cobertura y 1 agotado (id 95, línea 96). Stryker informó 90,48 %. **Neto 151/168 = 89,88 %**, con el agotado solo en el denominador. Umbral del 85 % superado. En la línea 243 sobrevivieron sustituir la comparación de signo por verdadero y vaciar el mensaje. La validación posterior también rechaza el negativo y el mensaje queda oculto por el contrato exterior.

`git diff --stat`, `git diff --cached --stat`, `git diff --stat HEAD`, `git diff -U0`, `git diff --name-only HEAD`, `git diff --cached --name-only`, `git diff --check`, `git diff --cached --check`, `test ! -e tmp_codex/RESULTADO.md` antes de crear el recibo y `git status --short` dieron rc 0.

Siguiente paso: auditar el cambio de la línea 243 y las pruebas añadidas sobre el índice UD antes de integrar.
