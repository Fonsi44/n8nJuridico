# F4-HECHOSE · Separar el deber jurídico del hecho acreditado

Base `305d1f25908d93805c1f7ff5eaa08a4d06848e19` en `codex/f4-hechos-e`. Comprobaciones locales superadas.

## Skills usadas

- `superpowers:test-driven-development` para el rojo de transporte y observación, el cambio mínimo, el segundo rojo y la adaptación de pruebas.
- `superpowers:verification-before-completion` para verificar el focal, la ejecución general, los informes por fuente y el alcance final.
- `cierre-de-sesion` en modalidad Codex para entregar este recibo al coordinador. Sin escribir en la memoria del principal.

## Bloqueado

Nada pendiente para la aceptación local. El primer intento con context-mode no pudo acceder al socket Docker. La terminal ordinaria autorizada permitió ejecutar las mismas órdenes con la cola compartida y Postgres temporal del verificador en 127.0.0.1:5433.

## Cambiado

- `src/pipeline/run.ts` pasa a V la pregunta original y los contenidos de usuario de los seis últimos mensajes, en orden.
- `src/pipeline/verificador.ts` fija el sistema pedido y serializa pregunta, turnos y seis campos por evidencia en el único mensaje de usuario.
- `eval/diagnostico-hechos.ts` valida la autónoma efectiva de P, clasifica al llegar a V, coteja V por separado y observa R e implicación con esa autónoma.
- `tests/pipeline/run.test.ts` contrasta ocho pares, procedencia de los hechos, ventana, firma, contradicciones, abstención y flujo hasta implicación.
- `tests/pipeline/verificador.test.ts` exige el literal completo, la semántica y la integridad del JSON incluso ante instrucciones o delimitadores simulados.
- `tests/eval/diagnostico-hechos.test.ts` separa los oráculos de P, V y R, coteja los ocho pares y altera la salida efectiva de P y la entrada de V.
- `tests/eval/articulo.db.test.ts` verifica una única evidencia y la igualdad estricta del texto íntegro en los tres cruces.
- `tests/eval/plan-congelado.test.ts` alarga la primera pregunta y comprueba una sola llamada al contador de control con el sistema de V en los tres ejemplos.

Conciliación de Git con la lista permitida, ocho archivos versionados modificados (+265/−45), cero cambios en el índice. Recibo en `tmp_codex/RESULTADO.md` y registros temporales en `tmp_codex/salidas/`. Sin cambios de rama, commits, integración ni envío.

## Encontrado

- La base contiene solo ENCARGO.md de D. Consulté RESULTADO.md y codex.diff del objeto local `d023fefb` como referencia, sin aplicar parches ni depender de otro worktree. Se conserva SERIES. Revisados B y C, #0146 y #0318.
- Las 136 filas mantienen sus etiquetas, trazas y resultados esperados. Los ocho pares aporta/inventa tienen la misma autónoma y evidencia y **0/8** mensajes iguales en V. Se conservan las comprobaciones de aislamiento, finalización inversa, SSE y respuestas alteradas. Los casos actuales del arnés carecen de historial. La prueba del pipeline incluye la frontera entre el sexto y el séptimo mensaje, con asistentes intercalados.
- El doble de firma usa la equivalencia expresa de la ficción. La obligación y sus consecuencias por sí solas dejan el hecho sin acreditar. El doble decide a partir de los datos recibidos. Una negativa ordinaria da `sin_evidencia` y una salida inválida da `llm_no_disponible`, ambas sin redactor.
- Sistema y esquema serializados en UTF-8 ocupan 1478 bytes, dentro de 1570. Sin cambios de juez, umbrales, batería, ejecutor, plan congelado de producto, instrumentación ni evidencias.
- Solo pruebas sintéticas. No acreditan mejora jurídica, conducta del modelo, cobertura de contestables, pérdidas por abstención ni reducción de P0. No se realizó ni se autoriza medición real. Sin red, proveedor, credenciales ni gasto. No se instalaron dependencias.

### Mutación neta por ejecución completa

Se cuentan únicamente Killed en el numerador. El denominador suma Killed, Survived, Timeout y NoCoverage. Los errores de compilación quedan fuera. Sin tramos, filtros de pruebas, exclusiones adicionales, omisión de estáticos ni combinación de ejecuciones.

| Registro | Pruebas iniciales | Inventario | Estáticos incluidos | CompileError | Killed | Survived | Timeout | NoCoverage | Neto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| mut-run | 1008 | 474 | 17 | 197 | 253 | 4 | 20 | 0 | 253/277 = 91,34 % |
| mut-ver | 1051 | 76 | 11 | 40 | 29 | 1 | 6 | 0 | 29/36 = 80,56 % |
| mut-diag | 40 | 382 | 0 | 144 | 212 | 21 | 0 | 5 | 212/238 = 89,08 % |
| mut-ver2 | 1051 | 76 | 11 | 40 | 35 | 1 | 0 | 0 | 35/36 = 97,22 % |

Aunque mut-ver terminó con rc 0, su neto no alcanzó el umbral. Repetí la fuente completa con `--timeoutMS 60000` por mutante, sin alterar el límite exterior. Los seis estáticos agotados murieron en el reintento y el resto mantuvo su estado. Certifica mut-ver2 por sí solo. En run se descuentan los 20 agotados, y los mutantes puntuables de la llamada modificada murieron.

Cada informe contiene solo la fuente indicada y coincide byte a byte con ella. Los totales coinciden con la instrumentación, con identificadores únicos. Se guardaron `*-informe.txt` y `*-inventario.txt` por registro. Se contó cada combinación de posición inicial y final, operador y reemplazo con su multiplicidad. Los dos inventarios de V son idénticos por cmp. SHA-256 de los inventarios serializados

- run · `61ddab20c886b36555edcea04423713e723a4c2601c3854780b70c811adef801`
- verificador · `e2154f2ceeff20bd0233a913ee4d9f2f2847a1751c2a6459b01ddfb4056b8a45`
- diagnóstico · `dbfa02b23a59fc680acd294ea5443832c1b7fde265df13750eb3fb796757ce70`

## Órdenes ejecutadas

En cada shell, desde la primera orden, se aplicó el entorno siguiente. Control de ausencia de archivos locales antes de las pruebas, rc 0. Se conservó el entorno heredado de la cola sin fijar gestor, directorio, titular ni procesos. Órdenes separadas con salida en `tmp_codex/salidas/<registro>.txt` y tiempos de pared en `tiempos.txt`, incluida la espera. Límite de 280 s con 8 s de gracia.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
export TMPDIR="$PWD/tmp_codex"
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
```

Órdenes de prueba identificadas en la tabla

```sh
# F
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/verificador.test.ts tests/eval/diagnostico-hechos.test.ts tests/eval/articulo.db.test.ts tests/eval/plan-congelado.test.ts
# G
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
# M1
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
# M2
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts
# M3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-hechos.ts
# M4
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts --timeoutMS 60000
```

| Registro | Orden | rc | s | Resultado |
|---|---|---:|---:|---|
| rojo | F en context-mode | 1 | 0 | Docker denegado antes de ejecutar pruebas |
| rojo-terminal | F | 1 | 4 | 18 fallos y 313 verdes. En los casos nuevos faltaba llegar a V por el término de búsqueda sintético |
| rojo2 | F | 1 | 3 | 18 fallos y 313 verdes. El doble intentaba interpretar el XML antiguo como JSON y el pipeline envolvía la excepción |
| rojo3 | F | 1 | 3 | Rojo confirmado, 18 fallos y 313 verdes. Captura XML con autónoma, sistema anterior y observador incompatible con cambios efectivos de P |
| rojo-adicional | F | 1 | 3 | 327 verdes y exactamente 4 fallos. Artículo buscaba comillas y el contador de V no se activaba, con etapa_busqueda y segunda posición resuelta en ambas intercalaciones |
| focal | F | 0 | 2 | 331/331 en 5 archivos |
| general | G | 0 | 50 | TypeScript, ESLint, cobertura y duplicados. 94/94 archivos, 3773 pruebas aprobadas y 4 omitidas |
| mut-run | M1 | 0 | 249 | 91,34 % neto |
| mut-ver | M2 | 0 | 158 | 80,56 % neto, requiere repetición |
| mut-diag | M3 | 0 | 202 | 89,08 % neto |
| mut-ver2 | M4 | 0 | 164 | 97,22 % neto |
| diff | `git diff --check` | 0 | <1 | Sin errores |
| índice | `git diff --cached --check` | 0 | <1 | Sin errores |

La cobertura general fue del 99,67 % de sentencias, 98,82 % de ramas, 99,49 % de funciones y 99,90 % de líneas. Los dos duplicados señalados quedan fuera de los archivos modificados.

Consultas y ediciones auxiliares agrupadas por operación, rc 0 por bloque salvo la ruta de documentación alternativa ausente en web y las pruebas indicadas arriba.

- `mkdir -p tmp_codex/salidas`, `pwd`, `git status --short --branch`, `git rev-parse HEAD`, `which pnpm node timeout`, `node -v`, `pnpm -v`, inspección de variables de cola con `printenv | grep '^N8N_PESADO'`.
- `git log -2 --oneline`, `git cat-file -t d023fefb`, `git ls-tree` y `git show d023fefb:docs/encargos/RECIBOS/20261217_F4-HECHOSD/{RESULTADO.md,codex.diff}` por archivo. `cd /Users/fonsi/Documents/n8nJuridico && pjm search "HECHOSD"` en solo lectura.
- Lecturas filtradas con context-mode mediante `ls`, `find`, `wc`, `grep`, `awk`, `sed`, `head` y `tail` de instrucciones, skills, documentación, guía Vitest instalada en la raíz, recibos, código, configuración y registros. Ediciones con `python3` y comprobaciones de coincidencia única.
- `node -r tsx/cjs` para contar bytes de sistema y esquema. `python3` para verificar fuentes, contar estados y cotejar inventarios. `cmp tmp_codex/salidas/mut-ver-inventario.txt tmp_codex/salidas/mut-ver2-inventario.txt` dio 0.
- `git diff --stat`, `git diff --numstat`, `git diff --name-only`, `git diff --cached --numstat`, `git ls-files tmp_codex` y `git status --short` para conciliar el alcance. Recibo escrito y comprobado en el directorio temporal.

Siguiente paso: coordinación debe auditar el diff y los informes antes de decidir la integración de HECHOSE.
