# F0-CUERPOJ · Consumo beta y diagnóstico

Base ccac2620aa61dff7fae72f9d3b2869304ccb4bde. Sin commit ni cambios de rama.

## Skills usadas

- superpowers:test-driven-development para reproducir los tres fallos antes de cambiar el proveedor y refactorizar después del verde.
- superpowers:verification-before-completion para contrastar sondas, pruebas, diferencias y resultados de mutación.
- Consultada encargo-codex al inicio. Está reservada al coordinador y excluye al ejecutor.

## Bloqueado

Pendiente 218–345, 166 mutantes tras rc 124 en la cola compartida.

## Cambiado

- src/llm/anthropic.ts valida el cargo antes de iterations, comprueba los respaldos y protege la clasificación CJS y ESM.
- tests/llm/anthropic-cuerpo.test.ts añade regresiones de saldo, lectura única, errores de prototipo y delegación del SDK.
- tmp_codex/RESULTADO.md recoge comprobaciones, decisiones y límites.

## Encontrado

- En rojo, 30 fallos y 934 aciertos. Con éxito sin respaldo se liquidaban 15 µ€ y con dos éxitos y una fila se liquidaban 30 µ€. Los contadores negativos dejaban escapar el centinela. La trampa de prototipo sustituía al error inicial o al diagnóstico de APIError. El primer verde dio 964/964.
- En memoria y Pg temporal se comprueba el importe liquidado y se sondea el saldo al microeuro antes de llamar y tras cada intento. Se liberan las reservas de sondeo fuera de los contadores del proveedor. Con presupuesto 2,000745 € y reserva 2,000725 €, un respaldo válido liquida dos cargos de 15 µ€ y el segundo intento carece de saldo. Sin respaldo se bloquea el registro sin liquidar. Con base válida y getter fallido se retienen dos reservas al repetir con saldo holgado.
- Se aceptan las cuatro clases de iteración del SDK. Se comprueba que el modelo del asesor sea una cadena no vacía, sin exigir coincidencia con el configurado. Se rechazan discriminantes desconocidos del resultado del asesor. Se cuentan filas, pues el SDK no aporta el identificador de herramienta en advisor_message. El ejecutor ya está en el cargo principal.
- El delegado async pierde asResponse y libera ante el 2xx ilegible por el contrato de promesa simple. El retorno directo y el fallo síncrono sin estado retienen. Las pruebas usan SDK con fetch sintético y clientes locales. Sin red externa, API real ni gasto.
- La primera verificación detectó TS2345 por la diferencia de exportación default entre los módulos del SDK. El segundo intento con Pick mostró la propiedad privada makeMessage de las dos declaraciones. Se usó el tipo inferido de la clasificación para conservar ambas familias.
- regla-estado dio 42 controles. sonda-delegado dio dos envíos, dos reservas y una liquidación en cada ruta. No se modificaron las expectativas de G en provider.test.ts.

- Focal tras refactorización, 964/964 sin omisiones. Después se ajustó solo el tipo del argumento sdkErrors. Verificación general en la fuente definitiva, 92 archivos, 3217 pruebas superadas, 4 omitidas, typecheck, lint, cobertura y duplicación aprobados. Ambos git diff --check limpios.
- Configuración focal de stryker.config.json con testFiles limitado a las tres suites acumuladas. Inventario íntegro con @stryker-mutator/instrumenter 10.1.1 en Node, 331 mutantes, 65 multilínea. El primer intento del heredoc del inventario falló al analizar el cierre en zsh (rc 1, menos de 1 s), corregido antes de ejecutar el instrumentador. Cortes por funciones completas en 1–102, 103–217 y 218–345.

El cotejo en Python 3.9 (rc 0 tras sustituir Counter.total, ausente en esa versión, rc 1) comprueba fuente exacta y multiconjuntos por ruta, inicio y fin con columnas, operador y reemplazo. Se copiaron los informes completos con cp a tmp_codex/salidas/informe-INICIO-FIN.json. Los SHA-256 siguen a cada tramo. CompileError queda fuera del cálculo. Los Timeout y las bajas atribuibles solo a timeout de Vitest permanecen en el denominador. El tramo 1–102 devolvió 1 por su 80 % aislado. El umbral del encargo se mide sobre la fuente íntegra. Los arranques de Vitest ejecutan 964 pruebas. El JSON enumera 962 nombres distintos. En la matriz acumulada de diagnóstico fijo hay dos casos APIError con el mismo título por ruta, 23 ejecuciones y 22 nombres en cada una. El primer intento 218–345 agotó los 280 s en cola sin iniciar Stryker ni generar informe. No se contabilizó el informe preexistente.


```
Inventario 331 multilínea 65
1 102 45 multilínea 11 {'CompileError': 35, 'Killed': 8, 'Survived': 2} faltan 0 sobran 0 tests 962
SHA256 5c9805adccb646d70ed65215c4f36b61b4293ac7dacf610ec5274d1e529a776a
103 217 120 multilínea 26 {'CompileError': 59, 'Killed': 56, 'Survived': 5, 'Vitest': 3} faltan 0 sobran 0 tests 962
SHA256 ab40b6a0a96f6d16829baf0ec0369056f48229932275dd66ca0965712d6a12ec
Timeout Vitest [(137, 'Test timed out in 5000ms.\nIf this is a long-running test, pass a timeout value as the last argument ', 1), (136, 'Test timed out in 5000ms.\nIf this is a long-running test, pass a timeout value as the last argument ', 1), (210, 'Test timed out in 5000ms.\nIf this is a long-running test, pass a timeout value as the last argument ', 1)]
Pendientes 166 sobrantes 0 {'CompileError': 94, 'Killed': 64, 'Survived': 7, 'Vitest': 3}
Neto 61 71 85.915
```

### Huellas SHA-256

```
6dcb36947c6b0d3e9c4e47f50edc524d74e8a76c4e1892205d912169b32c7071  src/llm/anthropic.ts
dc2452f4e41df851a13de33ffc6c54b56d02ffa4dc86271e7dd7af2f380ba890  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
8b05c175e8d86ae1418c8d78452c4519f52fbba211fb5b20b96d5ce031530ae8  tmp_codex/focal.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
74130ef4041efc1522420c82b6a6758fc69031c5f5a3ef535451a7d8d5afdd80  tmp_codex/salidas/inventario.json
```

## Órdenes ejecutadas

Cada shell exportó COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Se conservaron la cola compartida y sus variables. Pg se abre desde verificar.mjs producto en el Docker local 127.0.0.1:5433. Salidas en tmp_codex/salidas por nombre de ejecución. Tiempos de pared en segundos, incluida la cola.

```
Ejecución | rc | tiempo | orden
instalar | 0 | 3s | timeout -k 8 280 pnpm install --offline --frozen-lockfile
config | 0 | 0s | node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/llm/anthropic-cuerpo.test.ts", "tests/llm/provider.test.ts", "tests/llm/reserva.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
rojo | 1 | 124s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verde | 0 | 60s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar1 | 2 | 10s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
regla | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
sonda | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
focalFinal | 0 | 109s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar2 | 2 | 39s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar3 | 0 | 113s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diff | 0 | 0s | git diff --check
staged | 0 | 0s | git diff --cached --check
inventario | 0 | 0s | Instrumenter.instrument sobre la fuente íntegra con mutate=true, excludedMutations e ignorers vacíos
1-102 | 1 | 177s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-102 tmp_codex/focal.json
103-217 | 0 | 268s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:103-217 tmp_codex/focal.json
218-345 | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:218-345 tmp_codex/focal.json
```

Comprobaciones auxiliares con context-mode y terminal. Control de ausencia de .env.local y web/.env.local y enlaces, rc 0. git status, git rev-parse HEAD, git diff --stat, node herramientas/pesado.mjs estado, lectura de reglas, guía Next de Vitest, SDK, recibos y fuentes, resúmenes y huellas con sed, rg, grep, head, tail, wc, node y shasum, rc 0 en las consultas útiles. Exploración inicial con ls y find sin dependencias instaladas ni web/node_modules/next (rc 1). pnpm store path local, rc 0. Instalación offline solo en el worktree. Ediciones con apply_patch y escritura del recibo, rc 0.

Siguiente paso: Reintentar el tramo íntegro 218–345 con la misma cola.
