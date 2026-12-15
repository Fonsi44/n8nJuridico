# F0-CUERPOD · #0188 y #0193

## Skills usadas

- superpowers:test-driven-development para reproducir los tres P2 en las dos rutas sobre el índice C antes de editar el proveedor y pasar de rojo a verde.
- superpowers:verification-before-completion para comprobar el focal, la guarda, Postgres, la verificación general, el inventario frente a los cinco informes y los diffs.

## Bloqueado

Nada pendiente para la aceptación agregada. Dos tramos devolvieron 1 por su puntuación local (4/6 y 39/48). Se incluyeron completos. Un mutante de bloque entre las líneas 286 y 309 agotó el tiempo. Cuenta en el denominador y queda fuera de las muertes.

## Cambiado

- `src/llm/anthropic.ts` difiere el acceso a json hasta el SDK, conserva el receptor, delega sin consultar call, separa la captura de la reserva y desactiva y limpia el observador antes de intentar restaurar.
- `tests/llm/anthropic-cuerpo.test.ts` añade el contraste directo de propiedades propias y heredadas, orden, receptor, metadatos, rechazo, sellado, congelación, proxy y liquidación en Postgres.

## Encontrado

- Ambos oráculos directos pasaron 48/48 sin red. En rojo3 hubo 98 fallos y 384 aciertos. El getter heredado sobre respuesta cerrada convirtió un rechazo en respuesta y call nulo provocó fallos de conexión. Para aislar la congelación del defecto de call se retiró la interferencia de call en esos métodos y se amplió la matriz. En rojo4 fallaron los 24 casos seleccionados, incluido Postgres en ambas rutas. La restauración sustituyó el resultado con TypeError y alteró la reserva.
- Verde de 502/502 y focal final de 512/512 tras incluir el proxy que rechaza la restauración. Se contrastaron 144 casos de fronteras y 118 de la matriz de cuerpos en normal y beta. Los getters propios se invocan con Reflect.apply y los heredados mediante Reflect.get con el receptor original, que realiza la invocación interna sin consultar call. La prueba contrasta el orden desde content-type y comprueba la identidad de la promesa en una invocación posterior al cierre.
- Si el getter falla antes de invocar json se conserva el SyntaxError sin diagnóstico y se retiene la reserva. Si json rechazó y escapó ese mismo SyntaxError se acredita cuerpo ilegible. La clasificación de conexión, la política HTTP, los fallos posteriores observables y la privacidad de #0193 siguen cubiertos. Si no se puede retirar el observador, se mantiene la marca débil para evitar duplicarlo y solo queda delegación sin referencia al error ni a la reserva.
- Guarda con URL inválida y sin N8N_VERIFICAR, 343 omitidas entre filtro y guarda. Con Postgres efímero del verificador en 127.0.0.1:5433 y N8N_VERIFICAR=1 pasaron 14/14. El éxito congelado reservó 100 micros en normal o 301 en beta y liquidó una vez 2 micros por 3 tokens de entrada y 2 de salida, sin liberación ni reintento. Los cortes retuvieron tres reservas distintas sin asiento y la lectura incierta una. La conciliación simulada acreditó 10 micros por reserva y se comprobó el saldo. Sin API ni gasto real.
- Verificación general con 89 archivos aprobados, 2511 pruebas aprobadas y 3 omitidas. Cobertura de anthropic.ts del 100 % de líneas y 94,94 % de ramas. Ambos diffs limpios de errores de formato. Se conserva el índice C sin añadir cambios ni hacer commit.
- El primer pnpm intentó reponer dependencias y falló el acceso al registro. Se comprobaron los manifiestos y se recuperó la instalación del principal como en C. El segundo intento encontró EPERM en la cola compartida. Se usó la cola local de tmp_codex y pnpm offline. El primer lint detectó complejidad 11 en la prueba de Postgres, corregida y comprobada en lint2.

### Mutación focal

Instrumenter.instrument() sobre el archivo íntegro con los mismos ajustes de los cinco informes (plugins nulos, sin exclusiones ni ignoradores). Dry run de 256 mutantes y 512 pruebas. Cotejo por ruta, fuente, inicio y fin con línea y columna, operador, reemplazo y multiplicidad. Coincidieron 256/256, incluidos 58 multilínea. Ningún faltante ni sobrante.

| Líneas | Total | Multilínea | CompileError | Muertos | Supervivientes | Sin cobertura | Timeout |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1–48 | 17 | 3 | 11 | 4 | 2 | 0 | 0 |
| 49–154 | 80 | 21 | 32 | 39 | 9 | 0 | 0 |
| 155–217 | 64 | 12 | 24 | 37 | 2 | 1 | 0 |
| 218–273 | 64 | 10 | 34 | 30 | 0 | 0 | 0 |
| 274–312 | 31 | 12 | 13 | 16 | 1 | 0 | 1 |
| Total | 256 | 58 | 114 | 126 | 14 | 1 | 1 |

Resultado conservador de 126/142 = 88,73 %.

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/d/`. TMPDIR en tmp_codex, GITHUB_ACTIONS=false y N8N_LIVE=0. Desde rojo2 se usaron pnpm_config_verify_deps_before_run=false y pnpm_config_offline=true. Desde rojo3 se usó N8N_PESADO_DIR en tmp_codex/pesado.

- Código 0 para ctx_resume, pwd, git status --short, mkdir -p tmp_codex/salidas/d, comprobación de ausencia de .env.local y web/.env.local incluidos enlaces, which timeout pnpm node, docker ps y las lecturas locales con context-mode de reglas, guía Vitest de Next, skills, antecedentes, oráculos, SDK, fuentes, scripts e informes.
- Código 0 desde el principal para pjm brief, pjm search F0-CUERPO y pjm precheck src/llm/anthropic.ts.
- Código 0 para cmp package.json y cmp pnpm-lock.yaml frente al principal, mv node_modules tmp_codex/deps-incompletas-d, ediciones python3, copias de informes, adaptación con sed de instrumentar-c.mjs y cotejar-c.py a salidas/d, comprobación python3 de ajustes de mutación y git diff --stat.
- Registro con etiqueta, código, tiempo y orden. Cada orden se ejecutó con timeout -k 8 280.

```text
cuerpo 0 0s env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
observador 0 1s env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
rojo 1 75s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
deps 0 23s cp -R /Users/fonsi/Documents/n8nJuridico/node_modules node_modules
rojo2 1 1s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojo3 1 73s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojo4 1 2s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts -t 'Durante|Postgres .congela|método propio abierta alterable congela'
verde 0 17s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
lint 1 1s node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
ts 0 2s node_modules/.bin/tsc --noEmit --incremental false
lint2 0 1s node_modules/.bin/eslint src/llm/anthropic.ts tests/llm/anthropic-cuerpo.test.ts
guarda 0 2s env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
focal 0 19s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar 0 33s env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-48 1 120s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-48 tmp_codex/focal.json
49-154 1 130s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:49-154 tmp_codex/focal.json
155-217 0 115s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:155-217 tmp_codex/focal.json
218-273 0 140s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:218-273 tmp_codex/focal.json
274-312 0 125s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:274-312 tmp_codex/focal.json
dry 0 36s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/llm/anthropic.ts tmp_codex/focal.json
inventario 0 0s node tmp_codex/instrumentar-d.mjs
cotejo 0 0s python3 tmp_codex/cotejar-d.py 1-48 49-154 155-217 218-273 274-312
pg 0 5s node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
diff 0 0s git diff --check
indice 0 0s git diff --cached --check
```

Siguiente paso: auditar F0-CUERPOD sobre el índice acumulado de C y registrar el cierre de #0188 conservando el de #0193.
