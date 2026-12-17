# F4-PALANCASUD

## Skills usadas

- `superpowers:test-driven-development` para reproducir el acceso a trim y el consumo de contadores revocados sobre UC antes de corregir la fuente.
- `superpowers:verification-before-completion` para comprobar el focal, la verificación general, la mutación y la conciliación.

## Bloqueado

Nada pendiente. Context-mode no tuvo acceso al socket de Docker. La terminal ordinaria autorizada permitió ejecutar las órdenes con el Postgres efímero del verificador. Dos esperas de cola agotaron su límite de 280 s antes del verde focal.

## Cambiado

- `eval/observacion-articulo.ts` valida la respuesta del planificador y protege la entrega de los recuentos en los dos brazos.
- `tests/eval/observacion-articulo.test.ts` añade la matriz por intento, los espías sin sustitución del transporte, la reproducción con par UTF-16 y los contadores inválidos o revocados.
- `tmp_codex/RESULTADO.md` recoge los controles, la procedencia y las comprobaciones.

## Encontrado

### Conciliación de partida

HEAD `2614ca2c`. La versión 4 coincide con HEAD y con el sello de UC, último cambio `5fffefac`, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. La consulta de #0180 no encontró coincidencias en pjm. Apliqué la aclaración del documento sellado. No se ejecutó el cribado ni se consultó proveedor, copia o base real. Estas pruebas sintéticas no acreditan mejora jurídica ni autorizan medición.

El SHA-256 de `tmp_codex/salidas/mesa16/codex.diff` es `2830fc547f4c109b1087dc5a30e86f5d591e5db4c0571e1f96f150e7f4c582b9`. Cinco secciones. Las dos permitidas ya estaban preparadas, sin cambios de trabajo, con blobs `0795437d63978807654e9fff3b4fb815f440e646` y `d638a29ace336b5e551747234a8f4dbec497741f`. La comprobación inversa filtrada dio 0. No apliqué parches previos ni toqué las tres secciones de RECIBOS de UB o el índice. Se mantienen los puntos 1–10 y sus regresiones. El rojo de esta reparación parte de UC.

### Fronteras

- En `eval/observacion-articulo.ts:132–137`, al resolver cada complete se comprueba vigencia y luego cadena primitiva bien formada, antes del ordinal, SHA-256 y parsePlan. El transporte conserva su validación en `eval/plan-congelado.ts:109–113`. Los espías de prueba comprueban que el dato rechazado no llega al analizador ni al cálculo de la huella necesaria para insertar el ordinal. El recibo inválido queda sin pares. Se conserva el segundo intento de texto ilegible y el plan por defecto si ambos lo son.
- En `eval/observacion-articulo.ts:148–157`, leer comprueba vigencia antes y después de esperar y copia antes del primer consumidor. Lo usan query (164) y las tres lecturas de la vista (177, 182, 187). La copia (43–91) solo reconstruye datos propios y rechaza proxies, ciclos y marcas detectables con los predicados intrínsecos utilizados. JavaScript no ofrece un detector general de campos privados ni de todo objeto exótico disfrazado. La garantía comienza al resolver la promesa. La asimilación de un thenable de nivel superior pertenece al propio contrato asíncrono.
- En `eval/observacion-articulo.ts:236–250` se fijan los dos métodos de recuento y se comprueba vigencia antes de delegar y al resolver. En UC un resultado pendiente podía llegar a la comprobación numérica tras cerrar. Se mantiene una sola validación de entero seguro no negativo, sin coerción, en `eval/run.ts:204–222`. El transporte de `eval/plan-congelado.ts:121–146, 203–215` conserva la gestión de contador_tokens y el corte etapa_busqueda. El observador rechaza la traza inválida al guardar (210–211).

## Órdenes ejecutadas

En cada shell se desactivó la red de Corepack, npm y pnpm, con GITHUB_ACTIONS=false, N8N_LIVE=0, TMPDIR del worktree en tmp_codex y comprobación de ausencia de .env.local en raíz y web (rc 0). Sin instalación. Salidas bajo `tmp_codex/salidas/`. Se mantuvieron el gestor, los permisos y las variables de la cola compartida.

### Preparación y lecturas

| Orden o grupo de consultas repetidas | rc | Resultado |
|---|---:|---|
| `ctx_resume`, `pwd`, `ls`, `which node pnpm timeout pjm`, `node -v`, `wc -l` | 0 | Worktree propio y dependencias disponibles, Node 24.22.2. |
| `git status --short`, `git rev-parse --short HEAD`, `git log -1`, `git diff HEAD --stat -- docs/evidencia`, `git ls-files -s`, `git diff --quiet`, `git diff --cached --stat`, `sha256sum` | 0 | Sello y preparación comprobados antes del cambio. |
| `git apply --reverse --check --include='eval/observacion-articulo.ts' --include='tests/eval/observacion-articulo.test.ts' tmp_codex/salidas/mesa16/codex.diff` | 0 | Solo comprobación de compatibilidad. |
| `head`, `tail`, `grep`, `git grep`, `cut`, `sed`, `awk`, `cat`, `wc` con filtros en context-mode | 0 en las consultas agrupadas | Reglas, skills, guía de Vitest, evidencia, D3/D32/D33, páginas de conocimiento, mesa y recibo UC, referencias de código, pruebas, configuración y resúmenes de salidas. Las búsquedas sin coincidencias dentro de tuberías no producen datos. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "0180"` y `pjm brief` desde el mismo principal | 0 en las tuberías | Solo consulta. |
| `node -e` para comprobar el prototipo de Hash | 0 | El espía observa el método real. |
| `node -r tsx/cjs tmp_codex/salidas/mesa16/sondaUC17.cjs` antes y después | 0 y 0 | ErrorOrdenArticulo y cierre inválido en ambos. Las lecturas de trim pasan de 1 a 0. |
| `date`, `node herramientas/pesado.mjs estado` | 0 | Espera en la cola compartida. |
| `ps -p 93498,92910 -o pid,etime` en context-mode y `ps -p 92910,1110 -o pid,etime,stat,comm` en terminal | Sin filas en la primera consulta agrupada, 1 en la segunda | La terminal denegó ps. Se usó el estado del gestor. |

### Focal y TDD

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/observacion-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`

| Salida | rc | Tiempo total | Resultado |
|---|---:|---:|---|
| rojo-ctx.txt | 1 | <1 s | Acceso al socket denegado. Se continuó en terminal, con salidas filtradas en context-mode. |
| rojo.txt | 1 | 3 s | 217 verdes y 4 rojos sobre UC, una lectura de trim en cada posición y comprobación numérica tras el cierre en ambos brazos. |
| rojo-matriz.txt | 1 | 3 s | Tras separar los casos, 217 verdes y 12 rojos antes de tocar la fuente. A los cuatro anteriores se sumaron ocho llegadas indebidas a Hash.update, en ambos intentos. |
| verde.txt | 124 | 280 s | Espera de turno, sin resultado de Vitest. |
| verde2.txt | 124 | 280 s | Igual, sin modificar la cola. |
| verde3.txt | 0 | 49 s | 3 archivos, 229/229 pruebas, Vitest 673 ms. Las rutas de fallo sintético emitieron 10 eventos genéricos error_inesperado, sin los señuelos buscados. |

### Verificación y mutación

`timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`

`verificar.txt` dio rc 0 en 49 s. Tipos y lint verdes. 95 archivos, 3841 pruebas superadas y 4 omitidas, Vitest 39,92 s. Duplicados dentro del límite, dos clones sin mención del archivo del encargo. Lectura de coverage-final.json mediante `python3` rc 0, con 175/176 sentencias, 43/44 funciones y 73/73 ramas en la fuente. Queda sin ejecutar la función prohibido de la línea 107.

`timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/observacion-articulo.ts`

`mutar.txt` dio rc 0 en 106 s, 102 s de Stryker. Una fuente completa, sin tramos, 101 pruebas iniciales. `node --input-type=module` con Instrumenter 10.1.1 local y mutate true solo para la fuente dio rc 0 y generó `inventario-ud.json` en salidas. Dos consultas `python3` con Counter sobre ese inventario y reports/mutation/mutation.json dieron rc 0. Fuente idéntica y 325/325 coincidencias por archivo, inicio y fin en línea y columna, operador, reemplazo y multiplicidad al pasar de base cero a uno.

167 errores de compilación, 143 muertos por pruebas, 14 supervivientes, 0 sin cobertura y 1 agotado (id 95, línea 96). Stryker informó 91,14 %. **Neto 143/158 = 90,51 %**, con el agotado solo en el denominador. Murieron los tres mutantes compilables de las líneas 134 y 242. El umbral es 85 %.

### Conciliación final

`git diff --check` y `git diff --cached --check` por separado dieron rc 0 y 0. `git status --short`, `git diff --stat`, `git diff --numstat`, `git ls-files --stage` y `git diff --cached | sha256sum` dieron rc 0. Solo constan los dos archivos permitidos en AM, con +14/−3 y +90/−2 respecto a UC. El SHA-256 del diff preparado se mantuvo en `26239b1bf426618e63d3dccdf6ddb44ada822e15b616c6913dfd1eb760198574`. Sin commit.

Siguiente paso: auditar UD sobre las dos secciones acumuladas y repetir la sonda antes de integrar.
