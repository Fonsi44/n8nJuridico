# F4-LIMITEC · Captura de la entrada del chat

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías de ejecución.
- `superpowers:systematic-debugging` para reproducir los dos efectos de B, localizar el recorrido interno del clon y separar el posterior fallo del objeto esperado.
- `superpowers:test-driven-development` para llevar la matriz y los controles a Vitest antes de modificar el limitador.
- `superpowers:verification-before-completion` para contrastar salidas, fuentes, índice, cobertura y limpieza.
- `cierre-de-sesion` en la modalidad de ejecutor, con recibo y lint documental. Encargar, integrar, actualizar projectmem y publicar quedan en coordinación.

## Bloqueado

Ninguna de las órdenes de aceptación quedó pendiente. Hay un límite de garantía para entradas arbitrarias de JavaScript. No existe una prueba pública universal de ausencia de estado interno. La frontera exige objetos ordinarios de datos en origen, intrínsecos de confianza y un modelo de tipo cadena como declara la API. Para certificar la procedencia de cualquier objeto habría que controlar también su creación en los productores, fuera de las dos rutas editables.

## Cambiado

- `src/server/limite-entrada.ts` · Inspección común de raíz y nodos, marcas nativas, captura por descriptores con detección de ciclos, estimación privada y copia independiente para contar.
- `tests/server/limite-entrada.test.ts` · Matriz de 28 casos, controles de JSON crudo y datos ordinarios, nativos sin accesores, trampas, efectos simulados y preservación de alias, claves, prototipos y bytes.
- `tmp_codex/RESULTADO.md` · Evidencia de C, separada del recibo de B.

Las otras ocho rutas del acumulado siguen idénticas al índice de B. El tramo de recuento y delegación desde la línea 90 de B también se conserva por bytes. Sin cambios de rama, índice, controles, dependencias o configuración.

## Encontrado

El P2 se reprodujo con objetos sintéticos. En B, clonar el Map o Set accedía a un hijo ajeno a sus descriptores propios. La segunda comprobación llegaba después de una lectura y del cambio de 4000 a 99. La otra ruta delegaba la raíz Map, Set o Date por tener los campos del planificador. La sonda sobre B falló en 20 de 28 combinaciones. En C falló en 0. En las 20 negativas quedó `instantanea_invalida` con cero lecturas, recuentos y generaciones y se mantuvo 4000. Los ocho controles pasaron, con identidad solo del planificador y recuento solo en las dos redacciones grandes. Los dobles de Vitest comprobaron además reserva, envío y liquidación a cero. No hay un incidente observado con usuarios ni una medición de tokens, coste o calidad. No se conectó ningún proveedor real.

### Alcance de la captura

- En Node v24.22.2, `isProxy` precede a la inspección. Las pruebas nativas de `node:util/types` reconocen colecciones fuertes y débiles, iteradores de Map y Set, generadores, promesas, fechas, errores, expresiones regulares, primitivos envueltos, memorias y vistas incluido Buffer, argumentos, espacios de nombres de módulos y externos. `JSON.isRawJSON` identifica la marca que permite serializar como 1 lo que por descriptores sería {"rawJSON":"1"}. El registro ordinario equivalente se acepta con prototipo nulo.
- La sonda local `C-reflexion.txt` comparó registros sin claves propias. Una instancia con campo privado #estado y un iterador de array, tras sustituir el prototipo por null, pasaron como el registro plano. JavaScript no expone los campos privados ajenos por reflexión y Node no ofrece un predicado equivalente a `isMapIterator` para ese iterador. El iterador de Map y arguments se rechazaron. No se intenta reconocer tipos por etiqueta o nombre ni avanzar iteradores para averiguarlo.
- Se revisan todos los descriptores de primer nivel antes de eximir. Solo el sistema exacto del planificador conserva el original, sin inspección profunda, incluso con BigInt. Para las demás entradas se copian valores de descriptores validados. Una marca activa distingue ciclos de referencias ya copiadas. Las propiedades nuevas son datos propios mutables, también para `__proto__`. Se conservan prototipos nulos, alias, orden, -0, opcionales ausentes y texto multibyte. Los getters, símbolos, funciones, huecos, datos ocultos y serializadores heredados impiden delegar.
- Se estima sobre la copia privada en UTF-8 con el modelo y margen de 1024. Hasta 95 000 bytes inclusive no se cuenta. Por encima, la copia del contador se forma desde la privada antes de esperar. Solo un entero seguro de 0 a 95 000 permite generar. Continúan los cortes, errores y abstenciones de B. Las pruebas incluyen gasto previo, modelos común y separado, consumidores y arquitectura. Los JSON públicos de verificación e implicación coincidieron con los exportados, 307 y 359 bytes respectivamente.
- projectmem confirmó el NO de B en `evt_3d2ad0891d5f492b9254` y los dos prechecks sin avisos. F4-VERIFICADOR queda en espera. El contador real se reserva para G-SALIDA-MIGRAR tras G-SALIDA-RED.

## Órdenes ejecutadas

Directorio de C, `TMPDIR="$PWD/tmp_codex"`, sin red externa, sin APIs ni secretos impresos. Las salidas se encuentran en `tmp_codex/salidas/`. Se agrupan las lecturas repetidas y los controles de cada tanda por orden y rc.

### Base y consulta

- rc 0 · `pwd`, `node -v` (v24.22.2), `pnpm -v` (12.8.1), `uname -s` (Darwin), `which pnpm timeout docker docker-compose psql` por separado y `mkdir -p tmp_codex/salidas`.
- rc 0 · Desde el principal, `pjm brief`, `pjm search F4-LIMITEB`, `pjm precheck src/server/limite-entrada.ts`, `pjm precheck tests/server/limite-entrada.test.ts`, `rg -i "F4-LIMITEB|instantanea_invalida|captura de entrada" docs/` y `shasum -a 256 docs/encargos/RECIBOS/20261214_F4-LIMITEB/codex.diff`.
- rc 0 · `git rev-parse HEAD` dio `584f68289894eff206d3992751cca279f51f7009`. `git diff --name-status` vacío al inicio. `git diff --cached --name-status` con las diez rutas de B. `git diff --cached --binary | shasum -a 256` dio `52c52ced6787706f1a714382912785503a456d85b3aba0aa7328f809179962e1`. `git diff --cached --binary | cmp - docs/encargos/RECIBOS/20261214_F4-LIMITEB/codex.diff` confirmó igualdad.
- rc 0 · Consultas locales con `rg`, `grep`, `cat`, `head`, `tail`, `sed -n`, `find -L`, `nl`, `wc` y `ls`. Incluyen AGENTS, mapa, recibo B, plan, spec, decisiones, páginas citadas, guía Next de módulos Node en Edge, skills, fuentes, pruebas y configuración de Postgres y colas. `node -e`, `node -p` y `node --input-type=module -` para tipos y marcas nativas. Incidencias de consulta sin impacto en las pruebas, glob inicial de la guía sin coincidencia, listados antes de aparecer archivos de seguimiento o el recibo (rc 1), búsquedas sin coincidencia (rc 1). La guía se localizó con find.
- rc 0 · `python3 -` para editar por fases, `cat` para el recibo y `node herramientas/saber.mjs lint` con 25 páginas y avisos previos de CLAUDE.md (40/40) y DECISIONES (30/30).

### Sonda y focal

- `TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx -` con la sonda literal extraída de ENCARGO.md de C en el principal mediante `sed` y `sh`. rc 1 en `sondaB.txt` (20 fallos), rc 0 en `sondaC.txt` y `C-sonda.txt` (0). rc 0 en la observación de reflexión con la misma invocación. rc 0 en `node --import tsx --input-type=module -` para los bytes de los dos esquemas.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent timeout 280 pnpm test tests/server/limite-entrada.test.ts tests/server/deps.test.ts tests/llm/provider.test.ts tests/pipeline/verificador.test.ts tests/pipeline/implicacion.test.ts tests/pipeline/run.test.ts tests/salida/arquitectura.test.ts
```

| Registro | rc | Vitest | Resultado en 7 archivos |
| --- | ---: | ---: | --- |
| rojo.txt | 1 | 7,15 s | 378 pases, 24 fallos sobre B. Ocho lecturas con cambio a 99, doce delegaciones de raíz, nativos sin accesores y tres pérdidas de prototipo nulo. Pasaron los ocho controles de la matriz. |
| verde.txt | 1 | 7,75 s | 401 pases, un fallo en el esperado del alias. El structuredClone del test normalizaba el prototipo del hijo. Se restituyó el prototipo nulo en el esperado. |
| verde2.txt | 0 | 7,12 s | 402/402. |
| C-focal.txt | 0 | 7,16 s | 402/402 tras ampliar los controles de array vacío, clave length, constructor y eliminación independiente de propiedades. |

### Producto y mutaciones

```sh
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/server/limite-entrada.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/server/deps.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/llm/provider.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/verificador.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/implicacion.ts
```

Órdenes independientes con `timeout -k 9 270`, sin envolver en otra cola. Cada mutación guardó el PID mediante sh antes de exec en la tanda final. Se copió cada JSON con `cp reports/mutation/mutation.json tmp_codex/salidas/<registro>.json` antes de iniciar la siguiente, rc 0.

- Producto rc 0 en `producto.txt` (14 s, Vitest 7,68 s) y `C-producto.txt` (17 s, Vitest 12,36 s). En cada uno, 82 archivos, 1.834 pases y 4 omisiones entre 1.838. TypeScript, lint, cobertura y duplicados a cero de salida. Clover final del limitador con 63/63 sentencias, 76/76 condiciones y 11/11 métodos. Dos duplicados preexistentes fuera del delta en cache/indice y salida.
- El resumen de Vitest no identifica individualmente las omitidas. En Darwin hay una exclusión de plataforma y dos condicionadas por sandbox-exec en `tests/expediente/adaptadores/trabajador-aislado.test.ts` y una prueba condicionada por disponibilidad del llavero en `llavero.test.ts`. Esas son las candidatas. La revisión de B registró 368/368 focales y 1.802 con una omitida en producto sobre otra base.

| Registro .txt y .json | rc | s | Eliminados | Sobreviven | No compilan | Sin cobertura | Agotados | Omitidos | % sin agotados |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| limite | 0 | 55 | 129 | 6 | 60 | 0 | 0 | 0 | 95,56 |
| deps | 0 | 33 | 51 | 2 | 29 | 0 | 0 | 0 | 96,23 |
| C-limite | 0 | 96 | 131 | 4 | 60 | 0 | 0 | 0 | 97,04 |
| C-deps | 0 | 35 | 51 | 2 | 29 | 0 | 0 | 0 | 96,23 |
| C-provider | 0 | 95 | 102 | 7 | 40 | 0 | 0 | 0 | 93,58 |
| C-verificador | 0 | 42 | 16 | 2 | 24 | 0 | 0 | 0 | 88,89 |
| C-implicacion | 0 | 74 | 15 | 0 | 27 | 0 | 0 | 0 | 100,00 |

Los cinco JSON finales con prefijo C- contienen una única fuente cada uno. `python3 -` comparó los bytes UTF-8 con la ruta correspondiente y calculó SHA-256, rc 0 en `C-analisis.txt`. Los informes antiguos de B se excluyeron, incluidos los del limitador con fuente desfasada. Puntuación calculada como eliminados sobre eliminados, supervivientes y sin cobertura. Ningún agotado ni error de ejecución en C.

**Supervivientes por identificador, línea, columna y mutador**

- Limitador · 18 (31:62), 82 (58:7) y 128 (76:7), ConditionalExpression a false. 134 (82:3), CallExpression eliminada. Hay rechazos redundantes ante null o raíz array. Si se quita la guarda de ciclos o su marca, la recursión puede terminar en error de pila y producir el mismo error público. La versión entregada detecta el ciclo explícitamente.
- Deps · 21 (28:89) StringLiteral y 72 (56:56) ObjectLiteral.
- Provider · StringLiteral en 20 (45:71), 33 (52:62), 52 (61:55), 80 (75:75), 107 (89:81), 123 (106:77) y 128 (108:65).
- Verificador · 2 (26:76) ObjectLiteral y 21 (49:7) ConditionalExpression a false. Implicación sin supervivientes.

Al repetir límite y deps se compararon fuente, identificador, ubicación, mutador y sustitución. En límite pasaron de supervivientes a eliminados 135 (84:33, ArrayDeclaration con elemento añadido) y 147 (88:101, BooleanLiteral que desactiva configurable). Los detectaron los controles adicionales. En deps no cambió ningún estado. Las cinco fuentes finales superan el 85 % por separado.

### Postgres y cierre

- rc 0 · `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps --services --status running` y consultas mediante `exec -T db` y `psql -XAtq` al catálogo administrativo postgres filtrado por nombres verif_. El verificador local valida 127.0.0.1:5433 y crea y retira su propia base. Se desactivó GITHUB_ACTIONS en estas órdenes. Ningún uso de la base del proyecto.
- Primer seguimiento con `ps` denegado por el entorno (rc 1 de la comprobación canalizada). El intento de ajustar la prioridad de zsh también fue denegado. En la primera pasada de producto se observó 19794 durante la ejecución, pero la última consulta sobreescribió ese muestreo. Las primeras pasadas de límite y deps observaron 21610 y 22925 por diferencia de catálogo, sin PID independiente por un error de escape de shell. Ambas desaparecieron. Se repitieron las tres órdenes con el seguimiento corregido.
- En la serie final, los archivos `.antes.txt`, `.durante.txt`, `.pid.txt` y `.despues.txt` acreditan aparición y retirada. Producto tuvo una única base nueva, 29910. Los PID de las cinco mutaciones coinciden con los nombres observados y los registros `.proceso.txt` de cada ejecución, en orden 31754, 43576, 50664, 67911 y 70746. Al analizar implicación aparecieron dos bases nuevas simultáneas. Dos comprobaciones auxiliares con `python3 -` dieron rc 1 por esperar una sola. El contraste con el PID propio y la ausencia posterior dio rc 0. Ninguna de las bases propias permanecía en `C-cierre.observada.txt`. No se intervino sobre las ajenas.
- rc 0 · `node herramientas/pesado.mjs estado`, `shasum -a 256` sobre limitador y test, `git status --short`, `git diff --stat`, `git diff --numstat`, `git diff HEAD --name-only`, `git diff --check`, `git diff HEAD --check`, `git diff --exit-code --` sobre las ocho rutas heredadas y comparación con `git show :src/server/limite-entrada.ts`, `sed` y `cmp` desde comprobarRecuento. Se repitieron HEAD, las dos listas, huella y cmp del índice. Diez rutas acumuladas, solo dos con delta respecto de B. El índice quedó intacto.

Siguiente paso: coordinación debe auditar el acumulado y el alcance de la garantía sobre objetos ordinarios antes de integrar y liberar F4-VERIFICADOR.
