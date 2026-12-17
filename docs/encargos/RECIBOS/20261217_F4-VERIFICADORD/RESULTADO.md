# F4-VERIFICADORD · c776258c

## Skills usadas

- superpowers:test-driven-development para reproducir el contrato de la petición, las cotas y los rechazos antes de modificar las fuentes.
- superpowers:verification-before-completion para contrastar salidas, códigos, inventario completo y puntuaciones netas.
- cierre-de-sesion para el repaso local y el recibo. Integración, memoria, documentación permanente y git corresponden a coordinación.

## Bloqueado

Sin bloqueos. Focal y general verdes. Ambas fuentes superan el 85 % neto. La general dejó cuatro pruebas omitidas. Los dos clones señalados están fuera de los archivos modificados.

## Cambiado

- `src/pipeline/verificador.ts` exporta MAX_TOKENS_VERIFICADOR con valor provisional 4000 y lo aplica en verificarEvidencia.
- `eval/run.ts` usa esa constante en MAX_TOKENS, compartida por el límite estricto y la estimación. Planificador 2000, redactor 4000 independiente e implicación 2000.
- `tests/pipeline/verificador.test.ts` fija literalmente 4000 en el contrato de la única llamada.
- `tests/eval/run.test.ts` adapta las peticiones y cotas, comprueba los cuatro límites, búsqueda, delta y frontera del saldo sin abrir Pg.
- `tmp_codex/RESULTADO.md` recoge evidencia y decisiones.

## Encontrado

La base incluye F4-PERCENTILES (90dfa805) y F4-SITIOS (86812a86). En eval/run.ts, sitioSalida, contarParada y resumirSitio distinguen planificador, verificador, redactor y auditoría con paradas, percentiles de tokens y tamaños en bytes sin guardar texto. F4-UNION ya integrado. Se mantienen los contratos de mensajes, esquema y metadatos.

Criterio previo del 17/12 a las 02:32:46. El mayor presupuesto de salida ya presente deja 3000 tokens adicionales sobre el único corte documentado de e4846168 (json_ilegible, max_tokens, 1000). Haiku 5.5 cuenta el razonamiento aun con low. Se desconoce el reparto y si hubo texto. Nada se infiere sobre otros tres fallos. El margen es una hipótesis. Para decidir el definitivo hará falta un máximo observado sin truncar más margen. Sin ensayo, gasto, red, lectura de saldo, custodia, credenciales ni informes reales.

En la prueba previa con salida a 100 la primera réplica pasó a estimar 1,2020 € y falló con el tope ficticio de 1 €. Se ajustó únicamente ese tope de prueba a 1,30 € para conservar que quepa una, que dos no quepan y que con 0,85 € gastados se bloquee una. Se mantienen tarifas, consumos sintéticos, demoras y límites reales.

### Cálculo reproducible sin conexión

Con los precios comunicados de claude-haiku-5-5 y la fórmula de eval/run.ts 599–634, redondeo por llamada al techo y saldo simulado al suelo. V1.1 cuenta 100 ordinarios y 5 canarios. De 10 928 880 µ€ por tres réplicas a 3 642 960 µ€ por una, más 105 × (13 875 − 12 375) = 157 500 µ€. Total **3 800 460 µ€**. Con 4 000 000 sobran 199 540. Con 3 800 460 cabe justo y con 3 800 459 se bloquea. Sin autorización de gasto ni acreditación del saldo actual.

```sh
node --import tsx --input-type=module -e "import {eurCost} from './src/llm/budget.ts'; const c=n=>Math.ceil(eurCost(95000,n,Math.max(0.1,0.010000000000000002,0.125),0.5)*1e6); const total=10928880/3+105*(c(4000)-c(1000)); console.log(c(1000),c(4000),total,[4,3.80046,3.800459].map(s=>total<=Math.floor(s*1e6)))"
```

Salida rc 0 `12375 13875 3800460 [ true, true, false ]`.

## Órdenes ejecutadas

Cada shell arrancó con `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex"`. Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. Dependencias presentes, sin instalación. Salidas y tiempos de las tandas en `tmp_codex/salidas/`.

- Consultas locales agrupadas con context-mode (ctx_resume, grep, rg, sed, awk, find, head, tail, wc, nl), lectura de reglas, skills, guía Vitest, documentación, revisiones y fuentes, rc 0 por bloque. git status, git log, git diff, node -v, pnpm -v y node herramientas/pesado.mjs estado, rc 0. Ediciones con python3 y parche local, rc 0.
- Sonda `node --import tsx --input-type=module -e "import {verificarEvidencia} from './src/pipeline/verificador.ts'; await verificarEvidencia({async complete(p){console.log(p.maxTokens); if(p.maxTokens!==4000)process.exitCode=1; return '{}'}}, 'x', [])"`. Rojo 1000 rc 1, verde 4000 rc 0, menos de 1 s cada vez.
- Focal con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts`. Rojo rc 1 en 16 s, 35 fallos y 339 verdes. Entre los fallos, límite 1000, delta 12375 y las cotas antiguas. Primer intento tras cambiar las fuentes rc 1 en 44 s, 373 verdes y solo el tope ficticio insuficiente descrito arriba.
- Inventario independiente con node --input-type=module y el Instrumenter local de Stryker sobre cada fuente entera (mutate true, sin exclusiones adicionales), rc 0. En salidas/inv-*.ts.json se guardan las posiciones de base cero. eval/run.ts tiene 1039 líneas. Se solapa desde 231 por los bloques 231–251, 232–250 y 244–246 que cruzan el primer corte.
- Focal final rc 0 en 63 s con las 374 pruebas verdes en 3 archivos.
- General `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`.
  Rc 0 en 51 s. 94 archivos, 3719 verdes, 4 omitidas de 3723. Cobertura global de líneas 99,93 %, ramas 98,82 %. Typecheck, lint y duplicados rc 0 (se informan dos clones).

### Mutación por tramos

Cada fila usa `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "<objetivo>"`. Se mantiene la cola compartida sin alterar variables ni permisos. Las copias de informes quedan en salidas/mut-*.json. Se cotejan bytes de fuente e inventario por inicio, fin, operador, reemplazo y multiplicidad. El solapamiento solo cuenta una vez. Se excluyen errores de compilación e ignorados del cómputo. Timeout y Killed por agotamiento de Vitest solo suman al denominador.

| Objetivo | rc | Tiempo con cola | Inventario | Compilación fallida | Muertos netos | Timeout Stryker | Killed por tiempo en Vitest | Sobreviven | Sin cobertura | Neto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| eval/run.ts:1-245 | 0 | 105 s | 242 | 74 | 157 | 0 | 0 | 9 | 2 | 157/168 = 93,45 % |
| eval/run.ts:231-488 | 0 | 205 s | 364 | 120 | 215 | 0 | 4 | 24 | 1 | 215/244 = 88,11 % |
| eval/run.ts:489-692 | 0 | 140 s | 266 | 104 | 145 | 9 | 1 | 6 | 1 | 145/162 = 89,51 % |
| eval/run.ts:693-873 | 0 | 164 s | 237 | 119 | 112 | 1 | 0 | 5 | 0 | 112/118 = 94,92 % |
| eval/run.ts:874-1039 | 0 | 157 s | 228 | 66 | 144 | 3 | 0 | 15 | 0 | 144/162 = 88,89 % |
| **eval/run.ts sin duplicados** | | | **1314** | 479 | 755 | 13 | 5 | 58 | 4 | **755/835 = 90,42 %** |
| **src/pipeline/verificador.ts** | 0 | 253 s | **72** | 40 | 31 | 0 | 0 | 1 | 0 | **31/32 = 96,88 %** |

Cotejo por tramo y por fuente con python3, rc 0. Se comparó el campo source de cada JSON con el archivo local y se sumó uno a línea y columna de inicio y fin del inventario de Instrumenter para igualar las coordenadas del informe. Se contrastaron multiconjuntos, conservando repeticiones dentro de cada tramo. Las 23 coincidencias entre los dos primeros tramos tienen los mismos estados. Cero ausencias, extras o discrepancias en las dos fuentes. Los números de mutante son locales a cada informe.

Los cinco Killed con motivo `Test timed out in 5000ms` son 289, 291, 317 y 319 de 231–488 y 3 de 489–692. Los trece Timeout son 97, 110, 115, 116, 236, 237, 238, 241 y 243 de 489–692, 135 de 693–873 y 203, 204 y 206 de 874–1039. Todos los Killed tienen motivo registrado. En el verificador sobrevive el mutante 9, ObjectLiteral en línea 30. La puntuación neta acredita el umbral en estas pruebas locales. No mide la eficacia del margen en una réplica real.

- Copias con cp de los seis informes de Stryker a tmp_codex/salidas/ y escritura de este recibo por tramos con cat, rc 0. El primer informe se copió por separado antes del segundo tramo.
- `git diff --check` rc 0 y `git diff --cached --check` rc 0, sin salida. `git status --short` y `git diff --stat` rc 0, cuatro archivos versionados modificados sin preparar. Sin commit.

Siguiente paso: coordinación debe auditar el cambio y la cota antes de decidir sobre una réplica con autorización propia.

