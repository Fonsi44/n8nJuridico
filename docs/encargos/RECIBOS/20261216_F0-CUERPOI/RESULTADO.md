# F0-CUERPOI

Base local f568c141c45edab27a911f0ecd79d9b48b9731cb. Sin commit ni cambios de rama.

## Skills usadas

- superpowers:test-driven-development para observar la regresión del saldo, la segunda lectura beta y el error 429 antes del cambio de producto.
- superpowers:verification-before-completion para contrastar salidas, huellas e informes antes de cerrar.
- Se comprobó la aplicabilidad de encargo-codex. Su cabecera la reserva al coordinador. Leídos AGENTS.md, docs/README.md, revisión de H y guía local de Vitest. El encargo no cita páginas de conocimiento adicionales.

## Bloqueado

Pendiente completar la verificación general (rc 124, 1 por cuatro hooks de expediente a 10 s y 124). En curso el tramo 1-89. El cotejo indica los tramos restantes.

## Cambiado

- src/llm/anthropic.ts valida cada primitivo y la suma antes de calcular la tarifa, conserva el uso beta y aísla la lectura de retry-after.
- tests/llm/anthropic-cuerpo.test.ts añade la sonda de saldo, matriz de usos y cargos, accesores mutables, status indefinido y excepciones de cabeceras con tiempos y diagnóstico.

## Encontrado

- En rojo, el SDK sintético devolvió texto vacío en vez de rechazar la caché -15. También fallaron los consumos inválidos, la lectura única beta y los cuatro rechazos 429 con Error privado-centinela. Los dos modos de status ya funcionaban. La ejecución en cola leyó el conjunto de pruebas ampliado. En verde se conserva la reserva de 714 µ€ y 6 µ€ libres, y el control cobra 15 µ€. En ambos casos se envía una vez.
- Se mantiene el acceso a iterations después de la recepción para preservar la identidad del fallo previo. Si falta el uso beta, la validación falla en liquidación. Solo se cobran las filas advisor_message adicionales. Los cargos se construyen antes de invocar settle. La única captura nueva rodea la lectura de la cabecera. Los controles comprueban 250 y 500 ms, 2 s y el límite de Node.
- Sin tráfico al proveedor. Cliente directo para datos no representables en JSON. Pg mediante el verificador con la cola compartida intacta. Context-mode no pudo acceder al socket de Docker, se continuó por terminal ordinaria y se filtraron los registros con context-mode.
- Faltaba node_modules. Se reutilizó una copia local de la caché de pnpm de f0-lector-e con lockfile idéntico tras el fallo offline. Sin modificar el origen. No se hallaron coincidencias en pjm search "0267" desde el principal.
- Inventario independiente con Instrumenter sobre el archivo entero. Posiciones del instrumento convertidas a base 1 para cotejar ruta, extremos de línea y columna, operador, reemplazo y multiplicidad. Se comprueba la fuente de cada informe. CompileError no puntúa. Los Timeout y las muertes debidas solo al tiempo de Vitest quedan en el denominador.

### Salidas resumidas

```
estado
42 controles de fase y estado
delegado
{ beta: false, envios: 2, reservas: 2, liquidaciones: 1 }
{ beta: true, envios: 2, reservas: 2, liquidaciones: 1 }
rojo-saldo-terminal
 Test Files  1 failed | 2 passed (3)
      Tests  138 failed | 782 passed (920)
   Duration  38.42s (tests 98%, import 2%)
verde
 Test Files  3 passed (3)
      Tests  920 passed (920)
   Duration  37.73s (tests 99%, import 1%)
verificar
verificar2
 Test Files  4 failed | 87 passed (91)
      Tests  3040 passed | 4 skipped (3044)
   Duration  57.85s (tests 89%, import 8%, transform 2%, worker 1%)
verificar3
1-89
Inventario completo 255 incluidos 52 multilínea
1-89 pendiente 44
90-179 pendiente 103
180-242 pendiente 74
243-284 pendiente 34
Global {} faltan 255 sobran 0
```

### Huellas SHA-256

```
e13faba9a2c91b030dab31ceb1e6da48bf774119ae5753f562a7399811eb136e  src/llm/anthropic.ts
8aa599c4352f39d299790f96c6e6a7ff93d3150e292e7309bef44ee7a5db4698  tests/llm/anthropic-cuerpo.test.ts
ef9df0908aa96c75b061472b298f4b50f9fd65cb6de4ca00ffe7ab5c0c2a7598  tests/llm/provider.test.ts
45298d3c7564d270788ed917474d829ed19c7ae1da5756307d0f5344ead7521b  tests/llm/reserva.test.ts
f67ad7b1a7eda34125b76e486d6e6ed7c08d44083e9a9154ce8aa56407d22281  tmp_codex/focal.json
13c1e475436e5f696e2f7698fccb7d8c2815db9f43abb7f9f85bb28a123d2e86  tmp_codex/inventario.json
97786fab5d42868e5e5ccde8b491e1b0832b6e177d40012b2fa4139c5be816b9  tmp_codex/mesa/coordinador/regla-estado.cjs
66ea99a79f8103474a939a65e2695c742fddb1999cc18d165952fb2b5345f514  tmp_codex/mesa/coordinador/sonda-delegado.cjs
```

## Órdenes ejecutadas

En cada tanda se exportaron GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. Consultas de lectura y preparación por context-mode, rc 0 salvo detección de dependencias ausentes (ls, rc 1) y primer ensayo de cotejo en Python 3.9 (Counter.total, rc 1, corregido con sum). Comparación de lockfiles con cmp, rc 0. Inventario inicial de H, rc 0 con 239 mutantes. Los tiempos incluyen la espera en cola.

```
estado | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-estado.cjs
deps | 1 | 0s | timeout -k 8 280 pnpm install --offline --frozen-lockfile
store | 0 | 40s | timeout -k 8 280 cp -R ../f0-lector-e/node_modules/.pnpm-store/. node_modules/.pnpm-store/
deps2 | 0 | 3s | timeout -k 8 280 pnpm install --offline --frozen-lockfile
delegado | 0 | 1s | timeout -k 8 280 env GIT_DIR=/nonexistent node --require tsx/cjs tmp_codex/mesa/coordinador/sonda-delegado.cjs
rojo-saldo | 1 | 0s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
rojo-saldo-terminal | 1 | 178s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
inventario | 0 | 0s | timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario.mjs
verde | 0 | 103s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
verificar | 124 | 280s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar2 | 1 | 175s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar3 | 124 | 280s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
1-89 | 124 | 280s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-89 tmp_codex/focal.json
python3 tmp_codex/cotejar.py | rc 0
```

Siguiente paso: ejecutar 1-89 y contrastar el inventario.
