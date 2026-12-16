# F4-DIAGPRUEBAS · Fallo transitorio de proyección

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables. Consulté `encargo-codex` y descarté su flujo de coordinación porque excluye al ejecutor.
- `superpowers:test-driven-development` para observar el hueco, añadir el caso de regresión y contrastar el mutante con el original.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la causa del fallo y el inventario antes de cerrar.

## Bloqueado

Nada pendiente en los cuatro puntos. No quedan agotados. El primer intento desde context-mode no pudo acceder al socket de Docker. La terminal ordinaria permitió usar el verificador con su Postgres temporal y la cola compartida sin modificar sus variables, procesos ni permisos.

## Cambiado

- `tests/eval/run.test.ts:1669` añade dos variantes con directorio y doble propios. La primera llamada a toJSON lanza el mismo Error con código EIO y las siguientes devolverían la pareja válida. Comprueba rechazo, identidad de cause, code, mensaje anclado, clave única, una pregunta y listado completo sin cambios. Limpia en finally.
- `tmp_codex/RESULTADO.md` recoge el resultado provisional y el contraste final. Las evidencias temporales están en `tmp_codex/salidas/`.

## Encontrado

El caso permanente de 1659 queda intacto. Un segundo intento al escribir podía lanzar otra vez y ocultar la pérdida del primer error. El caso nuevo reutiliza el doble de pregunta del helper y deja actuar al juez y al escritor. El directorio y la fecha se conocen antes de ejecutar. Solo varía el UUID v4 de randomUUID. Se escapan los literales del mensaje con RegExp.escape.

**Rojo y verde en 695.** Antes, el mutante 0 de 694–698 sobrevivió con una sola prueba que lo cubría, la permanente (118). Después, el mismo bloque vacío queda cubierto por 118, 119 y 120. Lo mata 119, «un fallo transitorio de proyección aborta el lote de 1 réplica(s) al primer intento». Vitest informa `promise resolved "{ juez: 'juez-v3', …(35) }" instead of rejecting`. Falla la aserción de rechazo. La variante de tres réplicas (120) figura en coveredBy. Stryker solo atribuye la muerte a 119. Ambas pasan con la fuente original.

**Repeticiones.** El tramo 674–693 incluye 675. Los cuerpos de 680 y 682 terminan en 700 y 698, por lo que se ejecutaron aparte con el rango mínimo de líneas de cada bloque. Stryker incluye los mutantes interiores en esos rangos. Se identificó cada objetivo por coordenadas, operador y reemplazo. La prueba 64, «solo concilia causas publicadas y unívocas, incluso fuera del denominador», mata los tres al comparar el diagnóstico por igualdad estricta. En 680 recibió undefined. En 675 y 682 difirieron los contadores.

| Inicio | Informe | ID local | Pruebas que lo cubren | Evidencia en el original con V8 |
|---|---|---|---:|---|
| 675 | p675 | 0 | 125 | 7424 ejecuciones del retorno |
| 680 | p680 | 0 | 130 | 242 llamadas a proyectarCausas |
| 682 | p682 | 0 | 128 | 242 entradas en la sentencia for |
| 695 | despues | 0 | 3 | 3 ejecuciones del throw de 696 |

El vaciado de 686:50–689:8 sobrevive con tres pruebas que lo cubren. Queda fuera del cambio solicitado. No se modificaron producción, umbrales, configuración ni cifras históricas. No se instaló nada ni se usaron proveedores o credenciales reales.

### Cotejo de informes

Se verificaron los bytes de la fuente y del test en cada JSON frente a HEAD para base y frente al árbol actual para el resto. La fuente coincide también con HEAD en todas las tandas. Instrumenter 10.1.1 generó el inventario local. Tras convertir a base uno se cotejaron inicio, fin, operador y reemplazo de todos los mutantes contenidos en cada intervalo. Coinciden los seis multiconjuntos, sin omisiones ni extras. Los intervalos se solapan y se informan por separado. El umbral de corte se mantuvo en 85 %. Se revisó statusReason en cada Killed. No hay muertes por tiempo de Vitest ni Timeout de Stryker. Solo CompileError se excluye del denominador. No se extrapola al archivo.

- SHA-256 eval/run.ts `e1482d61dc8410dcb7555a647786c172437076b8d44f9a493496ce3b671040cf`
- SHA-256 Test inicial `dc7c4eb1f4030e46fa6c8aa5edb53f8a38b3e26f5db1e70afdd046c174de2d97`
- SHA-256 Test final `9310d17649d2ee830696d2889837bb9bd7d10c5e5c3a2de363a6f7c888884315`
- SHA-256 inventario.json `803883e7ab0fbe4c604b504939ec6bfd6109af6af160ecce9beb87fa3fe1d51d`

| JSON | Total | Killed por aserción | Survived | NoCoverage | CompileError | Timeout | Killed por tiempo | SHA-256 |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| base | 1 | 0 | 1 | 0 | 0 | 0 | 0 | `f92753e4c9a9fd8bb77b0390fae9e8553ad7f67e9d9645fae2388ab5d57e9c58` |
| despues | 1 | 1 | 0 | 0 | 0 | 0 | 0 | `28048812f4483c1e546bdb6ab9631020cf60ceffa5178caece83cf3dc22b272f` |
| tramo | 19 | 7 | 1 | 0 | 11 | 0 | 0 | `d6e584bc40651dc2f1eb9493fc2ad25cbcffa88d3a5b900db27d9208dd237186` |
| p675 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | `dde60acf2553bb73eb2ffc9af08e5a31739b4bf50d9267089a27d970c888e907` |
| p680 | 22 | 11 | 1 | 0 | 10 | 0 | 0 | `c94039f1b18c602fc28efeddc42c4c12d44f8ac4d7c4e86815fffddd8e662f38` |
| p682 | 20 | 10 | 1 | 0 | 9 | 0 | 0 | `9ffda88a498e8293d636ce507c34e0cd4043e96876e9151535959cc970cab60d` |

Cada celda indica el ID local y el resultado. K significa muerte por aserción, V supervivencia, C error de compilación y — fuera del rango. El fin es exclusivo.

| Posición | Operador | Reemplazo | base | despues | tramo | p675 | p680 | p682 |
|---|---|---|---|---|---|---|---|---|
| 674:83–676:2 | BlockStatement | `{}` | — | — | 0 C | — | — | — |
| 675:33–675:47 | StringLiteral | `""` | — | — | 1 K | 0 K | — | — |
| 680:67–700:2 | BlockStatement | `{}` | — | — | — | — | 0 K | — |
| 681:23–681:82 | ObjectLiteral | `{}` | — | — | 2 C | — | 1 C | — |
| 682:55–698:4 | BlockStatement | `{}` | — | — | — | — | 2 K | 0 K |
| 683:9–683:17 | BooleanLiteral | `detalle` | — | — | 6 C | — | 6 C | 4 C |
| 683:9–683:47 | ConditionalExpression | `false` | — | — | 4 C | — | 4 C | 2 C |
| 683:9–683:47 | ConditionalExpression | `true` | — | — | 3 C | — | 3 C | 1 C |
| 683:9–683:47 | LogicalOperator | `!detalle && !tieneCausaPropia(detalle)` | — | — | 5 C | — | 5 C | 3 C |
| 683:21–683:47 | BooleanLiteral | `tieneCausaPropia(detalle)` | — | — | 7 C | — | 7 C | 5 C |
| 684:9–695:6 | BlockStatement | `{}` | — | — | — | — | 8 K | 6 K |
| 685:47–685:85 | ObjectLiteral | `{}` | — | — | 8 K | — | 9 K | 7 K |
| 686:11–686:48 | BooleanLiteral | `Object.hasOwn(plano, 'causaTecnica')` | — | — | 9 K | — | 10 K | 8 K |
| 686:11–686:48 | ConditionalExpression | `false` | — | — | 11 C | — | 12 C | 10 C |
| 686:11–686:48 | ConditionalExpression | `true` | — | — | 10 C | — | 11 C | 9 C |
| 686:33–686:47 | StringLiteral | `""` | — | — | 12 K | — | 13 K | 11 K |
| 686:50–689:8 | BlockStatement | `{}` | — | — | 13 V | — | 14 V | 12 V |
| 692:11–692:36 | ConditionalExpression | `false` | — | — | 15 K | — | 16 K | 14 K |
| 692:11–692:36 | ConditionalExpression | `true` | — | — | 14 K | — | 15 K | 13 K |
| 692:38–694:8 | BlockStatement | `{}` | — | — | — | — | 17 K | 15 K |
| 693:9–693:60 | UpdateOperator | `diagnostico[motivoVerificador ?? 'indeterminado']--` | — | — | 16 K | — | 18 K | 16 K |
| 693:21–693:57 | LogicalOperator | `motivoVerificador && 'indeterminado'` | — | — | 17 C | — | 19 C | 17 C |
| 693:42–693:57 | StringLiteral | `""` | — | — | 18 C | — | 20 C | 18 C |
| 695:21–697:6 | BlockStatement | `{}` | 0 V | 0 K | — | — | 21 K | 19 K |

## Órdenes ejecutadas

Cada shell empezó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0` y `export TMPDIR="$PWD/tmp_codex"`. Antes de cada ejecución pesada se comprobó `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` (rc 0). Los tiempos de pared en segundos incluyen la cola. Cada orden se lanzó por separado. Los nombres de las tandas identifican sus archivos .txt y los informes .json copiados antes de la siguiente ejecución.

- `T` representa `timeout -k 8 280`.
- `M rango` representa `T node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:rango"`.
- `ctx_resume` sin sesión previa. `pwd`, `git status --short`, `git rev-parse --short HEAD` (665bc1cd), `mkdir -p tmp_codex/salidas`, `command -v timeout pnpm node`, `wc`, `shasum -a 256 eval/run.ts` y consultas Node del entorno y scripts, rc 0. No se definieron variables nuevas de la cola.
- Consultas locales con `awk`, `grep`, `rg`, `sed`, `head`, `tail`, `cat`, `nl`, `find` y `ls` a AGENTS, mapa, trampas, revisión y resultado de D, skills, guía de Vitest, pruebas, fuente, gestor y Stryker. Lecturas correctas rc 0. Incidencias de consulta con rc 1 por ruta web de Vitest inexistente, directorio reports/mutation aún ausente y una ruta de skills mal expandida que concatenó head al argumento de mutación. Stryker rechazó los argumentos antes de instrumentar. Se corrigieron las lecturas. El primer informe ya estaba copiado.
- `cat > tmp_codex/RESULTADO.md` provisional rc 0 antes de mutar. `apply_patch` correcto entre base y focal. No se editó el código para provocar el rojo.

| Tanda | Orden | rc | s | Conclusión |
|---|---|---:|---:|---|
| antes | M 694-698 (context-mode) | 1 | 0 | Acceso denegado a Docker, sin informe |
| base | M 694-698 | 1 | 27 | 0 %, sobrevive el bloque vacío |
| focal | T node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts | 0 | 8 | 155 pasan |
| despues | M 694-698 | 0 | 16 | 100 %, fallo por aserción del mutante |
| general | T env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes | 0 | 66 | Tipos, lint, cobertura y duplicados verdes. 92 archivos, 3359 pasan, 4 omitidas, 99,92 % de líneas globales |
| tramo | M 674-693 | 0 | 30 | 87,50 % |
| p675 | M 675-675 | 0 | 21 | 100 % |
| p680 | M 680-700 | 0 | 28 | 91,67 % |
| p682 | M 682-698 | 0 | 28 | 90,91 % |

- `cp reports/mutation/mutation.json tmp_codex/salidas/<tanda>.json` rc 0 en las seis tandas con informe. Consultas `node` de cobertura, motivos y pruebas, `node --input-type=module` con Instrumenter local y `python3` por entrada estándar para cotejar los multiconjuntos, las fuentes y generar el recibo, rc 0. Resumen de tiempos en `tiempos.txt`. Las consultas auxiliares no se cronometraron individualmente.
- `git diff --stat`, `git diff --numstat`, `git diff --check`, `git diff --cached --check`, `git diff --exit-code HEAD -- eval/run.ts` y `git status --short`, rc 0. Solo se añaden 27 líneas en la prueba. Índice intacto.

Siguiente paso: auditar la prueba y las evidencias antes de integrar. Valorar el superviviente de 686 en otro encargo.
